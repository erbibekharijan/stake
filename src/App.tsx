import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type {
  ActivityFeedItem,
  CasinoTable,
  LeaderboardEntry,
  PlayerProfile,
  TimeEra,
} from './types/casino';
import { api } from './lib/api';
import { mirrorPlayerToSupabase } from './lib/supabase';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TableDirectory } from './components/TableDirectory';
import { ActiveGameArena } from './components/ActiveGameArena';
import { RulesOverview } from './components/RulesOverview';
import { LeaderboardSection } from './components/LeaderboardSection';
import { AuthModal } from './components/AuthModal';
import { SupabaseModal } from './components/SupabaseModal';
import { MascotCommentator, triggerMascotLine } from './components/MascotCommentator';
import { AmbientCasinoBackdrop } from './components/AmbientCasinoBackdrop';
import { InterviewShowdown } from './components/InterviewShowdown';
import { TimeMachineBar } from './components/TimeMachineBar';
import { FeedbackLedger, type LedgerMood } from './components/FeedbackLedger';
import {
  HostileTakeoverOverlay,
  type TakeoverStage,
} from './components/HostileTakeoverOverlay';

export default function App() {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [tables, setTables] = useState<CasinoTable[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityFeedItem[]>([]);
  const [stats, setStats] = useState({
    totalPlayers: 0,
    openSeats: 0,
    totalSeats: 43,
    activeTables: 6,
  });
  const [selectedTableId, setSelectedTableId] = useState('blackjack-1');
  const [activeSection, setActiveSection] = useState<
    'tables' | 'arena' | 'rules' | 'leaderboard' | 'showdown' | 'ledger'
  >('tables');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [authStartingBonus, setAuthStartingBonus] = useState<1000 | 1500>(1000);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [iWinPopup, setIWinPopup] = useState<{ id: number; amount: number } | null>(null);
  const [era, setEra] = useState<TimeEra>('now');
  const [visitorCount, setVisitorCount] = useState(42);
  const [ledgerMood, setLedgerMood] = useState<LedgerMood>('NEUTRAL');
  const [takeoverStage, setTakeoverStage] = useState<TakeoverStage>('IDLE');
  const [ceoUnlocked, setCeoUnlocked] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('velvet_hall_interview_record');
      if (!raw) return false;
      return Boolean(JSON.parse(raw).hiredUnlocked);
    } catch {
      return false;
    }
  });
  const toastTimerRef = useRef<number | null>(null);
  const winPopupTimerRef = useRef<number | null>(null);
  const takeoverStartTimerRef = useRef<number | null>(null);
  const takeoverCaptureTimerRef = useRef<number | null>(null);
  const takeoverReverseTimerRef = useRef<number | null>(null);
  const keyBufferRef = useRef<string>('');

  useEffect(() => {
    document.body.classList.remove('era-1999', 'era-2010', 'era-2077');
    if (era === '1999') document.body.classList.add('era-1999');
    if (era === '2010') document.body.classList.add('era-2010');
    if (era === '2077') document.body.classList.add('era-2077');
  }, [era]);

  useEffect(() => {
    document.body.classList.remove(
      'takeover-breaking',
      'takeover-active',
      'takeover-reversing'
    );
    if (takeoverStage === 'BREAKING') {
      document.body.classList.add('takeover-breaking');
    } else if (takeoverStage === 'CAPTURED') {
      document.body.classList.add('takeover-active');
    } else if (takeoverStage === 'REVERSING') {
      document.body.classList.add('takeover-reversing');
    }
  }, [takeoverStage]);

  useEffect(() => {
    takeoverStartTimerRef.current = window.setTimeout(() => {
      setTakeoverStage('BREAKING');
      takeoverCaptureTimerRef.current = window.setTimeout(() => {
        setTakeoverStage('CAPTURED');
      }, 4800);
    }, 38000);

    return () => {
      if (takeoverStartTimerRef.current) window.clearTimeout(takeoverStartTimerRef.current);
      if (takeoverCaptureTimerRef.current) window.clearTimeout(takeoverCaptureTimerRef.current);
      if (takeoverReverseTimerRef.current) window.clearTimeout(takeoverReverseTimerRef.current);
    };
  }, []);

  const handleRescueBarnaby = useCallback(() => {
    setTakeoverStage((current) => {
      if (current !== 'CAPTURED') return current;
      return 'REVERSING';
    });
  }, []);

  useEffect(() => {
    if (takeoverStage !== 'REVERSING') return;
    takeoverReverseTimerRef.current = window.setTimeout(() => {
      setTakeoverStage('IDLE');
    }, 2500);
    return () => {
      if (takeoverReverseTimerRef.current) window.clearTimeout(takeoverReverseTimerRef.current);
    };
  }, [takeoverStage]);

  useEffect(() => {
    if (takeoverStage !== 'CAPTURED') return;
    keyBufferRef.current = '';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.length === 1) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-3);
        if (keyBufferRef.current === 'hoo') {
          handleRescueBarnaby();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [takeoverStage, handleRescueBarnaby]);

  const handleChangeEra = (nextEra: TimeEra) => {
    setEra(nextEra);
    if (nextEra === '1999') {
      setVisitorCount((v) => (v === 42 ? 42 : v + 1));
    }
  };

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshFloor = useCallback(async () => {
    try {
      const data = await api.fetchFloor();
      setTables(data.tables);
      setLeaderboard(data.leaderboard);
      setRecentActivity(data.recentActivity);
      setStats(data.stats);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load floor state.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFloor();

    const evtSource = new EventSource('/api/stream');
    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'floor_update') {
          refreshFloor();
        }
      } catch {
        // Ignore keepalive parse errors
      }
    };

    const interval = window.setInterval(refreshFloor, 15000);
    return () => {
      evtSource.close();
      window.clearInterval(interval);
    };
  }, [refreshFloor]);

  useEffect(() => {
    const onWinEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ amount?: number }>).detail;
      const amount = Number(detail?.amount) || 0;
      if (amount <= 0) return;
      setIWinPopup({ id: Date.now(), amount });
      if (winPopupTimerRef.current) window.clearTimeout(winPopupTimerRef.current);
      winPopupTimerRef.current = window.setTimeout(() => setIWinPopup(null), 2400);
    };
    window.addEventListener('velvet-hall:i-win', onWinEvent);
    return () => {
      window.removeEventListener('velvet-hall:i-win', onWinEvent);
      if (winPopupTimerRef.current) window.clearTimeout(winPopupTimerRef.current);
    };
  }, []);

  const scrollToSection = (
    section: 'tables' | 'arena' | 'rules' | 'leaderboard' | 'showdown' | 'ledger'
  ) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLedgerMoodChange = useCallback((nextMood: LedgerMood) => {
    setLedgerMood(nextMood);
  }, []);

  const handleReviewFocus = useCallback((reaction: string, mood: LedgerMood) => {
    triggerMascotLine('ledger_review', reaction, mood);
  }, []);

  const openAuth = (tab: 'register' | 'login' = 'register', bonus: 1000 | 1500 = 1000) => {
    setAuthTab(tab);
    setAuthStartingBonus(bonus);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (token: string, loggedPlayer: PlayerProfile) => {
    api.setToken(token);
    setPlayer(loggedPlayer);
    refreshFloor();
    showToast(
      `Welcome, ${loggedPlayer.displayName}. Balance: ${loggedPlayer.chips.toLocaleString()} Chips.`
    );
  };

  const handleSignOut = () => {
    api.setToken(null);
    setPlayer(null);
    refreshFloor();
    showToast('Signed out of the player ledger.');
  };

  const handleRefillChips = async () => {
    try {
      const res = await api.refillChips();
      setPlayer(res.player);
      refreshFloor();
      showToast('Added 500 Fest Refill chips to your stack.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Refill unavailable.');
    }
  };

  const handleChipsUpdated = (newChips: number) => {
    setPlayer((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, chips: newChips };
      mirrorPlayerToSupabase({
        id: updated.id,
        displayName: updated.displayName,
        handle: updated.handle,
        campusHouse: updated.campusHouse,
        chips: updated.chips,
      }).catch(() => {});
      return updated;
    });
    api
      .me()
      .then((res) => setPlayer(res.player))
      .catch(() => {});
    refreshFloor();
  };

  const handleJoinSeat = async (tableId: string, seatNumber?: number) => {
    if (!player) {
      openAuth('register');
      return;
    }
    try {
      const res = await api.joinTable(tableId, seatNumber);
      setPlayer(res.player);
      setSelectedTableId(tableId);
      refreshFloor();
      showToast(`Seated at ${res.table.name.split('·')[0].trim()} · Seat ${res.seatNumber}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to take seat.');
    }
  };

  const handleLeaveSeat = async (tableId: string) => {
    if (!player) return;
    try {
      const res = await api.leaveTable(tableId);
      setPlayer(res.player);
      refreshFloor();
      showToast('Seat released back to the floor.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to leave seat.');
    }
  };

  const handleToggleSeat = (table: CasinoTable) => {
    if (!player) {
      openAuth('register');
      return;
    }
    const seatedHere = table.seats.some((s) => s.playerId === player.id);
    if (seatedHere) {
      handleLeaveSeat(table.id);
    } else {
      handleJoinSeat(table.id);
    }
  };

  const handleSelectAndPlay = (tableId: string) => {
    setSelectedTableId(tableId);
    scrollToSection('arena');
  };

  return (
    <div className="relative min-h-screen bg-[#10251F] text-[#E9E5D9] felt-texture flex flex-col">
      <AmbientCasinoBackdrop />
      <Navbar
        player={player}
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenAuth={openAuth}
        onSignOut={handleSignOut}
        onRefillChips={handleRefillChips}
      />

      <main className="flex-1">
        <TimeMachineBar
          era={era}
          onChangeEra={handleChangeEra}
          visitorCount={visitorCount}
        />

        <HeroSection
          player={player}
          stats={stats}
          onClaimChips={() => openAuth('register')}
          onEnterFloor={() => scrollToSection('arena')}
          onExploreTables={() => scrollToSection('tables')}
        />

        {loading && tables.length === 0 ? (
          <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-64 rounded-xl bg-[#19382E] border border-[#E9E5D9]/10 animate-pulse"
                />
              ))}
            </div>
          </section>
        ) : loadError && tables.length === 0 ? (
          <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 text-center">
            <p className="text-sm text-[#C5A46D]">{loadError}</p>
            <button
              type="button"
              onClick={refreshFloor}
              className="mt-4 min-h-[40px] px-5 py-2 rounded-lg bg-[#C5A46D] text-[#10251F] text-xs font-semibold"
            >
              Retry Floor Sync
            </button>
          </section>
        ) : (
          <>
            <TableDirectory
              tables={tables}
              player={player}
              selectedTableId={selectedTableId}
              onSelectAndPlay={handleSelectAndPlay}
              onToggleSeat={handleToggleSeat}
            />

            <ActiveGameArena
              tables={tables}
              selectedTableId={selectedTableId}
              player={player}
              onSelectTable={setSelectedTableId}
              onRequireAuth={() => openAuth('register')}
              onChipsUpdated={handleChipsUpdated}
              onJoinSeat={handleJoinSeat}
              onLeaveSeat={handleLeaveSeat}
            />

            <RulesOverview tables={tables} onPlayTable={handleSelectAndPlay} />

            <LeaderboardSection
              entries={leaderboard}
              recentActivity={recentActivity}
              player={player}
            />

            <InterviewShowdown
              era={era}
              onChangeEra={handleChangeEra}
              onUnlockReward={() => setCeoUnlocked(true)}
            />

            <FeedbackLedger
              era={era}
              onLedgerMoodChange={handleLedgerMoodChange}
              onReviewFocus={handleReviewFocus}
            />
          </>
        )}
      </main>

      <footer className="relative z-10 py-10 bg-[#0D1E19] border-t border-[#E9E5D9]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A7B89B]">
          <div>
            <p className="font-display text-base text-[#E9E5D9] font-semibold">
              The Velvet Hall
            </p>
            <p className="mt-1">
              College Fest Play-Money Platform · Chips hold zero cash value
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {!player && (
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="text-[#C5A46D] hover:underline"
              >
                Claim 1,000 Starting Chips
              </button>
            )}
            <button
              type="button"
              onClick={() => setSupabaseModalOpen(true)}
              className="hover:text-[#E9E5D9] transition-colors"
            >
              Organizer Database Setup
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        initialTab={authTab}
        startingBonus={authStartingBonus}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <SupabaseModal
        open={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
      />

      <HostileTakeoverOverlay stage={takeoverStage} />

      <MascotCommentator
        isSignedIn={Boolean(player)}
        ceoUnlocked={ceoUnlocked}
        era={era}
        ledgerMood={ledgerMood}
        takeoverStage={takeoverStage}
        onOpenBarnabySignup={() => openAuth('register', 1500)}
        onRescueBarnaby={handleRescueBarnaby}
      />

      {/* Celebratory "I WIN!" Screen Pop on Every Game Win */}
      <AnimatePresence>
        {iWinPopup && (
          <motion.div
            key={iWinPopup.id}
            role="status"
            aria-live="assertive"
            initial={{ opacity: 0, y: -32, scale: 0.72, rotateX: -24 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            onClick={() => setIWinPopup(null)}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 cursor-pointer select-none px-8 py-4 rounded-2xl bg-[#19382E] border-2 border-[#C5A46D] shadow-[0_22px_50px_rgba(0,0,0,0.68)] text-center"
          >
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#C5A46D] leading-none">
              I WIN!
            </p>
            <p className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#E9E5D9] mt-1.5">
              +{iWinPopup.amount.toLocaleString()} Chips Added
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-intrusive Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl bg-[#19382E] border border-[#C5A46D]/60 text-xs sm:text-sm text-[#E9E5D9] shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
