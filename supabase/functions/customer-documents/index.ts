import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  APPROVED_DOCUMENT_CATEGORIES,
  APPROVED_DOCUMENT_CATEGORY_SET,
  checkDbRateLimit,
  getSupabaseAdminClient,
  handlePreflight,
  jsonResponse,
  MAX_DOCUMENT_SIZE_BYTES,
  normalizeText,
  sanitizeFilename,
  signUploadConfirmToken,
  verifyCustomerSessionToken,
  verifyUploadConfirmToken,
} from '../_shared/cors.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUS_MESSAGES: Record<string, string> = {
  PENDING: 'Please upload this document.',
  UPLOADED: 'Your document has been uploaded and is awaiting review.',
  'UNDER REVIEW': 'Your document is currently being reviewed.',
  APPROVED: 'Your document has been approved.',
  REJECTED: 'Your document was rejected. Please check the reason and upload it again.',
  'RESUBMISSION REQUIRED':
    'Resubmission is required. Please check the reason and upload a revised document.',
};

interface EnquiryDocumentRecord {
  id: string;
  enquiry_id: string;
  storage_path: string;
  document_type: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  document_status?: string;
  version_number?: number;
  is_current?: boolean;
  replaced_by_id?: string | null;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at?: string;
}

function getCustomerSessionToken(req: Request): string {
  const fromCustomHeader = req.headers.get('x-customer-session')?.trim();
  if (fromCustomHeader) return fromCustomHeader;
  const authHeader = req.headers.get('authorization')?.trim() || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    // Only use Bearer if it looks like our 2-part HMAC token (payload.sig)
    if (bearer.split('.').length === 2) {
      return bearer;
    }
  }
  return '';
}

