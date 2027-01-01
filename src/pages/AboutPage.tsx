import { ShieldCheck, Award, CalendarCheck2, ArrowUpRight } from 'lucide-react';
import {
  WHY_CHOOSE_PILLARS,
  type PageRoute,
} from '../data/siteData';
import { PageHeader } from '../components/PageHeader';
import { BrandImage } from '../components/BrandImage';
import { AssuredGrid } from '../components/AssuredGrid';
import { OperationsGallery } from '../components/OperationsGallery';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const CREDENTIALS = [
  {
    icon: ShieldCheck,
    title: 'PSARA Licenced',
    description:
      'Authorized Private Security Agency complying with statutory vetting, training & state regulations.',
  },
  {
    icon: Award,
    title: 'ISO 9001-2015 Certified',
    description:
      'Quality management systems governing recruitment, post orders, audits, and client SLA delivery.',
  },
  {
    icon: CalendarCheck2,
    title: 'ESTD 2017',
    description:
      'Serving apartments, corporates, commercial complexes, and industries with reliable manpower since 2017.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <>
      <PageHeader
        eyebrow="About Q-Force India Private Limited"
        title="PSARA Licenced & ISO 9001-2015 Certified Since 2017."
        description="Dedicated to disciplined security protection, spotless facility care, and audit-ready statutory compliance for residential communities, corporates, and industries."
        currentLabel="About Us"
        onNavigate={onNavigate}
        action={
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Schedule Site Survey</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        }
      />

      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch mb-16">
            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px]">
              <BrandImage
                src="/assets/aistudio/qforce_hero_facility_v2_1795700822361_5fdf490e.webp"
                alt="Q-Force India integrated facility and technical management team"
                objectPosition="center 22%"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
                Company Profile
              </p>
              <h2 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-5">
                Built on Discipline, Integrity &amp; Rapid Support.
              </h2>
              <p className="text-[15px] text-[#5a677e] leading-[1.7] mb-4">
                Established in 2017, Q-Force India Private Limited is a Varthur,
                Bengaluru-headquartered security and Integrated Facility
                Management company delivering 9 specialized security services and
                9 technical &amp; soft-facility services.
              </p>
              <p className="text-[15px] text-[#5a677e] leading-[1.7] mb-7">
                Every deployment is governed by written post orders, verified
                background files, timely EPF/ESIC compliance, regular supervisor
                night checks, and our digital Smart Gate &amp; Workforce Tracking
                platform.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 border-t border-[#e4e8f0] pt-6">
                <div>
                  <h3 className="text-[15px] font-bold text-[#032162] mb-1.5">
                    Our Mission
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.65]">
                    Provide alert, courteous, and compliant manpower that keeps
                    every site safe, clean, and operational 24/7.
                  </p>
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#032162] mb-1.5">
                    Our Values
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.65]">
                    Zero compromise on background vetting, uniform turnout,
                    honest payroll, and responsive client communication.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CREDENTIALS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="border border-[#e4e8f0] border-t-2 border-t-[#032162] bg-[#f4f6fa] p-6"
                >
                  <Icon
                    className="w-6 h-6 text-[#96051E] mb-3"
                    aria-hidden="true"
                  />
                  <h3 className="text-[18px] font-bold text-[#0a1a3a] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.65]">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-[#f4f6fa]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="max-w-[740px] mx-auto text-center mb-12">
            <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
              Why Choose Q-Force India
            </p>
            <h2 className="text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-4">
              Built for Reliability, Compliance &amp; Accountability.
            </h2>
            <p className="text-[15px] md:text-[16px] text-[#5a677e] leading-[1.65]">
              Six operating pillars that protect residents, employees, assets,
              and management committees every single shift.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <article
                key={pillar.number}
                className="bg-white border border-[#e4e8f0] p-6 flex flex-col"
              >
                <span className="font-display font-bold text-[22px] text-[#96051E] tabular-nums mb-3">
                  {pillar.number}
                </span>
                <h3 className="text-[18px] font-bold text-[#0a1a3a] mb-2 leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-[13px] text-[#5a677e] leading-[1.65]">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AssuredGrid tone="white" />

      <OperationsGallery />
    </>
  );
}
