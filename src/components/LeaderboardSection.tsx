import { useState } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import type { ActivityFeedItem, LeaderboardEntry, PlayerProfile } from '../types/casino';

interface LeaderboardSectionProps {
  entries: LeaderboardEntry[];
  recentActivity: ActivityFeedItem[];
  player: PlayerProfile | null;
}

export function LeaderboardSection({
  entries,
  recentActivity,
  player,
}: LeaderboardSectionProps) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'seated'>('all');

  const filtered = entries.filter((entry) => {
    if (filterMode === 'seated' && !entry.currentTableName) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      entry.displayName.toLowerCase().includes(q) ||
      entry.handle.toLowerCase().includes(q) ||
      entry.campusHouse.toLowerCase().includes(q)
    );
  });

  const topThree = entries.slice(0, 3);
  const myEntry = player ? entries.find((e) => e.id === player.id) : null;

  return (
    <section id="leaderboard" className="relative z-10 py-14 sm:py-16 border-b border-[#E9E5D9]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <p className="text-xs sm:text-sm text-[#A7B89B]">
              Live Chip Standings
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
              Top Chip Holders
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#A7B89B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search player or house..."
                aria-label="Search leaderboard"
                className="h-10 pl-9 pr-3 rounded-lg bg-[#19382E] border border-[#E9E5D9]/15 text-xs sm:text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/65 w-56 sm:w-64"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#19382E] border border-[#E9E5D9]/12">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`min-h-[32px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterMode === 'all'
                    ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                    : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('seated')}
                className={`min-h-[32px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  filterMode === 'seated'
                    ? 'bg-[#C5A46D] text-[#10251F] font-semibold'
                    : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                }`}
              >
                Seated Now
              </button>
            </div>
          </div>
        </div>

        {/* Top 3 Editorial Podium Strip */}
        {topThree.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            {topThree.map((leader) => (
              <div
                key={leader.id}
                className={`rounded-xl p-5 border ${
                  leader.rank === 1
                    ? 'bg-[#19382E] border-[#C5A46D]/55'
                    : 'bg-[#19382E] border-[#E9E5D9]/15'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#A7B89B]">
                  <span className="font-mono tabular-nums text-[#C5A46D] font-semibold">
                    Rank 0{leader.rank}
                  </span>
                  <span className="truncate">{leader.campusHouse}</span>
                </div>
                <p className="font-display text-2xl font-semibold text-[#E9E5D9] mt-2 truncate">
                  {leader.displayName}
                  {leader.isCurrentUser ? ' (You)' : ''}
                </p>
                <div className="mt-4 pt-3 border-t border-[#E9E5D9]/10 flex items-baseline justify-between">
                  <span className="font-mono tabular-nums text-xl font-semibold text-[#C5A46D]">
                    {leader.chips.toLocaleString()}{' '}
                    <span className="text-xs font-sans font-normal text-[#A7B89B]">Chips</span>
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#A7B89B]">
                    {leader.netProfit >= 0 ? `+${leader.netProfit}` : leader.netProfit} net
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Standings Table (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 overflow-hidden">
            {myEntry && (
              <div className="px-5 py-3 bg-[#10251F] border-b border-[#E9E5D9]/12 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[#A7B89B]">
                  Your Standing:{' '}
                  <strong className="text-[#E9E5D9] font-semibold">
                    #{myEntry.rank} {myEntry.displayName}
                  </strong>
                </span>
                <span className="font-mono tabular-nums text-[#C5A46D] font-semibold">
                  {myEntry.chips.toLocaleString()} Chips ({myEntry.netProfit >= 0 ? `+${myEntry.netProfit}` : myEntry.netProfit})
                </span>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E9E5D9]/12 text-xs text-[#A7B89B]">
                    <th className="py-3.5 px-4 font-medium w-14">Rank</th>
                    <th className="py-3.5 px-4 font-medium">Player</th>
                    <th className="py-3.5 px-4 font-medium hidden sm:table-cell">Table</th>
                    <th className="py-3.5 px-4 font-medium text-right hidden sm:table-cell">
                      Win %
                    </th>
                    <th className="py-3.5 px-4 font-medium text-right">Net</th>
                    <th className="py-3.5 px-4 font-medium text-right">Chips</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5D9]/10 text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-[#A7B89B]">
                        No matching players found for that filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((row) => (
                      <motion.tr
                        key={row.id}
                        layout
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className={`transition-colors ${
                          row.isCurrentUser
                            ? 'bg-[#10251F]/70'
                            : 'hover:bg-[#10251F]/35'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#C5A46D]">
                          {String(row.rank).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#E9E5D9]">
                            {row.displayName}
                            {row.isCurrentUser && (
                              <span className="ml-2 text-xs text-[#C5A46D]">(You)</span>
                            )}
                          </div>
                          <div className="text-xs text-[#A7B89B]">
                            @{row.handle} · {row.campusHouse}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#A7B89B] hidden sm:table-cell">
                          {row.currentTableName ? row.currentTableName.split('·')[0].trim() : 'Floor'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#E9E5D9]/85 hidden sm:table-cell">
                          {row.handsPlayed > 0 ? `${row.winRate}%` : '—'}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono tabular-nums text-xs ${
                            row.netProfit > 0
                              ? 'text-[#A7B89B]'
                              : row.netProfit < 0
                                ? 'text-[#E9E5D9]/60'
                                : 'text-[#A7B89B]'
                          }`}
                        >
                          {row.netProfit >= 0 ? `+${row.netProfit}` : row.netProfit}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#E9E5D9]">
                          {row.chips.toLocaleString()}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Floor Activity Ledger (4 cols) */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#19382E] border border-[#E9E5D9]/15 p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold text-[#E9E5D9] pb-3 border-b border-[#E9E5D9]/10">
              Recent Floor Ledger
            </h3>

            <ul className="mt-3 divide-y divide-[#E9E5D9]/10">
              {recentActivity.slice(0, 7).map((item) => (
                <li key={item.id} className="py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#E9E5D9] truncate">
                      {item.playerName}
                    </span>
                    <span className="text-[#A7B89B] shrink-0">
                      {item.tableName.split('·')[0].trim()}
                    </span>
                  </div>
                  <p className="text-[#E9E5D9]/75 leading-relaxed">{item.summary}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
