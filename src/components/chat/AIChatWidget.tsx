import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  Building2,
  ExternalLink,
  Globe,
  Loader2,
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
import { getSafeExternalUrl } from '../../utils/analytics';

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
  text: 'Hello! Welcome to Property Group Buying.\n\nI can help you explore property investments, understand group buying, compare properties, check available opportunities, and answer your real estate questions.\n\nWhat are you looking for today?',
  timestamp: 'Just now',
};

const QUICK_PROMPTS = [
  'How does 3–7 buyer group buying work?',
  'Compare Noida Sector 150 & Sector 94 listings',
  'Latest UP-RERA & Noida Expressway updates',
  'What does the ₹1,000 membership cover?',
];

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
  const { openEnquiryModal } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>(loadInitialMessages);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'advisor' | 'quick'>('advisor');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
            'Unable to receive a response from the AI assistant. Please try again.'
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
      setErrorText('Network error while contacting the AI assistant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleClear = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorText('');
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
          aria-label="Property Group Buying AI Assistant"
          className="glass-surface fixed bottom-[4.75rem] right-3 left-3 sm:left-auto sm:right-20 md:bottom-6 z-50 flex h-[70vh] max-h-[580px] sm:w-[415px] flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#21165C] via-[#35208F] to-[#5635C6] px-4 py-3 text-white border-b border-white/15">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6DFFF]/40 bg-[#21165C] text-[#E6DFFF]">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-xs sm:text-[13px] font-semibold leading-tight text-white truncate">
                  Property Group Buying AI Assistant
                </h2>
                <p className="text-[11px] text-[#E6DFFF]/90 truncate">
                  Property Inventory + Google Search Grounded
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
                aria-label="Close AI Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F8F7FF]/60">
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
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div
                    className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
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
                  <Bot className="h-3.5 w-3.5" />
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

          {/* Lead Conversion Bar inside AI Chat */}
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
                  heading: 'AI Chat Advisory Callback',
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
              aria-label="Message Property Group Buying AI Assistant"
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
