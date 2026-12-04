import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import type { CasinoTable, PlayerProfile } from '../types/casino';
import { Tilt3DCard } from './MotionPrimitives';
import { TableGameVisual3D } from './TableGameVisual3D';

interface TableDirectoryProps {
  tables: CasinoTable[];
  player: PlayerProfile | null;
  selectedTableId: string;
  onSelectAndPlay: (tableId: string) => void;
  onToggleSeat: (table: CasinoTable) => void;
}

type FilterMode = 'all' | 'cards' | 'wheel_dice' | 'open';

export function TableDirectory({
  tables,
  player,
  selectedTableId,
  onSelectAndPlay,
  onToggleSeat,
}: TableDirectoryProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [expandedRulesId, setExpandedRulesId] = useState<string | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const filteredTables = tables.filter((t) => {
    if (filter === 'cards') {
      return ['blackjack', 'threecard', 'baccarat', 'holdem'].includes(t.gameType);
    }
    if (filter === 'wheel_dice') {
      return ['roulette', 'dice'].includes(t.gameType);
    }
    if (filter === 'open') {
      return t.occupiedSeats < t.maxSeats;
    }
    return true;
  });

  const filters: { id: FilterMode; label: string }[] = [
    { id: 'all', label: 'All Tables' },
    { id: 'cards', label: 'Card Tables' },
    { id: 'wheel_dice', label: 'Wheel & Dice' },
    { id: 'open', label: 'Seats Open' },
  ];

  return (
    <section id="tables" className="relative z-10 py-14 sm:py-16 border-b border-[#E9E5D9]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-xs sm:text-sm text-[#A7B89B]">
              Live Floor Availability · Hover any preview to animate
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
              Six Tables, Ready for Play
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter game tables"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#19382E] border border-[#E9E5D9]/12 self-start md:self-auto"
          >
            {filters.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                      : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTables.map((table, idx) => {
            const openSeats = table.maxSeats - table.occupiedSeats;
            const isSeatedHere = Boolean(
              player && table.seats.some((s) => s.playerId === player.id)
            );
            const isSelected = selectedTableId === table.id;
            const rulesExpanded = expandedRulesId === table.id;
            const isHovered = hoveredCardId === table.id;

            return (
              <Tilt3DCard key={table.id} intensity={4.5} className="h-full">
                <motion.article
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onMouseEnter={() => setHoveredCardId(table.id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                  className={`h-full rounded-xl bg-[#19382E] border transition-colors flex flex-col justify-between p-5 sm:p-6 ${
                    isSelected
                      ? 'border-[#C5A46D]/65'
                      : 'border-[#E9E5D9]/12 hover:border-[#C5A46D]/45'
                  }`}
                >
                  <div>
                    {/* Interactable 3D Game Visual Preview */}
                    <TableGameVisual3D
                      gameType={table.gameType}
                      hovered={isHovered}
                      onClick={() => onSelectAndPlay(table.id)}
                    />

                    {/* Quiet 1-line metadata with typographic separators */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A7B89B]">
                      <span className="truncate">
                        {table.location} · {table.dealerName}
                      </span>
                      <span
                        className={`font-mono tabular-nums shrink-0 ${
                          openSeats === 0
                            ? 'text-[#E9E5D9]/50'
                            : openSeats <= 2
                              ? 'text-[#C5A46D]'
                              : 'text-[#A7B89B]'
                        }`}
                      >
                        {openSeats > 0 ? `${openSeats} open` : 'Full'}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-[#E9E5D9] mt-2 leading-snug">
                      {table.name}
                    </h3>
                    <p className="text-sm text-[#E9E5D9]/75 mt-1.5 leading-relaxed">
                      {table.subtitle}
                    </p>

                    {/* Live Seat Ring */}
                    <div className="mt-5 pt-4 border-t border-[#E9E5D9]/10">
                      <div className="flex items-center justify-between text-xs mb-2.5">
                        <span className="text-[#A7B89B]">Live Seat Occupancy</span>
                        <span className="font-mono tabular-nums text-[#E9E5D9]">
                          {table.occupiedSeats} / {table.maxSeats} seated
                        </span>
                      </div>

                      <div
                        className="grid gap-1.5"
                        style={{
                          gridTemplateColumns: `repeat(${table.maxSeats}, minmax(0, 1fr))`,
                        }}
                        aria-label={`${table.occupiedSeats} of ${table.maxSeats} seats occupied`}
                      >
                        {table.seats.map((seat) => {
                          const isMine = Boolean(player && seat.playerId === player.id);
                          const taken = Boolean(seat.playerId);
                          return (
                            <div
                              key={seat.seatNumber}
                              title={
                                seat.playerName
                                  ? `Seat ${seat.seatNumber}: ${seat.playerName}`
                                  : `Seat ${seat.seatNumber}: Open`
                              }
                              className={`h-2.5 rounded-sm transition-colors ${
                                isMine
                                  ? 'bg-[#C5A46D]'
                                  : taken
                                    ? 'bg-[#A7B89B]/65'
                                    : 'bg-[#10251F] border border-[#E9E5D9]/18'
                              }`}
                            />
                          );
                        })}
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-[#A7B89B]">
                        <span>Stakes</span>
                        <span className="font-mono tabular-nums text-[#E9E5D9]">
                          {table.minBet} – {table.maxBet} Chips
                        </span>
                      </div>
                    </div>

                    {rulesExpanded && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-4 pt-4 border-t border-[#E9E5D9]/10 text-xs space-y-2.5 text-[#E9E5D9]/85"
                      >
                        <p className="font-semibold text-[#C5A46D]">How to play</p>
                        <p className="leading-relaxed">{table.rules.goal}</p>
                        <ol className="space-y-1 list-decimal list-inside text-[#E9E5D9]/75">
                          {table.rules.steps.slice(0, 3).map((step, i) => (
                            <li key={i} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </motion.div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E9E5D9]/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectAndPlay(table.id)}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#C5A46D] text-[#10251F] text-xs font-semibold hover:bg-[#d1b37f] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>Play Table</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSeat(table)}
                        disabled={!isSeatedHere && openSeats === 0}
                        className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                          isSeatedHere
                            ? 'border-[#C5A46D] text-[#C5A46D] bg-[#10251F]'
                            : 'border-[#E9E5D9]/18 text-[#E9E5D9] hover:border-[#E9E5D9]/40 disabled:opacity-40'
                        }`}
                      >
                        {isSeatedHere ? 'Leave Seat' : 'Take Seat'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRulesId(rulesExpanded ? null : table.id)
                        }
                        aria-expanded={rulesExpanded}
                        aria-label={`Toggle rules for ${table.name}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E9E5D9]/15 text-[#A7B89B] hover:text-[#E9E5D9] transition-colors"
                      >
                        {rulesExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              </Tilt3DCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
