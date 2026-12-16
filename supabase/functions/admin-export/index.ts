import {
  buildCorsHeaders,
  getSupabaseAdminClient,
  handlePreflight,
  jsonResponse,
} from '../_shared/cors.ts';

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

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
      return jsonResponse(req, { error: 'Missing Supabase session token.' }, 401);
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
      action?: 'export' | 'purge_expired' | 'delete_enquiry';
      format?: 'json' | 'csv';
      enquiryId?: string;
    };
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid admin action payload.' }, 400);
      }
      body = parsed as typeof body;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    const action = body?.action || 'export';

    if (action === 'export') {
      const { data: enquiries, error: fetchErr } = await adminClient
        .from('franchise_enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchErr) {
        return jsonResponse(req, { error: 'Failed to load enquiries for export.' }, 500);
      }

      const format = body?.format === 'csv' ? 'csv' : 'json';
      if (format === 'csv') {
        const headers = [
          'reference_id',
          'name',
          'mobile',
          'email',
          'city',
          'state',
          'preferred_tier',
          'investment_capacity',
          'investment_category',
          'available_commercial_property',
          'available_showroom_area_sqft',
          'property_location',
          'workshop_availability',
          'status',
          'showroom_details',
          'admin_notes',
          'created_at',
          'retention_expires_at',
        ];
        const lines = [
          headers.join(','),
          ...(enquiries || []).map((row) =>
            headers.map((h) => escapeCsvCell((row as Record<string, unknown>)[h])).join(',')
          ),
        ];
        return new Response(lines.join('\n'), {
          status: 200,
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="franchise-enquiries-${new Date()
              .toISOString()
              .slice(0, 10)}.csv"`,
            ...buildCorsHeaders(req),
          },
        });
      }

      return jsonResponse(req, {
        exportedAt: new Date().toISOString(),
        exportedBy: adminRecord.email,
        count: (enquiries || []).length,
        records: enquiries || [],
      });
    }

    if (action === 'purge_expired') {
      const nowIso = new Date().toISOString();
      const { data: expiredRows, error: expErr } = await adminClient
        .from('franchise_enquiries')
        .select('id')
        .lte('retention_expires_at', nowIso);

      if (expErr) {
        return jsonResponse(req, { error: 'Failed to inspect expired retention records.' }, 500);
      }

      const ids = (expiredRows || []).map((r) => r.id);
      if (ids.length === 0) {
        return jsonResponse(req, { purgedCount: 0, deletedStorageObjects: 0 });
      }

      const { data: docs } = await adminClient
        .from('enquiry_documents')
        .select('storage_path')
        .in('enquiry_id', ids);

      const storagePaths = (docs || []).map((d) => d.storage_path).filter(Boolean);
      if (storagePaths.length > 0) {
        await adminClient.storage.from('franchise-documents').remove(storagePaths);
      }

      const { error: delErr } = await adminClient
        .from('franchise_enquiries')
        .delete()
        .in('id', ids);

      if (delErr) {
        return jsonResponse(req, { error: 'Failed to purge expired enquiries.' }, 500);
      }

      return jsonResponse(req, {
        purgedCount: ids.length,
        deletedStorageObjects: storagePaths.length,
      });
    }

    if (action === 'delete_enquiry') {
      const enquiryId = typeof body?.enquiryId === 'string' ? body.enquiryId.trim() : '';
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(enquiryId)) {
        return jsonResponse(req, { error: 'Valid enquiryId UUID is required.' }, 400);
      }

      const { data: docs } = await adminClient
        .from('enquiry_documents')
        .select('storage_path')
        .eq('enquiry_id', enquiryId);

      const storagePaths = (docs || []).map((d) => d.storage_path).filter(Boolean);
      if (storagePaths.length > 0) {
        await adminClient.storage.from('franchise-documents').remove(storagePaths);
      }

      const { error: delErr } = await adminClient
        .from('franchise_enquiries')
        .delete()
        .eq('id', enquiryId);

      if (delErr) {
        return jsonResponse(req, { error: 'Failed to delete enquiry record.' }, 500);
      }

      return jsonResponse(req, {
        deleted: true,
        enquiryId,
        deletedStorageObjects: storagePaths.length,
      });
    }

    return jsonResponse(req, { error: 'Unsupported admin action.' }, 400);
  } catch (err) {
    console.error('admin-export unhandled error:', err);
    return jsonResponse(req, { error: 'Admin operation failed.' }, 500);
  }
});
