import { CalendarDays, ShieldCheck, Users } from 'lucide-react';
import { MILESTONE_STATS } from '../data/siteData';

const STAT_ICONS = {
  clients: Users,
  experience: CalendarDays,
  guards: ShieldCheck,
} as const;

export function ClientsAndStatsSection() {
  return (
    <section className="relative overflow-hidden bg-[#021540] py-20 md:py-24 text-white">
      <img
        src="/assets/aistudio/step_1055_media_13_0f2111fc.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-25 scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#021540]/90 via-[#032162]/82 to-[#021540]/95"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-5 md:px-8">
        <div className="text-center mb-14 md:mb-16">
          <div
            className="w-12 h-1 bg-[#96051E] mx-auto mb-3.5 rounded-full"
            aria-hidden="true"
          />
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold tracking-[0.06em] uppercase text-white">
            We Have
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-12 max-w-[1040px] mx-auto">
          {MILESTONE_STATS.map((stat) => {
            const Icon = STAT_ICONS[stat.id as keyof typeof STAT_ICONS] ?? ShieldCheck;
            return (
              <div
                key={stat.id}
                className="relative rounded-2xl bg-[#021540]/65 backdrop-blur-md border border-[#96051E]/75 shadow-[0_0_28px_rgba(150,5,30,0.22)] px-6 pt-12 pb-8 text-center transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="absolute -top-9 left-1/2 -translate-x-1/2 w-[72px] h-[72px] rounded-full bg-[#021540] border-2 border-[#96051E] shadow-[0_0_22px_rgba(150,5,30,0.45)] flex items-center justify-center ring-4 ring-[#021540]/90">
                  <div className="w-[56px] h-[56px] rounded-full border border-[#f5b4c1]/45 flex items-center justify-center text-[#f5b4c1]">
                    <Icon className="w-6 h-6 stroke-[1.8]" aria-hidden="true" />
                  </div>
                </div>
                <div className="font-display font-extrabold text-[clamp(2.25rem,3.6vw,3rem)] text-white leading-none tracking-[-0.02em] tabular-nums mb-2">
                  {stat.value}
                </div>
                <p className="text-[14px] md:text-[15px] font-medium text-[#dce5f7]">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
