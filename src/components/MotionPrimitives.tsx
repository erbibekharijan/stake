import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  animate,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import type { CardItem } from '../types/casino';

export function AnimatedChipCount({
  value,
  className = '',
}: {
  value: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    if (start === value) {
      setDisplay(value);
      return;
    }
    const controls = animate(start, value, {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {display.toLocaleString()}
    </span>
  );
}

/** True double-sided 3D flipping playing card with subtle tilt & deal arc */
export function PlayingCard({
  card,
  index = 0,
  compact = false,
}: {
  card: CardItem;
  index?: number;
  compact?: boolean;
}) {
  const isRed = card.suit === '♥' || card.suit === '♦';
  const sizeClass = compact
    ? 'w-14 h-20'
    : 'w-[4.5rem] h-[6.4rem] sm:w-20 sm:h-28';

  return (
    <div className={`perspective-1000 shrink-0 ${sizeClass}`}>
      <motion.div
        initial={{
          opacity: 0,
          y: -26,
          z: 60,
          scale: 0.88,
          rotateX: 22,
          rotateY: card.hidden ? 180 : 180,
        }}
        animate={{
          opacity: 1,
          y: 0,
          z: 0,
          scale: 1,
          rotateX: 0,
          rotateY: card.hidden ? 180 : 0,
        }}
        whileHover={{
          y: -4,
          rotateX: 6,
          rotateY: card.hidden ? 180 : -6,
          transition: { duration: 0.16 },
        }}
        transition={{
          duration: 0.45,
          delay: Math.min(index * 0.07, 0.28),
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative w-full h-full preserve-3d select-none cursor-default"
        aria-label={card.hidden ? 'Hidden card' : `${card.rank} of ${card.suit}`}
      >
        {/* Front Face */}
        <div
          className={`absolute inset-0 backface-hidden ${
            compact ? 'rounded-lg p-1.5' : 'rounded-xl p-2'
          } bg-[#E9E5D9] border border-[#C5A46D]/45 shadow-[0_10px_22px_rgba(0,0,0,0.45)] flex flex-col justify-between overflow-hidden ${
            isRed ? 'text-[#9A2E23]' : 'text-[#10251F]'
          }`}
        >
          {/* Subtle top specular gloss */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-white/35 via-transparent to-black/5 pointer-events-none"
          />

          <div className="relative z-10 flex flex-col items-start leading-none">
            <span className={`${compact ? 'text-xs' : 'text-sm sm:text-base'} font-bold font-mono`}>
              {card.rank}
            </span>
            <span className={`${compact ? 'text-xs' : 'text-sm'} leading-none mt-0.5`}>
              {card.suit}
            </span>
          </div>
          <div className="relative z-10 self-center leading-none">
            <span className={`${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
              {card.suit}
            </span>
          </div>
          <div className="relative z-10 flex flex-col items-end leading-none rotate-180">
            <span className={`${compact ? 'text-xs' : 'text-sm sm:text-base'} font-bold font-mono`}>
              {card.rank}
            </span>
          </div>
        </div>

        {/* Back Face (180deg rotated) */}
        <div
          style={{ transform: 'rotateY(180deg)' }}
          className={`absolute inset-0 backface-hidden ${
            compact ? 'rounded-lg p-1.5' : 'rounded-xl p-2'
          } bg-[#19382E] border border-[#C5A46D]/60 shadow-[0_10px_22px_rgba(0,0,0,0.45)]`}
        >
          <div className="w-full h-full rounded-md border border-[#C5A46D]/35 flex items-center justify-center bg-[repeating-linear-gradient(45deg,rgba(197,164,109,0.12)_0px,rgba(197,164,109,0.12)_4px,transparent_4px,transparent_8px)]">
            <div className="w-5 h-5 rotate-45 border border-[#C5A46D]/65 bg-[#10251F]/70" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** 3D Interactive Tilt Container for cards and hero showcase */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 7,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [intensity, -intensity]), {
    stiffness: 260,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-intensity, intensity]), {
    stiffness: 260,
    damping: 24,
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className={`perspective-1200 ${className}`}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY }}
        className="w-full h-full preserve-3d will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** 3D Clay Chip Pot Indicator showing stacked chips on the felt */
export function TableChipPot({ amount }: { amount: number }) {
  const chipCount = Math.min(7, Math.max(1, Math.ceil(amount / 40)));
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="relative w-7 h-7 flex items-end justify-center" aria-hidden="true">
        {Array.from({ length: chipCount }).map((_, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: -idx * 2.5, opacity: 1 }}
            transition={{ duration: 0.22, delay: idx * 0.03 }}
            className="absolute bottom-0 w-6 h-3.5 rounded-full border border-[#E9E5D9]/65 shadow-sm"
            style={{
              backgroundColor: idx % 2 === 0 ? '#C5A46D' : '#19382E',
              zIndex: idx,
            }}
          />
        ))}
      </div>
      <span className="font-mono tabular-nums text-xs font-semibold text-[#C5A46D]">
        {amount} Chips
      </span>
    </div>
  );
}

/** Celebratory Win Burst & Floating Chip Delta */
const BURST_PARTICLES = [
  { x: -72, y: -56, rot: -45 },
  { x: -34, y: -78, rot: 25 },
  { x: 18, y: -84, rot: -20 },
  { x: 68, y: -62, rot: 50 },
  { x: -86, y: -14, rot: 35 },
  { x: 88, y: -16, rot: -40 },
  { x: -48, y: 24, rot: 15 },
  { x: 52, y: 20, rot: -30 },
];

export function triggerWinPop(amount: number, gameLabel?: string) {
  if (typeof window === 'undefined' || amount <= 0) return;
  window.dispatchEvent(
    new CustomEvent<{ amount: number; gameLabel?: string }>('velvet-hall:i-win', {
      detail: { amount, gameLabel },
    })
  );
}

export function WinBurstEffect({
  winKey,
  deltaAmount,
}: {
  winKey: number;
  deltaAmount: number;
}) {
  useEffect(() => {
    if (winKey > 0 && deltaAmount > 0) {
      triggerWinPop(deltaAmount);
    }
  }, [winKey, deltaAmount]);

  return (
    <AnimatePresence>
      {winKey > 0 && deltaAmount > 0 && (
        <motion.div
          key={winKey}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-30"
        >
          {BURST_PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 12, scale: 0.4, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0.6, 1.1, 0.7],
                opacity: [1, 1, 0],
                rotate: p.rot,
              }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-3.5 h-3.5 rounded-full border border-[#E9E5D9]/80 shadow-md"
              style={{
                backgroundColor: idx % 2 === 0 ? '#C5A46D' : '#A7B89B',
              }}
            />
          ))}

          <motion.div
            initial={{ y: 14, opacity: 0, scale: 0.85 }}
            animate={{ y: -34, opacity: [0, 1, 1, 0], scale: 1 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            className="px-3.5 py-1.5 rounded-lg bg-[#C5A46D] text-[#10251F] font-mono tabular-nums text-sm font-bold shadow-xl"
          >
            +{deltaAmount.toLocaleString()} Chips
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CHIP_DENOMINATIONS = [10, 25, 50, 100, 250];

export function ChipSelector({
  bet,
  onSelectBet,
  minBet,
  maxBet,
  playerChips,
  disabled,
}: {
  bet: number;
  onSelectBet: (amount: number) => void;
  minBet: number;
  maxBet: number;
  playerChips: number;
  disabled?: boolean;
}) {
  const validAmounts = CHIP_DENOMINATIONS.filter(
    (v) => v >= minBet && v <= maxBet
  );
  if (validAmounts.length === 0 || validAmounts[0] > minBet) {
    validAmounts.unshift(minBet);
  }
  const uniqueAmounts = Array.from(new Set(validAmounts)).sort((a, b) => a - b);

  return (
    <div className="flex flex-wrap items-center gap-2 perspective-1000">
      <span className="text-xs text-[#A7B89B] mr-1 whitespace-nowrap">
        Wager
      </span>
      {uniqueAmounts.map((amount) => {
        const active = bet === amount;
        const unaffordable = playerChips < amount;
        return (
          <motion.button
            key={amount}
            type="button"
            disabled={disabled || unaffordable}
            whileHover={
              disabled || unaffordable
                ? undefined
                : { y: -4, rotateX: 16, scale: 1.05 }
            }
            whileTap={
              disabled || unaffordable
                ? undefined
                : { y: 1, scale: 0.94 }
            }
            transition={{ duration: 0.14 }}
            onClick={() => onSelectBet(amount)}
            className={`relative min-h-[42px] px-3.5 py-2 rounded-full font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors border-2 border-dashed ${
              active
                ? 'bg-[#C5A46D] text-[#10251F] border-[#10251F]/45 shadow-[0_6px_0_#8a6f42,0_10px_16px_rgba(0,0,0,0.4)]'
                : 'bg-[#10251F] text-[#E9E5D9] border-[#E9E5D9]/25 hover:border-[#C5A46D]/75 shadow-[0_4px_0_#091612]'
            } disabled:opacity-35 disabled:cursor-not-allowed`}
          >
            {amount}
          </motion.button>
        );
      })}
    </div>
  );
}
