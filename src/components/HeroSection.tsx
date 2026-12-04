import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { PlayerProfile } from '../types/casino';
import { AnimatedChipCount, Tilt3DCard } from './MotionPrimitives';
import { triggerMascotLine } from './MascotCommentator';

interface HeroSectionProps {
  player: PlayerProfile | null;
  stats: {
    totalPlayers: number;
    openSeats: number;
    totalSeats: number;
    activeTables: number;
  };
  onClaimChips: () => void;
  onEnterFloor: () => void;
  onExploreTables: () => void;
}

export function HeroSection({
  player,
  stats,
  onClaimChips,
  onEnterFloor,
  onExploreTables,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const [escapes, setEscapes] = useState(0);
  const [isFloating, setIsFloating] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const lastEscapeAtRef = useRef<number>(0);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 320, damping: 24 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 24 });

  const surrendered = escapes >= 4;

  const dockButtonHome = () => {
    setIsFloating(false);
    rawX.jump(0);
    rawY.jump(0);
    springX.jump(0);
    springY.jump(0);
  };

  useEffect(() => {
    if (player) {
      setEscapes(0);
      dockButtonHome();
    }
  }, [player]);

  useEffect(() => {
    if (!isFloating && escapes === 0) return;

    const onScrollCheck = () => {
      const heroRect = heroRef.current?.getBoundingClientRect();
      const scrolledPastHero =
        window.scrollY > 220 || (heroRect ? heroRect.bottom < 220 || heroRect.top < -140 : false);

      if (scrolledPastHero) {
        if (escapes < 4) {
          setEscapes(0);
        }
        dockButtonHome();
      }
    };

    window.addEventListener('scroll', onScrollCheck, { passive: true });
    return () => window.removeEventListener('scroll', onScrollCheck);
  }, [isFloating, escapes]);

  const computeFarPosition = (jumpStep: number) => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const rect = btnRef.current?.getBoundingClientRect();
    const bw = rect?.width || 240;
    const bh = rect?.height || 48;

    const timeBarEl =
      typeof document !== 'undefined'
        ? document.querySelector('[data-timemachine-bar="true"]')
        : null;
    const timeBarBottom = timeBarEl ? timeBarEl.getBoundingClientRect().bottom : 124;

    const minX = 20;
    const minY = Math.max(136, Math.ceil(timeBarBottom) + 18);
    const maxX = Math.max(minX + 20, vw - bw - 28);
    const maxY = Math.max(minY + 48, vh - bh - 92);

    const targets = [
      { x: Math.round(maxX * 0.94), y: Math.round(Math.max(minY, minY + 18)) },
      { x: Math.round(maxX * 0.72), y: Math.round(maxY * 0.92) },
      { x: Math.round(Math.max(minX, vw * 0.05)), y: Math.round(Math.max(minY, minY + (maxY - minY) * 0.25)) },
    ];

    return targets[jumpStep] || targets[0];
  };

  const launchTo = (target: { x: number; y: number }, firstLaunch: boolean) => {
    if (firstLaunch && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      rawX.jump(rect.left);
      rawY.jump(rect.top);
      springX.jump(rect.left);
      springY.jump(rect.top);
      setIsFloating(true);
      requestAnimationFrame(() => {
        rawX.set(target.x);
        rawY.set(target.y);
      });
    } else {
      rawX.set(target.x);
      rawY.set(target.y);
    }
  };

  const triggerEscape = () => {
    if (player || escapes >= 4) return;

    const heroRect = heroRef.current?.getBoundingClientRect();
    if (window.scrollY > 200 || (heroRect && heroRect.top < -120)) {
      setEscapes(0);
      dockButtonHome();
      return;
    }

    const now = Date.now();
    if (now - lastEscapeAtRef.current < 320) return;
    lastEscapeAtRef.current = now;

    if (escapes === 0) {
      const next = computeFarPosition(0);
      setEscapes(1);
      launchTo(next, true);
      triggerMascotLine('runaway_jump_1');
    } else if (escapes === 1) {
      const next = computeFarPosition(1);
      setEscapes(2);
      launchTo(next, false);
      triggerMascotLine('runaway_jump_2');
    } else if (escapes === 2) {
      const next = computeFarPosition(2);
      setEscapes(3);
      launchTo(next, false);
      triggerMascotLine('runaway_jump_3');
    } else if (escapes === 3) {
      setEscapes(4);
      triggerMascotLine('runaway_win', 'Fine. You win.');
    }
  };

  const handlePrimaryClick = (e: MouseEvent<HTMLButtonElement>) => {
    const isKeyboardActivation = e.detail === 0;
    if (!player && !isKeyboardActivation && escapes < 4) {
      e.preventDefault();
      triggerEscape();
      return;
    }

    dockButtonHome();
    if (!player) {
      onClaimChips();
    } else {
      onEnterFloor();
    }
  };

  const primaryLabel = surrendered && !player
    ? 'Fine. You win. Claim Chips'
    : !player
      ? 'Claim 1,000 Starting Chips'
      : 'Play at the Active Floor';

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative z-30 pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[#E9E5D9]/10"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Kinetic Editorial Headline + Primary CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center py-2">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm text-[#A7B89B] tracking-wide mb-4"
            >
              College Fest Night · Play-Money Chips Only · Zero Real Currency
            </motion.p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-semibold leading-[1.04] tracking-tight text-[#E9E5D9] max-w-xl">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  Sharp nerves,{' '}
                  <em className="italic font-medium text-[#C5A46D]">velvet</em>
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                >
                  tables, &amp; friendly rivalry.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base sm:text-[1.0625rem] leading-relaxed text-[#E9E5D9]/80 max-w-lg"
            >
              Take a chair, claim 1,000 complimentary fest chips, and test your read across six
              live tables—from 3:2 Blackjack to the brass Roulette wheel—while climbing tonight’s
              campus leaderboard.
            </motion.p>

            <div className="mt-8 flex flex-wrap items-center gap-4 min-h-[52px]">
              {isFloating && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[236px] h-[46px] rounded-lg border border-dashed border-[#C5A46D]/30"
                />
              )}

              <motion.button
                ref={btnRef}
                type="button"
                data-runaway-btn="true"
                onMouseEnter={triggerEscape}
                onMouseLeave={() => {
                  if (surrendered) {
                    dockButtonHome();
                  }
                }}
                onFocus={dockButtonHome}
                onClick={handlePrimaryClick}
                style={
                  isFloating
                    ? {
                        position: 'fixed',
                        left: 0,
                        top: 0,
                        x: springX,
                        y: springY,
                        zIndex: 50,
                      }
                    : undefined
                }
                animate={{ scale: surrendered ? 1.03 : 1 }}
                transition={{ duration: 0.2 }}
                className="min-h-[46px] px-6 py-3 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <button
                type="button"
                onClick={onExploreTables}
                className="min-h-[46px] px-4 py-3 text-sm font-medium text-[#E9E5D9] hover:text-[#C5A46D] transition-colors whitespace-nowrap shrink-0"
              >
                Browse live tables
              </button>
            </div>
          </div>

          {/* Right Column: 3D Tilt Editorial Table Still-Life */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <Tilt3DCard intensity={6} className="h-72 sm:h-96 lg:h-full min-h-[320px]">
              <div className="relative w-full h-full rounded-xl overflow-hidden border border-[#E9E5D9]/15 bg-[#19382E] shadow-2xl">
                {!imgError ? (
                  <img
                    src="/src/assets/images/casino_hero_table_1796367345958.jpg"
                    alt="Overhead view of a forest green felt card table with ivory playing cards and clay poker chips"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#19382E]">
                    <span className="font-display text-2xl text-[#C5A46D]">The Velvet Hall</span>
                    <span className="text-sm text-[#A7B89B] mt-2">
                      Six live tables open for play-money wagers
                    </span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#10251F]/65 via-transparent to-transparent pointer-events-none"
                />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#E9E5D9]/90 pointer-events-none">
                  <span>Main Atrium · Doors Open Until Midnight</span>
                  <span className="font-mono tabular-nums text-[#C5A46D]">
                    {stats.openSeats} Open Seats
                  </span>
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Live Floor Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-[#E9E5D9]/12 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#E9E5D9]/12">
          <div className="lg:pr-6">
            <p className="text-xs text-[#A7B89B]">Active Tables</p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#E9E5D9] font-mono tabular-nums">
              <AnimatedChipCount value={stats.activeTables} />
            </p>
          </div>

          <div className="lg:px-6">
            <p className="text-xs text-[#A7B89B]">Seats Available Now</p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#C5A46D] font-mono tabular-nums">
              <AnimatedChipCount value={stats.openSeats} />
              <span className="text-base font-normal text-[#A7B89B]">
                {' '}
                / {stats.totalSeats}
              </span>
            </p>
          </div>

          <div className="lg:px-6">
            <p className="text-xs text-[#A7B89B]">Registered Players</p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#E9E5D9] font-mono tabular-nums">
              <AnimatedChipCount value={stats.totalPlayers} />
            </p>
          </div>

          <div className="lg:pl-6">
            <p className="text-xs text-[#A7B89B]">Starting Allocation</p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#E9E5D9] font-mono tabular-nums">
              1,000 <span className="text-base font-sans font-normal text-[#A7B89B]">Chips</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
