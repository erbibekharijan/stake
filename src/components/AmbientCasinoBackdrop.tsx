import { motion } from 'motion/react';

const FLOATING_SUITS: {
  symbol: string;
  x: string;
  y: string;
  size: string;
  duration: number;
  delay: number;
  rotateFrom: number;
  rotateTo: number;
}[] = [
  { symbol: '♠', x: '6%', y: '14%', size: 'text-5xl', duration: 22, delay: 0, rotateFrom: -8, rotateTo: 10 },
  { symbol: '♦', x: '88%', y: '18%', size: 'text-4xl', duration: 26, delay: 2, rotateFrom: 12, rotateTo: -10 },
  { symbol: '♣', x: '12%', y: '56%', size: 'text-6xl', duration: 28, delay: 1.5, rotateFrom: -12, rotateTo: 8 },
  { symbol: '♥', x: '84%', y: '52%', size: 'text-5xl', duration: 24, delay: 3, rotateFrom: 6, rotateTo: -12 },
  { symbol: '♠', x: '48%', y: '78%', size: 'text-5xl', duration: 30, delay: 0.8, rotateFrom: -6, rotateTo: 9 },
  { symbol: '♦', x: '91%', y: '82%', size: 'text-4xl', duration: 21, delay: 2.5, rotateFrom: 10, rotateTo: -8 },
];

export function AmbientCasinoBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Slowly breathing overhead tungsten baize lamp glow */}
      <motion.div
        animate={{
          x: ['-4%', '4%', '-4%'],
          y: ['-2%', '3%', '-2%'],
          scale: [1, 1.07, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-48 left-1/4 w-[68vw] h-[68vw] max-w-[820px] max-h-[820px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(197,164,109,0.14) 0%, rgba(25,56,46,0.12) 45%, transparent 72%)',
        }}
      />

      <motion.div
        animate={{
          x: ['3%', '-4%', '3%'],
          y: ['2%', '-3%', '2%'],
          scale: [1.04, 0.98, 1.04],
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-56 -right-32 w-[62vw] h-[62vw] max-w-[760px] max-h-[760px] rounded-full opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(167,184,155,0.12) 0%, rgba(16,37,31,0.08) 50%, transparent 74%)',
        }}
      />

      {/* Slowly rotating architectural brass table ring */}
      <motion.svg
        viewBox="0 0 400 400"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        className="absolute -right-40 top-24 w-[480px] h-[480px] opacity-[0.045]"
      >
        <circle cx="200" cy="200" r="180" fill="none" stroke="#C5A46D" strokeWidth="1" strokeDasharray="6 10" />
        <circle cx="200" cy="200" r="142" fill="none" stroke="#E9E5D9" strokeWidth="0.75" />
        <polygon points="200,28 372,200 200,372 28,200" fill="none" stroke="#C5A46D" strokeWidth="0.6" />
      </motion.svg>

      {/* Drifting subtle suit silhouettes */}
      {FLOATING_SUITS.map((suit, idx) => (
        <motion.span
          key={idx}
          style={{ left: suit.x, top: suit.y }}
          animate={{
            y: [-16, 18, -16],
            x: [-8, 10, -8],
            rotate: [suit.rotateFrom, suit.rotateTo, suit.rotateFrom],
          }}
          transition={{
            duration: suit.duration,
            delay: suit.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`absolute ${suit.size} font-display text-[#C5A46D]/[0.055]`}
        >
          {suit.symbol}
        </motion.span>
      ))}
    </div>
  );
}
