import { ASSURED_SERVICES } from '../data/siteData';

interface AssuredGridProps {
  tone?: 'white' | 'pale';
}

export function AssuredGrid({ tone = 'pale' }: AssuredGridProps) {
  return (
    <section className={`py-20 md:py-24 ${tone === 'pale' ? 'bg-[#f4f6fa]' : 'bg-white'}`}>
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="max-w-[740px] mx-auto text-center mb-12">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
            Our Assured Services
          </p>
          <h2 className="text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-4">
            Every contract comes backed by clear service guarantees.
          </h2>
          <p className="text-[15px] md:text-[16px] text-[#5a677e] leading-[1.65]">
            Documented delivery commitments built into every Q-Force India
            deployment across Bengaluru and Pan-India operations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ASSURED_SERVICES.map((item) => (
            <article
              key={item.code}
              className="bg-white border border-[#e4e8f0] p-6 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cfd8e8]"
            >
              <span className="font-display text-[13px] font-bold text-[#96051E] tracking-[0.06em] tabular-nums mb-3">
                {item.code}
              </span>
              <h3 className="text-[17px] font-bold text-[#0a1a3a] leading-snug mb-2">
                {item.title}
              </h3>
              <p className="text-[13px] text-[#5a677e] leading-[1.65]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
