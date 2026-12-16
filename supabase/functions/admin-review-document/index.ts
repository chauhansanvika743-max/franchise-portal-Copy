import {
  ALLOWED_DOCUMENT_STATUSES,
  getSupabaseAdminClient,
  handlePreflight,
  jsonResponse,
  normalizeText,
} from '../_shared/cors.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const authHeader = req.headers.get('authorization') || '';
    const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!jwt) {
      return jsonResponse(req, { error: 'Missing Supabase admin session token.' }, 401);
    }

    const adminClient = getSupabaseAdminClient();
    const { data: userData, error: userErr } = await adminClient.auth.getUser(jwt);
    if (userErr || !userData?.user) {
      return jsonResponse(req, { error: 'Invalid or expired admin session.' }, 401);
    }

    const { data: adminRecord } = await adminClient
      .from('admin_users')
      .select('user_id, email, role')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!adminRecord || adminRecord.role !== 'admin') {
      return jsonResponse(req, { error: 'Forbidden: Portal admin privileges required.' }, 403);
    }

    let body: {
      action?: 'review' | 'history';
      documentId?: string;
      enquiryId?: string;
      documentStatus?: string;
      rejectionReason?: string;
      adminNotes?: string;
    };
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid admin document review payload.' }, 400);
      }
      body = parsed as typeof body;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    const action = body.action || 'review';

    if (action === 'history') {
      const enquiryId = normalizeText(body.enquiryId, 60);
      if (!UUID_REGEX.test(enquiryId)) {
        return jsonResponse(req, { error: 'Valid enquiryId UUID is required.' }, 400);
      }

      const { data: historyRows, error: histErr } = await adminClient
        .from('document_review_history')
        .select('*')
        .eq('enquiry_id', enquiryId)
        .order('created_at', { ascending: false })
        .limit(100);

      if (histErr) {
        return jsonResponse(req, { error: 'Failed to load document review history.' }, 500);
      }
      return jsonResponse(req, { history: historyRows || [] }, 200, {
        'Cache-Control': 'no-store',
      });
    }

    if (action === 'review') {
      const documentId = normalizeText(body.documentId, 60);
      if (!UUID_REGEX.test(documentId)) {
        return jsonResponse(req, { error: 'Valid documentId UUID is required.' }, 400);
      }

      const nextStatus = normalizeText(body.documentStatus, 40).toUpperCase();
      if (!ALLOWED_DOCUMENT_STATUSES.has(nextStatus) || nextStatus === 'PENDING') {
        return jsonResponse(
          req,
          {
            error:
              'Invalid review status. Allowed statuses: UPLOADED, UNDER REVIEW, APPROVED, REJECTED, or RESUBMISSION REQUIRED.',
          },
          400
        );
      }

      const rejectionReason = normalizeText(body.rejectionReason, 500);
      const adminNotes = normalizeText(body.adminNotes, 500);

      if (
        (nextStatus === 'REJECTED' || nextStatus === 'RESUBMISSION REQUIRED') &&
        rejectionReason.length < 3
      ) {
        return jsonResponse(
          req,
          { error: 'Please provide a clear rejection or resubmission reason (at least 3 characters).' },
          400
        );
      }

      const { data: doc, error: fetchErr } = await adminClient
        .from('enquiry_documents')
        .select('id, enquiry_id, document_type, document_status, version_number')
        .eq('id', documentId)
        .maybeSingle();

      if (fetchErr || !doc) {
        return jsonResponse(req, { error: 'Document record was not found.' }, 404);
      }

      const nowIso = new Date().toISOString();
      const effectiveReason =
        nextStatus === 'REJECTED' || nextStatus === 'RESUBMISSION REQUIRED'
          ? rejectionReason
          : null;

      const { data: updatedDoc, error: updateErr } = await adminClient
        .from('enquiry_documents')
        .update({
          document_status: nextStatus,
          rejection_reason: effectiveReason,
          admin_notes: adminNotes || null,
          reviewed_by: adminRecord.user_id,
          reviewed_at: nowIso,
        })
        .eq('id', doc.id)
        .select('*')
        .single();

      if (updateErr || !updatedDoc) {
        console.error('admin-review-document update error:', updateErr?.message);
        return jsonResponse(req, { error: 'Could not save document review status.' }, 500);
      }

      const historyAction =
        nextStatus === 'APPROVED'
          ? 'approved'
          : nextStatus === 'REJECTED'
            ? 'rejected'
            : nextStatus === 'RESUBMISSION REQUIRED'
              ? 'resubmission_required'
              : 'status_changed';

      await adminClient.from('document_review_history').insert({
        document_id: doc.id,
        enquiry_id: doc.enquiry_id,
        document_type: doc.document_type,
        version_number: doc.version_number ?? 1,
        action: historyAction,
        previous_status: doc.document_status || 'UPLOADED',
        new_status: nextStatus,
        reason: effectiveReason,
        admin_notes: adminNotes || null,
        actor_type: 'admin',
        actor_id: adminRecord.email,
      });

      return jsonResponse(
        req,
        {
          document: updatedDoc,
          reviewedAt: nowIso,
          reviewedBy: adminRecord.email,
        },
        200,
        { 'Cache-Control': 'no-store' }
      );
    }

    return jsonResponse(req, { error: 'Unsupported admin document review action.' }, 400);
  } catch (err) {
    console.error('admin-review-document unhandled error:', err);
    return jsonResponse(req, { error: 'Admin document review request failed.' }, 500);
  }
});
