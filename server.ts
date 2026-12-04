import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  ActivityFeedItem,
  BaccaratResult,
  BlackjackState,
  CardItem,
  CasinoTable,
  DiceResult,
  HoldemState,
  LeaderboardEntry,
  PlayerProfile,
  RouletteResult,
  TableSeat,
  ThreeCardState,
} from './src/types/casino.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const STATE_FILE = path.join(os.tmpdir(), 'velvet-hall-fest-state-v1.json');
const STARTING_CHIPS = 1000;

interface StoredPlayer extends PlayerProfile {
  passwordHash: string;
  refillsUsed: number;
}

interface InternalBlackjackHand {
  handId: string;
  playerId: string;
  tableId: string;
  bet: number;
  deck: CardItem[];
  playerHand: CardItem[];
  dealerHand: CardItem[];
  settled: boolean;
}

interface InternalThreeCardHand {
  handId: string;
  playerId: string;
  tableId: string;
  ante: number;
  playerHand: CardItem[];
  dealerHand: CardItem[];
  settled: boolean;
}

interface InternalHoldemHand {
  handId: string;
  playerId: string;
  tableId: string;
  ante: number;
  playerHole: CardItem[];
  dealerHole: CardItem[];
  flop: CardItem[];
  turnRiver: CardItem[];
  settled: boolean;
}

interface FestState {
  players: Record<string, StoredPlayer>;
  tables: CasinoTable[];
  recentActivity: ActivityFeedItem[];
}

function createInitialTables(): CasinoTable[] {
  const now = new Date().toISOString();
  const makeSeats = (
    maxSeats: number,
    occupied: { seat: number; name: string; handle: string }[]
  ): TableSeat[] => {
    const seats: TableSeat[] = [];
    for (let i = 1; i <= maxSeats; i++) {
      const found = occupied.find((o) => o.seat === i);
      seats.push({
        seatNumber: i,
        playerId: found ? `seed-${found.handle}` : null,
        playerName: found ? found.name : null,
        playerHandle: found ? found.handle : null,
        isBot: Boolean(found),
        seatedAt: found ? now : null,
      });
    }
    return seats;
  };

  return [
    {
      id: 'blackjack-1',
      name: 'Blackjack · Salon Table 1',
      subtitle: 'Classic 21 with 3:2 natural payouts',
      gameType: 'blackjack',
      location: 'Main Atrium · East Felt',
      dealerName: 'Dealer Clara',
      minBet: 25,
      maxBet: 250,
      maxSeats: 7,
      occupiedSeats: 4,
      status: 'Filling Fast',
      imageUrl: '/src/assets/images/blackjack_felt_banner_1796367347032.jpg',
      seats: makeSeats(7, [
        { seat: 1, name: 'Ananya Rao', handle: 'ananya.r' },
        { seat: 3, name: 'Marcus Chen', handle: 'mchen' },
        { seat: 5, name: 'Rohan Verma', handle: 'rohan.v' },
        { seat: 6, name: 'Claire Bennett', handle: 'claire.b' },
      ]),
      rules: {
        goal: 'Reach a hand total closer to 21 than the dealer without going over 21.',
        steps: [
          'Place a chip wager between 25 and 250 chips to receive two face-up cards.',
          'Number cards count at face value, face cards count as 10, and Aces count as 1 or 11.',
          'Choose Hit for another card, Stand to keep your total, or Double to double your bet for one final card.',
          'The dealer must draw to 16 and stand on all 17s.',
        ],
        payouts: [
          { label: 'Natural Blackjack (21 on first 2 cards)', value: '3 : 2' },
          { label: 'Standard Win', value: '1 : 1' },
          { label: 'Tie (Push)', value: 'Stake Returned' },
        ],
        tip: 'Always double down on 11 when the dealer shows a 2 through 10.',
      },
    },
    {
      id: 'roulette-1',
      name: 'European Roulette · Brass Wheel',
      subtitle: 'Single-zero wheel with inside & outside wagers',
      gameType: 'roulette',
      location: 'Main Atrium · Center',
      dealerName: 'Croupier Mateo',
      minBet: 10,
      maxBet: 500,
      maxSeats: 8,
      occupiedSeats: 5,
      status: 'Filling Fast',
      imageUrl: '/src/assets/images/roulette_brass_wheel_1796367347049.jpg',
      seats: makeSeats(8, [
        { seat: 1, name: 'Dev Patel', handle: 'dev.p' },
        { seat: 2, name: 'Sofia Alvarez', handle: 'sofia.a' },
        { seat: 4, name: 'Noah Brooks', handle: 'noah.b' },
        { seat: 6, name: 'Tara Singh', handle: 'tara.s' },
        { seat: 7, name: 'Liam Park', handle: 'liam.p' },
      ]),
      rules: {
        goal: 'Predict which numbered pocket (0–36) or color group the ivory ball will land in.',
        steps: [
          'Pick a chip size and select an Outside bet (Red/Black, Even/Odd, High/Low, Dozens) or a Straight number.',
          'Spin the single-zero wheel and watch the ball settle into a numbered pocket.',
          'Winning wagers settle immediately to your chip stack.',
        ],
        payouts: [
          { label: 'Red / Black · Even / Odd · 1–18 / 19–36', value: '1 : 1' },
          { label: 'Dozens (1–12, 13–24, 25–36)', value: '2 : 1' },
          { label: 'Single Number (Straight Up)', value: '35 : 1' },
        ],
        tip: 'Outside bets win nearly half the time and are ideal for stretching a fest stack.',
      },
    },
    {
      id: 'dice-1',
      name: 'High-Low Dice · Courtyard Felt',
      subtitle: 'Fast two-dice calls with 5:1 doubles payouts',
      gameType: 'dice',
      location: 'Courtyard Arcade',
      dealerName: 'Dealer Priya',
      minBet: 15,
      maxBet: 300,
      maxSeats: 6,
      occupiedSeats: 2,
      status: 'Open',
      seats: makeSeats(6, [
        { seat: 2, name: 'Kabir Mehta', handle: 'kabir.m' },
        { seat: 4, name: 'Hannah Cho', handle: 'hannah.c' },
      ]),
      rules: {
        goal: 'Call the outcome of a simultaneous two-dice roll.',
        steps: [
          'Select Low (total 2–6), Lucky Seven (total 7), High (total 8–12), or Matching Doubles.',
          'Set your chip stake between 15 and 300 chips.',
          'Roll both dice—winning calls pay immediately.',
        ],
        payouts: [
          { label: 'Low (2–6) or High (8–12)', value: '1 : 1' },
          { label: 'Exact Seven', value: '4 : 1' },
          { label: 'Matching Doubles (e.g. 4-4)', value: '5 : 1' },
        ],
        tip: 'Seven is the single most common two-dice total (6 out of 36 combinations).',
      },
    },
    {
      id: 'poker-3card',
      name: 'Three-Card Poker · North Wing',
      subtitle: 'Quick 3-card showdown with Ante bonuses',
      gameType: 'threecard',
      location: 'North Wing Alcove',
      dealerName: 'Dealer Julian',
      minBet: 25,
      maxBet: 250,
      maxSeats: 6,
      occupiedSeats: 3,
      status: 'Open',
      seats: makeSeats(6, [
        { seat: 1, name: 'Zara Khan', handle: 'zara.k' },
        { seat: 3, name: 'Owen Wright', handle: 'owen.w' },
        { seat: 5, name: 'Meera Nair', handle: 'meera.n' },
      ]),
      rules: {
        goal: 'Make a better three-card poker hand than the dealer.',
        steps: [
          'Place an Ante wager to receive three face-up cards.',
          'Choose Play (adds a matching bet equal to your Ante) or Fold.',
          'The dealer must hold Queen-high or better to qualify; if they do not, Ante pays 1:1 and Play pushes.',
        ],
        payouts: [
          { label: 'Beat Qualifying Dealer Hand', value: '1 : 1 on Ante & Play' },
          { label: 'Straight / Three of a Kind Bonus', value: '1 : 1 / 4 : 1' },
          { label: 'Straight Flush Ante Bonus', value: '5 : 1' },
        ],
        tip: 'A good fest rule of thumb: play any hand holding Queen-6-4 or stronger.',
      },
    },
    {
      id: 'baccarat-1',
      name: 'Baccarat · Velvet Annex',
      subtitle: 'Classic Punto Banco closest-to-nine contest',
      gameType: 'baccarat',
      location: 'Mezzanine Gallery',
      dealerName: 'Croupier Mei',
      minBet: 50,
      maxBet: 500,
      maxSeats: 7,
      occupiedSeats: 4,
      status: 'Filling Fast',
      seats: makeSeats(7, [
        { seat: 1, name: 'Vikram Joshi', handle: 'vikram.j' },
        { seat: 2, name: 'Elena Novak', handle: 'elena.n' },
        { seat: 4, name: 'Samir Das', handle: 'samir.d' },
        { seat: 7, name: 'Grace Lin', handle: 'grace.l' },
      ]),
      rules: {
        goal: 'Back whichever hand—Player or Banker—finishes closest to a total of 9.',
        steps: [
          'Bet on Player, Banker, or Tie before the deal.',
          'Cards 2–9 count at face value, Aces count as 1, and 10s/face cards count as 0. Only the last digit counts (e.g. 15 becomes 5).',
          'Standard third-card rules apply automatically—no extra decisions needed.',
        ],
        payouts: [
          { label: 'Player Hand Win', value: '1 : 1' },
          { label: 'Banker Hand Win', value: '0.95 : 1' },
          { label: 'Tie Bet (pushes Player/Banker)', value: '8 : 1' },
        ],
        tip: 'Banker carries the lowest house edge on the floor, even with the small commission.',
      },
    },
    {
      id: 'holdem-1',
      name: "Texas Hold'em · Championship Ring",
      subtitle: 'Heads-up flop showdown against the House Champion',
      gameType: 'holdem',
      location: 'Stage Balcony',
      dealerName: 'TD Kabir',
      minBet: 20,
      maxBet: 400,
      maxSeats: 9,
      occupiedSeats: 7,
      status: 'Filling Fast',
      seats: makeSeats(9, [
        { seat: 1, name: 'Arjun Menon', handle: 'arjun.m' },
        { seat: 2, name: 'Chloe Vance', handle: 'chloe.v' },
        { seat: 3, name: 'Ethan Cole', handle: 'ethan.c' },
        { seat: 5, name: 'Nadia Ali', handle: 'nadia.a' },
        { seat: 6, name: 'Rishi Kapoor', handle: 'rishi.k' },
        { seat: 8, name: 'Lucas Meyer', handle: 'lucas.m' },
        { seat: 9, name: 'Sana Mirza', handle: 'sana.m' },
      ]),
      rules: {
        goal: 'Form the strongest five-card poker hand using your two hole cards and five community cards.',
        steps: [
          'Post an Ante to see your two hole cards and the three-card Flop.',
          'Choose Call (matches your Ante) to reveal the Turn and River, or Fold to surrender the Ante.',
          'At showdown, the best five-card combination out of seven wins the pot.',
        ],
        payouts: [
          { label: 'Showdown Win', value: '1 : 1 on Ante & Call' },
          { label: 'Flush or Full House Bonus', value: '+50% Ante Bonus' },
          { label: 'Four of a Kind or Better', value: '+2x Ante Bonus' },
        ],
        tip: 'Any pair, two overcards, or four-to-a-flush on the flop is usually worth a Call.',
      },
    },
  ];
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(playerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: playerId,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.sub || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.sub as string;
  } catch {
    return null;
  }
}