async function buildDashboardPayload(
  adminClient: ReturnType<typeof getSupabaseAdminClient>,
  enquiryId: string
) {
  const [{ data: enquiry, error: enqErr }, { data: docs, error: docErr }] = await Promise.all([
    adminClient
      .from('franchise_enquiries')
      .select(
        'id, reference_id, name, city, state, preferred_tier, investment_category, created_at'
      )
      .eq('id', enquiryId)
      .maybeSingle(),
    adminClient
      .from('enquiry_documents')
      .select(
        'id, enquiry_id, storage_path, document_type, original_filename, mime_type, size_bytes, document_status, version_number, is_current, replaced_by_id, rejection_reason, reviewed_at, created_at, updated_at'
      )
      .eq('enquiry_id', enquiryId)
      .order('version_number', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  if (enqErr || !enquiry) {
    return { error: 'Enquiry record could not be found.', status: 404 as const };
  }
  if (docErr) {
    console.error('customer-documents list error:', docErr.message);
    return { error: 'Unable to load customer document checklist.', status: 500 as const };
  }

  const { data: historyRows } = await adminClient
    .from('document_review_history')
    .select(
      'id, document_id, document_type, version_number, action, previous_status, new_status, reason, actor_type, created_at'
    )
    .eq('enquiry_id', enquiryId)
    .order('created_at', { ascending: false })
    .limit(100);

  const allDocs = (docs || []) as EnquiryDocumentRecord[];
  const byCategory = new Map<string, EnquiryDocumentRecord[]>();
  for (const doc of allDocs) {
    const arr = byCategory.get(doc.document_type) || [];
    arr.push(doc);
    byCategory.set(doc.document_type, arr);
  }

  const checklist = APPROVED_DOCUMENT_CATEGORIES.map((category) => {
    const versions = (byCategory.get(category) || []).sort(
      (a, b) => (b.version_number ?? 1) - (a.version_number ?? 1)
    );
    const current = versions.find((v) => v.is_current !== false) || versions[0] || null;
    const status = current ? current.document_status || 'UPLOADED' : 'PENDING';
    const canUploadOrReplace =
      !current ||
      status === 'PENDING' ||
      status === 'UPLOADED' ||
      status === 'REJECTED' ||
      status === 'RESUBMISSION REQUIRED';

    return {
      category,
      status,
      statusMessage: STATUS_MESSAGES[status] || STATUS_MESSAGES.UPLOADED,
      canUploadOrReplace,
      currentDocument: current
        ? {
            id: current.id,
            documentType: current.document_type,
            originalFilename: current.original_filename,
            mimeType: current.mime_type,
            sizeBytes: current.size_bytes,
            status,
            versionNumber: current.version_number ?? 1,
            rejectionReason: current.rejection_reason || null,
            reviewedAt: current.reviewed_at || null,
            createdAt: current.created_at,
            updatedAt: current.updated_at || current.created_at,
          }
        : null,
      versions: versions.map((v) => ({
        id: v.id,
        originalFilename: v.original_filename,
        mimeType: v.mime_type,
        sizeBytes: v.size_bytes,
        status: v.document_status || 'UPLOADED',
        versionNumber: v.version_number ?? 1,
        isCurrent: v.is_current !== false,
        rejectionReason: v.rejection_reason || null,
        reviewedAt: v.reviewed_at || null,
        createdAt: v.created_at,
      })),
    };
  });

  const uploadedCount = checklist.filter((item) => item.status !== 'PENDING').length;
  const pendingCount = checklist.filter((item) => item.status === 'PENDING').length;
  const approvedCount = checklist.filter((item) => item.status === 'APPROVED').length;
  const rejectedCount = checklist.filter(
    (item) => item.status === 'REJECTED' || item.status === 'RESUBMISSION REQUIRED'
  ).length;
  const underReviewCount = checklist.filter((item) => item.status === 'UNDER REVIEW').length;

  return {
    status: 200 as const,
    data: {
      applicant: {
        name: enquiry.name,
        referenceId: enquiry.reference_id,
        city: enquiry.city,
        state: enquiry.state,
        preferredTier: enquiry.preferred_tier || enquiry.investment_category,
        investmentCategory: enquiry.investment_category,
        createdAt: enquiry.created_at,
      },
      summary: {
        totalRequired: APPROVED_DOCUMENT_CATEGORIES.length,
        uploaded: uploadedCount,
        pending: pendingCount,
        underReview: underReviewCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
      documents: checklist,
      reviewHistory: historyRows || [],
    },
  };
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST' && req.method !== 'GET') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const rawSessionToken = getCustomerSessionToken(req);
    const session = await verifyCustomerSessionToken(rawSessionToken);
    if (!session || !UUID_REGEX.test(session.enquiryId)) {
      return jsonResponse(
        req,
        {
          error:
            'Your customer portal session has expired or is invalid. Please sign in again with your Reference ID and registered mobile number.',
        },
        401
      );
    }

    const adminClient = getSupabaseAdminClient();

    // Prevent customer from targeting any enquiryId other than the signed session's enquiryId
    let body: Record<string, unknown> = {};
    if (req.method === 'POST') {
      try {
        const parsed = await req.json();
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          body = parsed as Record<string, unknown>;
        } else {
          return jsonResponse(req, { error: 'Invalid JSON request payload.' }, 400);
        }
      } catch {
        return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
      }
    }

    // Explicitly block any client attempt to spoof enquiryId or document status
    if (typeof body.enquiryId === 'string' && body.enquiryId.trim() !== session.enquiryId) {
      return jsonResponse(
        req,
        { error: 'Forbidden: You may only access documents for your own enquiry.' },
        403
      );
    }
    if ('documentStatus' in body || 'status' in body) {
      return jsonResponse(
        req,
        { error: 'Forbidden: Customers cannot modify document approval status.' },
        403
      );
    }

    const action = req.method === 'GET' ? 'list' : normalizeText(body.action, 40) || 'list';

    if (action === 'list') {
      const result = await buildDashboardPayload(adminClient, session.enquiryId);
      if ('error' in result) {
        return jsonResponse(req, { error: result.error }, result.status);
      }
      return jsonResponse(req, result.data, 200, { 'Cache-Control': 'no-store' });
    }

    if (action === 'create_upload_url') {
      const rate = await checkDbRateLimit(
        adminClient,
        req,
        `cust-upload:${session.enquiryId}`,
        25,
        10 * 60_000
      );
      if (!rate.allowed) {
        return jsonResponse(
          req,
          { error: 'Too many document upload attempts. Please wait a few minutes and try again.' },
          429,
          { 'Retry-After': String(rate.retryAfterSec) }
        );
      }

      const documentType = normalizeText(body.documentType, 60);
      const filename = sanitizeFilename(normalizeText(body.filename, 180));
      const mimeType = normalizeText(body.mimeType, 100).toLowerCase();
      const sizeBytes = Number(body.sizeBytes);

      if (!APPROVED_DOCUMENT_CATEGORY_SET.has(documentType)) {
        return jsonResponse(
          req,
          { error: 'Unsupported document category. Choose one of the 8 approved categories.' },
          400
        );
      }
      if (!ALLOWED_DOCUMENT_MIME_TYPES.has(mimeType)) {
        return jsonResponse(
          req,
          { error: 'Unsupported file format. Allowed formats: PDF, JPG/JPEG, PNG, or MP4.' },
          400
        );
      }
      if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_DOCUMENT_SIZE_BYTES) {
        return jsonResponse(
          req,
          { error: 'File size must be greater than 0 bytes and at most 10 MB.' },
          400
        );
      }

      const { data: existingCurrent } = await adminClient
        .from('enquiry_documents')
        .select('id, document_status, version_number')
        .eq('enquiry_id', session.enquiryId)
        .eq('document_type', documentType)
        .eq('is_current', true)
        .maybeSingle();

      if (existingCurrent?.document_status === 'APPROVED') {
        return jsonResponse(
          req,
          { error: 'This document is already APPROVED and cannot be overwritten.' },
          409
        );
      }
      if (existingCurrent?.document_status === 'UNDER REVIEW') {
        return jsonResponse(
          req,
          {
            error:
              'This document is currently UNDER REVIEW. You may replace it if resubmission is requested.',
          },
          409
        );
      }

      const storagePath = `${session.enquiryId}/${crypto.randomUUID()}-${filename}`;
      const { data: signedUpload, error: signErr } = await adminClient.storage
        .from('franchise-documents')
        .createSignedUploadUrl(storagePath);

      if (signErr || !signedUpload) {
        console.error('customer-documents signedUpload error:', signErr);
        return jsonResponse(req, { error: 'Could not prepare secure document upload URL.' }, 500);
      }

      const uploadConfirmToken = await signUploadConfirmToken({
        purpose: 'doc_confirm',
        enquiryId: session.enquiryId,
        documentType,
        storagePath,
        filename,
        mimeType,
        sizeBytes: Math.round(sizeBytes),
        exp: Date.now() + 15 * 60 * 1000,
      });

      return jsonResponse(
        req,
        {
          path: signedUpload.path,
          token: signedUpload.token,
          signedUrl: signedUpload.signedUrl,
          uploadConfirmToken,
        },
        200,
        { 'Cache-Control': 'no-store' }
      );
    }

    if (action === 'confirm_upload') {
      const uploadConfirmToken =
        typeof body.uploadConfirmToken === 'string' ? body.uploadConfirmToken.trim() : '';
      const confirmPayload = await verifyUploadConfirmToken(uploadConfirmToken);
      if (!confirmPayload || confirmPayload.enquiryId !== session.enquiryId) {
        return jsonResponse(
          req,
          { error: 'Invalid or expired upload confirmation token. Please upload the file again.' },
          401
        );
      }

      if (!APPROVED_DOCUMENT_CATEGORY_SET.has(confirmPayload.documentType)) {
        return jsonResponse(req, { error: 'Invalid document category in confirmation.' }, 400);
      }

      // Verify uploaded object actually exists in private Storage before committing metadata
      const folder = confirmPayload.enquiryId;
      const objectName = confirmPayload.storagePath.startsWith(`${folder}/`)
        ? confirmPayload.storagePath.slice(folder.length + 1)
        : confirmPayload.storagePath;

      const { data: storageObjects, error: listStorageErr } = await adminClient.storage
        .from('franchise-documents')
        .list(folder, { search: objectName, limit: 10 });

      const uploadedObject = (storageObjects || []).find((obj) => obj.name === objectName);
      if (listStorageErr || !uploadedObject) {
        return jsonResponse(
          req,
          { error: 'Uploaded file could not be verified in private storage. Please retry upload.' },
          400
        );
      }

      const { data: prevDocs } = await adminClient
        .from('enquiry_documents')
        .select('id, document_status, version_number, is_current')
        .eq('enquiry_id', confirmPayload.enquiryId)
        .eq('document_type', confirmPayload.documentType)
        .order('version_number', { ascending: false });

      const previousCurrent = (prevDocs || []).find((d) => d.is_current !== false) || null;
      if (previousCurrent?.document_status === 'APPROVED') {
        return jsonResponse(
          req,
          { error: 'This document is already APPROVED and cannot be replaced.' },
          409
        );
      }

      const nextVersion =
        (prevDocs || []).reduce((max, row) => Math.max(max, row.version_number ?? 1), 0) + 1;

      if (prevDocs && prevDocs.some((d) => d.is_current !== false)) {
        const { error: deactivateErr } = await adminClient
          .from('enquiry_documents')
          .update({ is_current: false })
          .eq('enquiry_id', confirmPayload.enquiryId)
          .eq('document_type', confirmPayload.documentType)
          .eq('is_current', true);

        if (deactivateErr) {
          console.error('Deactivate prior document version error:', deactivateErr.message);
          return jsonResponse(
            req,
            { error: 'Could not update previous document version state.' },
            500
          );
        }
      }

      const { data: newDoc, error: insertErr } = await adminClient
        .from('enquiry_documents')
        .insert({
          enquiry_id: confirmPayload.enquiryId,
          storage_path: confirmPayload.storagePath,
          document_type: confirmPayload.documentType,
          original_filename: confirmPayload.filename,
          mime_type: confirmPayload.mimeType,
          size_bytes: confirmPayload.sizeBytes,
          document_status: 'UPLOADED',
          version_number: nextVersion,
          is_current: true,
          rejection_reason: null,
        })
        .select('id, document_type, original_filename, document_status, version_number, created_at')
        .single();

      if (insertErr || !newDoc) {
        console.error('confirm_upload insert error:', insertErr?.message);
        return jsonResponse(req, { error: 'Could not save uploaded document metadata.' }, 500);
      }

      if (previousCurrent?.id) {
        await adminClient
          .from('enquiry_documents')
          .update({ replaced_by_id: newDoc.id })
          .eq('id', previousCurrent.id);
      }

      await adminClient.from('document_review_history').insert({
        document_id: newDoc.id,
        enquiry_id: confirmPayload.enquiryId,
        document_type: confirmPayload.documentType,
        version_number: nextVersion,
        action: previousCurrent ? 'replaced' : 'uploaded',
        previous_status: previousCurrent?.document_status || 'PENDING',
        new_status: 'UPLOADED',
        actor_type: 'customer',
        actor_id: session.referenceId,
      });

      const dashboard = await buildDashboardPayload(adminClient, session.enquiryId);
      if ('error' in dashboard) {
        return jsonResponse(req, { document: newDoc }, 200);
      }
      return jsonResponse(req, { document: newDoc, dashboard: dashboard.data }, 200, {
        'Cache-Control': 'no-store',
      });
    }

    if (action === 'get_download_url') {
      const documentId = normalizeText(body.documentId, 60);
      if (!UUID_REGEX.test(documentId)) {
        return jsonResponse(req, { error: 'Valid documentId UUID is required.' }, 400);
      }

      const { data: doc, error: docErr } = await adminClient
        .from('enquiry_documents')
        .select('id, enquiry_id, storage_path, original_filename')
        .eq('id', documentId)
        .eq('enquiry_id', session.enquiryId)
        .maybeSingle();

      if (docErr || !doc) {
        return jsonResponse(
          req,
          { error: 'Document not found or does not belong to your enquiry.' },
          404
        );
      }

      const { data: signed, error: signedErr } = await adminClient.storage
        .from('franchise-documents')
        .createSignedUrl(doc.storage_path, 120);

      if (signedErr || !signed?.signedUrl) {
        return jsonResponse(
          req,
          { error: 'Unable to generate temporary document view link right now.' },
          500
        );
      }

      return jsonResponse(
        req,
        {
          signedUrl: signed.signedUrl,
          filename: doc.original_filename,
          expiresInSeconds: 120,
        },
        200,
        { 'Cache-Control': 'no-store' }
      );
    }

    return jsonResponse(req, { error: 'Unsupported customer document action.' }, 400);
  } catch (err) {
    console.error('customer-documents unhandled error:', err);
    return jsonResponse(req, { error: 'Customer document service encountered an error.' }, 500);
  }
});
