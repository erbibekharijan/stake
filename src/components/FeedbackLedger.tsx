import { useEffect, useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { TimeEra } from '../types/casino';

export type LedgerMood = 'HAPPY' | 'NEUTRAL' | 'SAD';

export interface DecodedFeedback {
  id: string;
  romanRating: string;
  rating: number;
  timestamp: number;
  istDate: string;
  photoUrl: string;
  comment: string;
  wasReversed: boolean;
  reviewerLabel: string;
  isCustom?: boolean;
}

const RAW_FEEDBACK_LEDGER = `III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.
IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.
V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.
II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT
V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they're productive.`;

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
};

function romanToNumber(roman: string): number {
  const clean = roman.trim().toUpperCase();
  let total = 0;
  for (let i = 0; i < clean.length; i += 1) {
    const curr = ROMAN_VALUES[clean[i]] || 0;
    const next = ROMAN_VALUES[clean[i + 1]] || 0;
    if (curr < next) {
      total -= curr;
    } else {
      total += curr;
    }
  }
  return Math.max(1, Math.min(5, total));
}

function numberToRoman(value: number): string {
  const map: Record<number, string> = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };
  return map[Math.max(1, Math.min(5, Math.round(value)))] || 'III';
}

function formatIstDate(unixSeconds: number): string {
  const date = new Date(unixSeconds * 1000);
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
  return `${formatted} IST`;
}

function decodeBase64Url(encoded: string): string {
  try {
    if (typeof window !== 'undefined' && typeof window.atob === 'function') {
      return window.atob(encoded.trim());
    }
    return '';
  } catch {
    return '';
  }
}

function fixBackwardsComment(raw: string): { comment: string; wasReversed: boolean } {
  const trimmed = raw.trim();
  const startsWithPunctuation = /^[.!?]/.test(trimmed);
  const endsWithCapital = /[A-Z]$/.test(trimmed);
  const looksReversed = startsWithPunctuation && endsWithCapital;

  if (looksReversed) {
    return {
      comment: Array.from(trimmed).reverse().join(''),
      wasReversed: true,
    };
  }
  return { comment: trimmed, wasReversed: false };
}

function deriveReviewerLabel(url: string, index: number): string {
  const match = url.match(/\/seed\/([^/]+)/i);
  if (!match) return `Fest Guest ${index + 1}`;
  const slug = match[1].replace(/^sns-/i, '').replace(/[-_]+/g, ' ');
  return slug
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function parseArchiveLines(): DecodedFeedback[] {
  return RAW_FEEDBACK_LEDGER.split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [romanRaw, tsRaw, b64Photo, ...commentParts] = line.split(';');
      const timestamp = Number(tsRaw) || 0;
      const photoUrl = decodeBase64Url(b64Photo || '');
      const { comment, wasReversed } = fixBackwardsComment(commentParts.join(';'));
      return {
        id: `archive-${timestamp}-${index}`,
        romanRating: (romanRaw || 'III').trim().toUpperCase(),
        rating: romanToNumber(romanRaw || 'III'),
        timestamp,
        istDate: formatIstDate(timestamp),
        photoUrl,
        comment,
        wasReversed,
        reviewerLabel: deriveReviewerLabel(photoUrl, index),
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);
}

function getBarnabyCardReaction(entry: DecodedFeedback, era: TimeEra): string {
  const lower = entry.comment.toLowerCase();

  if (era === '1999') {
    if (entry.rating >= 5) return 'Dial-up modem singing! 5/5 Netscape Gold Award.';
    if (entry.rating <= 2) return 'Hold on, my 28.8k loading spinner got stuck on this review!';
    return 'Logged onto my GeoCities guestbook. Visitor #000042 approves!';
  }
  if (era === '2077') {
    if (entry.rating >= 5) return 'Neural feedback optimal. Uploading 5-star shard to Sector 2077.';
    if (entry.rating <= 2) return 'Latency anomaly flagged in hologram buffer. Patching spin cycle.';
    return 'Cyber-ledger entry verified on the Velvet Hall grid.';
  }

  if (lower.includes('excuses')) {
    return 'Faster than a Blackjack dealer hitting 21. Keep that stack rolling!';
  }
  if (lower.includes('2 am')) {
    return 'Night-shift owls always work 2 AM. Those silent stares mean I care.';
  }
  if (lower.includes('enemies')) {
    return 'Turning campus rivals into Velvet Hall regulars—that is Pit Boss diplomacy.';
  }
  if (lower.includes('spinner') || entry.wasReversed) {
    return 'Two stars AND saved backwards? Let me polish that wheel right away.';
  }
  if (lower.includes('mom')) {
    return 'Tell your mom her 1,500 VIP chips are waiting right beside the felt!';
  }

  if (entry.rating >= 4) return 'Hoo! Now that is the kind of fest energy I guard the hall for.';
  if (entry.rating === 3) return 'Fair score. Pull up a chair at Roulette and we will earn the fourth star.';
  return 'Ouch—my feathers just drooped. Give me one more hand to win you back.';
}

function StarRow({
  rating,
  size = 16,
  filledColor = '#C5A46D',
  emptyColor = 'rgba(233, 229, 217, 0.2)',
}: {
  rating: number;
  size?: number;
  filledColor?: string;
  emptyColor?: string;
}) {
  const uid = useId();

  return (
    <div className="inline-flex items-center gap-1" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((index) => {
        const fillRatio = Math.max(0, Math.min(1, rating - index));
        const clipId = `${uid}-star-clip-${index}`;
        return (
          <svg
            key={index}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={24 * fillRatio} height="24" />
              </clipPath>
            </defs>
            <polygon
              points="12 2.4 14.9 8.4 21.5 9.3 16.7 13.9 17.9 20.5 12 17.3 6.1 20.5 7.3 13.9 2.5 9.3 9.1 8.4"
              fill={emptyColor}
            />
            {fillRatio > 0 && (
              <polygon
                points="12 2.4 14.9 8.4 21.5 9.3 16.7 13.9 17.9 20.5 12 17.3 6.1 20.5 7.3 13.9 2.5 9.3 9.1 8.4"
                fill={filledColor}
                clipPath={`url(#${clipId})`}
              />
            )}
          </svg>
        );
      })}
    </div>
  );
}

