import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  ChevronDown,
  Compass,
  ExternalLink,
  Globe,
  Loader2,
  MessageCircle,
  PhoneCall,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { getSafeExternalUrl, trackConversionEvent } from '../../utils/analytics';
import { SAMPLE_PROPERTIES } from '../../data/propertiesData';
import { getWhatsAppEnquiryUrl } from '../../config/siteConfig';

export interface GroundingSource {
  title: string;
  uri: string;
  domain: string;
}

export interface MatchedListing {
  id: string;
  name: string;
  slug: string;
  location: string;
  city: string;
  categoryLabel: string;
  startingPriceLabel: string;
  availableInventory: string;
  groupSize: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  retrievedAt?: string;
  modelUsed?: string;
  matchedListings?: MatchedListing[];
  groundingSources?: GroundingSource[];
}

const STORAGE_KEY = 'pgb_ai_chat_history_v2';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Welcome to Smart Property Assistant.\n\nUse the Quick Property Finder above to select your Preferred Location (Noida, Greater Noida, Yamuna Expressway, or Delhi), Property Type, and Budget—or ask me any question about group buying, RERA verification, or active projects.',
  timestamp: 'Just now',
};

const QUICK_PROMPTS = [
  'How does 3–7 buyer group buying work?',
  'Compare Noida Sector 150 & Sector 94 listings',
  'Latest UP-RERA & Yamuna Expressway updates',
  'What does the ₹1,100 membership cover?',
];

const LOCATION_OPTIONS = ['Any', 'Noida', 'Greater Noida', 'Yamuna Expressway', 'Delhi'] as const;
const TYPE_OPTIONS = ['Any', '3 BHK', '4 BHK', '5 BHK', 'Duplex'] as const;
const BUDGET_OPTIONS = ['Any', 'Under ₹2 Cr', '₹2–5 Cr', '₹5–10 Cr', '₹10 Cr+'] as const;

function loadInitialMessages(): ChatMessage[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(-30) as ChatMessage[];
    }
  } catch {
    // Ignore storage read issues
  }
  return [WELCOME_MESSAGE];
}

