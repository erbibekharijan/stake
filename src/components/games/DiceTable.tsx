import { useState } from 'react';
import { motion } from 'motion/react';
import type { CasinoTable, DiceResult, PlayerProfile } from '../../types/casino';
import { api } from '../../lib/api';
import { soundFx } from '../../lib/sound';
import { ChipSelector, TableChipPot, WinBurstEffect } from '../MotionPrimitives';

const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

// Base rotation to bring face N to the camera
const FACE_ROTATION: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

function DieFaceSvg({ value }: { value: number }) {
  const pips = PIP_POSITIONS[value] || PIP_POSITIONS[1];
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {pips.map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={value === 1 ? 12 : 9}
          fill={value === 1 ? '#9A2E23' : '#10251F'}
        />
      ))}
    </svg>
  );
}

function CubeDie3D({
  rotX,
  rotY,
  rolling,
  value,
}: {
  rotX: number;
  rotY: number;
  rolling: boolean;
  value: number;
}) {
  const half = 40; // 80px cube
  const faces: { num: number; transform: string }[] = [
    { num: 1, transform: `rotateY(0deg) translateZ(${half}px)` },
    { num: 2, transform: `rotateY(90deg) translateZ(${half}px)` },
    { num: 3, transform: `rotateX(90deg) translateZ(${half}px)` },
    { num: 4, transform: `rotateX(-90deg) translateZ(${half}px)` },
    { num: 5, transform: `rotateY(-90deg) translateZ(${half}px)` },
    { num: 6, transform: `rotateY(180deg) translateZ(${half}px)` },
  ];

  return (
    <div
      className="perspective-1000 w-20 h-20 flex items-center justify-center"
      aria-label={`3D die showing ${value}`}
    >
      <motion.div
        animate={{
          rotateX: rotX,
          rotateY: rotY,
          y: rolling ? [0, -24, 4, -8, 0] : 0,
          scale: rolling ? [1, 1.12, 0.96, 1] : 1,
        }}
        transition={{
          duration: 0.72,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative w-20 h-20 preserve-3d"
      >
        {faces.map((f) => (
          <div
            key={f.num}
            style={{ transform: f.transform }}
            className="absolute inset-0 rounded-xl bg-[#E9E5D9] border-2 border-[#C5A46D]/65 shadow-[inset_0_0_12px_rgba(16,37,31,0.12)] p-2 backface-hidden"
          >
            <DieFaceSvg value={f.num} />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

interface DiceTableProps {
  table: CasinoTable;
  player: PlayerProfile | null;
  onRequireAuth: () => void;
  onChipsUpdated: (newChips: number) => void;
}

export function DiceTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: DiceTableProps) {
  const [bet, setBet] = useState(25);
  const [choice, setChoice] = useState<'low' | 'seven' | 'high' | 'doubles'>('high');
  const [rolling, setRolling] = useState(false);
  const [dice, setDice] = useState<[number, number]>([4, 5]);
  const [spinCount, setSpinCount] = useState(0);
  const [rot1, setRot1] = useState(FACE_ROTATION[4]);
  const [rot2, setRot2] = useState(FACE_ROTATION[5]);
  const [result, setResult] = useState<DiceResult | null>(null);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleRoll = async () => {
    if (!player) {
      onRequireAuth();
      return;
    }
    setError(null);
    setRolling(true);
    soundFx.playChip();

    try {
      const res = await api.rollDice({ bet, betChoice: choice });
      const nextSpin = spinCount + 1;
      setSpinCount(nextSpin);

      const base1 = FACE_ROTATION[res.die1];
      const base2 = FACE_ROTATION[res.die2];
      // Add full 360-degree 3D tumbles every roll so faces animate smoothly from current angle
      setRot1({ x: base1.x + nextSpin * 720, y: base1.y + nextSpin * 360 });
      setRot2({ x: base2.x - nextSpin * 360, y: base2.y + nextSpin * 720 });
      setDice([res.die1, res.die2]);

      setTimeout(() => {
        setResult(res);
        onChipsUpdated(res.chips);
        setRolling(false);
        if (res.won) {
          soundFx.playWin();
          setLastDelta(res.netChange);
          setWinKey((k) => k + 1);
        }
      }, 720);
    } catch (err) {
      setRolling(false);
      setError(err instanceof Error ? err.message : 'Unable to roll dice.');
    }
  };

  const options: {
    id: 'low' | 'seven' | 'high' | 'doubles';
    title: string;
    detail: string;
    payout: string;
  }[] = [
    { id: 'low', title: 'Low (2–6)', detail: 'Any sum under 7', payout: '1 : 1' },
    { id: 'seven', title: 'Lucky Seven', detail: 'Exact total of 7', payout: '4 : 1' },
    { id: 'high', title: 'High (8–12)', detail: 'Any sum over 7', payout: '1 : 1' },
    { id: 'doubles', title: 'Matching Doubles', detail: 'Both dice identical', payout: '5 : 1' },
  ];

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-6">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        <div className="flex items-center justify-between text-xs text-[#A7B89B]">
          <span>3D Ivory Dice Tray</span>
          <TableChipPot amount={bet} />
        </div>

        <div className="flex flex-col items-center justify-center py-4">
          <div className="flex items-center gap-8 sm:gap-12">
            <CubeDie3D rotX={rot1.x} rotY={rot1.y} rolling={rolling} value={dice[0]} />
            <CubeDie3D rotX={rot2.x} rotY={rot2.y} rolling={rolling} value={dice[1]} />
          </div>

          <div className="mt-6 text-center min-h-[44px]">
            {rolling ? (
              <p className="text-xs text-[#C5A46D] font-medium">Dice tumbling across the felt...</p>
            ) : result ? (
              <>
                <p className="font-mono tabular-nums text-lg font-semibold text-[#E9E5D9]">
                  Total {result.sum} ({result.die1} + {result.die2})
                </p>
                <p className="text-xs text-[#A7B89B] mt-0.5">{result.message}</p>
              </>
            ) : (
              <p className="text-xs text-[#A7B89B]">
                Select your call below and roll both 3D dice
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {options.map((opt) => {
            const active = choice === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                disabled={rolling}
                onClick={() => setChoice(opt.id)}
                className={`p-3.5 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-[#C5A46D] text-[#10251F] border-[#E9E5D9]/50'
                    : 'bg-[#19382E] text-[#E9E5D9] border-[#E9E5D9]/15 hover:border-[#C5A46D]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{opt.title}</span>
                  <span className="font-mono tabular-nums text-xs font-semibold">
                    {opt.payout}
                  </span>
                </div>
                <p
                  className={`text-[11px] mt-1 ${
                    active ? 'text-[#10251F]/80' : 'text-[#A7B89B]'
                  }`}
                >
                  {opt.detail}
                </p>
              </motion.button>
            );
          })}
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
          disabled={rolling}
        />

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={rolling}
          onClick={handleRoll}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 shadow-md"
        >
          {player ? (rolling ? 'Rolling...' : result ? 'Roll Again' : 'Roll Dice') : 'Sign Up to Roll'}
        </motion.button>
      </div>
    </div>
  );
}
