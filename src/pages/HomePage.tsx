import { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Phone,
  MessageCircle,
  ShieldCheck,
  Building2,
  ClipboardCheck,
  Users,
} from 'lucide-react';
import {
  COMPANY_INFO,
  FACILITY_SERVICES,
  HERO_SLIDES,
  HOME_STATS,
  SECURITY_SERVICES,
  WHY_CHOOSE_PILLARS,
  buildWhatsAppUrl,
  type PageRoute,
} from '../data/siteData';
import { BrandImage } from '../components/BrandImage';
import { AssuredGrid } from '../components/AssuredGrid';
import { OperationsGallery } from '../components/OperationsGallery';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  onRequestQuote: (serviceValue: string) => void;
}

export function HomePage({ onNavigate, onRequestQuote }: HomePageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = HERO_SLIDES[activeIndex];

  return (
    <>
      <section className="relative bg-[#021540] overflow-hidden">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === activeIndex
                ? 'opacity-100'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              loading={idx === 0 ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{ objectPosition: slide.objectPosition }}
            />
          </div>
        ))}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#021540]/95 via-[#032162]/84 to-[#021540]/72"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-white">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#f5b4c1] mb-4">
                {current.kicker}
              </p>
              <h1 className="font-display font-bold text-[clamp(2.15rem,4.6vw,3.65rem)] leading-[1.09] tracking-[-0.03em] mb-5">
                {current.title}
              </h1>
              <p className="text-[15px] md:text-[17px] text-[#e1e8f5] leading-[1.68] max-w-[590px] mb-7">
                {current.copy}
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onNavigate('security')}
                  className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Security Services</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('facility')}
                  className="inline-flex items-center gap-2 border border-white/40 bg-white/10 hover:bg-white/20 text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Facility Services</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    'Hello Q-Force India, I would like to enquire about security or facility management services.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#169b53] hover:bg-[#128044] text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {HERO_SLIDES.map((slide, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`px-3 py-2 text-[12px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#96051E] border-[#96051E] text-white'
                          : 'bg-[#021540]/55 border-white/30 text-white/90 hover:bg-white/15'
                      }`}
                    >
                      {slide.tabLabel}
                    </button>
                  );
                })}
                <div className="inline-flex items-center gap-1.5 ml-1">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                      )
                    }
                    className="w-9 h-9 inline-flex items-center justify-center border border-white/30 bg-[#021540]/55 hover:bg-white/15 text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="w-9 h-9 inline-flex items-center justify-center border border-white/30 bg-[#021540]/55 hover:bg-white/15 text-white transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % HERO_SLIDES.length)
                    }
                    className="w-9 h-9 inline-flex items-center justify-center border border-white/30 bg-[#021540]/55 hover:bg-white/15 text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-[#02184a]/95 border border-[#96051E]/60 p-6 md:p-7 shadow-[0_24px_55px_rgba(0,0,0,0.35)]">
                <div className="bg-white p-4 mb-6 flex items-center justify-center">
                  <img
                    src={COMPANY_INFO.logo}
                    alt="Q-Force India Private Limited"
                    className="h-14 md:h-16 w-auto object-contain"
                  />
                </div>

                <dl className="divide-y divide-white/15 text-[13px] mb-6">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#f5b4c1] uppercase">
                      Established
                    </dt>
                    <dd className="font-semibold text-white tabular-nums">
                      2017
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#f5b4c1] uppercase">
                      Licence
                    </dt>
                    <dd className="font-semibold text-white">PSARA Licenced</dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#f5b4c1] uppercase">
                      Certification
                    </dt>
                    <dd className="font-semibold text-white">ISO 9001-2015</dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#f5b4c1] uppercase">
                      Helpline
                    </dt>
                    <dd className="font-semibold text-white tabular-nums">
                      <a
                        href={COMPANY_INFO.primaryPhoneHref}
                        className="hover:text-[#f5b4c1] transition-colors"
                      >
                        {COMPANY_INFO.primaryPhone}
                      </a>
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#f5b4c1] uppercase">
                      Office
                    </dt>
                    <dd className="font-semibold text-white text-right">
                      {COMPANY_INFO.headOfficeShort}
                    </dd>
                  </div>
                </dl>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={COMPANY_INFO.primaryPhoneHref}
                    className="inline-flex items-center justify-center gap-1.5 border border-white/35 hover:bg-white/10 text-white text-[13px] font-semibold py-2.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onRequestQuote('Security & Facility Services')}
                    className="inline-flex items-center justify-center bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold py-2.5 transition-colors cursor-pointer"
                  >
                    Get Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-[#011030] border-t border-white/10 text-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/15">
          {HOME_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`py-6 ${
                idx === 0
                  ? 'lg:pr-6'
                  : idx === HOME_STATS.length - 1
                  ? 'lg:pl-6'
                  : 'lg:px-6'
              } ${idx % 2 === 0 ? 'pr-4' : 'pl-4 lg:pl-6'}`}
            >
              <div className="font-display font-bold text-[22px] md:text-[26px] text-[#f5b4c1] leading-tight tracking-[-0.02em] tabular-nums">
                {stat.value}
              </div>
              <div className="text-[12px] text-[#cbd5e8] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <section className="py-20 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[440px]">
              <BrandImage
                src="/assets/aistudio/unnamed__2__b9afbbde.webp"
                alt="Q-Force India uniformed workforce standing in formation"
                objectPosition="center 20%"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
                About Q-Force India
              </p>
              <h2 className="text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em] mb-4">
                Built on discipline, integrity &amp; rapid support.
              </h2>
              <p className="text-[15px] text-[#5a677e] leading-[1.7] mb-4">
                Established in 2017 and headquartered in Varthur, Bengaluru,
                Q-Force India Private Limited delivers 9 specialized security
                services and 9 technical &amp; soft-facility services.
              </p>
              <p className="text-[15px] text-[#5a677e] leading-[1.7] mb-6">
                Every deployment is governed by written post orders, verified
                background files, timely EPF/ESIC compliance, regular supervisor
                night checks, and our digital Smart Gate &amp; Workforce Tracking
                platform.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#e4e8f0] pt-6 mb-7">
                <div>
                  <h3 className="text-[14px] font-bold text-[#032162] mb-1">
                    Our Mission
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.6]">
                    Alert, courteous, and compliant manpower keeping every site
                    safe, clean, and operational 24/7.
                  </p>
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#032162] mb-1">
                    Our Values
                  </h3>
                  <p className="text-[13px] text-[#5a677e] leading-[1.6]">
                    Zero compromise on background vetting, uniform turnout, honest
                    payroll, and responsive support.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="self-start inline-flex items-center gap-2 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer"
              >
                <span>Read Company Profile</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-[#f4f6fa]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-[650px]">
              <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#96051E] mb-3">
                Integrated Capabilities
              </p>
              <h2 className="text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold text-[#0a1a3a] leading-[1.15] tracking-[-0.025em]">
                9 Security &amp; 9 Facility Services under one roof.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onRequestQuote('Security & Facility Services')}
              className="self-start md:self-auto inline-flex items-center gap-2 text-[13px] font-semibold text-[#96051E] hover:text-[#700416] transition-colors cursor-pointer"
            >
              <span>Request combined proposal</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="bg-white border border-[#e4e8f0] overflow-hidden flex flex-col">
              <div className="aspect-[16/9] overflow-hidden bg-[#eaf0f8]">
                <BrandImage
                  src="/assets/aistudio/step_1055_media_12_41b5a609.jpg"
                  alt="Q-Force Security Services"
                  objectPosition="center 15%"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 md:p-7 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#96051E] mb-2">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>9 Specialized Security Services</span>
                </div>
                <h3 className="text-[22px] font-bold text-[#0a1a3a] mb-2">
                  Security Services
                </h3>
                <p className="text-[14px] text-[#5a677e] leading-[1.65] mb-5 flex-1">
                  {SECURITY_SERVICES.slice(0, 5)
                    .map((s) => s.title)
                    .join(', ')}{' '}
                  plus Gunman, Bodyguard, CCTV AMC &amp; Event Patrol Audits.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('security')}
                  className="self-start inline-flex items-center gap-1.5 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                >
                  <span>Explore All 9 Security Services</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#e4e8f0] overflow-hidden flex flex-col">
              <div className="aspect-[16/9] overflow-hidden bg-[#eaf0f8]">
                <BrandImage
                  src="/assets/aistudio/qforce_hero_facility_v2_1795700822361_5fdf490e.webp"
                  alt="Q-Force Facility Services Team"
                  objectPosition="center 20%"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 md:p-7 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-[#032162] mb-2">
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                  <span>9 Technical &amp; Soft-Facility Services</span>
                </div>
                <h3 className="text-[22px] font-bold text-[#0a1a3a] mb-2">
                  Integrated Facility Management
                </h3>
                <p className="text-[14px] text-[#5a677e] leading-[1.65] mb-5 flex-1">
                  {FACILITY_SERVICES.slice(0, 5)
                    .map((s) => s.title)
                    .join(', ')}{' '}
                  plus STP/WTP Operation, Pool Care, Pest Control &amp; Deep
                  Cleaning.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('facility')}
                  className="self-start inline-flex items-center gap-1.5 bg-[#032162] hover:bg-[#021540] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                >
                  <span>Explore All 9 Facility Services</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_CHOOSE_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-white border border-[#e4e8f0] p-5"
              >
                <span className="text-[12px] font-bold text-[#96051E] tabular-nums">
                  {pillar.number}.
                </span>
                <h3 className="text-[16px] font-bold text-[#0a1a3a] mt-1 mb-1.5">
                  {pillar.title}
                </h3>
                <p className="text-[13px] text-[#5a677e] leading-[1.6]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AssuredGrid tone="white" />

      <section className="py-16 md:py-20 bg-[#032162] text-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#f5b4c1] mb-2">
              Standard Operating Lifecycle
            </p>
            <h2 className="text-[clamp(1.7rem,3vw,2.35rem)] font-bold leading-[1.16] tracking-[-0.025em] mb-3">
              Transparent 8-stage Hiring to Exit SOP &amp; direct walk-in careers.
            </h2>
            <p className="text-[15px] text-[#d9e2f5] leading-[1.65] max-w-[660px]">
              Inspect our complete PSARA verification, training, EPF/ESIC payroll,
              and F&amp;F exit governance matrix — or register online for a
              zero-fee walk-in interview at our Varthur hub.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:flex-col xl:flex-row gap-3 lg:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('lifecycle')}
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#f4f6fa] text-[#032162] text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>View 8-Stage SOP</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="inline-flex items-center justify-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-5 py-3 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Walk-In Careers</span>
            </button>
          </div>
        </div>
      </section>

      <OperationsGallery />
    </>
  );
}
