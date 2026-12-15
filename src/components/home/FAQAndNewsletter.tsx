import React, { useMemo, useState } from 'react';
import { ChevronDown, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../../data/platformData';
import { useAppContext } from '../../context/AppContext';
import { storageService } from '../../services/storageService';
import type { FAQItem } from '../../types';

const CATEGORIES: FAQItem['category'][] = [
  'About Property Group Buying',
  'Joining a Group and Key Benefits',
  'Membership and Subscription Fees',
  'Our Clients and Success Stories',
];

export function FAQSection() {
  const { faqs } = useAppContext();
  const faqList = faqs.length > 0 ? faqs : FAQ_ITEMS;

  const [selectedCategory, setSelectedCategory] = useState<FAQItem['category']>(
    'About Property Group Buying'
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqList[0]?.id ?? null);

  const visibleFaqs = useMemo(
    () => faqList.filter((item) => item.category === selectedCategory),
    [faqList, selectedCategory]
  );

  const handleSelectCategory = (cat: FAQItem['category']) => {
    setSelectedCategory(cat);
    const first = faqList.find((f) => f.category === cat);
    setOpenFaqId(first ? first.id : null);
  };

  return (
    <section className="py-16 lg:py-24 bg-[#F8F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C] text-balance">
            You Have Questions. We Have Answers.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#666579]">
            Get answers to commonly asked questions about Property Group Buying, group sizes, and individual ownership.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Category Selector */}
          <div className="lg:col-span-4 space-y-2.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-gradient text-white shadow-sm'
                      : 'bg-white border border-[#EAE8F2] text-[#17162B] hover:bg-[#F0EDFF] hover:text-[#35208F]'
                  }`}
                >
                  <span>{category}</span>
                </button>
              );
            })}
          </div>

          {/* Single-Expand Accordion */}
          <div className="lg:col-span-8 space-y-3">
            {visibleFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-2xl border border-[#EAE8F2] bg-white shadow-2xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[#21165C] hover:bg-[#F7F5FF]/70 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#7048E8] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#EAE8F2] px-5 py-4 text-sm leading-relaxed text-[#666579]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'duplicate' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const res = storageService.saveNewsletterEmail(email);
    setStatus(res.status === 'duplicate' ? 'duplicate' : 'success');
    if (res.status === 'saved') setEmail('');
  };

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#21165C] via-[#35208F] to-[#4F32C8] px-6 py-10 sm:px-12 sm:py-12 text-center text-white shadow-[0_22px_50px_-14px_rgba(53,32,143,0.38)] border border-[#7048E8]/30">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Stay Informed, Save More!
          </h2>
          <p className="mt-3 mx-auto max-w-lg text-sm sm:text-base text-[#E6DFFF]/85">
            Get updates on group-buying opportunities, master plan due diligence briefs, and active buyer circles.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="mt-7 mx-auto flex max-w-md flex-col gap-3 sm:flex-row"
            noValidate
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85839A]" />
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Enter your email"
                className="w-full rounded-xl bg-white pl-10 pr-4 py-3 text-sm text-[#17162B] placeholder:text-[#85839A] focus:outline-2 focus:outline-[#E6DFFF]"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#21165C] transition-colors hover:bg-[#F0EDFF] shadow-sm cursor-pointer whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>

          {status === 'error' && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4" />
              <span>{errorMsg}</span>
            </div>
          )}

          {status === 'success' && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#E6DFFF]">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                Saved locally in browser demo storage. Connect an email backend service for live newsletter delivery.
              </span>
            </div>
          )}

          {status === 'duplicate' && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#E6DFFF]">
              <CheckCircle2 className="h-4 w-4" />
              <span>This email is already saved in local demo subscriptions.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
