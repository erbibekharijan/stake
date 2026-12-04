import { Clock } from 'lucide-react';
import type { TimeEra } from '../types/casino';

interface TimeMachineBarProps {
  era: TimeEra;
  onChangeEra: (next: TimeEra) => void;
  visitorCount: number;
}

const ERAS: { id: TimeEra; label: string; tag: string }[] = [
  { id: '1999', label: '1999', tag: 'Retro' },
  { id: '2010', label: '2010', tag: 'Web 2.0' },
  { id: '2077', label: '2077', tag: 'Cyber' },
  { id: 'now', label: 'Now', tag: 'Present' },
];

export function TimeMachineBar({
  era,
  onChangeEra,
  visitorCount,
}: TimeMachineBarProps) {
  const paddedCounter = String(visitorCount).padStart(6, '0');

  return (
    <div
      data-timemachine-bar="true"
      className="relative z-20 border-b border-[#E9E5D9]/10 bg-[#0D1E19]/75"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-[#A7B89B]">
          <Clock className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
          <span className="font-semibold text-[#E9E5D9] whitespace-nowrap">
            Time Machine
          </span>
          <span aria-hidden="true" className="text-[#E9E5D9]/25">
            ·
          </span>
          <span className="hidden sm:inline whitespace-nowrap">
            {era === '1999'
              ? 'Netscape 4.0 Mode (1999)'
              : era === '2010'
                ? 'Glossy Web 2.0 Era (2010)'
                : era === '2077'
                  ? 'Neon Neural Grid (2077)'
                  : 'Original Velvet Hall'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Time Machine Era Selector"
          className="flex items-center gap-1 p-1 rounded-lg bg-[#10251F] border border-[#E9E5D9]/15"
        >
          {ERAS.map((item) => {
            const active = era === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeEra(item.id)}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C5A46D] text-[#10251F]'
                    : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {era === '1999' && (
        <div className="border-t-2 border-[#C0C0C0] bg-[#000044] text-[#FFFF00] px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono">
            <div className="w-full sm:flex-1 overflow-hidden bg-[#000000] border border-[#00FF00] px-2 py-1">
              <div className="era1999-marquee-track text-[#00FF00]">
                ★ WELCOME TO THE VELVET HALL (1999) ★ BEST VIEWED AT 800x600 ★ UNDER CONSTRUCTION ★ HOVER BARNABY FOR 1,500 CHIPS ★
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="era1999-blink bg-[#FF0000] text-[#FFFF00] font-bold px-1.5 py-0.5 border border-[#FFFF00]">
                NEW!
              </span>
              <span className="bg-[#000000] text-[#00FF00] border border-[#C0C0C0] px-2.5 py-0.5 tabular-nums">
                You are visitor #{paddedCounter}
              </span>
            </div>
          </div>
        </div>
      )}

      {era === '2010' && (
        <div className="border-t border-[#7DD3FC]/30 bg-gradient-to-b from-[#1E446B] to-[#122B47] px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#A3E635] to-[#4D7C0F] text-[#0F172A] font-bold border border-white/70 shadow-md">
                Web 2.0
              </span>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white font-semibold border border-white/60 shadow">
                BETA
              </span>
              <span className="text-[#E0F2FE] font-medium">
                AJAX Live Tables &amp; Glossy Drop-Shadow Engine Enabled
              </span>
            </div>
            <span className="text-[#BAE6FD] font-semibold">
              ★★★★★ Rated 5.0 Stars
            </span>
          </div>
        </div>
      )}

      {era === '2077' && (
        <div className="border-t border-[#00F5D4]/60 bg-[#050816] px-4 py-2">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#00F5D4]">
              SECTOR 2077 · NEURAL CASINO LINK SYNCHRONIZED
            </span>
            <span className="text-[#FF77B7]">
              HOLO-MASCOT &amp; CYBER-FELT ACTIVE
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
