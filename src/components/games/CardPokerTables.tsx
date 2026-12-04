import { useState } from 'react';
import { motion } from 'motion/react';
import type {
  BaccaratResult,
  CasinoTable,
  HoldemState,
  PlayerProfile,
  ThreeCardState,
} from '../../types/casino';
import { api } from '../../lib/api';
import { soundFx } from '../../lib/sound';
import {
  ChipSelector,
  PlayingCard,
  TableChipPot,
  WinBurstEffect,
} from '../MotionPrimitives';

interface SubTableProps {
  table: CasinoTable;
  player: PlayerProfile | null;
  onRequireAuth: () => void;
  onChipsUpdated: (newChips: number) => void;
}

export function ThreeCardPokerTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: SubTableProps) {
  const [ante, setAnte] = useState(table.minBet);
  const [hand, setHand] = useState<ThreeCardState | null>(null);
  const [busy, setBusy] = useState(false);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDeal = async () => {
    if (!player) return onRequireAuth();
    setError(null);
    setBusy(true);
    try {
      soundFx.playChip();
      const res = await api.dealThreeCard(ante);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not deal hand.');
    } finally {
      setBusy(false);
    }
  };

  const handleResolve = async (action: 'play' | 'fold') => {
    if (!hand || busy) return;
    setError(null);
    setBusy(true);
    try {
      if (action === 'play') soundFx.playChip();
      const res = await api.resolveThreeCard(hand.handId, action);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
      if (res.outcome === 'WIN') {
        soundFx.playWin();
        const delta = res.payout - hand.ante * 2;
        if (delta > 0) {
          setLastDelta(delta);
          setWinKey((k) => k + 1);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const inDecision = hand?.phase === 'DECISION';

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-6">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        <div>
          <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
            <span>Dealer Hand (Qualifies with Queen-High+)</span>
            <span className="font-mono text-[#E9E5D9]">
              {hand?.dealerRankLabel || 'Face Down'}
            </span>
          </div>
          <div className="min-h-[6.8rem] flex items-center gap-3 flex-wrap">
            {hand ? (
              hand.dealerHand.map((c, i) => (
                <PlayingCard key={`3cd-${i}-${c.rank}${c.suit}`} card={c} index={i} />
              ))
            ) : (
              <div className="h-[6.4rem] px-6 rounded-xl border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                Dealer draws three cards
              </div>
            )}
          </div>
        </div>

        <div className="py-3 px-4 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12 text-sm text-[#E9E5D9]/90 flex items-center justify-between gap-3">
          <span>{hand ? hand.message : 'Post an Ante to inspect your 3-card hand.'}</span>
          <TableChipPot amount={hand ? hand.ante : ante} />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
            <span>Your Hand</span>
            <span className="font-semibold text-[#C5A46D]">
              {hand ? hand.playerRankLabel : 'Ready'}
            </span>
          </div>
          <div className="min-h-[6.8rem] flex items-center gap-3 flex-wrap">
            {hand ? (
              hand.playerHand.map((c, i) => (
                <PlayingCard key={`3cp-${i}-${c.rank}${c.suit}`} card={c} index={i} />
              ))
            ) : (
              <div className="h-[6.4rem] px-6 rounded-xl border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                Your 3 cards appear here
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <ChipSelector
          bet={ante}
          onSelectBet={setAnte}
          minBet={table.minBet}
          maxBet={table.maxBet}
          playerChips={player?.chips ?? table.maxBet}
          disabled={busy || inDecision}
        />

        <div className="flex items-center gap-2.5 shrink-0">
          {!inDecision ? (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={busy}
              onClick={handleDeal}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shadow-md"
            >
              {player ? (hand ? 'Deal New Ante' : 'Deal 3 Cards') : 'Sign Up to Deal'}
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy || (player?.chips ?? 0) < hand.ante}
                onClick={() => handleResolve('play')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                Play ({hand.ante} Chips)
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy}
                onClick={() => handleResolve('fold')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#19382E] border border-[#E9E5D9]/25 text-[#E9E5D9] text-sm font-semibold hover:border-[#C5A46D] transition-colors disabled:opacity-50"
              >
                Fold
              </motion.button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function BaccaratTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: SubTableProps) {
  const [bet, setBet] = useState(table.minBet);
  const [side, setSide] = useState<'player' | 'banker' | 'tie'>('banker');
  const [result, setResult] = useState<BaccaratResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDeal = async () => {
    if (!player) return onRequireAuth();
    setError(null);
    setBusy(true);
    try {
      soundFx.playChip();
      const res = await api.dealBaccarat({ bet, betSide: side });
      soundFx.playCard();
      setResult(res);
      onChipsUpdated(res.chips);
      if (res.won) {
        soundFx.playWin();
        const delta = res.payout - res.bet;
        if (delta > 0) {
          setLastDelta(delta);
          setWinKey((k) => k + 1);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to deal Baccarat.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-6">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
              <span>Player Hand</span>
              <span className="font-mono tabular-nums text-[#E9E5D9] font-semibold">
                {result ? `Score ${result.playerScore}` : '—'}
              </span>
            </div>
            <div className="min-h-[6.4rem] flex items-center gap-2.5 flex-wrap">
              {result ? (
                result.playerHand.map((c, i) => (
                  <PlayingCard key={`bp-${i}-${c.rank}${c.suit}`} card={c} index={i} compact />
                ))
              ) : (
                <div className="h-20 px-5 rounded-lg border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                  Player cards
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-[#A7B89B] mb-3">
              <span>Banker Hand</span>
              <span className="font-mono tabular-nums text-[#E9E5D9] font-semibold">
                {result ? `Score ${result.bankerScore}` : '—'}
              </span>
            </div>
            <div className="min-h-[6.4rem] flex items-center gap-2.5 flex-wrap">
              {result ? (
                result.bankerHand.map((c, i) => (
                  <PlayingCard key={`bb-${i}-${c.rank}${c.suit}`} card={c} index={i} compact />
                ))
              ) : (
                <div className="h-20 px-5 rounded-lg border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                  Banker cards
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="py-3 px-4 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12 text-sm text-[#E9E5D9]/90 flex items-center justify-between gap-3">
          <span>
            {result
              ? result.message
              : 'Choose Player, Banker, or Tie—closest hand to 9 wins.'}
          </span>
          <TableChipPot amount={bet} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'player', label: 'Player', odds: '1 : 1' },
              { id: 'banker', label: 'Banker', odds: '0.95 : 1' },
              { id: 'tie', label: 'Tie', odds: '8 : 1' },
            ] as const
          ).map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              disabled={busy}
              onClick={() => setSide(opt.id)}
              className={`min-h-[48px] px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-1 ${
                side === opt.id
                  ? 'bg-[#C5A46D] text-[#10251F] border-[#E9E5D9]/50'
                  : 'bg-[#19382E] text-[#E9E5D9] border-[#E9E5D9]/15 hover:border-[#C5A46D]/60'
              }`}
            >
              <span>{opt.label}</span>
              <span className="font-mono tabular-nums opacity-80">{opt.odds}</span>
            </motion.button>
          ))}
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
          disabled={busy}
        />

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          disabled={busy}
          onClick={handleDeal}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 shadow-md"
        >
          {player ? (busy ? 'Dealing...' : result ? 'Deal Again' : 'Deal Punto Banco') : 'Sign Up to Deal'}
        </motion.button>
      </div>
    </div>
  );
}

export function HoldemTable({
  table,
  player,
  onRequireAuth,
  onChipsUpdated,
}: SubTableProps) {
  const [ante, setAnte] = useState(table.minBet);
  const [hand, setHand] = useState<HoldemState | null>(null);
  const [busy, setBusy] = useState(false);
  const [winKey, setWinKey] = useState(0);
  const [lastDelta, setLastDelta] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDeal = async () => {
    if (!player) return onRequireAuth();
    setError(null);
    setBusy(true);
    try {
      soundFx.playChip();
      const res = await api.dealHoldem(ante);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to deal Hold’em hand.');
    } finally {
      setBusy(false);
    }
  };

  const handleResolve = async (action: 'call' | 'fold') => {
    if (!hand || busy) return;
    setError(null);
    setBusy(true);
    try {
      if (action === 'call') soundFx.playChip();
      const res = await api.resolveHoldem(hand.handId, action);
      soundFx.playCard();
      setHand(res);
      onChipsUpdated(res.chips);
      if (res.outcome === 'WIN') {
        soundFx.playWin();
        const delta = res.payout - hand.ante * 2;
        if (delta > 0) {
          setLastDelta(delta);
          setWinKey((k) => k + 1);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const inDecision = hand?.phase === 'FLOP_DECISION';

  return (
    <div className="space-y-6">
      <div className="relative rounded-xl bg-[#0D1E19] border border-[#C5A46D]/25 p-5 sm:p-7 space-y-6">
        <WinBurstEffect winKey={winKey} deltaAmount={lastDelta} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#A7B89B] mb-2">
              House Champion {hand?.dealerBestLabel ? `· ${hand.dealerBestLabel}` : ''}
            </p>
            <div className="flex items-center gap-2.5">
              {hand ? (
                hand.dealerHole.map((c, i) => (
                  <PlayingCard key={`hd-${i}-${c.rank}${c.suit}`} card={c} index={i} compact />
                ))
              ) : (
                <div className="h-20 px-4 rounded-lg border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                  2 hole cards
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="text-xs text-[#A7B89B] mb-2">
              Your Hole Cards{' '}
              {hand ? <span className="text-[#C5A46D]">· {hand.playerBestLabel}</span> : ''}
            </p>
            <div className="flex items-center gap-2.5">
              {hand ? (
                hand.playerHole.map((c, i) => (
                  <PlayingCard key={`hp-${i}-${c.rank}${c.suit}`} card={c} index={i} compact />
                ))
              ) : (
                <div className="h-20 px-4 rounded-lg border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                  2 hole cards
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Community Board */}
        <div className="pt-4 border-t border-[#E9E5D9]/10">
          <p className="text-xs text-[#A7B89B] mb-3">
            Community Board ({hand ? `${hand.community.length} of 5 dealt` : 'Flop · Turn · River'})
          </p>
          <div className="min-h-[5.5rem] flex items-center gap-2.5 flex-wrap">
            {hand ? (
              hand.community.map((c, i) => (
                <PlayingCard key={`hc-${i}-${c.rank}${c.suit}`} card={c} index={i} compact />
              ))
            ) : (
              <div className="h-20 px-5 rounded-lg border border-dashed border-[#E9E5D9]/15 flex items-center text-xs text-[#A7B89B]/75">
                Flop reveals immediately after Ante
              </div>
            )}
          </div>
        </div>

        <div className="py-3 px-4 rounded-lg bg-[#10251F] border border-[#E9E5D9]/12 text-sm text-[#E9E5D9]/90 flex items-center justify-between gap-3">
          <span>
            {hand ? hand.message : 'Post an Ante to view your hole cards and the 3-card Flop.'}
          </span>
          <TableChipPot amount={hand ? hand.ante : ante} />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#C5A46D] bg-[#19382E] border border-[#C5A46D]/40 rounded-lg px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <ChipSelector
          bet={ante}
          onSelectBet={setAnte}
          minBet={table.minBet}
          maxBet={table.maxBet}
          playerChips={player?.chips ?? table.maxBet}
          disabled={busy || inDecision}
        />

        <div className="flex items-center gap-2.5 shrink-0">
          {!inDecision ? (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={busy}
              onClick={handleDeal}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-50 whitespace-nowrap shadow-md"
            >
              {player ? (hand ? 'Deal New Flop' : 'Post Ante & Deal') : 'Sign Up to Deal'}
            </motion.button>
          ) : (
            <>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy || (player?.chips ?? 0) < hand.ante}
                onClick={() => handleResolve('call')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                Call ({hand.ante} Chips)
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={busy}
                onClick={() => handleResolve('fold')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#19382E] border border-[#E9E5D9]/25 text-[#E9E5D9] text-sm font-semibold hover:border-[#C5A46D] transition-colors disabled:opacity-50"
              >
                Fold
              </motion.button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
