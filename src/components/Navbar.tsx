import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { PlayerProfile } from '../types/casino';
import { AnimatedChipCount } from './MotionPrimitives';

interface NavbarProps {
  player: PlayerProfile | null;
  activeSection: string;
  onNavigate: (
    section: 'tables' | 'arena' | 'rules' | 'leaderboard' | 'showdown' | 'ledger'
  ) => void;
  onOpenAuth: (tab?: 'register' | 'login') => void;
  onSignOut: () => void;
  onRefillChips: () => void;
}

export function Navbar({
  player,
  activeSection,
  onNavigate,
  onOpenAuth,
  onSignOut,
  onRefillChips,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navItems: {
    id: 'tables' | 'arena' | 'leaderboard' | 'showdown' | 'ledger';
    label: string;
  }[] = [
    { id: 'tables', label: 'Tables' },
    { id: 'arena', label: 'Play Floor' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'showdown', label: 'Showdown' },
    { id: 'ledger', label: 'Feedback' },
  ];

  const handleNav = (
    id: 'tables' | 'arena' | 'rules' | 'leaderboard' | 'showdown' | 'ledger'
  ) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="border-b border-[#E9E5D9]/12 bg-[#10251F]/95 backdrop-blur-sm md:sticky md:top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#E9E5D9] whitespace-nowrap shrink-0"
        >
          The Velvet Hall
        </a>

        {/* Zone 2: Concise Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A7B89B]"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
                activeSection === item.id
                  ? 'text-[#E9E5D9] border-[#C5A46D]'
                  : 'border-transparent hover:text-[#E9E5D9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {!player ? (
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#C5A46D] text-[#10251F] hover:bg-[#d1b37f] transition-colors whitespace-nowrap shrink-0"
            >
              Claim 1,000 Chips
            </button>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#19382E] border border-[#E9E5D9]/15 text-[#E9E5D9] hover:border-[#C5A46D]/60 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <AnimatedChipCount value={player.chips} className="text-[#C5A46D] font-semibold" />
                <span className="text-[#A7B89B]">Chips</span>
                <span aria-hidden="true" className="text-[#E9E5D9]/30">·</span>
                <span className="max-w-[110px] truncate">{player.displayName.split(' ')[0]}</span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#19382E] border border-[#E9E5D9]/15 shadow-xl p-4 z-50">
                  <div className="pb-3 border-b border-[#E9E5D9]/10">
                    <p className="text-sm font-semibold text-[#E9E5D9] truncate">
                      {player.displayName}
                    </p>
                    <p className="text-xs text-[#A7B89B] mt-0.5 truncate">
                      @{player.handle} · {player.campusHouse}
                    </p>
                  </div>

                  <div className="py-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#A7B89B]">Current Stack</span>
                      <span className="font-mono tabular-nums text-[#E9E5D9] font-semibold">
                        {player.chips.toLocaleString()} chips
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#A7B89B]">Hands Won</span>
                      <span className="font-mono tabular-nums text-[#E9E5D9]">
                        {player.handsWon} / {player.handsPlayed}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E9E5D9]/10 flex flex-col gap-2">
                    {player.chips < 50 && (
                      <button
                        type="button"
                        onClick={() => {
                          onRefillChips();
                          setAccountOpen(false);
                        }}
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#C5A46D] text-[#10251F] hover:bg-[#d1b37f] transition-colors"
                      >
                        Request +500 Fest Refill
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignOut();
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E9E5D9]/15 text-[#E9E5D9] hover:bg-[#10251F] transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E9E5D9]/15 text-[#E9E5D9]"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#E9E5D9]/10 bg-[#10251F] px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="min-h-[44px] text-left px-3 py-2 text-sm font-medium text-[#E9E5D9] rounded-lg hover:bg-[#19382E]"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
