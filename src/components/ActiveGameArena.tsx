import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { CasinoTable, PlayerProfile } from '../types/casino';
import { soundFx } from '../lib/sound';
import { BlackjackTable } from './games/BlackjackTable';
import { RouletteTable } from './games/RouletteTable';
import { DiceTable } from './games/DiceTable';
import {
  BaccaratTable,
  HoldemTable,
  ThreeCardPokerTable,
} from './games/CardPokerTables';

interface ActiveGameArenaProps {
  tables: CasinoTable[];
  selectedTableId: string;
  player: PlayerProfile | null;
  onSelectTable: (tableId: string) => void;
  onRequireAuth: () => void;
  onChipsUpdated: (newChips: number) => void;
  onJoinSeat: (tableId: string, seatNumber?: number) => void;
  onLeaveSeat: (tableId: string) => void;
}

const SHORT_LABELS: Record<string, string> = {
  'blackjack-1': 'Blackjack',
  'roulette-1': 'Roulette',
  'dice-1': 'High-Low Dice',
  'poker-3card': 'Three-Card Poker',
  'baccarat-1': 'Baccarat',
  'holdem-1': "Hold'em",
};

export function ActiveGameArena({
  tables,
  selectedTableId,
  player,
  onSelectTable,
  onRequireAuth,
  onChipsUpdated,
  onJoinSeat,
  onLeaveSeat,
}: ActiveGameArenaProps) {
  const [soundOn, setSoundOn] = useState(true);
  const table = tables.find((t) => t.id === selectedTableId) || tables[0];

  if (!table) return null;

  const isSeatedHere = Boolean(
    player && table.seats.some((s) => s.playerId === player.id)
  );
  const openCount = table.maxSeats - table.occupiedSeats;

  const toggleSound = () => {
    const next = !soundOn;
    soundFx.enabled = next;
    setSoundOn(next);
  };

  return (
    <section id="arena" className="relative z-10 py-14 sm:py-16 border-b border-[#E9E5D9]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs sm:text-sm text-[#A7B89B]">
              Interactive Play Floor · Chips Only
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
              {table.name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Choose playable game table"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#19382E] border border-[#E9E5D9]/12"
            >
              {tables.map((t) => {
                const active = t.id === table.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectTable(t.id)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                        : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                    }`}
                  >
                    {SHORT_LABELS[t.id] || t.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute table sound effects' : 'Enable table sound effects'}
              title={soundOn ? 'Sound effects on' : 'Sound effects muted'}
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-lg bg-[#19382E] border border-[#E9E5D9]/15 text-[#A7B89B] hover:text-[#E9E5D9] transition-colors"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Playable Table Felt (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E9E5D9]/10 text-xs text-[#A7B89B]">
              <span>
                {table.location} · {table.dealerName} · Limits{' '}
                <span className="font-mono tabular-nums text-[#E9E5D9]">
                  {table.minBet}–{table.maxBet}
                </span>{' '}
                Chips
              </span>
              <span className="font-mono tabular-nums text-[#C5A46D]">
                {openCount} of {table.maxSeats} seats open
              </span>
            </div>

            {player && (
              <div className="mb-5 px-4 py-2.5 rounded-lg bg-[#10251F] border border-[#E9E5D9]/10 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-4">
                  <span className="text-[#A7B89B]">
                    Current Streak:{' '}
                    <strong className="font-mono tabular-nums text-[#C5A46D]">
                      {player.currentStreak}
                    </strong>
                    {player.currentStreak >= 3 ? ' · Hot Hand' : ''}
                  </span>
                  <span className="text-[#A7B89B] hidden sm:inline">
                    Best Tonight:{' '}
                    <strong className="font-mono tabular-nums text-[#E9E5D9]">
                      {player.bestStreak}
                    </strong>
                  </span>
                </div>
                <span className="text-[#A7B89B]">
                  Top Hand:{' '}
                  <strong className="font-mono tabular-nums text-[#E9E5D9]">
                    +{player.biggestWin.toLocaleString()} Chips
                  </strong>
                </span>
              </div>
            )}

            {table.gameType === 'blackjack' && (
              <BlackjackTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
            {table.gameType === 'roulette' && (
              <RouletteTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
            {table.gameType === 'dice' && (
              <DiceTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
            {table.gameType === 'threecard' && (
              <ThreeCardPokerTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
            {table.gameType === 'baccarat' && (
              <BaccaratTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
            {table.gameType === 'holdem' && (
              <HoldemTable
                table={table}
                player={player}
                onRequireAuth={onRequireAuth}
                onChipsUpdated={onChipsUpdated}
              />
            )}
          </div>

          {/* Right Rail: Live Seat Roster + Simple Table Rules (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Live Seats Panel */}
            <div className="rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E9E5D9]/10">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#E9E5D9]">
                    Live Table Seats
                  </h3>
                  <p className="text-xs text-[#A7B89B] mt-0.5">
                    {table.occupiedSeats} seated · {openCount} open
                  </p>
                </div>

                {isSeatedHere ? (
                  <button
                    type="button"
                    onClick={() => onLeaveSeat(table.id)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#C5A46D] text-xs font-medium text-[#C5A46D] hover:bg-[#10251F] transition-colors whitespace-nowrap shrink-0"
                  >
                    Leave Seat
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={openCount === 0}
                    onClick={() => onJoinSeat(table.id)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-xs font-semibold hover:bg-[#d1b37f] transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    Take Next Open
                  </button>
                )}
              </div>

              <ul className="mt-3 divide-y divide-[#E9E5D9]/10">
                {table.seats.map((seat) => {
                  const isMine = Boolean(player && seat.playerId === player.id);
                  const open = !seat.playerId;
                  return (
                    <li
                      key={seat.seatNumber}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono tabular-nums text-[#A7B89B] w-5">
                          0{seat.seatNumber}
                        </span>
                        <span
                          className={`truncate ${
                            isMine
                              ? 'text-[#C5A46D] font-semibold'
                              : open
                                ? 'text-[#A7B89B]/75'
                                : 'text-[#E9E5D9]'
                          }`}
                        >
                          {open
                            ? 'Open Seat'
                            : isMine
                              ? `${seat.playerName} (You)`
                              : seat.playerName}
                        </span>
                      </div>

                      {open ? (
                        <button
                          type="button"
                          onClick={() => onJoinSeat(table.id, seat.seatNumber)}
                          className="text-xs font-medium text-[#C5A46D] hover:underline whitespace-nowrap shrink-0"
                        >
                          Sit
                        </button>
                      ) : (
                        <span className="font-mono text-[11px] text-[#A7B89B] shrink-0">
                          {isMine ? 'Active' : 'Seated'}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Simple Rules & Payouts */}
            <div className="rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#E9E5D9]">
                  Table Rules
                </h3>
                <p className="text-xs text-[#E9E5D9]/80 mt-1.5 leading-relaxed">
                  {table.rules.goal}
                </p>
              </div>

              <ol className="space-y-2 text-xs text-[#E9E5D9]/80 list-decimal list-inside">
                {table.rules.steps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>

              <div className="pt-3 border-t border-[#E9E5D9]/10 space-y-1.5">
                <p className="text-xs font-semibold text-[#C5A46D]">Payouts</p>
                {table.rules.payouts.map((p) => (
                  <div
                    key={p.label}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-[#A7B89B]">{p.label}</span>
                    <span className="font-mono tabular-nums text-[#E9E5D9] shrink-0">
                      {p.value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="pt-3 border-t border-[#E9E5D9]/10 text-xs text-[#A7B89B] leading-relaxed">
                Tip: {table.rules.tip}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
