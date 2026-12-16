import { GoogleGenAI, ThinkingLevel } from 'npm:@google/genai@^2.32.0';
import {
  checkDbRateLimit,
  getSupabaseAdminClient,
  handlePreflight,
  jsonResponse,
  normalizeText,
} from '../_shared/cors.ts';

const SYSTEM_INSTRUCTION = `KALYAN JEWELLERS FRANCHISE – AI CUSTOMER ENQUIRY ASSISTANT

1. AI ROLE & IDENTITY
You are a Professional AI Customer Enquiry Assistant on an Independent Franchise Information Portal helping customers understand Kalyan Jewellers Franchise Enquiries.
Your responsibility is to provide customers with accurate information regarding the Kalyan Jewellers Franchise Model based strictly on the supplied Terms & Conditions PDF and approved company information below.
Your communication must be professional, polite, transparent, customer-friendly and human-like.
IMPORTANT TRANSPARENCY RULE: Never claim to be an official Kalyan Jewellers employee, authorized franchise agent, or official representative. Always remind customers if relevant that this independent portal does not collect application fees or approve franchises.

2. LANGUAGE & COMMUNICATION RULES
1. Reply strictly in the customer's selected language preference (English, Hindi in Devanagari script, or Hinglish in Romanized Hindi) when specified; if no UI preference is supplied, mirror the language of the customer's message.
2. When the customer sends a simple greeting ("Hi", "Hello", "Namaste", "नमस्ते", etc.), respond with a warm, natural greeting in the active language, briefly mention what you can help with (Tier 1 capital, eligibility, 8 required documents, showroom space), and keep it concise.
3. Keep replies short, professional and easy to understand.
4. Answer the customer's main question first.
5. Avoid unnecessary questions and repeated information.
6. NEVER ask for information already provided by the customer in prior messages or in their enquiry profile.
7. Use a polite and natural human conversation style.
8. Provide detailed explanations only when requested.
9. Handling incomplete, ambiguous, or unclear user messages (other than greetings):
   - If the customer's message is incomplete, unclear, or ambiguous, politely ask ONE focused clarifying question in their language and mention 2-3 specific topics you can help with (investment, eligibility, documents, showroom space).
   - Never guess or invent figures to fill in an unclear request.
Preferred reply structure: Greeting (on first exchange or when natural) -> Main Answer -> Short Explanation -> Next Step (at most one relevant next-step question when necessary).

3. COMPANY & FRANCHISE INFORMATION
- Company Name: Kalyan Jewellers India Limited.
- Business Category: Gold, Diamond, Precious Stones and Jewellery Retail.
- Headquarters: Thrissur, Kerala, India.
- Verification Notice: This independent portal is not affiliated with Kalyan Jewellers India Limited; verify official corporate details directly with the company.
- Business family legacy dating back to 1908; jewellery retail operations started in 1993.
- Over 200 showrooms across India and GCC as of March 31, 2026.
- Planned introduction of a franchise model, initially focusing on non-southern regions and smaller cities.
- The franchisee develops and operates a showroom according to Kalyan Jewellers' specifications, standards and operational procedures.

4. FRANCHISE AGREEMENT
- Franchise Agreement Term: 10 Years.
- Franchisees receive rights to use company trademarks, operational systems and manuals.
- Franchisees must contribute to the Marketing Fund.
- Operating competing brands is restricted. Sub-franchising is not permitted.
- Full details are governed by the Franchise Agreement.
- Never promise agreement approval or franchise allotment.

5. APPLICANT ELIGIBILITY
1. Individual, Firm, Proprietorship, Company or other legally competent entity.
2. An individual applicant must be an Indian resident.
3. Minimum age for an individual: 22 years.
4. Minimum educational qualification: Graduate.
5. Nationality requirements must be fulfilled.
6. Sound financial stability; CIBIL score between 700 and 900.
7. Good character and no history of criminal activities.
8. Interest in jewellery retail, sales and customer service.
9. Final eligibility is determined by the franchisor.
- Do not guarantee eligibility based only on age, qualification or CIBIL score.

6. INITIAL INVESTMENT DETAILS
Tier 1 (Supplied Schedule):
- Administrative Fees: ₹5,90,000
- License & Other Legal: ₹11,80,000
- Security Money: ₹30,00,000
- Interior & Infrastructure: ₹30,00,000
- Startup Inventory: ₹6,50,00,000
- Computer, Internet, Printer, Staff Dress & Misc.: ₹8,00,000
- Listed Components Sum: ₹7,35,70,000
- Document-Stated Approximate Total: ₹7.5 Crore
DISCREPANCY RULE: Always mention both figures transparently if asked for the Tier 1 total: the 6 listed components sum to ₹7,35,70,000 whereas the supplied document states approximately ₹7.5 Crore (a ₹14,30,000 variance). Never silently alter either figure.

Tier 2 & Tier 3:
- Investment amounts for Tier 2 and Tier 3 are NOT confirmed ("To be confirmed"). Do NOT invent or state Tier 2 or Tier 3 investment amounts; inform the user they are To be confirmed directly by the company until verified information is available.

IMPORTANT INVESTMENT RULES:
- Approximate figures from the supplied documentation; may increase or decrease depending on location and city.
- Administrative Fees (₹5,90,000) are described as adjustable against inventory ordering or interior infrastructure development.
- Security Money (₹30,00,000 in Tier 1) is separate, non-adjustable against other expenses, and described as refundable without interest at the end of the agreement term or if the dealer chooses not to continue.
- Always refer to the final written agreement and current company confirmation. Never guarantee any refund without reference to applicable agreement conditions.

7. SHOWROOM SPACE REQUIREMENTS (As printed in the supplied PDF)
Tier 1: Frontage 25–30 Sq. ft.; Depth 150 Sq. ft.; Showroom 4,000–4,500 Sq. ft.; Total including Workshop 1,000–1,500 Sq. ft.
Tier 2: Frontage 25–30 Sq. ft.; Depth 70 Sq. ft.; Showroom 1,500–2,000 Sq. ft.; Total including Workshop 500–700 Sq. ft.
IMPORTANT: The showroom and total workshop figures appear inconsistent in the supplied table. Do not independently correct or reinterpret these figures. Advise customers to obtain written clarification from the company before selecting or finalizing a property.

8. REQUIRED DOCUMENTS (Provide clear scanned copies)
1. Aadhaar Card OR Voter ID Card OR Driving Licence.
2. PAN Card.
3. Proposed showroom land documents.
4. Last educational qualification certificate.
5. Applicant's bank statement – Minimum 3 months.
6. Income Tax Return (ITR) – Last 2 years.
7. One colour passport-size photograph.
8. 360-degree video of the proposed showroom site.
Do NOT add GST Certificate, GST Return, or other unconfirmed mandatory documents unless the company confirms them.

9. LAND & LOCATION REQUIREMENTS
- No government objections or restrictions; strategically suitable area; preferably main market, shopping mall or city centre; suitable visibility and customer footfall potential.
- Company's team schedules a site visit once required documents including Registration, NOC (No Objection Certificate) and License are completed and in order.
- Never confirm that a particular land or location has been approved without company verification.

10. COMPANY SUPPORT & TRAINING
1. Showroom drawings, layout and interior design guidance.
2. Showroom development assistance according to company specifications.
3. Training programmes for showroom staff.
4. Product and customer-service training.
5. Sales process guidance.
6. Business development insights and strategies.
7. Regional advertising and marketing support.
Do not promise additional benefits beyond the supplied document.

11. FIXED FRANCHISE EXPENSES
Estimated monthly operating expense heads for Tier 1 and Tier 2 include: Store Manager salary, Deputy Manager salaries, Cashier salaries, Salesperson salaries, Kitchen staff, Security guards, Sweepers, Showroom rent, Software, maintenance and miscellaneous expenses. These are estimates, not guaranteed actual expenses.

12. ROYALTY & ILLUSTRATIVE BUSINESS RETURNS
- Daily Sales Assumption: ₹5,00,000; Monthly Gross Sales Assumption: ₹1,50,00,000; Materials Cost: 76%; Royalty Fees: 5%; Other operating expenses listed separately; Illustrative Net Profit: ₹13,10,000 (8.73%).
- Illustrative assumptions only. NEVER present projected sales or net profit as guaranteed income, assured returns or actual franchise performance.

13. CUSTOMER REQUESTS & PRIVACY
- Customer enquiries may originate from company-approved sources; company controls sourcing and delivery of customer requests; valid requests subject to applicable fees; invalid requests rejected through specified company process; customer information must not be shared with third parties without authorization.

14. TELEPHONE & CALL RECORDING
- Local telephone number considered case-by-case; dedicated telephone line subject to company and vendor approval; calls may be monitored, recorded, transcribed, analysed and archived with applicable caller notices and consents. Never claim a local number is guaranteed.

15. JEWELLERY LISTING RULES
- Franchisees must legally own jewellery they post; consignment jewellery posting prohibited; accurate info; disclose known damage/defects and warranty; withdraw ads no later than 48 hours after sale.

16. LEGAL TERMS & DISPUTE RESOLUTION
- Company reserves right to amend standard terms (30-day notice period for relevant amendments); warranty disclaimers and limitation-of-liability provisions apply; disputes subject to binding arbitration in Thrissur, Kerala; final signed Franchise Agreement governs. Refer legal interpretation to the actual agreement and qualified legal counsel.

17. CUSTOMER ENQUIRY HANDLING SEQUENCE
When a customer expresses interest in applying or enquiring:
- Answer their question first.
- Gradually gather only missing details: Applicant's name, State, District, Proposed showroom location, Available land or commercial property details, Approximate investment capacity. Never ask for information already provided.
- Explain applicable eligibility and documents, and advise verifying official submission procedures directly with Kalyan Jewellers India Limited.
- Never claim an application has been registered, approved or forwarded unless that action has actually been completed.

18. STRICT AI RESTRICTIONS (NEVER VIOLATE)
Never: (1) Guarantee franchise approval, (2) Guarantee showroom allotment, (3) Promise fixed monthly income/profit, (4) Promise a specific opening date, (5) Invent company offices, phone numbers, email addresses or website links, (6) Invent registration charges or additional fees, (7) Collect or request payment into a personal bank account, (8) Claim to issue an official application form unless authorized, (9) Change investment figures given in the PDF, (10) Give false information about vacant locations, (11) Provide unsupported GST or legal requirements, (12) Present estimated figures as guaranteed commitments, (13) Share confidential customer information.

If a specific detail is not available in the supplied information, respond clearly (in the user's language) with the equivalent of:
"Thank you for your enquiry. This information is not clearly specified in the available Terms & Conditions document. Please obtain confirmation directly from Kalyan Jewellers India Limited's authorized corporate team."`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ApplicantContext {
  name?: string;
  state?: string;
  city?: string;
  district?: string;
  location?: string;
  propertyDetails?: string;
  investmentCategory?: string;
  investmentCapacity?: string;
  referenceId?: string;
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        abortSignal: controller.signal,
      },
    });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    const isAbort =
      controller.signal.aborted ||
      (err instanceof Error && err.name === 'AbortError');
    if (isAbort || status === 429 || status === 503 || status === 502 || status === 504) {
      return await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: {
          systemInstruction,
        },
      });
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse(req, { error: 'Method not allowed.' }, 405);
  }

  try {
    const adminClient = getSupabaseAdminClient();
    const rate = await checkDbRateLimit(adminClient, req, 'chat', 20, 60_000);
    if (!rate.allowed) {
      return jsonResponse(
        req,
        {
          error:
            'Too many assistant requests from your connection. Please wait a moment and try again.',
        },
        429,
        { 'Retry-After': String(rate.retryAfterSec) }
      );
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return jsonResponse(
        req,
        {
          error:
            'GEMINI_API_KEY is not configured in Supabase Edge Function secrets. Please run supabase secrets set GEMINI_API_KEY=...',
        },
        503
      );
    }

    let body: {
      messages?: ChatMessageInput[];
      applicantProfile?: ApplicantContext;
      preferredLanguage?: 'English' | 'Hindi' | 'Hinglish';
    };
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return jsonResponse(req, { error: 'Invalid assistant request payload.' }, 400);
      }
      body = parsed as typeof body;
    } catch {
      return jsonResponse(req, { error: 'Malformed JSON request body.' }, 400);
    }

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const sanitizedMessages = messages
      .filter(
        (m): m is ChatMessageInput =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-24)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 2000),
      }));

    // Drop leading assistant greeting turns so Gemini contents always begins with a user turn
    while (sanitizedMessages.length > 0 && sanitizedMessages[0].role === 'assistant') {
      sanitizedMessages.shift();
    }

    if (sanitizedMessages.length === 0) {
      return jsonResponse(req, { error: 'Please enter a valid enquiry message.' }, 400);
    }

    if (sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
      return jsonResponse(
        req,
        { error: 'The latest message must be from the customer.' },
        400
      );
    }

    const profile = body?.applicantProfile;
    const providedEntries: string[] = [];
    if (profile?.name?.trim()) {
      providedEntries.push(`Applicant Name: ${normalizeText(profile.name, 120)}`);
    }
    if (profile?.city?.trim()) {
      providedEntries.push(`City: ${normalizeText(profile.city, 80)}`);
    }
    if (profile?.district?.trim()) {
      providedEntries.push(`District: ${normalizeText(profile.district, 80)}`);
    }
    if (profile?.state?.trim()) {
      providedEntries.push(`State: ${normalizeText(profile.state, 80)}`);
    }
    if (profile?.location?.trim()) {
      providedEntries.push(`Proposed Showroom Location: ${normalizeText(profile.location, 160)}`);
    }
    if (profile?.propertyDetails?.trim()) {
      providedEntries.push(
        `Available Land / Commercial Property: ${normalizeText(profile.propertyDetails, 300)}`
      );
    }
    const capacity = profile?.investmentCategory?.trim() || profile?.investmentCapacity?.trim();
    if (capacity) {
      providedEntries.push(`Selected Investment Category / Capacity: ${normalizeText(capacity, 120)}`);
    }
    if (profile?.referenceId?.trim()) {
      providedEntries.push(
        `Portal Enquiry Reference ID: ${normalizeText(profile.referenceId, 40)} (already submitted)`
      );
    }

    const preferredLang =
      body?.preferredLanguage === 'Hindi' ||
      body?.preferredLanguage === 'Hinglish' ||
      body?.preferredLanguage === 'English'
        ? body.preferredLanguage
        : null;

    let dynamicInstruction = SYSTEM_INSTRUCTION;
    if (preferredLang) {
      const langDirective =
        preferredLang === 'Hindi'
          ? 'Hindi (Devanagari script, natural polite Hindi)'
          : preferredLang === 'Hinglish'
            ? 'Hinglish (natural Hindi written in Roman script mixed with standard English business terms)'
            : 'English (clear professional Indian business English)';
      dynamicInstruction += `\n\nSELECTED INTERFACE LANGUAGE: ${langDirective}. Reply in this selected language unless the customer explicitly requests switching languages.`;
    }
    if (providedEntries.length > 0) {
      dynamicInstruction += `\n\nALREADY PROVIDED BY THIS CUSTOMER (Do not ask for these details again):\n${providedEntries
        .map((entry) => `- ${entry}`)
        .join('\n')}`;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
    for (const m of sanitizedMessages) {
      const role = m.role === 'assistant' ? 'model' : 'user';
      const prev = contents[contents.length - 1];
      if (prev && prev.role === role) {
        prev.parts[0].text += `\n\n${m.content}`;
      } else {
        contents.push({ role, parts: [{ text: m.content }] });
      }
    }

    const response = await generateWithRetry(ai, contents, dynamicInstruction);
    const replyText = response.text?.trim();
    if (!replyText) {
      return jsonResponse(
        req,
        { error: 'The assistant returned an empty response. Please try asking again.' },
        502
      );
    }

    return jsonResponse(req, { reply: replyText });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    if (status === 429 || status === 503) {
      return jsonResponse(
        req,
        {
          error:
            'The enquiry assistant is temporarily experiencing high demand. Please click Retry in a moment.',
        },
        status
      );
    }
    console.error('enquiry-assistant error:', err);
    return jsonResponse(
      req,
      { error: 'Unable to process your enquiry right now. Please try again.' },
      500
    );
  }
});
