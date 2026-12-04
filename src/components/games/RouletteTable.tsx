import { useState } from 'react';
import { motion } from 'motion/react';
import type { CasinoTable, PlayerProfile, RouletteResult } from '../../types/casino';
import { api } from '../../lib/api';
import { soundFx } from '../../lib/sound';
import { ChipSelector, TableChipPot, WinBurstEffect } from '../MotionPrimitives';

const EUROPEAN_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

const RED_SET = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

type OutsideBet =
  | 'red'
  | 'black'
  | 'even'
  | 'odd'
  | 'low'
  | 'high'
  | 'dozen1'
  | 'dozen2'
  | 'dozen3'
  | 'straight';

interface RouletteTableProps {
  table: CasinoTable;
  player: PlayerProfile | null;
  onRequireAuth: () => void;
  onChipsUpdated: (newChips: number) => void;
}

export function RouletteTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: RouletteTableProps) {
  const [bet, setBet] = useState(25);
  const [betType, setBetType] = useState<OutsideBet>('red');
  const [straightNum, setStraightNum] = useState<number>(17);
  const [spinning, setSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [ballAngle, setBallAngle] = useState(0);
  const [ballInPocket, setBallInPocket] = useState(false);
  const [result, setResult] = useState<RouletteResult | null>(null);
  const [history, setHistory] = useState<{ num: number; color: 'red' | 'black' | 'green' }[]>([
    { num: 17, color: 'black' },
    { num: 32, color: 'red' },
    { num: 0, color: 'green' },
    { num: 23, color: 'red' },
  ]);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleSpin = async () => {
    if (!player) {
      onRequireAuth();
      return;
    }
    setError(null);
    setSpinning(true);
    setBallInPocket(false);
    soundFx.playChip();

    try {
      const res = await api.spinRoulette({
        bet,
        betType,
        betValue: betType === 'straight' ? straightNum : undefined,
      });

      const idx = EUROPEAN_ORDER.indexOf(res.winningNumber);
      const pocketStep = 360 / 37;
      const targetAngleMod = (360 - idx * pocketStep) % 360;
      const baseSpin = wheelAngle - (wheelAngle % 360) + 1080;
      setWheelAngle(baseSpin + targetAngleMod);

      // Counter-orbiting ball settles cleanly at the top pocket indicator (0 deg)
      const nextBall = ballAngle - (ballAngle % 360) - 1440;
      setBallAngle(nextBall);

      setTimeout(() => {
        setBallInPocket(true);
      }, 1050);

      setTimeout(() => {
        setResult(res);
        setHistory((prev) => [{ num: res.winningNumber, color: res.color }, ...prev].slice(0, 8));
        onChipsUpdated(res.chips);
        setSpinning(false);
        if (res.won) {
          soundFx.playWin();
          setLastDelta(res.netChange);
          setWinKey((k) => k + 1);
        }
      }, 1500);
    } catch (err) {
      setSpinning(false);
      setError(err instanceof Error ? err.message : 'Unable to spin wheel.');
    }
  };

  const outsideOptions: { id: OutsideBet; label: string; odds: string }[] = [
    { id: 'red', label: 'Red', odds: '1:1' },
    { id: 'black', label: 'Black', odds: '1:1' },
    { id: 'even', label: 'Even', odds: '1:1' },
    { id: 'odd', label: 'Odd', odds: '1:1' },
    { id: 'low', label: '1 – 18', odds: '1:1' },
    { id: 'high', label: '19 – 36', odds: '1:1' },
    { id: 'dozen1', label: '1st 12', odds: '2:1' },
    { id: 'dozen2', label: '2nd 12', odds: '2:1' },
    { id: 'dozen3', label: '3rd 12', odds: '2:1' },
  ];

  const sliceAngle = 360 / 37;

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-6">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        {/* Recent Pockets + Active Pot */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E9E5D9]/10">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#A7B89B] mr-1">Recent</span>
            {history.map((h, i) => (
              <span
                key={`${h.num}-${i}`}
                className={`w-6 h-6 rounded text-[11px] font-mono tabular-nums font-semibold inline-flex items-center justify-center border border-[#E9E5D9]/15 ${
                  h.color === 'green'
                    ? 'bg-[#19382E] text-[#C5A46D]'
                    : h.color === 'red'
                      ? 'bg-[#8B2E24] text-[#E9E5D9]'
                      : 'bg-[#141B19] text-[#E9E5D9]'
                }`}
              >
                {h.num}
              </span>
            ))}
          </div>

          <TableChipPot amount={bet} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* 3D Perspective Tilted European Wheel + Orbiting Ivory Ball */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="perspective-1000 relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -top-1 left-1/2 -translate-x-1/2 z-30 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[13px] border-l-transparent border-r-transparent border-t-[#C5A46D]"
              />

              <div
                style={{ transform: 'rotateX(22deg)' }}
                className="relative w-full h-full preserve-3d rounded-full shadow-[0_24px_38px_rgba(0,0,0,0.65)]"
              >
                {/* Rotating Wheel Dish */}
                <motion.svg
                  viewBox="0 0 240 240"
                  className="w-full h-full"
                  animate={{ rotate: wheelAngle }}
                  transition={{ duration: 1.5, ease: [0.12, 0.85, 0.22, 1] }}
                >
                  <circle cx="120" cy="120" r="116" fill="#2A1D16" stroke="#C5A46D" strokeWidth="2.5" />
                  <circle cx="120" cy="120" r="102" fill="#10251F" stroke="#C5A46D" strokeWidth="1" />

                  {EUROPEAN_ORDER.map((num, idx) => {
                    const startDeg = idx * sliceAngle - 90 - sliceAngle / 2;
                    const endDeg = startDeg + sliceAngle;
                    const startRad = (startDeg * Math.PI) / 180;
                    const endRad = (endDeg * Math.PI) / 180;
                    const rOut = 100;
                    const rIn = 64;

                    const x1 = 120 + rOut * Math.cos(startRad);
                    const y1 = 120 + rOut * Math.sin(startRad);
                    const x2 = 120 + rOut * Math.cos(endRad);
                    const y2 = 120 + rOut * Math.sin(endRad);
                    const x3 = 120 + rIn * Math.cos(endRad);
                    const y3 = 120 + rIn * Math.sin(endRad);
                    const x4 = 120 + rIn * Math.cos(startRad);
                    const y4 = 120 + rIn * Math.sin(startRad);

                    const fill =
                      num === 0
                        ? '#19382E'
                        : RED_SET.has(num)
                          ? '#8B2E24'
                          : '#141B19';

                    const midDeg = idx * sliceAngle - 90;
                    const midRad = (midDeg * Math.PI) / 180;
                    const tx = 120 + 84 * Math.cos(midRad);
                    const ty = 120 + 84 * Math.sin(midRad);

                    return (
                      <g key={num}>
                        <path
                          d={`M ${x1} ${y1} A ${rOut} ${rOut} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`}
                          fill={fill}
                          stroke="#C5A46D"
                          strokeWidth="0.6"
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#E9E5D9"
                          fontSize="6.5"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="600"
                          textAnchor="middle"
                          dominantBaseline="central"
                          transform={`rotate(${idx * sliceAngle}, ${tx}, ${ty})`}
                        >
                          {num}
                        </text>
                      </g>
                    );
                  })}

                  <circle cx="120" cy="120" r="63" fill="#19382E" stroke="#C5A46D" strokeWidth="1.5" />
                  <circle cx="120" cy="120" r="22" fill="#C5A46D" />
                  <circle cx="120" cy="120" r="9" fill="#10251F" />
                </motion.svg>

                {/* Independently Counter-Orbiting 3D Ivory Ball */}
                <motion.div
                  aria-hidden="true"
                  animate={{ rotate: ballAngle }}
                  transition={{ duration: 1.45, ease: [0.14, 0.88, 0.25, 1] }}
                  className="pointer-events-none absolute inset-0 flex justify-center"
                >
                  <motion.div
                    animate={{
                      y: ballInPocket ? 42 : spinning ? 14 : 42,
                      scale: spinning && !ballInPocket ? 1.15 : 1,
                    }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="w-3.5 h-3.5 rounded-full bg-[#E9E5D9] border border-[#C5A46D] shadow-[0_2px_6px_rgba(0,0,0,0.8)]"
                  />
                </motion.div>
              </div>
            </div>

            <div className="mt-2 text-center min-h-[42px]">
              {spinning ? (
                <p className="text-xs text-[#C5A46D] font-medium">Ball orbiting the rim...</p>
              ) : result ? (
                <div>
                  <p className="font-mono tabular-nums text-lg font-semibold text-[#E9E5D9]">
                    Pocket {result.winningNumber} · {result.color.toUpperCase()}
                  </p>
                  <p className="text-xs text-[#A7B89B] mt-0.5">{result.message}</p>
                </div>
              ) : (
                <p className="text-xs text-[#A7B89B]">
                  Choose an outside wager or straight pocket number
                </p>
              )}
            </div>
          </div>

          {/* Wager Board */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <p className="text-xs text-[#A7B89B] mb-2">Outside Wagers</p>
              <div className="grid grid-cols-3 gap-2">
                {outsideOptions.map((opt) => {
                  const active = betType === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={spinning}
                      onClick={() => setBetType(opt.id)}
                      className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium transition-colors flex items-center justify-between ${
                        active
                          ? 'bg-[#C5A46D] text-[#10251F] border-[#E9E5D9]/50 font-semibold'
                          : 'bg-[#19382E] text-[#E9E5D9] border-[#E9E5D9]/15 hover:border-[#C5A46D]/60'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono tabular-nums opacity-75">{opt.odds}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E9E5D9]/10">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  disabled={spinning}
                  onClick={() => setBetType('straight')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    betType === 'straight'
                      ? 'bg-[#C5A46D] text-[#10251F] border-[#E9E5D9]/50 font-semibold'
                      : 'bg-[#10251F] text-[#E9E5D9] border-[#E9E5D9]/15 hover:border-[#C5A46D]/60'
                  }`}
                >
                  Straight Up Number (35:1)
                </button>

                {betType === 'straight' && (
                  <div className="flex items-center gap-2">
                    <label htmlFor="straight-num" className="text-xs text-[#A7B89B]">
                      Pocket
                    </label>
                    <input
                      id="straight-num"
                      type="number"
                      min={0}
                      max={36}
                      value={straightNum}
                      onChange={(e) =>
                        setStraightNum(Math.max(0, Math.min(36, Number(e.target.value) || 0)))
                      }
                      className="w-16 h-9 px-2 rounded-lg bg-[#10251F] border border-[#E9E5D9]/25 text-center font-mono text-sm text-[#E9E5D9]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#C5A46D] bg-[#19382E] border border-[#C5A46D]/40 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <ChipSelector
          bet={bet}
          onSelectBet={setBet}
          minBet={table.minBet}
          maxBet={table.maxBet}
          playerChips={player?.chips ?? table.maxBet}
          disabled={spinning}
        />

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={spinning}
          onClick={handleSpin}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 shadow-md"
        >
          {player ? (spinning ? 'Spinning...' : result ? 'Spin Again' : 'Spin Wheel') : 'Sign Up to Spin'}
        </motion.button>
      </div>
    </div>
  );
}
