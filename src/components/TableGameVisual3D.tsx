import { motion } from 'motion/react';
import type { GameType } from '../types/casino';

function MiniCard3D({
  rank,
  suit,
  red = false,
  animateProps,
  className = '',
}: {
  rank: string;
  suit: string;
  red?: boolean;
  animateProps: {
    rotateZ: number;
    rotateY: number;
    rotateX?: number;
    x: number;
    y: number;
    scale?: number;
  };
  className?: string;
}) {
  return (
    <motion.div
      animate={animateProps}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      className={`w-12 h-[4.25rem] rounded-lg bg-[#E9E5D9] border border-[#C5A46D]/60 shadow-[0_10px_20px_rgba(0,0,0,0.55)] p-1.5 flex flex-col justify-between select-none preserve-3d ${
        red ? 'text-[#9A2E23]' : 'text-[#10251F]'
      } ${className}`}
    >
      <div className="leading-none font-mono font-bold text-[10px]">
        <div>{rank}</div>
        <div>{suit}</div>
      </div>
      <div className="self-center text-base leading-none">{suit}</div>
      <div className="leading-none font-mono font-bold text-[10px] self-end rotate-180">
        {rank}
      </div>
    </motion.div>
  );
}

function MiniCubeDie({
  hovered,
  pipCount,
  delay = 0,
}: {
  hovered: boolean;
  pipCount: number;
  delay?: number;
}) {
  const half = 20; // 40px cube
  const pipsMap: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  };

  const faces: { num: number; transform: string }[] = [
    { num: pipCount, transform: `rotateY(0deg) translateZ(${half}px)` },
    { num: 2, transform: `rotateY(90deg) translateZ(${half}px)` },
    { num: 3, transform: `rotateX(90deg) translateZ(${half}px)` },
    { num: 4, transform: `rotateX(-90deg) translateZ(${half}px)` },
    { num: 5, transform: `rotateY(-90deg) translateZ(${half}px)` },
    { num: 6, transform: `rotateY(180deg) translateZ(${half}px)` },
  ];

  return (
    <div className="perspective-1000 w-10 h-10">
      <motion.div
        animate={
          hovered
            ? { rotateX: [16, 376], rotateY: [-22, 338], y: [0, -10, 0] }
            : { rotateX: 16, rotateY: -22, y: 0 }
        }
        transition={{
          duration: 0.9,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative w-10 h-10 preserve-3d"
      >
        {faces.map((f, idx) => (
          <div
            key={idx}
            style={{ transform: f.transform }}
            className="absolute inset-0 rounded-md bg-[#E9E5D9] border border-[#C5A46D]/75 p-1 backface-hidden shadow-inner"
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {(pipsMap[f.num] || pipsMap[1]).map(([cx, cy], pIdx) => (
                <circle
                  key={pIdx}
                  cx={cx}
                  cy={cy}
                  r={f.num === 1 ? 13 : 9.5}
                  fill={f.num === 1 ? '#9A2E23' : '#10251F'}
                />
              ))}
            </svg>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function TableGameVisual3D({
  gameType,
  hovered,
  onClick,
}: {
  gameType: GameType;
  hovered: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${gameType} table`}
      className="group/vis relative w-full h-40 rounded-lg overflow-hidden bg-[#0B1B16] border border-[#E9E5D9]/12 mb-4 flex items-center justify-center perspective-1000 focus-visible:outline-[#C5A46D]"
    >
      {/* Subtle felt spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(197,164,109,0.16)_0%,transparent_70%)] pointer-events-none"
      />

      {gameType === 'blackjack' && (
        <>
          <img
            src="/src/assets/images/blackjack_felt_banner_1796367347032.jpg"
            alt="Blackjack felt table preview"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover/vis:opacity-45 group-hover/vis:scale-105 transition-all duration-500"
          />
          <div className="relative z-10 flex items-center justify-center">
            <MiniCard3D
              rank="A"
              suit="♠"
              animateProps={{
                rotateZ: hovered ? -14 : -8,
                rotateY: hovered ? -12 : 0,
                x: hovered ? -16 : -10,
                y: hovered ? -4 : 2,
              }}
            />
            <MiniCard3D
              rank="K"
              suit="♦"
              red
              animateProps={{
                rotateZ: hovered ? 14 : 7,
                rotateY: hovered ? 12 : 0,
                x: hovered ? 16 : 10,
                y: hovered ? -8 : 0,
              }}
              className="-ml-4"
            />
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            21 · Blackjack
          </span>
        </>
      )}

      {gameType === 'roulette' && (
        <>
          <img
            src="/src/assets/images/roulette_brass_wheel_1796367347049.jpg"
            alt="European Roulette wheel preview"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-28 group-hover/vis:opacity-42 group-hover/vis:scale-105 transition-all duration-500"
          />
          <div style={{ transform: 'rotateX(30deg)' }} className="relative z-10 preserve-3d">
            <motion.svg
              viewBox="0 0 100 100"
              className="w-28 h-28 drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]"
              animate={{ rotate: hovered ? 360 : 0 }}
              transition={{
                duration: hovered ? 2.4 : 0.6,
                repeat: hovered ? Infinity : 0,
                ease: 'linear',
              }}
            >
              <circle cx="50" cy="50" r="46" fill="#2A1D16" stroke="#C5A46D" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="38" fill="#10251F" stroke="#C5A46D" strokeWidth="1" />
              {Array.from({ length: 12 }).map((_, i) => {
                const a1 = (i * 30 * Math.PI) / 180;
                const a2 = ((i + 1) * 30 * Math.PI) / 180;
                const x1 = 50 + 37 * Math.cos(a1);
                const y1 = 50 + 37 * Math.sin(a1);
                const x2 = 50 + 37 * Math.cos(a2);
                const y2 = 50 + 37 * Math.sin(a2);
                const fill = i === 0 ? '#19382E' : i % 2 === 0 ? '#8B2E24' : '#141B19';
                return (
                  <path
                    key={i}
                    d={`M 50 50 L ${x1} ${y1} A 37 37 0 0 1 ${x2} ${y2} Z`}
                    fill={fill}
                    stroke="#C5A46D"
                    strokeWidth="0.6"
                  />
                );
              })}
              <circle cx="50" cy="50" r="20" fill="#19382E" stroke="#C5A46D" strokeWidth="1.2" />
              <circle cx="50" cy="50" r="7" fill="#C5A46D" />
            </motion.svg>
            <motion.div
              animate={{ rotate: hovered ? -360 : 45 }}
              transition={{
                duration: hovered ? 1.5 : 0.4,
                repeat: hovered ? Infinity : 0,
                ease: 'linear',
              }}
              className="pointer-events-none absolute inset-0 flex justify-center"
            >
              <span className="mt-2.5 w-2.5 h-2.5 rounded-full bg-[#E9E5D9] border border-[#C5A46D] shadow" />
            </motion.div>
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            0–36 · Wheel
          </span>
        </>
      )}

      {gameType === 'dice' && (
        <>
          <div className="relative z-10 flex items-center gap-6">
            <MiniCubeDie hovered={hovered} pipCount={6} delay={0} />
            <MiniCubeDie hovered={hovered} pipCount={1} delay={0.08} />
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            2d6 · High-Low
          </span>
        </>
      )}

      {gameType === 'threecard' && (
        <>
          <div className="relative z-10 flex items-center justify-center">
            <MiniCard3D
              rank="Q"
              suit="♠"
              animateProps={{
                rotateZ: hovered ? -20 : -12,
                rotateY: hovered ? -14 : 0,
                x: hovered ? -20 : -12,
                y: hovered ? 2 : 4,
              }}
            />
            <MiniCard3D
              rank="K"
              suit="♠"
              animateProps={{
                rotateZ: 0,
                rotateY: 0,
                x: 0,
                y: hovered ? -10 : -2,
                scale: hovered ? 1.05 : 1,
              }}
              className="-ml-4 z-10"
            />
            <MiniCard3D
              rank="A"
              suit="♠"
              animateProps={{
                rotateZ: hovered ? 20 : 12,
                rotateY: hovered ? 14 : 0,
                x: hovered ? 20 : 12,
                y: hovered ? 2 : 4,
              }}
              className="-ml-4"
            />
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            3-Card · Flush
          </span>
        </>
      )}

      {gameType === 'baccarat' && (
        <>
          <div className="relative z-10 flex items-center gap-6">
            <div className="flex flex-col items-center gap-1">
              <MiniCard3D
                rank="8"
                suit="♥"
                red
                animateProps={{
                  rotateZ: hovered ? -6 : -3,
                  rotateY: hovered ? 14 : 0,
                  x: 0,
                  y: hovered ? -4 : 0,
                }}
              />
              <span className="text-[10px] font-mono text-[#A7B89B]">Player</span>
            </div>

            <motion.div
              animate={{ y: hovered ? -4 : 0, scale: hovered ? 1.08 : 1 }}
              className="w-7 h-7 rounded-full border-2 border-dashed border-[#C5A46D] bg-[#19382E] flex items-center justify-center text-[10px] font-mono text-[#C5A46D] font-bold"
            >
              9
            </motion.div>

            <div className="flex flex-col items-center gap-1">
              <MiniCard3D
                rank="9"
                suit="♦"
                red
                animateProps={{
                  rotateZ: hovered ? 6 : 3,
                  rotateY: hovered ? -14 : 0,
                  x: 0,
                  y: hovered ? -8 : 0,
                }}
              />
              <span className="text-[10px] font-mono text-[#C5A46D]">Banker</span>
            </div>
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            Punto Banco
          </span>
        </>
      )}

      {gameType === 'holdem' && (
        <>
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex items-center">
              <MiniCard3D
                rank="A"
                suit="♠"
                animateProps={{
                  rotateZ: hovered ? -12 : -6,
                  rotateY: hovered ? 10 : 0,
                  x: hovered ? -6 : -2,
                  y: hovered ? -6 : 0,
                }}
              />
              <MiniCard3D
                rank="A"
                suit="♥"
                red
                animateProps={{
                  rotateZ: hovered ? 10 : 5,
                  rotateY: hovered ? -10 : 0,
                  x: hovered ? 4 : 0,
                  y: hovered ? -8 : -2,
                }}
                className="-ml-5"
              />
            </div>

            <div className="h-10 w-px bg-[#E9E5D9]/15" />

            <div className="flex items-center">
              {(['10', 'J', 'Q'] as const).map((r, i) => (
                <motion.div
                  key={r}
                  animate={{
                    y: hovered ? -4 - i * 2 : 0,
                    rotateZ: hovered ? (i - 1) * 5 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="w-8 h-11 -ml-2 first:ml-0 rounded bg-[#19382E] border border-[#C5A46D]/60 flex items-center justify-center font-mono text-[10px] font-semibold text-[#E9E5D9] shadow-md"
                >
                  {r}♣
                </motion.div>
              ))}
            </div>
          </div>
          <span className="absolute bottom-2.5 right-3 font-mono tabular-nums text-[11px] font-semibold text-[#C5A46D]">
            No-Limit · Flop
          </span>
        </>
      )}
    </button>
  );
}