function createInitialPlayers(): Record<string, StoredPlayer> {
  const now = new Date().toISOString();
  const seeds: Array<{
    id: string;
    displayName: string;
    handle: string;
    campusHouse: string;
    chips: number;
    handsPlayed: number;
    handsWon: number;
    currentStreak: number;
    bestStreak: number;
    biggestWin: number;
    currentTableId: string | null;
  }> = [
    {
      id: 'seed-ananya.r',
      displayName: 'Ananya Rao',
      handle: 'ananya.r',
      campusHouse: 'Cedar Hall',
      chips: 2640,
      handsPlayed: 24,
      handsWon: 15,
      currentStreak: 3,
      bestStreak: 5,
      biggestWin: 450,
      currentTableId: 'blackjack-1',
    },
    {
      id: 'seed-vikram.j',
      displayName: 'Vikram Joshi',
      handle: 'vikram.j',
      campusHouse: 'Founders House',
      chips: 2180,
      handsPlayed: 19,
      handsWon: 11,
      currentStreak: 2,
      bestStreak: 4,
      biggestWin: 500,
      currentTableId: 'baccarat-1',
    },
    {
      id: 'seed-sofia.a',
      displayName: 'Sofia Alvarez',
      handle: 'sofia.a',
      campusHouse: 'West Quad',
      chips: 1890,
      handsPlayed: 21,
      handsWon: 12,
      currentStreak: 1,
      bestStreak: 4,
      biggestWin: 360,
      currentTableId: 'roulette-1',
    },
    {
      id: 'seed-arjun.m',
      displayName: 'Arjun Menon',
      handle: 'arjun.m',
      campusHouse: 'North Commons',
      chips: 1715,
      handsPlayed: 16,
      handsWon: 9,
      currentStreak: 2,
      bestStreak: 3,
      biggestWin: 320,
      currentTableId: 'holdem-1',
    },
    {
      id: 'seed-mchen',
      displayName: 'Marcus Chen',
      handle: 'mchen',
      campusHouse: 'Engineering Society',
      chips: 1460,
      handsPlayed: 14,
      handsWon: 8,
      currentStreak: 0,
      bestStreak: 3,
      biggestWin: 250,
      currentTableId: 'blackjack-1',
    },
    {
      id: 'seed-zara.k',
      displayName: 'Zara Khan',
      handle: 'zara.k',
      campusHouse: 'Oakridge',
      chips: 1310,
      handsPlayed: 11,
      handsWon: 6,
      currentStreak: 1,
      bestStreak: 2,
      biggestWin: 225,
      currentTableId: 'poker-3card',
    },
    {
      id: 'seed-kabir.m',
      displayName: 'Kabir Mehta',
      handle: 'kabir.m',
      campusHouse: 'Cedar Hall',
      chips: 1125,
      handsPlayed: 12,
      handsWon: 5,
      currentStreak: 1,
      bestStreak: 2,
      biggestWin: 180,
      currentTableId: 'dice-1',
    },
    {
      id: 'seed-dev.p',
      displayName: 'Dev Patel',
      handle: 'dev.p',
      campusHouse: 'South Pavilion',
      chips: 940,
      handsPlayed: 9,
      handsWon: 4,
      currentStreak: 0,
      bestStreak: 2,
      biggestWin: 140,
      currentTableId: 'roulette-1',
    },
  ];

  const map: Record<string, StoredPlayer> = {};
  const lockedHash = hashPassword(crypto.randomBytes(24).toString('hex'));
  for (const s of seeds) {
    map[s.id] = {
      ...s,
      startingChips: STARTING_CHIPS,
      joinedAt: now,
      lastActiveAt: now,
      passwordHash: lockedHash,
      refillsUsed: 0,
    };
  }
  return map;
}