export function AIChatWidget({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { openEnquiryModal, properties } = useAppContext();
  const catalog = properties.length > 0 ? properties : SAMPLE_PROPERTIES;
  const [messages, setMessages] = useState<ChatMessage[]>(loadInitialMessages);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'advisor' | 'quick'>('advisor');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

  // Guided Smart Property Finder state
  const [finderOpen, setFinderOpen] = useState(true);
  const [prefLocation, setPrefLocation] = useState<string>('Any');
  const [prefType, setPrefType] = useState<string>('Any');
  const [prefBudget, setPrefBudget] = useState<string>('Any');

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const guidedMatches = useMemo(() => {
    return catalog.filter((p) => {
      if (prefLocation !== 'Any' && p.city !== prefLocation) return false;
      if (prefType !== 'Any') {
        const hasConfig = p.configurations.some((c) =>
          c.toLowerCase().includes(prefType.toLowerCase())
        );
        if (!hasConfig && !p.propertyType.toLowerCase().includes(prefType.toLowerCase())) {
          return false;
        }
      }
      if (prefBudget === 'Under ₹2 Cr' && p.startingPriceCr >= 2) return false;
      if (prefBudget === '₹2–5 Cr' && (p.startingPriceCr < 2 || p.startingPriceCr > 5)) return false;
      if (prefBudget === '₹5–10 Cr' && (p.startingPriceCr <= 5 || p.startingPriceCr > 10)) return false;
      if (prefBudget === '₹10 Cr+' && p.startingPriceCr <= 10) return false;
      return true;
    }).slice(0, 3);
  }, [catalog, prefLocation, prefType, prefBudget]);

  const guidedSummaryLabel = useMemo(() => {
    const parts = [
      prefLocation !== 'Any' ? prefLocation : 'Noida / Greater Noida / Delhi',
      prefType !== 'Any' ? prefType : 'Residential Apartment',
      prefBudget !== 'Any' ? prefBudget : 'Flexible Budget',
    ];
    if (guidedMatches[0]) {
      parts.push(`Top Match: ${guidedMatches[0].name} (${guidedMatches[0].startingPriceLabel})`);
    }
    return parts.join(' · ');
  }, [prefLocation, prefType, prefBudget, guidedMatches]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage write issues
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 140);
    }
  }, [isOpen, messages.length, loading]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const sendMessage = async (rawPrompt: string) => {
    const text = rawPrompt.trim();
    if (!text || loading) return;

    setErrorText('');
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyForApi,
          mode,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        model?: string;
        retrievedAt?: string;
        matchedListings?: MatchedListing[];
        groundingSources?: GroundingSource[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorText(
          data.error ||
            'Unable to receive a response from the Smart Property Assistant. Please try again.'
        );
        return;
      }

      const botMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        retrievedAt: data.retrievedAt,
        modelUsed: data.model,
        matchedListings: Array.isArray(data.matchedListings) ? data.matchedListings : undefined,
        groundingSources: Array.isArray(data.groundingSources) ? data.groundingSources : undefined,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setErrorText('Network error while contacting the Smart Property Assistant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAskGuidedMatch = () => {
    const prompt = `I am looking for ${prefType === 'Any' ? 'a residential home' : prefType} in ${
      prefLocation === 'Any' ? 'Noida, Greater Noida, Yamuna Expressway, or Delhi' : prefLocation
    } with budget ${prefBudget === 'Any' ? 'flexible' : prefBudget}. Please recommend matching projects and group buying benefits.`;
    setFinderOpen(false);
    void sendMessage(prompt);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorText('');
    setFinderOpen(true);
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          role="dialog"
          aria-label="Smart Property Assistant"
          className="glass-surface fixed bottom-[5.25rem] left-2.5 right-2.5 sm:left-auto sm:right-24 md:bottom-6 z-50 flex h-[74vh] max-h-[610px] sm:w-[425px] flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#21165C] via-[#35208F] to-[#5635C6] px-4 py-3 text-white border-b border-white/15">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6DFFF]/45 bg-[#21165C] text-[#E6DFFF]">
                <Building2 className="h-4.5 w-4.5" />
                <Sparkles className="absolute -right-0.5 -top-0.5 h-3 w-3 text-[#C4B5FD]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-xs sm:text-[13px] font-semibold leading-tight text-white truncate">
                  Smart Property Assistant
                </h2>
                <p className="text-[10.5px] sm:text-[11px] text-[#E6DFFF]/90 truncate">
                  Guided Property Finder · Verified Listings &amp; Insights
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'advisor' ? 'quick' : 'advisor'))}
                title={
                  mode === 'advisor'
                    ? 'Standard Advisor — click for Quick mode'
                    : 'Quick mode — click for Standard Advisor'
                }
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                {mode === 'quick' ? (
                  <>
                    <Zap className="h-3 w-3 text-[#E6DFFF]" />
                    <span>Fast</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 text-[#E6DFFF]" />
                    <span>Advisor</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClear}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Smart Property Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Interactive Guided Property Finder Bar */}
          <div className="border-b border-[#EAE8F2] bg-white/90 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setFinderOpen((o) => !o)}
              aria-expanded={finderOpen}
              className="flex w-full items-center justify-between px-3.5 py-2 text-left text-[11px] font-bold text-[#35208F] hover:bg-[#F7F5FF] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#7048E8]" />
                <span>Quick Property Finder ({guidedMatches.length} Matches)</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#7048E8] transition-transform ${
                  finderOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {finderOpen && (
              <div className="px-3.5 pb-3 pt-1 space-y-2.5 bg-[#F8F7FF]/80">
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <label
                      htmlFor="assistant-loc"
                      className="block text-[9.5px] font-bold uppercase text-[#666579] mb-0.5"
                    >
                      Location
                    </label>
                    <select
                      id="assistant-loc"
                      value={prefLocation}
                      onChange={(e) => setPrefLocation(e.target.value)}
                      className="w-full rounded-lg border border-[#EAE8F2] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#21165C] focus:border-[#7048E8] focus:outline-none"
                    >
                      {LOCATION_OPTIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="assistant-type"
                      className="block text-[9.5px] font-bold uppercase text-[#666579] mb-0.5"
                    >
                      Property Type
                    </label>
                    <select
                      id="assistant-type"
                      value={prefType}
                      onChange={(e) => setPrefType(e.target.value)}
                      className="w-full rounded-lg border border-[#EAE8F2] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#21165C] focus:border-[#7048E8] focus:outline-none"
                    >
                      {TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="assistant-budget"
                      className="block text-[9.5px] font-bold uppercase text-[#666579] mb-0.5"
                    >
                      Budget
                    </label>
                    <select
                      id="assistant-budget"
                      value={prefBudget}
                      onChange={(e) => setPrefBudget(e.target.value)}
                      className="w-full rounded-lg border border-[#EAE8F2] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#21165C] focus:border-[#7048E8] focus:outline-none"
                    >
                      {BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Matching Listings Preview */}
                {guidedMatches.length > 0 ? (
                  <div className="space-y-1">
                    {guidedMatches.map((item) => (
                      <Link
                        key={item.id}
                        to={`/properties/${item.slug}`}
                        onClick={onClose}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#EAE8F2] bg-white px-2.5 py-1.5 text-[11px] hover:border-[#7048E8] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#21165C] truncate">{item.name}</div>
                          <div className="text-[10px] text-[#666579] truncate">
                            {item.location} · {item.propertyType}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#35208F] shrink-0">
                          {item.startingPriceLabel}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-[#EAE8F2] bg-white px-2.5 py-2 text-[11px] text-[#666579]">
                    No exact sample match for this filter. Ask the assistant or enquire on WhatsApp for custom inventory.
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAskGuidedMatch}
                    disabled={loading}
                    className="flex-1 rounded-lg bg-purple-gradient px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
                  >
                    Ask Assistant About Matches
                  </button>
                  <a
                    href={getWhatsAppEnquiryUrl(guidedSummaryLabel)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackConversionEvent('whatsapp_click', 'assistant_finder')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1DB954] whitespace-nowrap"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 bg-[#F8F7FF]/60">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? 'bg-[#7048E8] text-white'
                        : 'bg-[#F0EDFF] text-[#35208F] border border-[#E6DFFF]'
                    }`}
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                      isUser
                        ? 'rounded-tr-sm bg-purple-gradient text-white'
                        : 'rounded-tl-sm border border-[#EAE8F2] bg-white/95 text-[#17162B]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Website Property Database Matches */}
                    {msg.matchedListings && msg.matchedListings.length > 0 && (
                      <div className="mt-2.5 border-t border-[#EAE8F2] pt-2 space-y-1.5">
                        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#35208F]">
                          <Building2 className="h-3 w-3 text-[#7048E8]" />
                          <span>Website Property Database</span>
                        </div>
                        <div className="space-y-1">
                          {msg.matchedListings.map((item) => (
                            <Link
                              key={item.id}
                              to={`/properties/${item.slug}`}
                              onClick={onClose}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#EAE8F2] bg-[#F8F7FF] px-2.5 py-1.5 text-[11px] hover:border-[#7048E8] transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-[#21165C] truncate">
                                  {item.name}
                                </div>
                                <div className="text-[10px] text-[#666579] truncate">
                                  {item.location} · {item.groupSize}
                                </div>
                              </div>
                              <span className="font-mono font-bold text-[#35208F] shrink-0">
                                {item.startingPriceLabel}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Google Search Grounding Sources */}
                    {msg.groundingSources && msg.groundingSources.length > 0 && (
                      <div className="mt-2.5 border-t border-[#EAE8F2] pt-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-[#35208F]">
                          <span className="inline-flex items-center gap-1">
                            <Globe className="h-3 w-3 text-[#7048E8]" />
                            <span>Google Search Sources</span>
                          </span>
                          {msg.retrievedAt && (
                            <span className="font-normal normal-case text-[#85839A]">
                              Retrieved {new Date(msg.retrievedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.groundingSources.map((src) => {
                            const safeHref = getSafeExternalUrl(src.uri);
                            if (safeHref === '#') return null;
                            return (
                              <a
                                key={src.uri}
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex max-w-full items-center gap-1 rounded-lg border border-[#EAE8F2] bg-[#F7F5FF] px-2 py-1 text-[10px] font-medium text-[#35208F] hover:border-[#7048E8] hover:bg-[#F0EDFF]"
                              >
                                <span className="truncate max-w-[170px]">
                                  {src.title} ({src.domain})
                                </span>
                                <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div
                      className={`mt-1.5 text-[10px] ${
                        isUser ? 'text-white/70 text-right' : 'text-[#85839A]'
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F0EDFF] text-[#35208F]">
                  <Building2 className="h-3.5 w-3.5" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#EAE8F2] bg-white px-3.5 py-2.5 text-xs text-[#666579]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7048E8]" />
                  <span>Checking listings &amp; market info…</span>
                </div>
              </div>
            )}

            {errorText && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <span>{errorText}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Lead Conversion Bar inside Smart Property Assistant */}
          <div className="flex items-center justify-between gap-2 border-t border-[#EAE8F2] bg-[#F7F5FF]/90 px-3.5 py-2">
            <span className="text-[11px] font-medium text-[#666579] truncate">
              Want verified group pricing or a site visit?
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                openEnquiryModal({
                  type: 'callback',
                  heading: 'Smart Property Assistant Callback',
                });
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#21165C] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#35208F] cursor-pointer"
            >
              <PhoneCall className="h-3 w-3" />
              <span>Connect Advisor</span>
            </button>
          </div>

          {/* Starter Prompts when thread is new */}
          {messages.length <= 2 && !loading && (
            <div className="border-t border-[#EAE8F2] bg-white/95 px-3 py-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-lg border border-[#EAE8F2] bg-[#F7F5FF] px-2.5 py-1 text-[11px] font-medium text-[#35208F] hover:bg-[#35208F] hover:text-white transition-colors cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Message Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#EAE8F2] bg-white/95 p-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about properties, group buying, RERA..."
              aria-label="Message Smart Property Assistant"
              maxLength={2000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-[#EAE8F2] bg-[#F7F5FF] px-4 py-2 text-xs sm:text-sm text-[#17162B] placeholder:text-[#85839A] focus:border-[#7048E8] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-gradient text-white transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
