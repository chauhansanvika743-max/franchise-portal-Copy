import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
} from 'lucide-react';
import { QUICK_QUESTIONS } from '../data/franchiseKnowledge';
import { trackEvent } from '../utils/analytics';
import {
  getEdgeFunctionUrl,
  getSupabaseAnonHeaders,
  isSupabaseConfigured,
} from '../lib/supabase';

type LanguageOption = 'English' | 'Hindi' | 'Hinglish';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantApplicantContext {
  name?: string;
  city?: string;
  state?: string;
  location?: string;
  investmentCategory?: string;
  investmentCapacity?: string;
  propertyDetails?: string;
  referenceId?: string;
}

interface EnquiryAssistantProps {
  applicantContext: AssistantApplicantContext;
  onJumpToEnquiryForm: () => void;
}

const INITIAL_GREETING: Record<LanguageOption, string> = {
  English:
    'Hello! Welcome to Kalyan Jewellers Franchise Enquiry.\n\nThank you for your interest in the Kalyan Jewellers Franchise Model. I can assist you with franchise eligibility, investment, showroom requirements, required documents and application-related information.\n\nHow may I assist you?',
  Hindi:
    'नमस्ते! कल्याण ज्वैलर्स फ्रेंचाइजी इन्क्वायरी में आपका स्वागत है।\n\nकल्याण ज्वैलर्स फ्रेंचाइजी मॉडल में रुचि दिखाने के लिए धन्यवाद। मैं आपको पात्रता मानदंड, शुरुआती निवेश, शोरूम स्थान, आवश्यक दस्तावेजों और आवेदन संबंधी जानकारी में सहायता कर सकता हूँ।\n\nमैं आपकी किस प्रकार सहायता कर सकता हूँ?',
  Hinglish:
    'Hello! Kalyan Jewellers Franchise Enquiry mein aapka swagat hai.\n\nKalyan Jewellers Franchise Model mein interest dikhane ke liye dhanyavaad. Main aapko eligibility, investment, showroom space, required documents aur process se judi jankari dene mein madad kar sakta hoon.\n\nBatayein, main aapki kaise madad kar sakta hoon?',
};

const EMPTY_INPUT_ERROR: Record<LanguageOption, string> = {
  English: 'Please enter a question or greeting (for example, "Hi" or "Tier 1 investment") before sending.',
  Hindi: 'कृपया भेजने से पहले अपना प्रश्न या अभिवादन (जैसे "नमस्ते" या "टियर 1 निवेश") लिखें।',
  Hinglish: 'Kripya send karne se pehle apna sawal ya greeting (jaise "Namaste" ya "Tier 1 investment") likhein.',
};

const LOADING_STATUS_TEXT: Record<LanguageOption, string> = {
  English: 'Checking the Terms & Conditions...',
  Hindi: 'नियम एवं शर्तें जांची जा रही हैं...',
  Hinglish: 'Terms & Conditions check kiye ja rahe hain...',
};

const CHAT_STORAGE_KEY = 'kj_franchise_chat_history_v1';
const MAX_INPUT_LENGTH = 2000;
const REQUEST_TIMEOUT_MS = 25000;

interface AssistantApiPayload {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  applicantProfile: AssistantApplicantContext;
  preferredLanguage: LanguageOption;
}

