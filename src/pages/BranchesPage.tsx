import { useState } from 'react';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import { BRANCHES, type BranchItem, type PageRoute } from '../data/siteData';
import { PageHeader } from '../components/PageHeader';

type RegionFilter = 'All' | 'South' | 'West' | 'North & East';

const REGION_TABS: { key: RegionFilter; label: string }[] = [
  { key: 'All', label: 'All Branches (12)' },
  { key: 'South', label: 'South' },
  { key: 'West', label: 'West' },
  { key: 'North & East', label: 'North & East' },
];

interface BranchesPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function BranchesPage({ onNavigate }: BranchesPageProps) {
  const [region, setRegion] = useState<RegionFilter>('All');
  const [query, setQuery] = useState('');
  const [activeBranch, setActiveBranch] = useState<BranchItem>(BRANCHES[0]);

  const filtered = BRANCHES.filter((b) => {
    const matchesRegion = region === 'All' || b.region === region;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.city.toLowerCase().includes(q) ||
      b.state.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q);
    return matchesRegion && matchesSearch;
  });

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    activeBranch.address
  )}&output=embed`;

  return (
    <>
      <PageHeader
        eyebrow="Pan-India Service Network"
        title="12 Branch Locations Across India."
        description="Headquartered in Varthur, Bengaluru with a Corporate Office in Navi Mumbai and regional branches spanning South, West, North, and East India."
        currentLabel="Our Branches"
        onNavigate={onNavigate}
      />

      <section className="py-16 md:py-24 bg-[#f4f6fa]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#e4e8f0] self-start">
              {REGION_TABS.map((tab) => {
                const active = region === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRegion(tab.key)}
                    className={`px-3.5 py-2 text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#032162] text-white'
                        : 'text-[#26334c] hover:text-[#032162]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[300px]">
              <Search
                className="w-4 h-4 text-[#5a677e] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or state..."
                aria-label="Search branch city or state"
                className="w-full bg-white border border-[#e4e8f0] pl-9 pr-3.5 py-2.5 text-[13px] text-[#0a1a3a] placeholder:text-[#8c97aa] focus:outline-none focus:border-[#032162]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#e4e8f0] p-10 text-center text-[14px] text-[#5a677e]">
              No branch locations matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((branch) => {
                const isSelected = branch.id === activeBranch.id;
                const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  branch.address
                )}`;
                return (
                  <article
                    key={branch.id}
                    className={`bg-white border p-6 flex flex-col transition-all duration-200 ${
                      isSelected
                        ? 'border-[#032162] shadow-[0_10px_28px_rgba(3,33,98,0.10)]'
                        : 'border-[#e4e8f0] hover:border-[#cfd8e8]'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-[#5a677e] mb-2">
                      <span className="text-[#96051E] font-semibold">
                        {branch.type}
                      </span>{' '}
                      · {branch.state}
                    </div>
                    <h3 className="text-[20px] font-bold text-[#0a1a3a] mb-2 leading-snug">
                      {branch.city}
                    </h3>
                    <address className="not-italic text-[13px] text-[#5a677e] leading-[1.65] flex-1">
                      {branch.address}
                    </address>
                    <div className="mt-4 pt-3 border-t border-[#e4e8f0] text-[13px] space-y-0.5">
                      <a
                        href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                        className="block font-semibold text-[#0a1a3a] hover:text-[#96051E] tabular-nums"
                      >
                        {branch.phone}
                      </a>
                      <a
                        href={`mailto:${branch.email}`}
                        className="block text-[#032162] hover:text-[#96051E]"
                      >
                        {branch.email}
                      </a>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBranch(branch);
                          const el = document.getElementById('branch-map');
                          if (el)
                            el.scrollIntoView({
                              behavior: 'smooth',
                              block: 'center',
                            });
                        }}
                        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#032162] hover:text-[#96051E] cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isSelected ? 'Showing on map' : 'Show on map'}
                        </span>
                      </button>
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#96051E] hover:underline"
                      >
                        <span>Directions</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section id="branch-map" className="bg-white border-t border-[#e4e8f0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]">
          <div>
            <span className="font-bold text-[#032162]">
              {activeBranch.city} — {activeBranch.type}
            </span>
            <span className="hidden md:inline text-[#5a677e]">
              {' '}
              · {activeBranch.address}
            </span>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              activeBranch.address
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#96051E] hover:underline whitespace-nowrap"
          >
            <span>Open in Google Maps</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
        <iframe
          key={activeBranch.id}
          title={`Q-Force ${activeBranch.city} location map`}
          src={mapEmbedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-[380px] border-0 block"
        />
      </section>
    </>
  );
}
