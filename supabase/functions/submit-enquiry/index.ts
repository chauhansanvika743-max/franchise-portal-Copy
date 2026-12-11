import {
  checkDbRateLimit,
  getSupabaseAdminClient,
  handlePreflight,
  isValidEmail,
  isValidIndianMobile,
  jsonResponse,
  normalizeMobile,
  normalizeText,
  sha256Hex,
  signUploadToken,
  VALID_INVESTMENT_CATEGORIES,
} from '../_shared/cors.ts';

function generateReferenceId(): string {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `KJ-${new Date().getFullYear()}-${hex}`;
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const adminClient = getSupabaseAdminClient();
    const rate = await checkDbRateLimit(adminClient, req, 'enquiries', 10, 5 * 60_000);
    if (!rate.allowed) {
      return jsonResponse(
        req,
        {
          error:
            'Too many enquiry attempts in a short period. Please wait a few minutes before retrying.',
        },
        429,
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;

    // Silent spam rejection if hidden honeypot field is filled
    if (typeof body?.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      return jsonResponse(req, { error: 'Invalid form submission.' }, 400);
    }

    const name = normalizeText(body?.name, 100);
    const mobile = normalizeMobile(body?.mobile);
    const email = normalizeText(body?.email, 254).toLowerCase();
    const city = normalizeText(body?.city, 80);
    const state = normalizeText(body?.state, 80);
    const investmentCategory = normalizeText(body?.investmentCategory, 80);
    const showroomDetails = normalizeText(body?.showroomDetails, 600);
    const acknowledgedTerms = body?.acknowledgedTerms === true;
    const rawKey = normalizeText(body?.submissionKey, 80);
    const clientSubmissionKey = /^[a-zA-Z0-9_-]{8,80}$/.test(rawKey) ? rawKey : '';

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2) {
      fieldErrors.name = 'Please enter your full name (minimum 2 characters).';
    }
    if (!isValidIndianMobile(mobile)) {
      fieldErrors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (city.length < 2) {
      fieldErrors.city = 'Please enter the proposed city or district.';
    }
    if (state.length < 2) {
      fieldErrors.state = 'Please enter the state.';
    }
    if (!VALID_INVESTMENT_CATEGORIES.has(investmentCategory)) {
      fieldErrors.investmentCategory = 'Please select a valid investment category.';
    }
    if (showroomDetails.length < 15) {
      fieldErrors.showroomDetails =
        'Please describe the proposed showroom site, area, and property status (at least 15 characters).';
    }
    if (!acknowledgedTerms) {
      fieldErrors.acknowledgedTerms =
        'Please confirm that you understand this enquiry is for preliminary review only.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return jsonResponse(
        req,
        {
          error: 'Please correct the highlighted enquiry fields.',
          fieldErrors,
        },
        400
      );
    }

    const dedupeKey =
      clientSubmissionKey || (await sha256Hex(`${email}|${mobile}|${city.toLowerCase()}`)).slice(0, 24);

    // Check existing record by submission_key or mobile + email + city
    const { data: existingByKey } = await adminClient
      .from('franchise_enquiries')
      .select('reference_id')
      .eq('submission_key', dedupeKey)
      .maybeSingle();

    if (existingByKey) {
      return jsonResponse(
        req,
        {
          error: `An enquiry with these details has already been recorded under reference ${existingByKey.reference_id}.`,
          referenceId: existingByKey.reference_id,
        },
        409
      );
    }

    const { data: existingByIdentity } = await adminClient
      .from('franchise_enquiries')
      .select('reference_id')
      .eq('mobile', mobile)
      .eq('email', email)
      .ilike('city', city)
      .maybeSingle();

    if (existingByIdentity) {
      return jsonResponse(
        req,
        {
          error: `An enquiry with these details has already been recorded under reference ${existingByIdentity.reference_id}.`,
          referenceId: existingByIdentity.reference_id,
        },
        409
      );
    }

    const referenceId = generateReferenceId();

    const { data: inserted, error: insertError } = await adminClient
      .from('franchise_enquiries')
      .insert({
        reference_id: referenceId,
        submission_key: dedupeKey,
        name,
        mobile,
        email,
        city,
        state,
        investment_category: investmentCategory,
        showroom_details: showroomDetails,
        acknowledged_terms: true,
        status: 'pending_review',
      })
      .select('id, reference_id, name, city, state, investment_category, created_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        const { data: conflictRecord } = await adminClient
          .from('franchise_enquiries')
          .select('reference_id')
          .eq('mobile', mobile)
          .eq('email', email)
          .maybeSingle();
        return jsonResponse(
          req,
          {
            error: `An enquiry with these details has already been recorded${
              conflictRecord?.reference_id ? ` under reference ${conflictRecord.reference_id}` : ''
            }.`,
            referenceId: conflictRecord?.reference_id,
          },
          409
        );
      }
      console.error('Supabase insert enquiry error:', insertError);
      return jsonResponse(
        req,
        { error: 'Unable to save enquiry right now. Please try again later.' },
        500
      );
    }

    const uploadToken = await signUploadToken({
      enquiryId: inserted.id,
      referenceId: inserted.reference_id,
      exp: Date.now() + 30 * 60_000,
    });

    return jsonResponse(
      req,
      {
        enquiryId: inserted.id,
        referenceId: inserted.reference_id,
        createdAt: inserted.created_at,
        uploadToken,
        summary: {
          name: inserted.name,
          city: inserted.city,
          state: inserted.state,
          investmentCategory: inserted.investment_category,
        },
        message:
          'Your preliminary franchise enquiry has been recorded permanently in Supabase for readiness review. Please note this does not constitute an official Kalyan Jewellers application or showroom allotment.',
      },
      201
    );
  } catch (err) {
    console.error('submit-enquiry unhandled error:', err);
    return jsonResponse(
      req,
      { error: 'Unable to save enquiry right now. Please try again later.' },
      500
    );
  }
});
