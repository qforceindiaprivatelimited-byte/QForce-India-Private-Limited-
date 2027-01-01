import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Check,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import {
  FACILITY_LIFECYCLE,
  SECURITY_LIFECYCLE,
  type LifecycleStage,
  type PageRoute,
} from '../data/siteData';
import { PageHeader } from '../components/PageHeader';

type TrackKey = 'security' | 'facility';
type PhaseFilter = 'all' | 'hiring' | 'training' | 'exit';

const PHASE_TABS: { key: PhaseFilter; label: string }[] = [
  { key: 'all', label: 'All 8 Stages (Hiring to Exit)' },
  { key: 'hiring', label: '01–03 · Hiring & Vetting' },
  { key: 'training', label: '04–06 · Training & Duty' },
  { key: 'exit', label: '07–08 · Exit & Settlement' },
];

interface LifecyclePageProps {
  onNavigate: (route: PageRoute) => void;
}

export function LifecyclePage({ onNavigate }: LifecyclePageProps) {
  const [track, setTrack] = useState<TrackKey>('security');
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const stages: LifecycleStage[] =
    track === 'security' ? SECURITY_LIFECYCLE : FACILITY_LIFECYCLE;

  const filteredStages =
    phaseFilter === 'all'
      ? stages
      : stages.filter((s) => s.phaseKey === phaseFilter);

  const activeStage = stages[activeStageIdx] || stages[0];

  const handleTrackChange = (next: TrackKey) => {
    setTrack(next);
    setActiveStageIdx(0);
    setPhaseFilter('all');
  };

  const handleStageSelect = (stage: LifecycleStage) => {
    const idx = stages.findIndex((s) => s.id === stage.id);
    if (idx >= 0) setActiveStageIdx(idx);
  };

  return (
    <>
      <PageHeader
        eyebrow="Standard Operating Lifecycle · Hiring to Exit SOP"
        title="From Hiring to Exit — Structured & Transparent."
        description="Every Q-Force India security guard, housekeeping associate, and technical specialist follows a documented 8-stage HR and operations workflow—from zero-fee walk-in screening and PSARA police verification to transparent No-Dues and Full-and-Final exit settlement."
        currentLabel="Workforce Lifecycle"
        onNavigate={onNavigate}
        action={
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] text-white text-[13px] font-semibold px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Proceed to Walk-In Registration</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        }
      />

      <section className="py-16 md:py-24 bg-[#f4f6fa]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
            <div
              role="tablist"
              aria-label="Select workforce track"
              className="inline-flex p-1 bg-white border border-[#e4e8f0] self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={track === 'security'}
                onClick={() => handleTrackChange('security')}
                className={`px-4 py-2.5 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  track === 'security'
                    ? 'bg-[#032162] text-white'
                    : 'text-[#26334c] hover:text-[#032162]'
                }`}
              >
                Security Guards (Hiring to Exit)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={track === 'facility'}
                onClick={() => handleTrackChange('facility')}
                className={`px-4 py-2.5 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  track === 'facility'
                    ? 'bg-[#032162] text-white'
                    : 'text-[#26334c] hover:text-[#032162]'
                }`}
              >
                Housekeeping &amp; Technical Team
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {PHASE_TABS.map((tab) => {
                const active = phaseFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setPhaseFilter(tab.key);
                      const first =
                        tab.key === 'all'
                          ? stages[0]
                          : stages.find((s) => s.phaseKey === tab.key);
                      if (first) handleStageSelect(first);
                    }}
                    className={`px-3.5 py-2 text-[12px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#96051E] border-[#96051E] text-white'
                        : 'bg-white border-[#e4e8f0] text-[#26334c] hover:border-[#032162]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
            {filteredStages.map((stage) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleStageSelect(stage)}
                  className={`text-left p-4 border transition-all duration-200 cursor-pointer flex flex-col ${
                    isSelected
                      ? 'bg-[#032162] border-[#032162] text-white shadow-[0_10px_24px_rgba(3,33,98,0.18)]'
                      : 'bg-white border-[#e4e8f0] text-[#0a1a3a] hover:border-[#032162]'
                  }`}
                >
                  <div className="text-[11px] font-semibold mb-1.5 flex items-center justify-between gap-2">
                    <span
                      className={
                        isSelected ? 'text-[#f5b4c1]' : 'text-[#96051E]'
                      }
                    >
                      Stage {stage.stageNumber}
                    </span>
                    <span
                      className={`text-[10px] ${
                        isSelected ? 'text-[#cbd5e8]' : 'text-[#5a677e]'
                      }`}
                    >
                      {stage.phase}
                    </span>
                  </div>
                  <div className="font-display font-bold text-[15px] leading-snug mb-1.5">
                    {stage.shortTitle}
                  </div>
                  <div
                    className={`text-[12px] mt-auto ${
                      isSelected ? 'text-[#d9e2f5]' : 'text-[#5a677e]'
                    }`}
                  >
                    {stage.timeline}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-[#e4e8f0] p-6 md:p-8 shadow-[0_10px_30px_rgba(3,33,98,0.06)]">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-[#e4e8f0] mb-6">
              <div>
                <p className="text-[12px] font-semibold text-[#96051E] mb-1.5">
                  Stage {activeStage.stageNumber} of 08 · {activeStage.phase} ·{' '}
                  {activeStage.ownerDesk}
                </p>
                <h2 className="text-[24px] md:text-[28px] font-bold text-[#0a1a3a] leading-tight">
                  {activeStage.title}
                </h2>
                <p className="text-[14px] text-[#5a677e] leading-[1.65] mt-2 max-w-[740px]">
                  {activeStage.summary}
                </p>
              </div>
              <span className="inline-block self-start px-3.5 py-1.5 bg-[#f4f6fa] border border-[#e4e8f0] text-[12px] font-semibold text-[#032162] whitespace-nowrap">
                {activeStage.timeline}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#032162] mb-3.5">
                  Mandatory Verification &amp; Execution Steps
                </h3>
                <ul className="space-y-3">
                  {activeStage.steps.map((step) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-[14px] text-[#0a1a3a] leading-[1.6]"
                    >
                      <Check
                        className="w-4 h-4 text-[#96051E] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="bg-[#f4f6fa] border border-[#e4e8f0] p-5">
                  <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#032162] mb-3">
                    <FileText className="w-4 h-4 text-[#96051E]" aria-hidden="true" />
                    <span>Required Documents / Inputs</span>
                  </div>
                  <ul className="space-y-1.5 text-[13px] text-[#26334c]">
                    {activeStage.documents.map((doc) => (
                      <li key={doc}>· {doc}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#02184a] text-white p-5">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f5b4c1] mb-1.5">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Audit Output &amp; Compliance Record</span>
                  </div>
                  <p className="text-[14px] font-semibold leading-snug">
                    {activeStage.auditRecord}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#e4e8f0] flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={activeStageIdx === 0}
                onClick={() => setActiveStageIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold border border-[#d6dce8] text-[#0a1a3a] hover:bg-[#f4f6fa] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Stage</span>
              </button>

              <span className="text-[13px] font-semibold text-[#5a677e] tabular-nums">
                {activeStage.stageNumber} / 08
              </span>

              <button
                type="button"
                disabled={activeStageIdx === stages.length - 1}
                onClick={() =>
                  setActiveStageIdx((prev) =>
                    Math.min(stages.length - 1, prev + 1)
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold bg-[#032162] hover:bg-[#021540] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>Next Stage</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#96051E] mb-2">
                {track === 'security'
                  ? 'PSARA & Statutory Labour Compliance Standard'
                  : 'Facility Operations & Statutory Compliance Standard'}
              </p>
              <h2 className="text-[24px] md:text-[30px] font-bold text-[#0a1a3a] leading-tight">
                End-to-End Governance Matrix (Hiring → Deployment → Exit)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="self-start md:self-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#96051E] hover:text-[#700416] cursor-pointer"
            >
              <span>Apply for Walk-In Interview</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto border border-[#e4e8f0]">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-[#02184a] text-white text-[12px] uppercase tracking-[0.06em]">
                  <th className="py-3.5 px-4 font-semibold">Stage</th>
                  <th className="py-3.5 px-4 font-semibold">Phase</th>
                  <th className="py-3.5 px-4 font-semibold">Process Milestone</th>
                  <th className="py-3.5 px-4 font-semibold">Owner Desk</th>
                  <th className="py-3.5 px-4 font-semibold">Timeline</th>
                  <th className="py-3.5 px-4 font-semibold">Verified Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e8f0] text-[13px]">
                {stages.map((stage) => {
                  const isActive = stage.id === activeStage.id;
                  return (
                    <tr
                      key={stage.id}
                      onClick={() => handleStageSelect(stage)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-[#eef2fb]' : 'hover:bg-[#f4f6fa]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold text-[#96051E] tabular-nums">
                        {stage.stageNumber}
                      </td>
                      <td className="py-3.5 px-4 text-[#5a677e] whitespace-nowrap">
                        {stage.phase}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#0a1a3a]">
                        {stage.shortTitle}
                      </td>
                      <td className="py-3.5 px-4 text-[#26334c]">
                        {stage.ownerDesk}
                      </td>
                      <td className="py-3.5 px-4 text-[#5a677e] whitespace-nowrap">
                        {stage.timeline}
                      </td>
                      <td className="py-3.5 px-4 text-[#26334c]">
                        {stage.auditRecord}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
