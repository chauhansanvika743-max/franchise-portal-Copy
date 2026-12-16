import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  checkDbRateLimit,
  getSupabaseAdminClient,
  handlePreflight,
  jsonResponse,
  MAX_DOCUMENT_SIZE_BYTES,
  normalizeText,
  verifyUploadToken,
} from '../_shared/cors.ts';

const MAX_DOCS_PER_ENQUIRY = 10;

function sanitizeFilename(raw: string): string {
  const base = raw.split(/[/\\]/).pop() || 'document';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_{2,}/g, '_');
  return cleaned.slice(0, 120) || 'document';
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const adminClient = getSupabaseAdminClient();
    const rate = await checkDbRateLimit(adminClient, req, 'upload-url', 20, 5 * 60_000);
    if (!rate.allowed) {
      return jsonResponse(
        req,
        { error: 'Too many document upload attempts. Please wait a few minutes and try again.' },
        429,
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    let body: {
      uploadToken?: string;
      documentType?: string;
      filename?: string;
      mimeType?: string;
      sizeBytes?: number;
    };
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid upload authorization payload.' }, 400);
      }
      body = parsed as typeof body;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    const uploadToken = typeof body?.uploadToken === 'string' ? body.uploadToken.trim() : '';
    const tokenPayload = await verifyUploadToken(uploadToken);
    if (
      !tokenPayload ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        tokenPayload.enquiryId
      )
    ) {
      return jsonResponse(
        req,
        {
          error:
            'Your document upload session has expired or is invalid. Submit a new enquiry to attach files.',
        },
        401
      );
    }

    const documentType = normalizeText(body?.documentType, 60);
    const filename = sanitizeFilename(normalizeText(body?.filename, 180));
    const mimeType = normalizeText(body?.mimeType, 100).toLowerCase();
    const sizeBytes = Number(body?.sizeBytes);

    if (documentType.length < 2) {
      return jsonResponse(req, { error: 'Please specify a valid document category.' }, 400);
    }
    if (!ALLOWED_DOCUMENT_MIME_TYPES.has(mimeType)) {
      return jsonResponse(
        req,
        { error: 'Unsupported file type. Allowed formats: PDF, JPEG, PNG, or MP4.' },
        400
      );
    }
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_DOCUMENT_SIZE_BYTES) {
      return jsonResponse(
        req,
        { error: 'File size must be between 1 byte and 10 MB.' },
        400
      );
    }

    // Confirm enquiry exists and cap uploaded files per enquiry
    const { data: enquiry } = await adminClient
      .from('franchise_enquiries')
      .select('id')
      .eq('id', tokenPayload.enquiryId)
      .maybeSingle();

    if (!enquiry) {
      return jsonResponse(req, { error: 'Referenced enquiry record was not found.' }, 404);
    }

    const { count } = await adminClient
      .from('enquiry_documents')
      .select('id', { count: 'exact', head: true })
      .eq('enquiry_id', tokenPayload.enquiryId);

    if ((count || 0) >= MAX_DOCS_PER_ENQUIRY) {
      return jsonResponse(
        req,
        { error: `Maximum of ${MAX_DOCS_PER_ENQUIRY} supporting files per enquiry reached.` },
        400
      );
    }

    const storagePath = `${tokenPayload.enquiryId}/${crypto.randomUUID()}-${filename}`;

    const { data: signedUpload, error: signErr } = await adminClient.storage
      .from('franchise-documents')
      .createSignedUploadUrl(storagePath);

    if (signErr || !signedUpload) {
      console.error('Signed upload URL error:', signErr);
      return jsonResponse(
        req,
        { error: 'Could not prepare private document upload URL.' },
        500
      );
    }

    // Support versioned category tracking if migration 202612160001 is applied
    let nextVersion = 1;
    let previousCurrentId: string | null = null;
    const { data: priorRows, error: priorErr } = await adminClient
      .from('enquiry_documents')
      .select('id, version_number, is_current')
      .eq('enquiry_id', tokenPayload.enquiryId)
      .eq('document_type', documentType)
      .order('version_number', { ascending: false });

    const migrationActive = !priorErr;
    if (migrationActive && priorRows && priorRows.length > 0) {
      nextVersion =
        priorRows.reduce((max, row) => Math.max(max, Number(row.version_number ?? 1)), 0) + 1;
      const prevCurrent = priorRows.find((r) => r.is_current !== false);
      previousCurrentId = prevCurrent?.id ?? null;
      await adminClient
        .from('enquiry_documents')
        .update({ is_current: false })
        .eq('enquiry_id', tokenPayload.enquiryId)
        .eq('document_type', documentType)
        .eq('is_current', true);
    }

    const insertPayload: Record<string, unknown> = {
      enquiry_id: tokenPayload.enquiryId,
      storage_path: storagePath,
      document_type: documentType,
      original_filename: filename,
      mime_type: mimeType,
      size_bytes: Math.round(sizeBytes),
    };
    if (migrationActive) {
      insertPayload.document_status = 'UPLOADED';
      insertPayload.version_number = nextVersion;
      insertPayload.is_current = true;
    }

    const { data: docRow, error: docErr } = await adminClient
      .from('enquiry_documents')
      .insert(insertPayload)
      .select('id')
      .single();

    if (docErr || !docRow) {
      console.error('Document metadata insert error:', docErr);
      return jsonResponse(req, { error: 'Could not record document upload metadata.' }, 500);
    }

    if (migrationActive) {
      if (previousCurrentId) {
        await adminClient
          .from('enquiry_documents')
          .update({ replaced_by_id: docRow.id })
          .eq('id', previousCurrentId);
      }
      await adminClient.from('document_review_history').insert({
        document_id: docRow.id,
        enquiry_id: tokenPayload.enquiryId,
        document_type: documentType,
        version_number: nextVersion,
        action: previousCurrentId ? 'replaced' : 'uploaded',
        previous_status: previousCurrentId ? 'UPLOADED' : 'PENDING',
        new_status: 'UPLOADED',
        actor_type: 'customer',
        actor_id: tokenPayload.referenceId,
      });
    }

    return jsonResponse(req, {
      documentId: docRow.id,
      path: signedUpload.path,
      token: signedUpload.token,
      signedUrl: signedUpload.signedUrl,
    });
  } catch (err) {
    console.error('create-upload-url unhandled error:', err);
    return jsonResponse(
      req,
      { error: 'Unable to initiate document upload right now.' },
      500
    );
  }
});
