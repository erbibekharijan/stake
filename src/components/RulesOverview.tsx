import { useState } from 'react';
import type { CasinoTable } from '../types/casino';

interface RulesOverviewProps {
  tables: CasinoTable[];
  onPlayTable: (tableId: string) => void;
}

export function RulesOverview({ tables, onPlayTable }: RulesOverviewProps) {
  const [selectedId, setSelectedId] = useState(tables[0]?.id || 'blackjack-1');
  const active = tables.find((t) => t.id === selectedId) || tables[0];

  if (!active) return null;

  return (
    <section id="rules" className="relative z-10 py-14 sm:py-16 border-b border-[#E9E5D9]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Index & Fest Guidelines */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs sm:text-sm text-[#A7B89B]">
                First-Timer Field Guide
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
                Simple Rules Before You Sit
              </h2>
              <p className="text-sm text-[#E9E5D9]/75 mt-3 leading-relaxed">
                Every table runs purely on play-money fest chips. Pick any game below to review the
                rounds, payouts, and table limits in thirty seconds.
              </p>
            </div>

            <div className="divide-y divide-[#E9E5D9]/10 border-t border-b border-[#E9E5D9]/10">
              {tables.map((t, index) => {
                const isSelected = t.id === active.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left transition-colors ${
                      isSelected ? 'text-[#C5A46D]' : 'text-[#E9E5D9] hover:text-[#C5A46D]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-xs text-[#A7B89B]">
                        0{index + 1}
                      </span>
                      <span className="font-medium text-sm truncate">{t.name}</span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#A7B89B] shrink-0">
                      {t.minBet}–{t.maxBet}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl overflow-hidden border border-[#E9E5D9]/12 bg-[#19382E] aspect-[4/3]">
                <img
                  src="/src/assets/images/blackjack_felt_banner_1796367347032.jpg"
                  alt="Vintage ivory Blackjack cards next to brass and green clay chips on baize felt"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden border border-[#E9E5D9]/12 bg-[#19382E] aspect-[4/3]">
                <img
                  src="/src/assets/images/roulette_brass_wheel_1796367347049.jpg"
                  alt="Classic walnut and brushed brass European roulette wheel on dark green felt"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Selected Table Rule Sheet */}
          <div className="lg:col-span-7 rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E9E5D9]/10">
              <div>
                <p className="text-xs text-[#A7B89B]">
                  {active.location} · {active.dealerName}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#E9E5D9] mt-1">
                  {active.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onPlayTable(active.id)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#C5A46D] text-[#10251F] text-xs font-semibold hover:bg-[#d1b37f] transition-colors whitespace-nowrap shrink-0"
              >
                Play This Table
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#C5A46D] mb-1.5">Objective</p>
              <p className="text-sm sm:text-base text-[#E9E5D9] leading-relaxed">
                {active.rules.goal}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#C5A46D] mb-2.5">How a Round Works</p>
              <ol className="space-y-2.5 text-sm text-[#E9E5D9]/85">
                {active.rules.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 leading-relaxed">
                    <span className="font-mono tabular-nums text-xs text-[#A7B89B] pt-1">
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="pt-4 border-t border-[#E9E5D9]/10">
              <p className="text-xs font-semibold text-[#C5A46D] mb-3">Table Payouts</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {active.rules.payouts.map((p) => (
                  <div
                    key={p.label}
                    className="p-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/10"
                  >
                    <p className="text-xs text-[#A7B89B] leading-snug">{p.label}</p>
                    <p className="font-mono tabular-nums text-sm font-semibold text-[#E9E5D9] mt-1.5">
                      {p.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-[#A7B89B] pt-2 border-t border-[#E9E5D9]/10">
              House Tip: {active.rules.tip}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