function LedgerMoodOwl({ mood, era }: { mood: LedgerMood; era: TimeEra }) {
  const is2077 = era === '2077';
  const is1999 = era === '1999';

  if (is1999) {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-16 h-16" aria-hidden="true">
        <rect x="2" y="1" width="2" height="2" fill="#FFFF00" />
        <rect x="12" y="1" width="2" height="2" fill="#FFFF00" />
        <rect x="3" y="3" width="10" height="9" fill="#008080" />
        <rect x="4" y="5" width="3" height="3" fill="#FFFFFF" />
        <rect x="9" y="5" width="3" height="3" fill="#FFFFFF" />
        <rect x="5" y={mood === 'SAD' ? 7 : 6} width="1" height="1" fill="#000000" />
        <rect x="10" y={mood === 'SAD' ? 7 : 6} width="1" height="1" fill="#000000" />
        <rect x="9" y="5" width="3" height="3" fill="none" stroke="#FFFF00" strokeWidth="0.6" />
        <rect x="7" y="8" width="2" height="2" fill="#FFFF00" />
        {mood === 'SAD' && <rect x="4" y="8" width="1" height="2" fill="#00FFFF" />}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 76" className="w-16 h-16 overflow-visible" aria-hidden="true">
      <path
        d="M18 22 L12 8 L28 16 Z"
        fill={is2077 ? '#071226' : '#10251F'}
        stroke={is2077 ? '#FF2A85' : '#C5A46D'}
        strokeWidth="1.5"
      />
      <path
        d="M62 22 L68 8 L52 16 Z"
        fill={is2077 ? '#071226' : '#10251F'}
        stroke={is2077 ? '#FF2A85' : '#C5A46D'}
        strokeWidth="1.5"
      />
      <ellipse
        cx="40"
        cy="40"
        rx="23"
        ry="18"
        fill={is2077 ? '#091833' : '#19382E'}
        stroke={mood === 'SAD' ? '#E07A6B' : is2077 ? '#00F5D4' : '#C5A46D'}
        strokeWidth="1.6"
      />
      <circle cx="31" cy="36" r="6" fill="#E9E5D9" />
      <circle cx="49" cy="36" r="6" fill="#E9E5D9" />
      {mood === 'HAPPY' ? (
        <g>
          <circle cx="31" cy="35" r="2.8" fill="#10251F" />
          <circle cx="49" cy="35" r="2.8" fill="#10251F" />
          <circle cx="32.2" cy="33.8" r="1" fill="#E9E5D9" />
          <circle cx="50.2" cy="33.8" r="1" fill="#E9E5D9" />
          <path d="M23 26 Q31 22 38 26" fill="none" stroke="#C5A46D" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M42 26 Q49 22 57 26" fill="none" stroke="#C5A46D" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      ) : mood === 'NEUTRAL' ? (
        <g>
          <circle cx="32" cy="36" r="2.7" fill="#10251F" />
          <circle cx="50" cy="36" r="2.7" fill="#10251F" />
          <line x1="24" y1="27" x2="37" y2="27" stroke="#A7B89B" strokeWidth="2" strokeLinecap="round" />
          <path d="M43 26 Q49 24 56 27" fill="none" stroke="#C5A46D" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="31" cy="38" r="2.6" fill="#10251F" />
          <circle cx="49" cy="38" r="2.6" fill="#10251F" />
          <path d="M23 29 L37 25" stroke="#E07A6B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M57 29 L43 25" stroke="#E07A6B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 43 Q24 47 26 49 Q28 47 26 43 Z" fill="#7DD3FC" />
        </g>
      )}
      <circle cx="49" cy="36" r="8" fill="none" stroke="#C5A46D" strokeWidth="1.7" />
      <path d="M36 42 L44 42 L40 48 Z" fill="#C5A46D" />
    </svg>
  );
}