function loadState(): FestState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as FestState;
      if (parsed && parsed.players && Array.isArray(parsed.tables)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh initial state
  }
  return {
    players: createInitialPlayers(),
    tables: createInitialTables(),
    recentActivity: [
      {
        id: 'act-1',
        playerName: 'Ananya Rao',
        tableName: 'Blackjack · Salon Table 1',
        summary: 'Hit a Natural Blackjack for +225 chips',
        netChange: 225,
        timestamp: new Date(Date.now() - 1000 * 90).toISOString(),
      },
      {
        id: 'act-2',
        playerName: 'Vikram Joshi',
        tableName: 'Baccarat · Velvet Annex',
        summary: 'Banker natural 9 cleared +190 chips',
        netChange: 190,
        timestamp: new Date(Date.now() - 1000 * 240).toISOString(),
      },
      {
        id: 'act-3',
        playerName: 'Sofia Alvarez',
        tableName: 'European Roulette · Brass Wheel',
        summary: 'Second Dozen hit on 17 for +200 chips',
        netChange: 200,
        timestamp: new Date(Date.now() - 1000 * 410).toISOString(),
      },
    ],
  };
}

let state: FestState = loadState();
const activeBlackjack = new Map<string, InternalBlackjackHand>();
const activeThreeCard = new Map<string, InternalThreeCardHand>();
const activeHoldem = new Map<string, InternalHoldemHand>();
const sseClients = new Set<Response>();

function saveState(): void {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // Best-effort persistence
  }
}

