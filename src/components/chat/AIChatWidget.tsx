import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelUsed?: string;
}

const STORAGE_KEY = 'pgb_ai_chat_history_v1';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: 'Welcome to Property Group Buying. Ask me how our 3–7 buyer collective negotiation works, what our Master Plan Audit checks, or how to estimate your EMI.',
  timestamp: 'Just now',
};

const QUICK_PROMPTS = [
  'How does 3–7 buyer group buying work?',
  'What does your Master Plan Audit check?',
  'Estimate EMI on a ₹1.5 Cr loan',
  'Where is your New Delhi office?',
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
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorText(
          data.error ||
            'Unable to receive a response from the AI advisor. Please try again.'
        );
        return;
      }

      const botMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.model,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setErrorText('Network error while contacting the AI advisor. Please try again.');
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
          aria-label="Property Group Buying AI Advisor"
          className="fixed bottom-32 right-3 left-3 sm:left-auto sm:right-6 md:bottom-20 z-50 flex h-[66vh] max-h-[540px] sm:w-[395px] flex-col overflow-hidden rounded-2xl border border-[#073D2B]/20 bg-[#F7F6EF] shadow-[0_20px_50px_-12px_rgba(7,61,43,0.4)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#052F23] via-[#073D2B] to-[#0B5239] px-4 py-3 text-white border-b border-[#C7A45B]/30">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C7A45B]/70 bg-[#052F23] text-[#E8C56E]">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-sm font-semibold leading-tight text-white truncate">
                  Property AI Advisor
                </h2>
                <p className="text-[11px] text-[#E8C56E]/90 truncate">
                  Shared Dreams · Smart Ownership
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Advisor vs Fast Mode */}
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'advisor' ? 'quick' : 'advisor'))}
                title={
                  mode === 'advisor'
                    ? 'Standard mode (Gemini 4 Hydrogen) — click for Fast mode'
                    : 'Fast mode (Flash Lite) — click for Standard mode'
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#C7A45B]/40 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-[#F7F3E3] hover:bg-white/20 cursor-pointer"
              >
                {mode === 'quick' ? (
                  <>
                    <Zap className="h-3 w-3 text-[#E8C56E]" />
                    <span>Fast</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3 text-[#E8C56E]" />
                    <span>Advisor</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClear}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Advisor"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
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
                        ? 'bg-[#C7A45B] text-[#052F23]'
                        : 'bg-[#073D2B] text-[#E8C56E] border border-[#C7A45B]/40'
                    }`}
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                      isUser
                        ? 'rounded-tr-sm bg-[#073D2B] text-white'
                        : 'rounded-tl-sm border border-[#073D2B]/12 bg-white text-[#17251F]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <div
                      className={`mt-1 text-[10px] ${
                        isUser ? 'text-white/60 text-right' : 'text-[#17251F]/45'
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
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#073D2B] text-[#E8C56E]">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#073D2B]/12 bg-white px-3.5 py-2.5 text-xs text-[#17251F]/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#16845B]" />
                  <span>Thinking…</span>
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

          {/* Starter Prompts when thread is new */}
          {messages.length <= 2 && !loading && (
            <div className="border-t border-[#073D2B]/10 bg-white/75 px-3 py-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-[#073D2B]/18 bg-white px-2.5 py-1 text-[11px] font-medium text-[#073D2B] hover:bg-[#073D2B] hover:text-white transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Message Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#073D2B]/12 bg-white p-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about group buying, projects, or EMI..."
              aria-label="Message Property AI Advisor"
              maxLength={2000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-[#073D2B]/20 bg-[#F7F6EF] px-4 py-2 text-xs sm:text-sm text-[#17251F] placeholder:text-[#17251F]/45 focus:border-[#073D2B] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#073D2B] text-[#E8C56E] transition-colors hover:bg-[#052F23] disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
