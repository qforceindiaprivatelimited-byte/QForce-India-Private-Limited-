import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BRANCHES, type BranchItem, type PageRoute } from '../data/siteData';
import { PageHeader } from '../components/PageHeader';
import { BranchesShowcase } from '../components/BranchesShowcase';

interface BranchesPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function BranchesPage({ onNavigate }: BranchesPageProps) {
  const [activeBranch, setActiveBranch] = useState<BranchItem>(BRANCHES[0]);

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    activeBranch.address
  )}&output=embed`;

  const handleSelectBranch = (branch: BranchItem) => {
    setActiveBranch(branch);
    const el = document.getElementById('branch-map');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Pan-India Service Network"
        title="12 Branch Locations Across India."
        description="Headquartered in Varthur, Bengaluru with a Corporate Office in Navi Mumbai and regional branches spanning South, West, North, and East India."
        currentLabel="Our Branches"
        onNavigate={onNavigate}
      />

      <BranchesShowcase
        showFilters
        selectedBranchId={activeBranch.id}
        onSelectBranch={handleSelectBranch}
      />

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