interface FeedbackLedgerProps {
  era?: TimeEra;
  onLedgerMoodChange?: (mood: LedgerMood, average: number) => void;
  onReviewFocus?: (reaction: string, mood: LedgerMood) => void;
}

export function FeedbackLedger({
  era = 'now',
  onLedgerMoodChange,
  onReviewFocus,
}: FeedbackLedgerProps) {
  const initialEntries = useMemo(() => parseArchiveLines(), []);
  const [entries, setEntries] = useState<DecodedFeedback[]>(initialEntries);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [latestReaction, setLatestReaction] = useState<string | null>(null);

  const averageRating = useMemo(() => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, item) => acc + item.rating, 0);
    return sum / entries.length;
  }, [entries]);

  const ledgerMood: LedgerMood = useMemo(() => {
    if (averageRating >= 4) return 'HAPPY';
    if (averageRating >= 3) return 'NEUTRAL';
    return 'SAD';
  }, [averageRating]);

  const distribution = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => {
      const count = entries.filter((e) => e.rating === star).length;
      const pct = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
      return { star, count, pct };
    });
  }, [entries]);

  useEffect(() => {
    onLedgerMoodChange?.(ledgerMood, averageRating);
  }, [ledgerMood, averageRating, onLedgerMoodChange]);

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed) return;

    const nowSec = Math.floor(Date.now() / 1000);
    const seedSlug = (reviewerName.trim() || 'guest').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const encodedPhoto =
      typeof window !== 'undefined'
        ? window.btoa(`https://picsum.photos/seed/${seedSlug}-${nowSec}/120`)
        : '';

    const created: DecodedFeedback = {
      id: `custom-${nowSec}`,
      romanRating: numberToRoman(newRating),
      rating: newRating,
      timestamp: nowSec,
      istDate: formatIstDate(nowSec),
      photoUrl: decodeBase64Url(encodedPhoto),
      comment: trimmed,
      wasReversed: false,
      reviewerLabel: reviewerName.trim() || 'Campus Player',
      isCustom: true,
    };

    const nextList = [created, ...entries].sort((a, b) => {
      if (Boolean(a.isCustom) !== Boolean(b.isCustom)) {
        return a.isCustom ? -1 : 1;
      }
      return b.timestamp - a.timestamp;
    });
    setEntries(nextList);
    setNewComment('');
    setReviewerName('');

    const nextAvg = nextList.reduce((acc, item) => acc + item.rating, 0) / nextList.length;
    const nextMood: LedgerMood = nextAvg >= 4 ? 'HAPPY' : nextAvg >= 3 ? 'NEUTRAL' : 'SAD';
    const reaction = getBarnabyCardReaction(created, era);
    setLatestReaction(reaction);
    onReviewFocus?.(reaction, nextMood);
  };

  const handleResetArchive = () => {
    setEntries(initialEntries);
    setLatestReaction(null);
  };

  const barFillPct = Math.max(0, Math.min(100, (averageRating / 5) * 100));
  const hasCustom = entries.some((e) => e.isCustom);

  const moodSummaryText =
    ledgerMood === 'HAPPY'
      ? 'Average is 4.0 or above — Barnaby is glowing HAPPY with the crowd.'
      : ledgerMood === 'NEUTRAL'
        ? 'Average sits between 3.0 and 4.0 — Barnaby is NEUTRAL, watching every bet closely.'
        : 'Average dropped under 3.0 — Barnaby is visibly SAD and adjusting the house odds.';

  const cardSurface =
    era === '1999'
      ? 'bg-[#000068] border-2 border-[#C0C0C0] rounded-none shadow-[4px_4px_0_#000000]'
      : era === '2010'
        ? 'bg-gradient-to-b from-[#234B77] to-[#132E4B] border border-[#93C5FD]/45 rounded-xl shadow-lg'
        : era === '2077'
          ? 'bg-[#070E22] border border-[#00F5D4]/60 rounded-xl shadow-[0_0_20px_rgba(0,245,212,0.16)]'
          : 'bg-[#19382E] border border-[#E9E5D9]/12 rounded-xl';

  return (
    <section
      id="ledger"
      className="relative z-10 py-14 sm:py-16 border-b border-[#E9E5D9]/10"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#A7B89B]">
              Recovered Platform Archive · Decoded Roman Numerals, IST Timestamps &amp; Base-64 Portraits
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
              The Feedback Ledger
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#A7B89B] font-mono tabular-nums">
            <span>{entries.length} Decoded Entries</span>
            <span aria-hidden="true">·</span>
            <span>Sorted Newest First</span>
            {hasCustom && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleResetArchive}
                  className="text-[#C5A46D] hover:underline font-sans font-medium"
                >
                  Restore Archive
                </button>
              </>
            )}
          </div>
        </div>

        {/* Feedback Form Placed at Top for Easy Submission */}
        <form
          onSubmit={handleAddReview}
          data-no-generic-click="true"
          className={`p-5 ${cardSurface} space-y-4`}
        >
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="lg:w-44 space-y-1.5">
              <label htmlFor="ledger-name" className="block text-xs text-[#A7B89B]">
                Guest Handle
              </label>
              <input
                id="ledger-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Ace Roller"
                maxLength={28}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#10251F] border border-[#E9E5D9]/15 text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/50"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs text-[#A7B89B]">
                Roman Rating (Updates Barnaby Mood)
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className={`min-h-[40px] min-w-[42px] px-2.5 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                      newRating === star
                        ? 'bg-[#C5A46D] text-[#10251F] border-[#C5A46D]'
                        : 'bg-[#10251F] text-[#E9E5D9] border-[#E9E5D9]/15 hover:border-[#C5A46D]/60'
                    }`}
                  >
                    {numberToRoman(star)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-1.5">
              <label htmlFor="ledger-comment" className="block text-xs text-[#A7B89B]">
                Leave Fest Review
              </label>
              <input
                id="ledger-comment"
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a quick table review..."
                maxLength={140}
                className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#10251F] border border-[#E9E5D9]/15 text-sm text-[#E9E5D9] placeholder:text-[#A7B89B]/50"
              />
            </div>

            <button
              type="submit"
              className="min-h-[40px] px-5 py-2 rounded-lg bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors whitespace-nowrap shrink-0"
            >
              Add Review
            </button>
          </div>

          {latestReaction && (
            <div className="pt-3 border-t border-[#E9E5D9]/10 flex items-start gap-2.5 text-xs sm:text-sm">
              <span className="font-semibold text-[#C5A46D] shrink-0">
                Barnaby Reaction ({ledgerMood}):
              </span>
              <span className="text-[#E9E5D9] leading-relaxed">{latestReaction}</span>
            </div>
          )}
        </form>

        {/* Summary Panel: Average Stars + Hand-Built Bar + Live Mascot Mood */}
        <div className={`p-5 sm:p-7 ${cardSurface}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold text-[#E9E5D9]">
                  {averageRating.toFixed(2)}
                </span>
                <span className="font-mono tabular-nums text-sm text-[#A7B89B]">
                  / 5.00 average
                </span>
              </div>

              <StarRow rating={averageRating} size={22} />

              {/* Hand-built Average Rating Bar (No Chart Libraries) */}
              <div className="space-y-2 pt-1">
                <div className="relative h-3.5 rounded-full bg-[#10251F] border border-[#E9E5D9]/15 overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${barFillPct}%`,
                      backgroundColor:
                        ledgerMood === 'HAPPY'
                          ? '#C5A46D'
                          : ledgerMood === 'NEUTRAL'
                            ? '#A7B89B'
                            : '#E07A6B',
                    }}
                  />
                  {/* Threshold markers at 3.0 (60%) and 4.0 (80%) */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[60%] w-px bg-[#E9E5D9]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-[80%] w-px bg-[#E9E5D9]/45"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#A7B89B]">
                  <span>&lt;3.0 Sad</span>
                  <span>3.0–4.0 Neutral</span>
                  <span>4.0+ Happy</span>
                </div>
              </div>
            </div>

            {/* Hand-built Star Breakdown Bars */}
            <div className="lg:col-span-4 space-y-2 border-y lg:border-y-0 lg:border-x border-[#E9E5D9]/10 py-4 lg:py-0 lg:px-6">
              {distribution.map((row) => (
                <div key={row.star} className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="w-8 text-[#E9E5D9] font-semibold">
                    {numberToRoman(row.star)}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#10251F] overflow-hidden">
                    <div
                      className="h-full bg-[#C5A46D] transition-all duration-500"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-[#A7B89B]">{row.count}</span>
                </div>
              ))}
            </div>

            {/* Barnaby Live Average Mood */}
            <div className="lg:col-span-3 flex items-center gap-4">
              <div className="shrink-0 w-20 h-20 rounded-xl bg-[#10251F] border border-[#C5A46D]/45 flex items-center justify-center perspective-1000">
                <motion.div
                  key={ledgerMood}
                  initial={{ rotateY: -90, scale: 0.85 }}
                  animate={{ rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <LedgerMoodOwl mood={ledgerMood} era={era} />
                </motion.div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#A7B89B]">
                  Barnaby Ledger Mood
                </p>
                <p
                  className={`font-mono text-base font-bold ${
                    ledgerMood === 'HAPPY'
                      ? 'text-[#C5A46D]'
                      : ledgerMood === 'NEUTRAL'
                        ? 'text-[#E9E5D9]'
                        : 'text-[#E07A6B]'
                  }`}
                >
                  {ledgerMood}
                </p>
                <p className="text-xs text-[#A7B89B] leading-snug">
                  {moodSummaryText}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Decoded Feedback Cards (Newest First) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {entries.map((entry, idx) => {
            const reaction = getBarnabyCardReaction(entry, era);
            const showFallback = failedPhotos[entry.id] || !entry.photoUrl;

            return (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                onClick={() => {
                  setLatestReaction(reaction);
                  onReviewFocus?.(reaction, ledgerMood);
                }}
                className={`p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:border-[#C5A46D]/55 ${cardSurface}`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#10251F] border border-[#C5A46D]/40 shrink-0 flex items-center justify-center">
                        {!showFallback ? (
                          <img
                            src={entry.photoUrl}
                            alt={`${entry.reviewerLabel} profile avatar`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedPhotos((prev) => ({ ...prev, [entry.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-lg font-semibold text-[#C5A46D]">
                            {entry.reviewerLabel.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#E9E5D9] truncate">
                          {entry.reviewerLabel}
                          {entry.isCustom ? ' · Your Review' : ''}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#A7B89B] mt-0.5">
                          {entry.istDate}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <StarRow rating={entry.rating} size={15} />
                      <p className="text-[11px] font-mono tabular-nums text-[#A7B89B]">
                        {entry.romanRating} / V
                      </p>
                    </div>
                  </div>

                  <p className="text-sm sm:text-[15px] text-[#E9E5D9] leading-relaxed">
                    “{entry.comment}”
                  </p>

                  {entry.wasReversed && (
                    <p className="text-[11px] text-[#A7B89B]">
                      Reversed archive entry restored to forward text
                    </p>
                  )}
                </div>

                {/* Mascot Reaction Strip */}
                <div className="pt-3 border-t border-[#E9E5D9]/10 flex items-start gap-2.5 text-xs text-[#A7B89B]">
                  <span className="font-semibold text-[#C5A46D] shrink-0">
                    Barnaby:
                  </span>
                  <span className="leading-relaxed text-[#E9E5D9]/90">{reaction}</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