function broadcastFloorUpdate(): void {
  const payload = `data: ${JSON.stringify({ type: 'floor_update', ts: Date.now() })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function sanitizePlayer(p: StoredPlayer): PlayerProfile {
  const { passwordHash: _ph, refillsUsed: _ru, ...publicProfile } = p;
  return publicProfile;
}

function recomputeTableCounts(table: CasinoTable): void {
  const occupied = table.seats.filter((s) => Boolean(s.playerId)).length;
  table.occupiedSeats = occupied;
  if (occupied >= table.maxSeats) {
    table.status = 'Full';
  } else if (occupied >= Math.ceil(table.maxSeats * 0.55)) {
    table.status = 'Filling Fast';
  } else {
    table.status = 'Open';
  }
}

function recordActivity(playerName: string, tableName: string, summary: string, netChange: number): void {
  state.recentActivity.unshift({
    id: crypto.randomUUID(),
    playerName,
    tableName,
    summary,
    netChange,
    timestamp: new Date().toISOString(),
  });
  if (state.recentActivity.length > 18) {
    state.recentActivity = state.recentActivity.slice(0, 18);
  }
}

function getLeaderboard(currentUserId?: string): LeaderboardEntry[] {
  const tableNameById = new Map(state.tables.map((t) => [t.id, t.name]));
  const sorted = Object.values(state.players)
    .sort((a, b) => {
      if (b.chips !== a.chips) return b.chips - a.chips;
      return b.handsWon - a.handsWon;
    })
    .slice(0, 30);

  return sorted.map((p, idx) => ({
    rank: idx + 1,
    id: p.id,
    displayName: p.displayName,
    handle: p.handle,
    campusHouse: p.campusHouse,
    chips: p.chips,
    netProfit: p.chips - p.startingChips,
    handsPlayed: p.handsPlayed,
    handsWon: p.handsWon,
    winRate: p.handsPlayed > 0 ? Math.round((p.handsWon / p.handsPlayed) * 100) : 0,
    currentStreak: p.currentStreak,
    currentTableName: p.currentTableId ? tableNameById.get(p.currentTableId) || null : null,
    isCurrentUser: currentUserId === p.id,
  }));
}

function updatePlayerStats(
  player: StoredPlayer,
  netChange: number,
  outcome: 'win' | 'loss' | 'push'
): void {
  player.handsPlayed += 1;
  player.lastActiveAt = new Date().toISOString();
  if (outcome === 'win') {
    player.handsWon += 1;
    player.currentStreak += 1;
    if (player.currentStreak > player.bestStreak) {
      player.bestStreak = player.currentStreak;
    }
    if (netChange > player.biggestWin) {
      player.biggestWin = netChange;
    }
  } else if (outcome === 'loss') {
    player.currentStreak = 0;
  }
}

// --- Deck & Poker Helpers ---
const SUITS: CardItem['suit'][] = ['♠', '♥', '♦', '♣'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

function rankToPokerValue(rank: string): number {
  const idx = RANKS.indexOf(rank);
  return idx + 2; // 2..14
}

function rankToBlackjackValue(rank: string): number {
  if (rank === 'A') return 11;
  if (['K', 'Q', 'J'].includes(rank)) return 10;
  return Number(rank);
}

function createShuffledDeck(numDecks = 1): CardItem[] {
  const deck: CardItem[] = [];
  for (let d = 0; d < numDecks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({
          rank,
          suit,
          value: rankToPokerValue(rank),
        });
      }
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

function computeBlackjackTotal(hand: CardItem[]): number {
  let total = 0;
  let aces = 0;
  for (const c of hand) {
    if (c.hidden) continue;
    const val = rankToBlackjackValue(c.rank);
    total += val;
    if (c.rank === 'A') aces += 1;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

function evaluateThreeCardHand(cards: CardItem[]): {
  category: number;
  tiebreakers: number[];
  label: string;
} {
  const vals = cards.map((c) => c.value).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits[0] === suits[1] && suits[1] === suits[2];

  let isStraight = false;
  let straightHigh = vals[0];
  if (vals[0] === vals[1] + 1 && vals[1] === vals[2] + 1) {
    isStraight = true;
  } else if (vals[0] === 14 && vals[1] === 3 && vals[2] === 2) {
    isStraight = true;
    straightHigh = 3;
  }

  const isTrips = vals[0] === vals[1] && vals[1] === vals[2];
  const isPair = vals[0] === vals[1] || vals[1] === vals[2];

  if (isStraight && isFlush) {
    return { category: 5, tiebreakers: [straightHigh], label: 'Straight Flush' };
  }
  if (isTrips) {
    return { category: 4, tiebreakers: [vals[0]], label: 'Three of a Kind' };
  }
  if (isStraight) {
    return { category: 3, tiebreakers: [straightHigh], label: 'Straight' };
  }
  if (isFlush) {
    return { category: 2, tiebreakers: vals, label: 'Flush' };
  }
  if (isPair) {
    const pairVal = vals[0] === vals[1] ? vals[0] : vals[1];
    const kicker = vals[0] === vals[1] ? vals[2] : vals[0];
    return { category: 1, tiebreakers: [pairVal, kicker], label: 'Pair' };
  }
  return { category: 0, tiebreakers: vals, label: `${cards.find((c) => c.value === vals[0])?.rank || vals[0]}-High` };
}

function compareScores(
  a: { category: number; tiebreakers: number[] },
  b: { category: number; tiebreakers: number[] }
): number {
  if (a.category !== b.category) return a.category - b.category;
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i++) {
    const av = a.tiebreakers[i] || 0;
    const bv = b.tiebreakers[i] || 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}

function evaluateFiveCardHand(cards: CardItem[]): {
  category: number;
  tiebreakers: number[];
  label: string;
} {
  const vals = cards.map((c) => c.value).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);

  const counts = new Map<number, number>();
  for (const v of vals) counts.set(v, (counts.get(v) || 0) + 1);
  const groups = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  const uniqueVals = Array.from(new Set(vals)).sort((a, b) => b - a);
  let isStraight = false;
  let straightHigh = 0;
  if (uniqueVals.length === 5) {
    if (uniqueVals[0] - uniqueVals[4] === 4) {
      isStraight = true;
      straightHigh = uniqueVals[0];
    } else if (
      uniqueVals[0] === 14 &&
      uniqueVals[1] === 5 &&
      uniqueVals[2] === 4 &&
      uniqueVals[3] === 3 &&
      uniqueVals[4] === 2
    ) {
      isStraight = true;
      straightHigh = 5;
    }
  }

  if (isStraight && isFlush) {
    return { category: 8, tiebreakers: [straightHigh], label: straightHigh === 14 ? 'Royal Flush' : 'Straight Flush' };
  }
  if (groups[0][1] === 4) {
    return { category: 7, tiebreakers: [groups[0][0], groups[1][0]], label: 'Four of a Kind' };
  }
  if (groups[0][1] === 3 && groups[1][1] === 2) {
    return { category: 6, tiebreakers: [groups[0][0], groups[1][0]], label: 'Full House' };
  }
  if (isFlush) {
    return { category: 5, tiebreakers: vals, label: 'Flush' };
  }
  if (isStraight) {
    return { category: 4, tiebreakers: [straightHigh], label: 'Straight' };
  }
  if (groups[0][1] === 3) {
    return {
      category: 3,
      tiebreakers: [groups[0][0], groups[1][0], groups[2][0]],
      label: 'Three of a Kind',
    };
  }
  if (groups[0][1] === 2 && groups[1][1] === 2) {
    return {
      category: 2,
      tiebreakers: [groups[0][0], groups[1][0], groups[2][0]],
      label: 'Two Pair',
    };
  }
  if (groups[0][1] === 2) {
    return {
      category: 1,
      tiebreakers: [groups[0][0], groups[1][0], groups[2][0], groups[3][0]],
      label: 'One Pair',
    };
  }
  return { category: 0, tiebreakers: vals, label: 'High Card' };
}

function evaluateBestOfSeven(cards: CardItem[]): {
  category: number;
  tiebreakers: number[];
  label: string;
} {
  let best: { category: number; tiebreakers: number[]; label: string } | null = null;
  const n = cards.length;
  for (let i = 0; i < n - 4; i++) {
    for (let j = i + 1; j < n - 3; j++) {
      for (let k = j + 1; k < n - 2; k++) {
        for (let l = k + 1; l < n - 1; l++) {
          for (let m = l + 1; m < n; m++) {
            const candidate = evaluateFiveCardHand([
              cards[i],
              cards[j],
              cards[k],
              cards[l],
              cards[m],
            ]);
            if (!best || compareScores(candidate, best) > 0) {
              best = candidate;
            }
          }
        }
      }
    }
  }
  return best!;
}

const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

function baccaratCardPoints(card: CardItem): number {
  if (card.rank === 'A') return 1;
  if (['10', 'J', 'Q', 'K'].includes(card.rank)) return 0;
  return Number(card.rank);
}

function baccaratTotal(hand: CardItem[]): number {
  return hand.reduce((acc, c) => acc + baccaratCardPoints(c), 0) % 10;
}

interface AuthedRequest extends Request {
  player?: StoredPlayer;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in to access your fest chip stack.' });
    return;
  }
  const token = auth.slice(7).trim();
  const playerId = verifyToken(token);
  if (!playerId || !state.players[playerId]) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.player = state.players[playerId];
  next();
}

function optionalUserId(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return verifyToken(auth.slice(7).trim()) || undefined;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // --- Auth Endpoints ---
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const rawName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : '';
    const rawHandle = typeof req.body?.handle === 'string' ? req.body.handle.trim().toLowerCase() : '';
    const rawHouse = typeof req.body?.campusHouse === 'string' ? req.body.campusHouse.trim() : 'Open Hall';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const bonusSource = req.body?.bonusSource === 'barnaby' ? 'barnaby' : 'standard';
    const initialAllocation = bonusSource === 'barnaby' ? 1500 : STARTING_CHIPS;

    if (rawName.length < 2 || rawName.length > 36) {
      res.status(400).json({ error: 'Display name must be between 2 and 36 characters.' });
      return;
    }
    if (rawHandle.length < 2 || rawHandle.length > 48) {
      res.status(400).json({ error: 'Campus handle or email must be 2 to 48 characters.' });
      return;
    }
    if (password.length < 4 || password.length > 72) {
      res.status(400).json({ error: 'Passcode must be at least 4 characters.' });
      return;
    }

    const existing = Object.values(state.players).find(
      (p) => p.handle.toLowerCase() === rawHandle
    );
    if (existing) {
      res.status(409).json({ error: 'That handle or email is already registered on the floor.' });
      return;
    }

    const id = `player-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const newPlayer: StoredPlayer = {
      id,
      displayName: rawName,
      handle: rawHandle,
      campusHouse: rawHouse.slice(0, 32) || 'Open Hall',
      chips: initialAllocation,
      startingChips: initialAllocation,
      handsPlayed: 0,
      handsWon: 0,
      currentStreak: 0,
      bestStreak: 0,
      biggestWin: 0,
      currentTableId: null,
      joinedAt: now,
      lastActiveAt: now,
      passwordHash: hashPassword(password),
      refillsUsed: 0,
    };

    state.players[id] = newPlayer;
    recordActivity(
      newPlayer.displayName,
      bonusSource === 'barnaby' ? 'Barnaby VIP Desk' : 'Cashier Cage',
      bonusSource === 'barnaby'
        ? 'Slipped past with 1,500 Barnaby VIP chips'
        : 'Claimed 1,000 starting fest chips',
      0
    );
    saveState();
    broadcastFloorUpdate();

    const token = signToken(id);
    res.status(201).json({ token, player: sanitizePlayer(newPlayer) });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const rawHandle = typeof req.body?.handle === 'string' ? req.body.handle.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawHandle || !password) {
      res.status(400).json({ error: 'Enter both your campus handle/email and passcode.' });
      return;
    }

    const found = Object.values(state.players).find(
      (p) => p.handle.toLowerCase() === rawHandle
    );
    if (!found || !verifyPassword(password, found.passwordHash)) {
      res.status(401).json({ error: 'Invalid handle or passcode.' });
      return;
    }

    found.lastActiveAt = new Date().toISOString();
    saveState();

    const token = signToken(found.id);
    res.json({ token, player: sanitizePlayer(found) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json({ player: sanitizePlayer(req.player!) });
  });

  app.post('/api/players/refill', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    if (player.chips >= 50) {
      res.status(400).json({ error: 'Fest refills are available when your stack falls below 50 chips.' });
      return;
    }
    if (player.refillsUsed >= 5) {
      res.status(400).json({ error: 'Maximum fest night refills reached.' });
      return;
    }
    player.chips += 500;
    player.refillsUsed += 1;
    player.lastActiveAt = new Date().toISOString();
    recordActivity(player.displayName, 'Cashier Cage', 'Received a 500-chip fest night refill', 500);
    saveState();
    broadcastFloorUpdate();
    res.json({ player: sanitizePlayer(player) });
  });

  // --- Floor, Tables & Live Stream ---
  app.get('/api/floor', (req: Request, res: Response) => {
    const uid = optionalUserId(req);
    const totalSeats = state.tables.reduce((s, t) => s + t.maxSeats, 0);
    const occupiedSeats = state.tables.reduce((s, t) => s + t.occupiedSeats, 0);
    res.json({
      tables: state.tables,
      leaderboard: getLeaderboard(uid),
      recentActivity: state.recentActivity,
      stats: {
        totalPlayers: Object.keys(state.players).length,
        openSeats: totalSeats - occupiedSeats,
        totalSeats,
        activeTables: state.tables.length,
      },
    });
  });

  app.get('/api/stream', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`);

    const keepAlive = setInterval(() => {
      res.write(': keep-alive\n\n');
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/tables/:tableId/join', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === req.params.tableId);
    if (!table) {
      res.status(404).json({ error: 'Table not found.' });
      return;
    }

    // Already seated here?
    const alreadyHere = table.seats.find((s) => s.playerId === player.id);
    if (alreadyHere) {
      res.json({ table, player: sanitizePlayer(player), seatNumber: alreadyHere.seatNumber });
      return;
    }

    const requestedSeat =
      typeof req.body?.seatNumber === 'number' ? req.body.seatNumber : null;
    const openSeat = requestedSeat
      ? table.seats.find((s) => s.seatNumber === requestedSeat && !s.playerId)
      : table.seats.find((s) => !s.playerId);

    if (!openSeat) {
      res.status(409).json({ error: 'All seats at this table are currently occupied.' });
      return;
    }

    // Vacate any prior table seat held by this player
    for (const t of state.tables) {
      for (const s of t.seats) {
        if (s.playerId === player.id) {
          s.playerId = null;
          s.playerName = null;
          s.playerHandle = null;
          s.seatedAt = null;
        }
      }
      recomputeTableCounts(t);
    }

    openSeat.playerId = player.id;
    openSeat.playerName = player.displayName;
    openSeat.playerHandle = player.handle;
    openSeat.isBot = false;
    openSeat.seatedAt = new Date().toISOString();
    recomputeTableCounts(table);

    player.currentTableId = table.id;
    player.lastActiveAt = new Date().toISOString();
    recordActivity(player.displayName, table.name, `Took Seat ${openSeat.seatNumber}`, 0);

    saveState();
    broadcastFloorUpdate();
    res.json({ table, player: sanitizePlayer(player), seatNumber: openSeat.seatNumber });
  });

  app.post('/api/tables/:tableId/leave', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === req.params.tableId);
    if (!table) {
      res.status(404).json({ error: 'Table not found.' });
      return;
    }

    for (const s of table.seats) {
      if (s.playerId === player.id) {
        s.playerId = null;
        s.playerName = null;
        s.playerHandle = null;
        s.seatedAt = null;
      }
    }
    recomputeTableCounts(table);

    if (player.currentTableId === table.id) {
      player.currentTableId = null;
    }
    saveState();
    broadcastFloorUpdate();
    res.json({ table, player: sanitizePlayer(player) });
  });

  // --- Game 1: Blackjack ---
  app.post('/api/games/blackjack/start', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'blackjack-1')!;
    const bet = Number(req.body?.bet);

    if (!Number.isInteger(bet) || bet < table.minBet || bet > table.maxBet) {
      res.status(400).json({ error: `Wager must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < bet) {
      res.status(400).json({ error: 'Insufficient chips for that wager.' });
      return;
    }

    player.chips -= bet;
    const deck = createShuffledDeck(6);
    const pCard1 = deck.pop()!;
    const dCard1 = deck.pop()!;
    const pCard2 = deck.pop()!;
    const dCard2 = { ...deck.pop()!, hidden: true };

    const playerHand = [pCard1, pCard2];
    const dealerHand = [dCard1, dCard2];
    const pTotal = computeBlackjackTotal(playerHand);

    const handId = crypto.randomUUID();
    const internal: InternalBlackjackHand = {
      handId,
      playerId: player.id,
      tableId: table.id,
      bet,
      deck,
      playerHand,
      dealerHand,
      settled: false,
    };

    // Check immediate natural 21
    if (pTotal === 21) {
      dealerHand[1].hidden = false;
      const dTotal = computeBlackjackTotal(dealerHand);
      internal.settled = true;

      if (dTotal === 21) {
        player.chips += bet;
        updatePlayerStats(player, 0, 'push');
        saveState();
        broadcastFloorUpdate();
        const resp: BlackjackState & { chips: number } = {
          handId,
          bet,
          playerHand,
          dealerHand,
          playerTotal: 21,
          dealerTotal: 21,
          phase: 'SETTLED',
          outcome: 'PUSH',
          payout: bet,
          message: 'Both hands hit Natural 21. Stake returned.',
          canDouble: false,
          chips: player.chips,
        };
        res.json(resp);
        return;
      }

      const totalReturn = bet + Math.floor(bet * 1.5);
      const net = totalReturn - bet;
      player.chips += totalReturn;
      updatePlayerStats(player, net, 'win');
      recordActivity(player.displayName, table.name, `Hit Natural Blackjack (+${net} chips)`, net);
      saveState();
      broadcastFloorUpdate();

      const resp: BlackjackState & { chips: number } = {
        handId,
        bet,
        playerHand,
        dealerHand,
        playerTotal: 21,
        dealerTotal: dTotal,
        phase: 'SETTLED',
        outcome: 'BLACKJACK',
        payout: totalReturn,
        message: `Natural Blackjack! Paid 3:2 (+${net} chips).`,
        canDouble: false,
        chips: player.chips,
      };
      res.json(resp);
      return;
    }

    activeBlackjack.set(handId, internal);
    saveState();

    const resp: BlackjackState & { chips: number } = {
      handId,
      bet,
      playerHand,
      dealerHand,
      playerTotal: pTotal,
      dealerTotal: computeBlackjackTotal(dealerHand),
      phase: 'PLAYER_TURN',
      outcome: null,
      payout: 0,
      message: 'Your turn — Hit, Stand, or Double Down.',
      canDouble: player.chips >= bet,
      chips: player.chips,
    };
    res.json(resp);
  });

  app.post('/api/games/blackjack/action', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'blackjack-1')!;
    const handId = typeof req.body?.handId === 'string' ? req.body.handId : '';
    const action = req.body?.action as 'hit' | 'stand' | 'double';

    const hand = activeBlackjack.get(handId);
    if (!hand || hand.playerId !== player.id || hand.settled) {
      res.status(404).json({ error: 'Active Blackjack hand not found.' });
      return;
    }

    if (action === 'double') {
      if (hand.playerHand.length !== 2) {
        res.status(400).json({ error: 'Double down is only allowed on your initial two cards.' });
        return;
      }
      if (player.chips < hand.bet) {
        res.status(400).json({ error: 'Not enough chips to double down.' });
        return;
      }
      player.chips -= hand.bet;
      hand.bet *= 2;
      hand.playerHand.push(hand.deck.pop()!);
    } else if (action === 'hit') {
      hand.playerHand.push(hand.deck.pop()!);
    } else if (action !== 'stand') {
      res.status(400).json({ error: 'Invalid Blackjack action.' });
      return;
    }

    const pTotal = computeBlackjackTotal(hand.playerHand);

    // Player busted
    if (pTotal > 21) {
      hand.settled = true;
      hand.dealerHand[1].hidden = false;
      const dTotal = computeBlackjackTotal(hand.dealerHand);
      updatePlayerStats(player, -hand.bet, 'loss');
      recordActivity(player.displayName, table.name, `Busted on ${pTotal} (-${hand.bet} chips)`, -hand.bet);
      activeBlackjack.delete(handId);
      saveState();
      broadcastFloorUpdate();

      const resp: BlackjackState & { chips: number } = {
        handId,
        bet: hand.bet,
        playerHand: hand.playerHand,
        dealerHand: hand.dealerHand,
        playerTotal: pTotal,
        dealerTotal: dTotal,
        phase: 'SETTLED',
        outcome: 'LOSS',
        payout: 0,
        message: `Busted with ${pTotal}. Dealer collects ${hand.bet} chips.`,
        canDouble: false,
        chips: player.chips,
      };
      res.json(resp);
      return;
    }

    // If hit & < 21, continue player turn
    if (action === 'hit' && pTotal < 21) {
      saveState();
      const resp: BlackjackState & { chips: number } = {
        handId,
        bet: hand.bet,
        playerHand: hand.playerHand,
        dealerHand: hand.dealerHand,
        playerTotal: pTotal,
        dealerTotal: computeBlackjackTotal(hand.dealerHand),
        phase: 'PLAYER_TURN',
        outcome: null,
        payout: 0,
        message: `Total is ${pTotal}. Hit or Stand?`,
        canDouble: false,
        chips: player.chips,
      };
      res.json(resp);
      return;
    }

    // Resolve dealer turn (stand, double, or reached 21)
    hand.settled = true;
    hand.dealerHand[1].hidden = false;
    let dTotal = computeBlackjackTotal(hand.dealerHand);
    while (dTotal < 17) {
      hand.dealerHand.push(hand.deck.pop()!);
      dTotal = computeBlackjackTotal(hand.dealerHand);
    }

    let outcome: 'WIN' | 'LOSS' | 'PUSH' = 'LOSS';
    let payout = 0;
    let message = '';

    if (dTotal > 21 || pTotal > dTotal) {
      outcome = 'WIN';
      payout = hand.bet * 2;
      player.chips += payout;
      updatePlayerStats(player, hand.bet, 'win');
      recordActivity(player.displayName, table.name, `Won ${pTotal} vs ${dTotal} (+${hand.bet} chips)`, hand.bet);
      message =
        dTotal > 21
          ? `Dealer busted on ${dTotal}! You win +${hand.bet} chips.`
          : `Your ${pTotal} beats Dealer's ${dTotal}. +${hand.bet} chips!`;
    } else if (pTotal === dTotal) {
      outcome = 'PUSH';
      payout = hand.bet;
      player.chips += payout;
      updatePlayerStats(player, 0, 'push');
      message = `Push at ${pTotal}. Your ${hand.bet}-chip wager is returned.`;
    } else {
      outcome = 'LOSS';
      payout = 0;
      updatePlayerStats(player, -hand.bet, 'loss');
      recordActivity(player.displayName, table.name, `Lost ${pTotal} vs ${dTotal} (-${hand.bet} chips)`, -hand.bet);
      message = `Dealer wins with ${dTotal} against your ${pTotal}.`;
    }

    activeBlackjack.delete(handId);
    saveState();
    broadcastFloorUpdate();

    const resp: BlackjackState & { chips: number } = {
      handId,
      bet: hand.bet,
      playerHand: hand.playerHand,
      dealerHand: hand.dealerHand,
      playerTotal: pTotal,
      dealerTotal: dTotal,
      phase: 'SETTLED',
      outcome,
      payout,
      message,
      canDouble: false,
      chips: player.chips,
    };
    res.json(resp);
  });

  // --- Game 2: European Roulette ---
  app.post('/api/games/roulette/spin', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'roulette-1')!;
    const bet = Number(req.body?.bet);
    const betType = typeof req.body?.betType === 'string' ? req.body.betType : '';
    const betValue = req.body?.betValue !== undefined ? Number(req.body.betValue) : undefined;

    if (!Number.isInteger(bet) || bet < table.minBet || bet > table.maxBet) {
      res.status(400).json({ error: `Wager must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < bet) {
      res.status(400).json({ error: 'Insufficient chips for that spin.' });
      return;
    }

    const validTypes = new Set([
      'red',
      'black',
      'even',
      'odd',
      'low',
      'high',
      'dozen1',
      'dozen2',
      'dozen3',
      'straight',
    ]);
    if (!validTypes.has(betType)) {
      res.status(400).json({ error: 'Select a valid roulette wager.' });
      return;
    }
    if (
      betType === 'straight' &&
      (betValue === undefined || !Number.isInteger(betValue) || betValue < 0 || betValue > 36)
    ) {
      res.status(400).json({ error: 'Pick a pocket number between 0 and 36.' });
      return;
    }

    player.chips -= bet;
    const winningNumber = crypto.randomInt(0, 37);
    const color: 'red' | 'black' | 'green' =
      winningNumber === 0 ? 'green' : RED_NUMBERS.has(winningNumber) ? 'red' : 'black';

    let multiplier = 0; // total return multiplier (e.g., 2 = 1:1 profit + stake)
    if (betType === 'red' && color === 'red') multiplier = 2;
    else if (betType === 'black' && color === 'black') multiplier = 2;
    else if (betType === 'even' && winningNumber !== 0 && winningNumber % 2 === 0) multiplier = 2;
    else if (betType === 'odd' && winningNumber % 2 === 1) multiplier = 2;
    else if (betType === 'low' && winningNumber >= 1 && winningNumber <= 18) multiplier = 2;
    else if (betType === 'high' && winningNumber >= 19 && winningNumber <= 36) multiplier = 2;
    else if (betType === 'dozen1' && winningNumber >= 1 && winningNumber <= 12) multiplier = 3;
    else if (betType === 'dozen2' && winningNumber >= 13 && winningNumber <= 24) multiplier = 3;
    else if (betType === 'dozen3' && winningNumber >= 25 && winningNumber <= 36) multiplier = 3;
    else if (betType === 'straight' && winningNumber === betValue) multiplier = 36;

    const payout = bet * multiplier;
    const netChange = payout - bet;
    player.chips += payout;

    const won = multiplier > 0;
    updatePlayerStats(player, netChange, won ? 'win' : 'loss');
    recordActivity(
      player.displayName,
      table.name,
      won
        ? `Landed ${winningNumber} (${color}) for +${netChange} chips`
        : `Spun ${winningNumber} (${color}) (-${bet} chips)`,
      netChange
    );

    saveState();
    broadcastFloorUpdate();

    const result: RouletteResult = {
      winningNumber,
      color,
      betType,
      betValue,
      bet,
      won,
      payout,
      netChange,
      chips: player.chips,
      message: won
        ? `Ball settled on ${winningNumber} (${color.toUpperCase()})! You won +${netChange} chips.`
        : `Ball settled on ${winningNumber} (${color.toUpperCase()}). Better luck next spin.`,
    };
    res.json(result);
  });

  // --- Game 3: High-Low Dice ---
  app.post('/api/games/dice/roll', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'dice-1')!;
    const bet = Number(req.body?.bet);
    const betChoice = req.body?.betChoice as 'low' | 'seven' | 'high' | 'doubles';

    if (!Number.isInteger(bet) || bet < table.minBet || bet > table.maxBet) {
      res.status(400).json({ error: `Wager must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < bet) {
      res.status(400).json({ error: 'Insufficient chips for that roll.' });
      return;
    }
    if (!['low', 'seven', 'high', 'doubles'].includes(betChoice)) {
      res.status(400).json({ error: 'Choose Low, Seven, High, or Doubles.' });
      return;
    }

    player.chips -= bet;
    const die1 = crypto.randomInt(1, 7);
    const die2 = crypto.randomInt(1, 7);
    const sum = die1 + die2;

    let multiplier = 0;
    if (betChoice === 'low' && sum >= 2 && sum <= 6) multiplier = 2;
    else if (betChoice === 'high' && sum >= 8 && sum <= 12) multiplier = 2;
    else if (betChoice === 'seven' && sum === 7) multiplier = 5;
    else if (betChoice === 'doubles' && die1 === die2) multiplier = 6;

    const payout = bet * multiplier;
    const netChange = payout - bet;
    player.chips += payout;

    const won = multiplier > 0;
    updatePlayerStats(player, netChange, won ? 'win' : 'loss');
    recordActivity(
      player.displayName,
      table.name,
      won
        ? `Rolled ${die1} & ${die2} (${sum}) for +${netChange} chips`
        : `Rolled ${die1} & ${die2} (${sum}) (-${bet} chips)`,
      netChange
    );

    saveState();
    broadcastFloorUpdate();

    const result: DiceResult = {
      die1,
      die2,
      sum,
      betChoice,
      bet,
      won,
      payout,
      netChange,
      chips: player.chips,
      message: won
        ? `Rolled ${die1} + ${die2} = ${sum}! Paid +${netChange} chips.`
        : `Rolled ${die1} + ${die2} = ${sum}. House collects ${bet} chips.`,
    };
    res.json(result);
  });

  // --- Game 4: Three-Card Poker ---
  app.post('/api/games/threecard/deal', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'poker-3card')!;
    const ante = Number(req.body?.ante);

    if (!Number.isInteger(ante) || ante < table.minBet || ante > table.maxBet) {
      res.status(400).json({ error: `Ante must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < ante) {
      res.status(400).json({ error: 'Insufficient chips for that Ante.' });
      return;
    }

    player.chips -= ante;
    const deck = createShuffledDeck(1);
    const playerHand = [deck.pop()!, deck.pop()!, deck.pop()!];
    const dealerHand = [deck.pop()!, deck.pop()!, deck.pop()!];

    const handId = crypto.randomUUID();
    activeThreeCard.set(handId, {
      handId,
      playerId: player.id,
      tableId: table.id,
      ante,
      playerHand,
      dealerHand,
      settled: false,
    });
    saveState();

    const playerEval = evaluateThreeCardHand(playerHand);
    const resp: ThreeCardState = {
      handId,
      ante,
      playerHand,
      dealerHand: dealerHand.map((c) => ({ ...c, hidden: true })),
      playerRankLabel: playerEval.label,
      dealerRankLabel: null,
      phase: 'DECISION',
      outcome: null,
      payout: 0,
      chips: player.chips,
      message: `You hold ${playerEval.label}. Play (${ante} more chips) or Fold?`,
    };
    res.json(resp);
  });

  app.post('/api/games/threecard/resolve', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'poker-3card')!;
    const handId = typeof req.body?.handId === 'string' ? req.body.handId : '';
    const action = req.body?.action as 'play' | 'fold';

    const hand = activeThreeCard.get(handId);
    if (!hand || hand.playerId !== player.id || hand.settled) {
      res.status(404).json({ error: 'Active Three-Card Poker hand not found.' });
      return;
    }

    const playerEval = evaluateThreeCardHand(hand.playerHand);
    const dealerEval = evaluateThreeCardHand(hand.dealerHand);

    if (action === 'fold') {
      hand.settled = true;
      updatePlayerStats(player, -hand.ante, 'loss');
      activeThreeCard.delete(handId);
      saveState();
      broadcastFloorUpdate();

      const resp: ThreeCardState = {
        handId,
        ante: hand.ante,
        playerHand: hand.playerHand,
        dealerHand: hand.dealerHand,
        playerRankLabel: playerEval.label,
        dealerRankLabel: dealerEval.label,
        phase: 'SETTLED',
        outcome: 'FOLD',
        payout: 0,
        chips: player.chips,
        message: `Folded ${playerEval.label}. Ante of ${hand.ante} chips forfeited.`,
      };
      res.json(resp);
      return;
    }

    if (action !== 'play') {
      res.status(400).json({ error: 'Choose Play or Fold.' });
      return;
    }

    if (player.chips < hand.ante) {
      res.status(400).json({ error: 'Insufficient chips to place the matching Play bet.' });
      return;
    }

    player.chips -= hand.ante; // Play wager equals Ante
    hand.settled = true;

    // Dealer qualifies with Queen-high (category > 0 or high card >= 12)
    const dealerQualified =
      dealerEval.category > 0 || (dealerEval.tiebreakers[0] || 0) >= 12;

    // Ante bonus regardless of dealer qualification
    let anteBonus = 0;
    if (playerEval.category === 5) anteBonus = hand.ante * 5;
    else if (playerEval.category === 4) anteBonus = hand.ante * 4;
    else if (playerEval.category === 3) anteBonus = hand.ante;

    let payout = anteBonus;
    let outcome: 'WIN' | 'LOSS' | 'PUSH' = 'LOSS';
    let message = '';

    if (!dealerQualified) {
      // Ante pays 1:1, Play pushes
      payout += hand.ante * 3;
      outcome = 'WIN';
      message = `Dealer did not qualify (${dealerEval.label}). Ante pays 1:1 and Play returns.`;
    } else {
      const cmp = compareScores(playerEval, dealerEval);
      if (cmp > 0) {
        payout += hand.ante * 4;
        outcome = 'WIN';
        message = `Your ${playerEval.label} beats Dealer's ${dealerEval.label}!`;
      } else if (cmp === 0) {
        payout += hand.ante * 2;
        outcome = 'PUSH';
        message = `Tied on ${playerEval.label}. Ante and Play returned.`;
      } else {
        outcome = 'LOSS';
        message = `Dealer's ${dealerEval.label} beats your ${playerEval.label}.`;
      }
    }

    if (anteBonus > 0) {
      message += ` (+${anteBonus} Ante Bonus!)`;
    }

    const totalRisked = hand.ante * 2;
    const netChange = payout - totalRisked;
    player.chips += payout;

    updatePlayerStats(
      player,
      netChange,
      netChange > 0 ? 'win' : netChange === 0 ? 'push' : 'loss'
    );
    recordActivity(
      player.displayName,
      table.name,
      netChange >= 0
        ? `Played ${playerEval.label} (+${netChange} chips)`
        : `Lost with ${playerEval.label} (${netChange} chips)`,
      netChange
    );

    activeThreeCard.delete(handId);
    saveState();
    broadcastFloorUpdate();

    const resp: ThreeCardState = {
      handId,
      ante: hand.ante,
      playerHand: hand.playerHand,
      dealerHand: hand.dealerHand,
      playerRankLabel: playerEval.label,
      dealerRankLabel: dealerEval.label,
      phase: 'SETTLED',
      outcome,
      dealerQualified,
      payout,
      chips: player.chips,
      message,
    };
    res.json(resp);
  });

  // --- Game 5: Baccarat ---
  app.post('/api/games/baccarat/deal', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'baccarat-1')!;
    const bet = Number(req.body?.bet);
    const betSide = req.body?.betSide as 'player' | 'banker' | 'tie';

    if (!Number.isInteger(bet) || bet < table.minBet || bet > table.maxBet) {
      res.status(400).json({ error: `Wager must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < bet) {
      res.status(400).json({ error: 'Insufficient chips for that Baccarat bet.' });
      return;
    }
    if (!['player', 'banker', 'tie'].includes(betSide)) {
      res.status(400).json({ error: 'Select Player, Banker, or Tie.' });
      return;
    }

    player.chips -= bet;
    const deck = createShuffledDeck(8);
    const playerHand = [deck.pop()!, deck.pop()!];
    const bankerHand = [deck.pop()!, deck.pop()!];

    let pScore = baccaratTotal(playerHand);
    let bScore = baccaratTotal(bankerHand);

    // Natural 8 or 9 stops immediately
    if (pScore < 8 && bScore < 8) {
      let playerThirdVal: number | null = null;
      if (pScore <= 5) {
        const third = deck.pop()!;
        playerHand.push(third);
        playerThirdVal = baccaratCardPoints(third);
        pScore = baccaratTotal(playerHand);
      }

      if (playerThirdVal === null) {
        if (bScore <= 5) {
          bankerHand.push(deck.pop()!);
          bScore = baccaratTotal(bankerHand);
        }
      } else {
        const bankerDraws =
          bScore <= 2 ||
          (bScore === 3 && playerThirdVal !== 8) ||
          (bScore === 4 && playerThirdVal >= 2 && playerThirdVal <= 7) ||
          (bScore === 5 && playerThirdVal >= 4 && playerThirdVal <= 7) ||
          (bScore === 6 && (playerThirdVal === 6 || playerThirdVal === 7));
        if (bankerDraws) {
          bankerHand.push(deck.pop()!);
          bScore = baccaratTotal(bankerHand);
        }
      }
    }

    const winner: 'player' | 'banker' | 'tie' =
      pScore > bScore ? 'player' : bScore > pScore ? 'banker' : 'tie';

    let payout = 0;
    let pushed = false;
    let won = false;

    if (winner === 'tie') {
      if (betSide === 'tie') {
        payout = bet * 9;
        won = true;
      } else {
        payout = bet;
        pushed = true;
      }
    } else if (winner === betSide) {
      won = true;
      if (betSide === 'player') payout = bet * 2;
      else payout = bet + Math.floor(bet * 0.95);
    }

    player.chips += payout;
    const netChange = payout - bet;
    updatePlayerStats(player, netChange, won ? 'win' : pushed ? 'push' : 'loss');
    recordActivity(
      player.displayName,
      table.name,
      won
        ? `Baccarat ${winner.toUpperCase()} (${pScore}-${bScore}) +${netChange} chips`
        : pushed
          ? `Baccarat Tie (${pScore}-${bScore}) pushed`
          : `Baccarat ${winner.toUpperCase()} (${pScore}-${bScore}) -${bet} chips`,
      netChange
    );

    saveState();
    broadcastFloorUpdate();

    const result: BaccaratResult = {
      playerHand,
      bankerHand,
      playerScore: pScore,
      bankerScore: bScore,
      winner,
      betSide,
      bet,
      won,
      pushed,
      payout,
      chips: player.chips,
      message: won
        ? `${winner.toUpperCase()} wins ${pScore} to ${bScore}. Paid +${netChange} chips!`
        : pushed
          ? `Tie at ${pScore}—your ${bet}-chip wager is returned.`
          : `${winner.toUpperCase()} takes it (${bScore} vs ${pScore}).`,
    };
    res.json(result);
  });

  // --- Game 6: Texas Hold'em Showdown ---
  app.post('/api/games/holdem/deal', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'holdem-1')!;
    const ante = Number(req.body?.ante);

    if (!Number.isInteger(ante) || ante < table.minBet || ante > table.maxBet) {
      res.status(400).json({ error: `Ante must be between ${table.minBet} and ${table.maxBet} chips.` });
      return;
    }
    if (player.chips < ante) {
      res.status(400).json({ error: 'Insufficient chips for that Ante.' });
      return;
    }

    player.chips -= ante;
    const deck = createShuffledDeck(1);
    const playerHole = [deck.pop()!, deck.pop()!];
    const dealerHole = [deck.pop()!, deck.pop()!];
    const flop = [deck.pop()!, deck.pop()!, deck.pop()!];
    const turnRiver = [deck.pop()!, deck.pop()!];

    const handId = crypto.randomUUID();
    activeHoldem.set(handId, {
      handId,
      playerId: player.id,
      tableId: table.id,
      ante,
      playerHole,
      dealerHole,
      flop,
      turnRiver,
      settled: false,
    });
    saveState();

    const playerFlopEval = evaluateFiveCardHand([...playerHole, ...flop]);
    const resp: HoldemState = {
      handId,
      ante,
      playerHole,
      dealerHole: dealerHole.map((c) => ({ ...c, hidden: true })),
      community: flop,
      phase: 'FLOP_DECISION',
      playerBestLabel: playerFlopEval.label,
      dealerBestLabel: null,
      outcome: null,
      payout: 0,
      chips: player.chips,
      message: `Flop shows ${playerFlopEval.label}. Call (${ante} chips) to see Turn & River, or Fold?`,
    };
    res.json(resp);
  });

  app.post('/api/games/holdem/resolve', requireAuth, (req: AuthedRequest, res: Response) => {
    const player = req.player!;
    const table = state.tables.find((t) => t.id === 'holdem-1')!;
    const handId = typeof req.body?.handId === 'string' ? req.body.handId : '';
    const action = req.body?.action as 'call' | 'fold';

    const hand = activeHoldem.get(handId);
    if (!hand || hand.playerId !== player.id || hand.settled) {
      res.status(404).json({ error: 'Active Hold’em hand not found.' });
      return;
    }

    const fullBoard = [...hand.flop, ...hand.turnRiver];
    const playerBest = evaluateBestOfSeven([...hand.playerHole, ...fullBoard]);
    const dealerBest = evaluateBestOfSeven([...hand.dealerHole, ...fullBoard]);

    if (action === 'fold') {
      hand.settled = true;
      updatePlayerStats(player, -hand.ante, 'loss');
      activeHoldem.delete(handId);
      saveState();
      broadcastFloorUpdate();

      const resp: HoldemState = {
        handId,
        ante: hand.ante,
        playerHole: hand.playerHole,
        dealerHole: hand.dealerHole,
        community: fullBoard,
        phase: 'SETTLED',
        playerBestLabel: playerBest.label,
        dealerBestLabel: dealerBest.label,
        outcome: 'FOLD',
        payout: 0,
        chips: player.chips,
        message: `Folded on the Flop. Ante of ${hand.ante} chips forfeited.`,
      };
      res.json(resp);
      return;
    }

    if (action !== 'call') {
      res.status(400).json({ error: 'Choose Call or Fold.' });
      return;
    }

    if (player.chips < hand.ante) {
      res.status(400).json({ error: 'Insufficient chips to Call.' });
      return;
    }

    player.chips -= hand.ante;
    hand.settled = true;

    const cmp = compareScores(playerBest, dealerBest);
    let payout = 0;
    let outcome: 'WIN' | 'LOSS' | 'PUSH' = 'LOSS';
    let message = '';

    if (cmp > 0) {
      let bonus = 0;
      if (playerBest.category >= 7) bonus = hand.ante * 2;
      else if (playerBest.category >= 5) bonus = Math.floor(hand.ante * 0.5);

      payout = hand.ante * 4 + bonus;
      outcome = 'WIN';
      message = `Your ${playerBest.label} beats House ${dealerBest.label}!${
        bonus > 0 ? ` (+${bonus} bonus chips)` : ''
      }`;
    } else if (cmp === 0) {
      payout = hand.ante * 2;
      outcome = 'PUSH';
      message = `Split pot with ${playerBest.label}. Both bets returned.`;
    } else {
      outcome = 'LOSS';
      message = `House ${dealerBest.label} defeats your ${playerBest.label}.`;
    }

    const totalRisked = hand.ante * 2;
    const netChange = payout - totalRisked;
    player.chips += payout;

    updatePlayerStats(
      player,
      netChange,
      netChange > 0 ? 'win' : netChange === 0 ? 'push' : 'loss'
    );
    recordActivity(
      player.displayName,
      table.name,
      netChange >= 0
        ? `Showdown win with ${playerBest.label} (+${netChange} chips)`
        : `Lost showdown to ${dealerBest.label} (${netChange} chips)`,
      netChange
    );

    activeHoldem.delete(handId);
    saveState();
    broadcastFloorUpdate();

    const resp: HoldemState = {
      handId,
      ante: hand.ante,
      playerHole: hand.playerHole,
      dealerHole: hand.dealerHole,
      community: fullBoard,
      phase: 'SETTLED',
      playerBestLabel: playerBest.label,
      dealerBestLabel: dealerBest.label,
      outcome,
      payout,
      chips: player.chips,
      message,
    };
    res.json(resp);
  });

  // --- Vite / Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Velvet Hall server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
