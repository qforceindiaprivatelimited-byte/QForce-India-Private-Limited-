import { useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone, Search, Star } from 'lucide-react';
import { BRANCHES, COMPANY_INFO, type BranchItem } from '../data/siteData';

type RegionFilter = 'All' | 'South' | 'West' | 'North & East';

const REGION_TABS: { key: RegionFilter; label: string }[] = [
  { key: 'All', label: 'All Branches (12)' },
  { key: 'South', label: 'South' },
  { key: 'West', label: 'West' },
  { key: 'North & East', label: 'North & East' },
];

interface BranchesShowcaseProps {
  showFilters?: boolean;
  selectedBranchId?: string;
  onSelectBranch?: (branch: BranchItem) => void;
}

function formatBranchTitle(branch: BranchItem): string {
  if (branch.type === 'Head Office') return `Head Office – ${branch.city}`;
  if (branch.type === 'Corporate Office') return 'Corporate Office – Navi Mumbai';
  return branch.city;
}

export function BranchesShowcase({
  showFilters = false,
  selectedBranchId,
  onSelectBranch,
}: BranchesShowcaseProps) {
  const [region, setRegion] = useState<RegionFilter>('All');
  const [query, setQuery] = useState('');

  const filtered = BRANCHES.filter((b) => {
    const matchesRegion = !showFilters || region === 'All' || b.region === region;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !showFilters ||
      !q ||
      b.city.toLowerCase().includes(q) ||
      b.state.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q);
    return matchesRegion && matchesSearch;
  });

  return (
    <section className="py-16 md:py-22 bg-gradient-to-b from-[#032162] via-[#02194d] to-[#021540] text-white">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        {/* Top 2 Contact Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-[920px] mx-auto mb-14 md:mb-16">
          <div className="flex items-center gap-4 sm:gap-5 rounded-2xl bg-white/[0.06] border border-white/15 p-5 sm:p-6">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#96051E] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(150,5,30,0.4)]">
              <Phone className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#f5b4c1] mb-1">
                Call Us
              </p>
              <div className="space-y-0.5 font-display text-[15px] sm:text-[16px] font-bold text-white tabular-nums">
                <a
                  href={COMPANY_INFO.primaryPhoneHref}
                  className="block hover:text-[#f5b4c1] transition-colors"
                >
                  {COMPANY_INFO.primaryPhone}
                </a>
                <a
                  href={COMPANY_INFO.secondaryPhoneHref}
                  className="block hover:text-[#f5b4c1] transition-colors"
                >
                  {COMPANY_INFO.secondaryPhone}
                </a>
              </div>
              <p className="text-[12px] text-[#b9c7e4] mt-1">
                24/7 Operations Control Room
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-5 rounded-2xl bg-white/[0.06] border border-white/15 p-5 sm:p-6">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#96051E] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(150,5,30,0.4)]">
              <Mail className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#f5b4c1] mb-1">
                Email Us
              </p>
              <a
                href={COMPANY_INFO.emailHref}
                className="block font-display text-[15px] sm:text-[16px] font-bold text-white hover:text-[#f5b4c1] transition-colors break-all"
              >
                {COMPANY_INFO.email}
              </a>
              <p className="text-[12px] text-[#b9c7e4] mt-1">
                Reply within 24 business hours
              </p>
            </div>
          </div>
        </div>

        {/* Centered Section Header */}
        <div className="text-center mb-12 md:mb-14">
          <p className="text-[11.5px] font-semibold tracking-[0.22em] uppercase text-[#f5b4c1] mb-2.5">
            Pan India Presence
          </p>
          <h2 className="font-display text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-tight tracking-[-0.02em]">
            <span className="text-white">Our </span>
            <span className="text-[#f5b4c1]">Branches</span>
          </h2>
          <div className="w-14 h-1 bg-[#96051E] mx-auto mt-3.5 rounded-full" aria-hidden="true" />
        </div>

        {/* Optional Filters for Branches Page */}
        {showFilters && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-11">
            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/15 self-start">
              {REGION_TABS.map((tab) => {
                const active = region === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRegion(tab.key)}
                    className={`px-3.5 py-2 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#96051E] text-white'
                        : 'text-[#d9e2f5] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[300px]">
              <Search
                className="w-4 h-4 text-[#b9c7e4] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or state..."
                aria-label="Search branch city or state"
                className="w-full rounded-xl bg-white/[0.06] border border-white/15 pl-10 pr-4 py-2.5 text-[13px] text-white placeholder:text-[#9eb1d6] focus:outline-none focus:border-[#f5b4c1]"
              />
            </div>
          </div>
        )}

        {/* 2-Column Branch Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-10 text-center text-[14px] text-[#d9e2f5]">
            No branch locations matched &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-9">
            {filtered.map((branch) => {
              const globalIndex = BRANCHES.findIndex((b) => b.id === branch.id);
              const badgeNumber = String(globalIndex + 1).padStart(2, '0');
              const isSelected = selectedBranchId === branch.id;
              const isHeadOffice = branch.type === 'Head Office';
              const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                branch.address
              )}`;

              return (
                <article
                  key={branch.id}
                  className={`relative rounded-2xl border p-6 pt-8 flex flex-col transition-all duration-200 ${
                    isSelected
                      ? 'bg-white/[0.11] border-[#f5b4c1] shadow-[0_14px_34px_rgba(0,0,0,0.28)]'
                      : 'bg-white/[0.06] border-white/15 hover:bg-white/[0.09] hover:border-white/30'
                  }`}
                >
                  {/* Floating Numbered Badge */}
                  <span className="absolute -top-4 left-6 w-9 h-9 rounded-full bg-[#96051E] text-white font-display font-bold text-[13px] tabular-nums inline-flex items-center justify-center shadow-[0_6px_16px_rgba(150,5,30,0.45)] ring-4 ring-[#02194d]">
                    {badgeNumber}
                  </span>

                  {/* Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/15">
                    <h3 className="font-display text-[19px] sm:text-[21px] font-bold text-white leading-snug">
                      {formatBranchTitle(branch)}
                    </h3>
                    {isHeadOffice && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#96051E] text-white text-[11px] font-bold px-3 py-1 whitespace-nowrap">
                        <Star className="w-3 h-3 fill-white" aria-hidden="true" />
                        <span>Head Office</span>
                      </span>
                    )}
                  </div>

                  {/* Address Row */}
                  <div className="flex items-start gap-3 flex-1 pb-4 border-b border-white/10">
                    <MapPin
                      className="w-4 h-4 text-[#f5b4c1] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <address className="not-italic text-[13.5px] sm:text-[14px] text-[#e2e9f7] leading-[1.65]">
                      {branch.address}
                    </address>
                  </div>

                  {/* Phone Numbers Row */}
                  <div className="flex items-start justify-between gap-3 pt-4">
                    <div className="flex items-start gap-3">
                      <Phone
                        className="w-4 h-4 text-[#f5b4c1] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="text-[13.5px] font-medium text-white tabular-nums space-y-0.5">
                        <a
                          href={COMPANY_INFO.primaryPhoneHref}
                          className="block hover:text-[#f5b4c1] transition-colors"
                        >
                          {COMPANY_INFO.primaryPhone}
                        </a>
                        <a
                          href={COMPANY_INFO.secondaryPhoneHref}
                          className="block hover:text-[#f5b4c1] transition-colors"
                        >
                          {COMPANY_INFO.secondaryPhone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 pt-0.5">
                      {onSelectBranch && (
                        <button
                          type="button"
                          onClick={() => onSelectBranch(branch)}
                          className={`text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'text-[#f5b4c1]'
                              : 'text-[#d9e2f5] hover:text-white'
                          }`}
                        >
                          {isSelected ? 'On map' : 'Map'}
                        </button>
                      )}
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#f5b4c1] hover:text-white transition-colors whitespace-nowrap"
                      >
                        <span>Directions</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
