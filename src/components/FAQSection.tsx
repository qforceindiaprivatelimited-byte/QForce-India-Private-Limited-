import { useState } from 'react';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import { FAQS, type PageRoute } from '../data/siteData';

interface FAQSectionProps {
  tone?: 'white' | 'pale';
  onNavigate?: (route: PageRoute) => void;
}

export function FAQSection({ tone = 'white', onNavigate }: FAQSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);
  const isPale = tone === 'pale';

  return (
    <section className={`py-20 md:py-24 ${isPale ? 'bg-[#f4f6fa]' : 'bg-white'}`}>
      <div className="max-w-[920px] mx-auto px-5 md:px-8">
        <div className="text-center mb-12">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
            Got Questions?
          </p>
          <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.6rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-[15px] text-[#5a677e] leading-[1.65] max-w-[640px] mx-auto">
            Quick answers about Q-Force India&apos;s security services, facility management, training standards, Pan-India coverage, and employee verification.
          </p>
        </div>

        <div className="divide-y divide-[#e4e8f0] border border-[#e4e8f0] bg-white">
          {FAQS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${item.id}-panel`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left transition-colors hover:bg-[#f8faff] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#032162]"
                >
                  <span className="flex items-start gap-3.5">
                    <span className="font-display text-[13px] font-bold text-[#96051E] tabular-nums pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-[15.5px] sm:text-[16.5px] font-bold text-[#0a1a3a] leading-snug">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#032162] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#96051E]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`${item.id}-panel`}
                    role="region"
                    className="px-5 sm:px-6 pb-5 pl-[52px] sm:pl-[58px] text-[14px] sm:text-[14.5px] text-[#5a677e] leading-[1.72]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {onNavigate && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer"
            >
              <span>Still have questions? Contact Us</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
