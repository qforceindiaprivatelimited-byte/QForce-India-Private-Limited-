import { WHY_CHOOSE_CONTENT, WHY_CHOOSE_PILLARS } from '../data/siteData';

interface WhyChooseSectionProps {
  tone?: 'white' | 'pale';
}

export function WhyChooseSection({ tone = 'pale' }: WhyChooseSectionProps) {
  const isPale = tone === 'pale';

  return (
    <section className={`py-20 md:py-24 ${isPale ? 'bg-[#f4f6fa]' : 'bg-white'}`}>
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="max-w-[820px] mx-auto text-center mb-14">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
            {WHY_CHOOSE_CONTENT.eyebrow}
          </p>
          <h2 className="text-[clamp(1.9rem,3.3vw,2.75rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-5">
            {WHY_CHOOSE_CONTENT.title}
          </h2>
          <div className="space-y-3.5 text-[15px] md:text-[16px] text-[#5a677e] leading-[1.72]">
            {WHY_CHOOSE_CONTENT.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-7">
          <h3 className="font-display text-[19px] md:text-[22px] font-bold text-[#032162] tracking-[-0.015em] shrink-0">
            {WHY_CHOOSE_CONTENT.differentHeading}
          </h3>
          <div className="h-px flex-1 bg-[#d8e0ee]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {WHY_CHOOSE_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className={`${
                isPale ? 'bg-white' : 'bg-[#f4f6fa]'
              } border border-[#e4e8f0] border-t-2 border-t-[#032162] hover:border-t-[#96051E] p-6 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(3,33,98,0.08)]`}
            >
              <span className="font-display font-bold text-[22px] text-[#96051E] tabular-nums mb-3 leading-none">
                {pillar.number}.
              </span>
              <h4 className="text-[17px] md:text-[18px] font-bold text-[#0a1a3a] mb-2 leading-snug">
                {pillar.title}
              </h4>
              <p className="text-[13.5px] text-[#5a677e] leading-[1.68]">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>

        <div className="bg-[#032162] text-white border-l-4 border-[#96051E] p-7 md:p-10 shadow-[0_18px_40px_rgba(2,21,64,0.16)]">
          <div className="max-w-[900px]">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#f5b4c1] mb-2.5">
              {WHY_CHOOSE_CONTENT.promiseTitle}
            </p>
            <p className="text-[16px] md:text-[18px] text-[#e8eef9] leading-[1.7] mb-5">
              {WHY_CHOOSE_CONTENT.promiseBody}
            </p>
            <p className="font-display font-bold text-[15px] md:text-[17px] text-white tracking-[-0.01em] pt-4 border-t border-white/15">
              {WHY_CHOOSE_CONTENT.promiseTagline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