async function fetchAssistantEndpoint(
  url: string,
  headers: Record<string, string>,
  payload: AssistantApiPayload
): Promise<{ status: number; reply?: string; error?: string }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    let data: { reply?: string; error?: string } = {};
    try {
      data = (await res.json()) as { reply?: string; error?: string };
    } catch {
      // Non-JSON response (e.g. HTML 404/502 gateway page)
    }

    return {
      status: res.status,
      reply: data.reply,
      error: data.error,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#14110F]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedLines(text: string): React.ReactNode {
  const blocks = text.split(/\n{2,}/);
  return blocks.map((block, bIdx) => {
    const trimmedBlock = block.trim();
    const lines = block.split('\n');
    if (/^#{1,4}\s+/.test(trimmedBlock) && lines.length === 1) {
      const headingText = trimmedBlock.replace(/^#{1,4}\s+/, '');
      return (
        <p key={bIdx} className="mt-3 text-sm font-semibold text-[#14110F] first:mt-0">
          {renderInlineBold(headingText)}
        </p>
      );
    }
    const isList = lines.every((l) => /^(\d+\.|-|\*)\s+/.test(l.trim()));
    if (isList) {
      return (
        <ul key={bIdx} className="mt-2 space-y-1.5 pl-4 first:mt-0">
          {lines.map((line, lIdx) => {
            const clean = line.trim().replace(/^(\d+\.|-|\*)\s+/, '');
            return (
              <li key={lIdx} className="list-disc leading-relaxed">
                {renderInlineBold(clean)}
              </li>
            );
          })}
        </ul>
      );
    }
    return (
      <p key={bIdx} className="mt-2.5 leading-relaxed first:mt-0 whitespace-pre-line">
        {renderInlineBold(block)}
      </p>
    );
  });
}

export const EnquiryAssistant: React.FC<EnquiryAssistantProps> = ({
  applicantContext,
  onJumpToEnquiryForm,
}) => {
  const [language, setLanguage] = useState<LanguageOption>('English');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [{ id: 'welcome', role: 'assistant', content: INITIAL_GREETING.English }];
  });

  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage error
    }
  }, [messages]);

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isLoading, errorMsg]);

  const handleLanguageChange = (nextLang: LanguageOption) => {
    setLanguage(nextLang);
    setValidationError(null);
    trackEvent('assistant_language_change', { language: nextLang });
    if (messages.length === 1 && messages[0].id === 'welcome') {
      setMessages([{ id: 'welcome', role: 'assistant', content: INITIAL_GREETING[nextLang] }]);
    }
  };

  const executeChatRequest = async (
    conversation: ChatMessage[],
    requestedLanguage: LanguageOption
  ) => {
    setIsLoading(true);
    setErrorMsg(null);
    hasInteractedRef.current = true;

    const payload: AssistantApiPayload = {
      messages: conversation.map((m) => ({ role: m.role, content: m.content })),
      applicantProfile: applicantContext,
      preferredLanguage: requestedLanguage,
    };

    try {
      let result: { status: number; reply?: string; error?: string } | null = null;
      let edgeError: unknown = null;

      if (isSupabaseConfigured) {
        try {
          const edgeRes = await fetchAssistantEndpoint(
            getEdgeFunctionUrl('enquiry-assistant'),
            getSupabaseAnonHeaders(),
            payload
          );

          if (edgeRes.status >= 200 && edgeRes.status < 300 && edgeRes.reply) {
            result = edgeRes;
          } else if (edgeRes.status === 400 || edgeRes.status === 429) {
            result = edgeRes;
          } else {
            // Edge Function returned 403/404 (not deployed or CORS) or 5xx; fall back to /api/chat
            edgeError = new Error(
              edgeRes.error || `Edge assistant unavailable (status ${edgeRes.status}).`
            );
          }
        } catch (err: unknown) {
          edgeError = err;
        }
      }

      if (!result) {
        try {
          result = await fetchAssistantEndpoint(
            '/api/chat',
            { 'Content-Type': 'application/json' },
            payload
          );
        } catch (fallbackErr: unknown) {
          if (fallbackErr instanceof Error && fallbackErr.name === 'AbortError') {
            throw new Error(
              'The assistant timed out while preparing a response. Please tap Retry.'
            );
          }
          if (edgeError instanceof Error && edgeError.name === 'AbortError') {
            throw new Error(
              'The assistant timed out while preparing a response. Please tap Retry.'
            );
          }
          if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            throw new Error(
              'You appear to be offline. Please reconnect to the internet and tap Retry.'
            );
          }
          const rawFallbackMsg = fallbackErr instanceof Error ? fallbackErr.message : '';
          if (
            /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(
              rawFallbackMsg
            )
          ) {
            throw new Error(
              'Network error: Unable to reach the enquiry assistant service right now. Please check your connection and tap Retry.'
            );
          }
          throw fallbackErr;
        }
      }

      if (result.status < 200 || result.status >= 300 || !result.reply) {
        throw new Error(
          result.error || 'Unable to get a response from the enquiry assistant.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: result.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message.trim() : '';
      const msg =
        /failed to fetch|load failed|networkerror|network request failed|fetch failed/i.test(
          rawMsg
        )
          ? 'Network error: Unable to contact the assistant. Please verify your internet connection and tap Retry.'
          : rawMsg || 'Network error while contacting the assistant. Please try again.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (textToSend: string, clearField = false) => {
    if (isLoading) return;

    const trimmed = textToSend.trim().slice(0, MAX_INPUT_LENGTH);
    if (!trimmed) {
      setValidationError(EMPTY_INPUT_ERROR[language]);
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    trackEvent('assistant_question', { language });
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (clearField) {
      setInput('');
    }
    await executeChatRequest(nextMessages, language);
  };

  const handleRetryLast = async () => {
    if (isLoading || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.role !== 'user') return;
    await executeChatRequest(messages, language);
  };

  const handleResetChat = () => {
    hasInteractedRef.current = false;
    setErrorMsg(null);
    setValidationError(null);
    setInput('');
    setMessages([{ id: 'welcome', role: 'assistant', content: INITIAL_GREETING[language] }]);
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const normalizedPropertyDetails =
    applicantContext.propertyDetails &&
    applicantContext.propertyDetails.replace(/[()\s]/g, '').length > 0
      ? applicantContext.propertyDetails
      : undefined;

  const hasContext = Boolean(
    applicantContext.name ||
      applicantContext.city ||
      applicantContext.state ||
      applicantContext.location ||
      applicantContext.investmentCategory ||
      applicantContext.investmentCapacity ||
      normalizedPropertyDetails ||
      applicantContext.referenceId
  );

  return (
    <section id="assistant" className="border-b border-[#E6DFD1] bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#8A6522]">
              AI Customer Enquiry Assistant
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#14110F] sm:text-4xl text-balance">
              Ask Questions in English, Hindi, or Hinglish
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#575049]">
              Answers strictly reflect the supplied Kalyan Jewellers Franchise Terms &amp;
              Conditions without inventing external commitments, phone numbers, or guarantees.
            </p>
          </div>

          <div
            role="group"
            aria-label="Preferred prompt language"
            className="inline-flex flex-wrap items-center gap-2 self-start rounded-xl border border-[#E6DFD1] bg-white p-1.5"
          >
            {(['English', 'Hindi', 'Hinglish'] as LanguageOption[]).map((lang) => (
              <button
                key={lang}
                type="button"
                aria-pressed={language === lang}
                onClick={() => handleLanguageChange(lang)}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-[#14110F] text-[#D4AF63]'
                    : 'text-[#4A433D] hover:bg-[#FAF8F5] hover:text-[#14110F]'
                }`}
              >
                {lang === 'Hindi' ? 'हिंदी' : lang}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Chat Workspace */}
          <div className="lg:col-span-8">
            <div className="flex min-h-[480px] h-[72vh] max-h-[640px] sm:h-[620px] flex-col overflow-hidden rounded-xl border border-[#E6DFD1] bg-white">
              {/* Chat Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2D2621] bg-[#14110F] px-4 py-3.5 sm:px-5 sm:py-4 text-white">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">
                    Franchise Enquiry Desk
                  </h3>
                  <p className="text-xs text-[#B8AEA2]">
                    Informational AI assistant · {language === 'Hindi' ? 'हिंदी' : language} mode
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetChat}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#3A312B] bg-[#1E1A17] px-3.5 py-2 text-xs font-medium text-[#E5DEC9] whitespace-nowrap shrink-0 hover:border-[#D4AF63] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Chat</span>
                </button>
              </div>

              {/* Quick Question Strip */}
              <div className="flex flex-wrap items-center gap-2 border-b border-[#E6DFD1] bg-[#FAF8F5] px-4 py-3 sm:px-5">
                {QUICK_QUESTIONS[language].map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(q.prompt, false)}
                    className="min-h-[38px] rounded-md border border-[#E6DFD1] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#3A342F] transition-colors hover:border-[#8A6522] hover:text-[#14110F] disabled:opacity-50 cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>

              {/* Messages */}
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 space-y-5"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <span className="mb-1 text-[11px] font-medium text-[#6E655E]">
                      {msg.role === 'user' ? 'Your Enquiry' : 'Enquiry Assistant'}
                    </span>

                    <div
                      className={`max-w-[92%] sm:max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                        msg.role === 'user'
                          ? 'bg-[#14110F] text-white'
                          : 'border border-[#E6DFD1] bg-[#FAF8F5] text-[#2A2521]'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div>{renderFormattedLines(msg.content)}</div>
                      )}
                    </div>

                    {msg.role === 'assistant' && msg.id !== 'welcome' && (
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg.id, msg.content)}
                        className="mt-1.5 inline-flex min-h-[28px] items-center gap-1 text-[11px] font-medium text-[#6E655E] hover:text-[#14110F] cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#8A6522]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy reply</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex flex-col items-start" role="status" aria-live="polite">
                    <span className="mb-1 text-[11px] font-medium text-[#6E655E]">
                      Enquiry Assistant
                    </span>
                    <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#E6DFD1] bg-[#FAF8F5] px-4 py-3 text-sm text-[#575049]">
                      <Loader2
                        className="h-4 w-4 animate-spin text-[#8A6522] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{LOADING_STATUS_TEXT[language]}</span>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#7C1D26]/35 bg-[#7C1D26]/5 px-4 py-3 text-xs text-[#7C1D26]"
                  >
                    <span className="min-w-0 flex-1 leading-relaxed">{errorMsg}</span>
                    {messages[messages.length - 1]?.role === 'user' && (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void handleRetryLast()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#7C1D26]/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7C1D26] hover:bg-[#FAF8F5] disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input, true);
                }}
                className="border-t border-[#E6DFD1] bg-white px-4 py-3.5 sm:px-5 sm:py-4"
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <label htmlFor="enquiry-chat-input" className="sr-only">
                    Ask a franchise enquiry question
                  </label>
                  <input
                    ref={inputRef}
                    id="enquiry-chat-input"
                    type="text"
                    maxLength={MAX_INPUT_LENGTH}
                    value={input}
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={validationError ? 'enquiry-chat-validation' : undefined}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={
                      language === 'Hindi'
                        ? 'निवेश, पात्रता, स्थान या दस्तावेज़ के बारे में पूछें...'
                        : language === 'Hinglish'
                          ? 'Investment, eligibility, showroom space ya documents ke baare mein poochein...'
                          : 'Ask about investment tiers, eligibility, space, documents, or terms...'
                    }
                    className={`min-h-[44px] min-w-0 flex-1 rounded-lg border px-3.5 py-2 text-sm text-[#14110F] placeholder:text-[#8A8076] focus:bg-white focus:outline-none sm:px-4 ${
                      validationError
                        ? 'border-[#7C1D26] bg-[#7C1D26]/5 focus:border-[#7C1D26]'
                        : 'border-[#D8CFC0] bg-[#FAF8F5] focus:border-[#8A6522]'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D4AF63] px-4 py-2.5 text-sm font-semibold text-[#14110F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E0BE78] disabled:opacity-55 cursor-pointer sm:px-5"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending</span>
                      </>
                    ) : (
                      <>
                        <span>Send</span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>

                {validationError && (
                  <p
                    id="enquiry-chat-validation"
                    role="alert"
                    className="mt-2 text-xs font-medium text-[#7C1D26]"
                  >
                    {validationError}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Context & Guidance Sidebar */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-xl border border-[#E6DFD1] bg-white p-6">
              <h3 className="font-display text-2xl font-semibold text-[#14110F]">
                Enquiry Context
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#575049]">
                Details entered in the Franchise Enquiry Form below are shared automatically with
                the assistant so you are never asked twice.
              </p>

              {hasContext ? (
                <dl className="mt-5 divide-y divide-[#E6DFD1]/80 text-sm">
                  {applicantContext.referenceId && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Portal Reference</dt>
                      <dd className="mt-0.5 font-mono text-xs font-semibold text-[#8A6522] tabular-nums">
                        {applicantContext.referenceId}
                      </dd>
                    </div>
                  )}
                  {applicantContext.name && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Applicant</dt>
                      <dd className="mt-0.5 font-medium text-[#14110F]">
                        {applicantContext.name}
                      </dd>
                    </div>
                  )}
                  {(applicantContext.city || applicantContext.state) && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Proposed Market</dt>
                      <dd className="mt-0.5 font-medium text-[#14110F]">
                        {[applicantContext.city, applicantContext.state].filter(Boolean).join(', ')}
                      </dd>
                    </div>
                  )}
                  {applicantContext.location && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Property Location</dt>
                      <dd className="mt-0.5 font-medium text-[#14110F]">
                        {applicantContext.location}
                      </dd>
                    </div>
                  )}
                  {applicantContext.investmentCategory && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Investment Tier</dt>
                      <dd className="mt-0.5 font-medium text-[#14110F]">
                        {applicantContext.investmentCategory}
                      </dd>
                    </div>
                  )}
                  {applicantContext.investmentCapacity && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Investment Capacity</dt>
                      <dd className="mt-0.5 font-medium text-[#14110F]">
                        {applicantContext.investmentCapacity}
                      </dd>
                    </div>
                  )}
                  {normalizedPropertyDetails && (
                    <div className="py-2.5">
                      <dt className="text-xs text-[#6E655E]">Showroom &amp; Property</dt>
                      <dd className="mt-0.5 text-xs font-medium leading-relaxed text-[#14110F]">
                        {normalizedPropertyDetails}
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="mt-5 rounded-lg border border-[#E6DFD1] bg-[#FAF8F5] p-4 text-xs leading-relaxed text-[#575049]">
                  No applicant profile saved yet. Complete the Franchise Enquiry Form below to
                  record your preliminary enquiry and pre-fill your context here.
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  trackEvent('cta_click', { target: 'apply_now', placement: 'assistant_panel' });
                  onJumpToEnquiryForm();
                }}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#14110F] px-4 py-2 text-xs font-semibold tracking-wide text-[#D4AF63] whitespace-nowrap transition-colors hover:bg-[#2A2521] cursor-pointer"
              >
                <span>{hasContext ? 'View or Update Enquiry Form' : 'APPLY NOW'}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-[#2D2621] bg-[#14110F] p-6 text-white">
              <h3 className="font-display text-xl font-semibold text-[#D4AF63]">
                Assistant Policy Notice
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#D8CFC0]">
                <li>• Answers follow only the approved Terms &amp; Conditions document.</li>
                <li>• Does not guarantee eligibility, showroom allotment, or monthly profits.</li>
                <li>• Site visits occur only after Registration, NOC, and License formalities.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
