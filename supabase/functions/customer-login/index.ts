import {
  checkDbRateLimit,
  getSupabaseAdminClient,
  handlePreflight,
  isValidIndianMobile,
  jsonResponse,
  normalizeMobile,
  normalizeText,
  sha256Hex,
  signCustomerSessionToken,
} from '../_shared/cors.ts';

const GENERIC_LOGIN_ERROR =
  'Invalid Reference ID or registered mobile number. Please check your details and try again.';

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const adminClient = getSupabaseAdminClient();

    // Global IP rate limit to slow down credential stuffing
    const ipRate = await checkDbRateLimit(adminClient, req, 'customer-login-ip', 15, 15 * 60_000);
    if (!ipRate.allowed) {
      return jsonResponse(
        req,
        {
          error:
            'Too many login attempts from your connection. Please wait a few minutes and try again.',
        },
        429,
        { 'Retry-After': String(ipRate.retryAfterSec) }
      );
    }

    let body: { referenceId?: string; mobile?: string };
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid login payload.' }, 400);
      }
      body = parsed as typeof body;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    const referenceId = normalizeText(body.referenceId, 40).toUpperCase();
    const mobile = normalizeMobile(body.mobile);

    if (!referenceId || !mobile) {
      return jsonResponse(
        req,
        { error: 'Please enter both your Enquiry Reference ID and Registered Mobile Number.' },
        400
      );
    }

    // Per-reference-ID rate limit bucket across all IPs so one Reference ID cannot be brute-forced
    const refHash = (await sha256Hex(`ref:${referenceId}`)).slice(0, 20);
    const refRate = await checkDbRateLimit(
      adminClient,
      req,
      'customer-login-ref',
      8,
      15 * 60_000,
      `ref:${refHash}`
    );
    if (!refRate.allowed) {
      return jsonResponse(
        req,
        {
          error:
            'Too many verification attempts for this Reference ID. Please wait before trying again.',
        },
        429,
        { 'Retry-After': String(refRate.retryAfterSec) }
      );
    }

    // Enforce consistent format without revealing whether a Reference ID exists
    if (!/^KJ-\d{4}-[A-Z0-9]{4,12}$/.test(referenceId) || !isValidIndianMobile(mobile)) {
      return jsonResponse(req, { error: GENERIC_LOGIN_ERROR }, 401);
    }

    const { data: enquiry, error: lookupErr } = await adminClient
      .from('franchise_enquiries')
      .select(
        'id, reference_id, name, mobile, city, state, preferred_tier, investment_category, created_at'
      )
      .eq('reference_id', referenceId)
      .eq('mobile', mobile)
      .maybeSingle();

    if (lookupErr) {
      console.error('customer-login lookup error:', lookupErr.message);
      return jsonResponse(req, { error: 'Unable to verify enquiry credentials right now.' }, 500);
    }

    if (!enquiry || enquiry.mobile !== mobile || enquiry.reference_id.toUpperCase() !== referenceId) {
      return jsonResponse(req, { error: GENERIC_LOGIN_ERROR }, 401);
    }

    const expiresAtMs = Date.now() + 60 * 60 * 1000; // 60-minute short-lived session
    const sessionToken = await signCustomerSessionToken({
      purpose: 'customer_session',
      enquiryId: enquiry.id,
      referenceId: enquiry.reference_id,
      exp: expiresAtMs,
    });

    return jsonResponse(
      req,
      {
        sessionToken,
        expiresAt: new Date(expiresAtMs).toISOString(),
        applicant: {
          name: enquiry.name,
          referenceId: enquiry.reference_id,
          city: enquiry.city,
          state: enquiry.state,
          preferredTier: enquiry.preferred_tier || enquiry.investment_category,
          investmentCategory: enquiry.investment_category,
          createdAt: enquiry.created_at,
        },
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  } catch (err) {
    console.error('customer-login unhandled error:', err);
    return jsonResponse(req, { error: 'Unable to verify customer login right now.' }, 500);
  }
});
