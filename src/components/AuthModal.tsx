import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import type { PlayerProfile } from '../types/casino';
import { api } from '../lib/api';
import { mirrorPlayerToSupabase, supabase } from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  initialTab: 'register' | 'login';
  startingBonus: 1000 | 1500;
  onClose: () => void;
  onSuccess: (token: string, player: PlayerProfile) => void;
}

const CAMPUS_HOUSES = [
  'Open Hall',
  'Cedar Hall',
  'West Quad',
  'Founders House',
  'North Commons',
  'Engineering Society',
  'Oakridge',
  'South Pavilion',
];

export function AuthModal({
  open,
  initialTab,
  startingBonus,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<'register' | 'login'>(initialTab);
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [campusHouse, setCampusHouse] = useState('Open Hall');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBarnabyVip = startingBonus === 1500;

  useEffect(() => {
    setTab(initialTab);
    setError(null);
  }, [initialTab, open, startingBonus]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      if (tab === 'register') {
        const res = await api.register({
          displayName,
          handle,
          campusHouse,
          password,
          bonusSource: isBarnabyVip ? 'barnaby' : 'standard',
        });

        if (supabase && handle.includes('@') && password.length >= 6) {
          supabase.auth
            .signUp({
              email: handle.trim().toLowerCase(),
              password,
              options: {
                data: { display_name: displayName.trim(), campus_house: campusHouse },
              },
            })
            .catch(() => {});
        }
        mirrorPlayerToSupabase({
          id: res.player.id,
          displayName: res.player.displayName,
          handle: res.player.handle,
          campusHouse: res.player.campusHouse,
          chips: res.player.chips,
        }).catch(() => {});

        onSuccess(res.token, res.player);
        onClose();
      } else {
        const res = await api.login({ handle, password });
        onSuccess(res.token, res.player);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sign-in.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#091612]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#19382E] border border-[#E9E5D9]/20 p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#C5A46D] font-medium">
                  {isBarnabyVip
                    ? 'Barnaby Pit Boss VIP Allocation'
                    : 'Play-Money Cashier Cage'}
                </p>
                <h2
                  id="auth-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#E9E5D9] mt-1"
                >
                  {tab === 'register'
                    ? `Claim ${startingBonus.toLocaleString()} Starting Chips`
                    : 'Return to Your Stack'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg text-[#A7B89B] hover:text-[#E9E5D9] hover:bg-[#10251F] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12">
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                }}
                className={`min-h-[36px] rounded-md text-xs font-medium transition-colors ${
                  tab === 'register'
                    ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                    : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                }`}
              >
                New Player Sign-Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                }}
                className={`min-h-[36px] rounded-md text-xs font-medium transition-colors ${
                  tab === 'login'
                    ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                    : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                }`}
              >
                Sign In
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {tab === 'register' && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="block text-xs font-medium text-[#E9E5D9] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={36}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Rhea Sharma"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/20 text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/55"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-handle"
                  className="block text-xs font-medium text-[#E9E5D9] mb-1.5"
                >
                  Campus Handle or Email
                </label>
                <input
                  id="auth-handle"
                  type="text"
                  required
                  minLength={2}
                  maxLength={48}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="rhea.s or rhea@college.edu"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/20 text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/55"
                />
              </div>

              {tab === 'register' && (
                <div>
                  <label
                    htmlFor="auth-house"
                    className="block text-xs font-medium text-[#E9E5D9] mb-1.5"
                  >
                    Hostel / Department / Club
                  </label>
                  <select
                    id="auth-house"
                    value={campusHouse}
                    onChange={(e) => setCampusHouse(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/20 text-sm text-[#E9E5D9]"
                  >
                    {CAMPUS_HOUSES.map((house) => (
                      <option key={house} value={house}>
                        {house}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#E9E5D9] mb-1.5"
                >
                  Passcode
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 4 characters"
                  className="w-full h-11 px-3.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/20 text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/55"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#C5A46D] bg-[#10251F] border border-[#C5A46D]/45 rounded-lg px-3.5 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50"
              >
                {busy
                  ? 'Opening Player Ledger...'
                  : tab === 'register'
                    ? `Register & Receive ${startingBonus.toLocaleString()} Chips`
                    : 'Sign In to Floor'}
              </button>

              <p className="text-[11px] text-center text-[#A7B89B] leading-relaxed">
                Play-money chips have zero monetary value and cannot be exchanged for cash.
              </p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
