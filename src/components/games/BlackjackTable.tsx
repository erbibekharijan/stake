import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { BlackjackState, CasinoTable, PlayerProfile } from '../../types/casino';
import { api } from '../../lib/api';
import { soundFx } from '../../lib/sound';
import {
  ChipSelector,
  PlayingCard,
  TableChipPot,
  WinBurstEffect,
} from '../MotionPrimitives';

interface BlackjackTableProps {
  table: CasinoTable;
  player: PlayerProfile | null;
  onRequireAuth: () => void;
  onChipsUpdated: (newChips: number) => void;
}

export function BlackjackTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: BlackjackTableProps) {
  const [bet, setBet] = useState(table.minBet);
  const [hand, setHand] = useState<BlackjackState | null>(null);
  const [busy, setBusy] = useState(false);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDeal = async () => {
    if (!player) {
      onRequireAuth();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      soundFx.playChip();
      const res = await api.startBlackjack(bet);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
      if (res.outcome === 'BLACKJACK') {
        soundFx.playWin();
        setLastDelta(res.payout - res.bet);
        setWinKey((k) => k + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to deal hand.');
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async (action: 'hit' | 'stand' | 'double') => {
    if (!hand || busy) return;
    setError(null);
    setBusy(true);
    try {
      if (action === 'double') soundFx.playChip();
      const res = await api.actionBlackjack(hand.handId, action);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
      if (res.outcome === 'WIN' || res.outcome === 'BLACKJACK') {
        soundFx.playWin();
        setLastDelta(res.payout - res.bet);
        setWinKey((k) => k + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const inProgress = hand?.phase === 'PLAYER_TURN';

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-7">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        {/* Dealer Zone */}
        <div>
          <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
            <span>Dealer Hand</span>
            <span className="font-mono tabular-nums text-[#E9E5D9]">
              {hand ? `Showing ${hand.dealerTotal}` : 'Stands on 17'}
            </span>
          </div>

          <div className="min-h-[6.8rem] flex items-center gap-3 flex-wrap">
            {hand ? (
              hand.dealerHand.map((card, i) => (
                <PlayingCard key={`d-${i}-${card.rank}${card.suit}`} card={card} index={i} />
              ))
            ) : (
              <div className="h-[6.4rem] px-6 rounded-xl border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                Place a wager below to deal two cards
              </div>
            )}
          </div>
        </div>

        {/* Center Status + 3D Chip Pot */}
        <AnimatePresence mode="wait">
          <motion.div
            key={hand?.message || 'idle'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className={`py-3 px-4 rounded-lg border text-sm flex items-center justify-between gap-3 ${
              hand?.outcome === 'WIN' || hand?.outcome === 'BLACKJACK'
                ? 'bg-[#19382E] border-[#C5A46D]/60 text-[#E9E5D9]'
                : hand?.outcome === 'LOSS'
                  ? 'bg-[#10251F] border-[#E9E5D9]/15 text-[#E9E5D9]/85'
                  : 'bg-[#10251F] border-[#E9E5D9]/12 text-[#A7B89B]'
            }`}
          >
            <span>{hand ? hand.message : 'Blackjack pays 3:2 · Standard win pays 1:1'}</span>
            <TableChipPot amount={hand ? hand.bet : bet} />
          </motion.div>
        </AnimatePresence>

        {/* Player Zone */}
        <div>
          <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
            <span>Your Hand</span>
            <span className="font-mono tabular-nums text-[#E9E5D9] font-semibold">
              {hand ? `Total ${hand.playerTotal}` : 'Ready'}
            </span>
          </div>

          <div className="min-h-[6.8rem] flex items-center gap-3 flex-wrap">
            {hand ? (
              hand.playerHand.map((card, i) => (
                <PlayingCard key={`p-${i}-${card.rank}${card.suit}`} card={card} index={i} />
              ))
            ) : (
              <div className="h-[6.4rem] px-6 rounded-xl border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                Your cards will appear here
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#C5A46D] bg-[#19382E] border border-[#C5A46D]/40 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      {/* Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <ChipSelector
          bet={bet}
          onSelectBet={setBet}
          minBet={table.minBet}
          maxBet={table.maxBet}
          playerChips={player?.chips ?? table.maxBet}
          disabled={busy || inProgress}
        />

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!inProgress ? (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={busy}
              onClick={handleDeal}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shadow-md"
            >
              {player ? (hand ? 'Deal New Hand' : 'Deal Cards') : 'Sign Up to Deal'}
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy}
                onClick={() => handleAction('hit')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50"
              >
                Hit
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy}
                onClick={() => handleAction('stand')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#19382E] border border-[#E9E5D9]/25 text-[#E9E5D9] text-sm font-semibold hover:border-[#C5A46D] transition-colors disabled:opacity-50"
              >
                Stand
              </motion.button>
              {hand?.canDouble && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={busy}
                  onClick={() => handleAction('double')}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#C5A46D]/50 text-[#C5A46D] text-sm font-semibold hover:bg-[#19382E] transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  Double
                </motion.button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
