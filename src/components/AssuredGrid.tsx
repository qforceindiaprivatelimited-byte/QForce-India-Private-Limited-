import { Check } from 'lucide-react';
import { ASSURED_CONTENT, ASSURED_SERVICES } from '../data/siteData';

interface AssuredGridProps {
  tone?: 'white' | 'pale';
}

export function AssuredGrid({ tone = 'pale' }: AssuredGridProps) {
  const isPale = tone === 'pale';

  return (
    <section className={`py-20 md:py-24 ${isPale ? 'bg-[#f4f6fa]' : 'bg-white'}`}>
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="max-w-[840px] mx-auto text-center mb-14">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
            {ASSURED_CONTENT.eyebrow}
          </p>
          <h2 className="text-[clamp(1.7rem,3vw,2.45rem)] font-bold text-[#0a1a3a] leading-[1.18] tracking-[-0.025em] mb-5">
            {ASSURED_CONTENT.title}
          </h2>
          <div className="space-y-3.5 text-[15px] md:text-[16px] text-[#5a677e] leading-[1.72]">
            {ASSURED_CONTENT.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-7">
          <h3 className="font-display text-[19px] md:text-[22px] font-bold text-[#032162] tracking-[-0.015em] shrink-0">
            {ASSURED_CONTENT.assurancesHeading}
          </h3>
          <div className="h-px flex-1 bg-[#d8e0ee]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {ASSURED_SERVICES.map((item) => (
            <article
              key={item.code}
              className={`${
                isPale ? 'bg-white' : 'bg-[#f4f6fa]'
              } border border-[#e4e8f0] p-6 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfd8e8]`}
            >
              <span className="font-display text-[13px] font-bold text-[#96051E] tracking-[0.06em] tabular-nums mb-3">
                {item.code}
              </span>
              <h4 className="text-[17px] font-bold text-[#0a1a3a] leading-snug mb-2">
                {item.title}
              </h4>
              <p className="text-[13.5px] text-[#5a677e] leading-[1.68]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div
          className={`${
            isPale ? 'bg-white' : 'bg-[#f4f6fa]'
          } border border-[#e4e8f0] border-t-2 border-t-[#96051E] p-7 md:p-9`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
            <div className="lg:w-[30%] shrink-0">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-2">
                Service Standard
              </p>
              <h3 className="font-display text-[20px] md:text-[23px] font-bold text-[#032162] leading-tight">
                {ASSURED_CONTENT.commitmentHeading}
              </h3>
            </div>
            <ul className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
              {ASSURED_CONTENT.commitments.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-[14px] md:text-[15px] font-medium text-[#0a1a3a]"
                >
                  <span className="mt-0.5 w-5 h-5 bg-[#96051E]/10 text-[#96051E] inline-flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
