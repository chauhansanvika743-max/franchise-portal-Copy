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

const VALID_TIERS = new Set(['Tier 1', 'Tier 2', 'Tier 3']);

function mapToLegacyInvestmentCategory(tierOrCategory: string): string {
  if (tierOrCategory.startsWith('Tier 1')) return 'Tier 1 (Approx. ₹7.5 Crore)';
  if (tierOrCategory.startsWith('Tier 2')) return 'Tier 2 (Approx. ₹2.5 Crore)';
  return 'Tier 3 (NA — Awaiting Confirmation)';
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

    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid enquiry payload format.' }, 400);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    // Silent spam rejection if hidden honeypot field is filled
    if (typeof body?.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      return jsonResponse(req, { error: 'Invalid form submission.' }, 400);
    }

    const name = normalizeText(body?.name, 100);
    const mobile = normalizeMobile(body?.mobile);
    const email = normalizeText(body?.email, 254).toLowerCase();
    const city = normalizeText(body?.city, 80);
    const state = normalizeText(body?.state, 80);
    const preferredTier = normalizeText(body?.preferredTier, 20) || 'Tier 1';
    const investmentCapacity = normalizeText(body?.investmentCapacity, 120);
    const rawCategory = normalizeText(body?.investmentCategory, 90);
    const investmentCategory =
      rawCategory ||
      (preferredTier === 'Tier 1'
        ? 'Tier 1 (₹7,35,70,000 Components / ₹7.5 Crore Document Stated)'
        : `${preferredTier} (To be confirmed)`);
    const availableCommercialProperty = normalizeText(body?.availableCommercialProperty, 120);
    const availableShowroomAreaSqFt = normalizeText(body?.availableShowroomAreaSqFt, 80);
    const propertyLocation = normalizeText(body?.propertyLocation, 180);
    const workshopAvailability = normalizeText(body?.workshopAvailability, 120);
    const additionalNotes = normalizeText(body?.additionalNotes, 300);
    const rawShowroomDetails = normalizeText(body?.showroomDetails, 600);
    const acknowledgedTerms = body?.acknowledgedTerms === true;
    const acknowledgedPrivacy =
      body?.acknowledgedPrivacy === undefined ? acknowledgedTerms : body.acknowledgedPrivacy === true;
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
      fieldErrors.city = 'Please enter your preferred city or district.';
    }
    if (state.length < 2) {
      fieldErrors.state = 'Please enter the state.';
    }
    if (!VALID_TIERS.has(preferredTier)) {
      fieldErrors.preferredTier = 'Please select Tier 1, Tier 2, or Tier 3.';
    }
    if (investmentCapacity.length < 2) {
      fieldErrors.investmentCapacity = 'Please enter your approximate investment capacity.';
    }
    if (!VALID_INVESTMENT_CATEGORIES.has(investmentCategory)) {
      fieldErrors.investmentCategory = 'Please select a valid investment category.';
    }
    if (availableCommercialProperty.length < 2) {
      fieldErrors.availableCommercialProperty =
        'Please indicate your commercial property availability status.';
    }
    if (availableShowroomAreaSqFt.length < 2) {
      fieldErrors.availableShowroomAreaSqFt = 'Please specify available showroom area in Sq. Ft.';
    }
    if (propertyLocation.length < 3) {
      fieldErrors.propertyLocation = 'Please enter the proposed property location.';
    }
    if (workshopAvailability.length < 2) {
      fieldErrors.workshopAvailability = 'Please indicate workshop availability status.';
    }
    if (!acknowledgedTerms || !acknowledgedPrivacy) {
      fieldErrors.acknowledgedTerms =
        'Please confirm the Privacy Policy and Terms & Conditions consent.';
    }

    const buildCompactShowroomDetails = (): string => {
      const baseParts = [
        `Tier: ${preferredTier}`,
        `Capacity: ${investmentCapacity.slice(0, 70)}`,
        `Property: ${availableCommercialProperty.slice(0, 70)}`,
        `Area: ${availableShowroomAreaSqFt.slice(0, 50)}`,
        `Location: ${propertyLocation.slice(0, 100)}`,
        `Workshop: ${workshopAvailability.slice(0, 60)}`,
      ];
      if (additionalNotes) {
        const notesSegment = `Notes: ${additionalNotes}`;
        const joinedBase = baseParts.join(' | ');
        if (joinedBase.length + 3 + notesSegment.length <= 600) {
          return `${joinedBase} | ${notesSegment}`;
        }
        const remaining = Math.max(80, 600 - notesSegment.length - 3);
        return `${joinedBase.slice(0, remaining)} | ${notesSegment}`.slice(0, 600);
      }
      return baseParts.join(' | ').slice(0, 600);
    };

    const composedShowroomDetails =
      additionalNotes && rawShowroomDetails && !rawShowroomDetails.includes('Notes:')
        ? buildCompactShowroomDetails()
        : (rawShowroomDetails || buildCompactShowroomDetails()).slice(0, 600);

    if (composedShowroomDetails.length < 15) {
      fieldErrors.showroomDetails =
        'Please complete the proposed showroom property, area, and location details.';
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
      clientSubmissionKey ||
      (await sha256Hex(`${email}|${mobile}|${city.toLowerCase()}`)).slice(0, 24);

    // Check existing record by submission_key or mobile + email + city
    const { data: existingByKey, error: existingKeyErr } = await adminClient
      .from('franchise_enquiries')
      .select('reference_id')
      .eq('submission_key', dedupeKey)
      .maybeSingle();

    if (existingKeyErr) {
      console.error('Supabase duplicate key check error:', existingKeyErr);
      return jsonResponse(
        req,
        { error: 'Database error while verifying enquiry uniqueness. Please try again.' },
        503
      );
    }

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

    const escapedCityPattern = city.replace(/[\\%_]/g, '\\$&');
    const { data: existingByIdentity, error: existingIdentityErr } = await adminClient
      .from('franchise_enquiries')
      .select('reference_id')
      .eq('mobile', mobile)
      .eq('email', email)
      .ilike('city', escapedCityPattern)
      .maybeSingle();

    if (existingIdentityErr) {
      console.error('Supabase duplicate identity check error:', existingIdentityErr);
      return jsonResponse(
        req,
        { error: 'Database error while checking existing enquiries. Please try again.' },
        503
      );
    }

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

    const basePayload = {
      reference_id: referenceId,
      submission_key: dedupeKey,
      name,
      mobile,
      email,
      city,
      state,
      investment_category: investmentCategory,
      showroom_details: composedShowroomDetails,
      acknowledged_terms: true,
      status: 'pending_review',
    };

    let { data: inserted, error: insertError } = await adminClient
      .from('franchise_enquiries')
      .insert({
        ...basePayload,
        preferred_tier: preferredTier,
        investment_capacity: investmentCapacity,
        available_commercial_property: availableCommercialProperty,
        available_showroom_area_sqft: availableShowroomAreaSqFt,
        property_location: propertyLocation,
        workshop_availability: workshopAvailability,
      })
      .select('id, reference_id, name, city, state, investment_category, created_at')
      .single();

    // Graceful fallback if additive migration 202612120001 has not been pushed yet
    if (
      insertError &&
      (insertError.code === '42703' ||
        insertError.code === 'PGRST204' ||
        insertError.code === '23514')
    ) {
      const retry = await adminClient
        .from('franchise_enquiries')
        .insert({
          ...basePayload,
          investment_category: mapToLegacyInvestmentCategory(preferredTier),
        })
        .select('id, reference_id, name, city, state, investment_category, created_at')
        .single();
      inserted = retry.data;
      insertError = retry.error;
    }

    if (insertError || !inserted) {
      if (insertError?.code === '23505') {
        const { data: conflictRecord } = await adminClient
          .from('franchise_enquiries')
          .select('reference_id')
          .eq('mobile', mobile)
          .eq('email', email)
          .ilike('city', escapedCityPattern)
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
        { error: 'Unable to save enquiry in the database right now. Please try again later.' },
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
          preferredTier,
          investmentCapacity,
          availableCommercialProperty,
          availableShowroomAreaSqFt,
          propertyLocation,
          workshopAvailability,
          ...(additionalNotes ? { additionalNotes } : {}),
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
