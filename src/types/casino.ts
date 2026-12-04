export type TimeEra = 'now' | '1999' | '2010' | '2077';

export type GameType =
  | 'blackjack'
  | 'roulette'
  | 'dice'
  | 'threecard'
  | 'baccarat'
  | 'holdem';

export interface TableRuleSummary {
  goal: string;
  steps: string[];
  payouts: { label: string; value: string }[];
  tip: string;
}

export interface TableSeat {
  seatNumber: number;
  playerId: string | null;
  playerName: string | null;
  playerHandle: string | null;
  isBot?: boolean;
  seatedAt: string | null;
}

export interface CasinoTable {
  id: string;
  name: string;
  subtitle: string;
  gameType: GameType;
  location: string;
  dealerName: string;
  minBet: number;
  maxBet: number;
  maxSeats: number;
  occupiedSeats: number;
  status: 'Open' | 'Filling Fast' | 'Full';
  imageUrl?: string;
  seats: TableSeat[];
  rules: TableRuleSummary;
}

export interface PlayerProfile {
  id: string;
  displayName: string;
  handle: string;
  campusHouse: string;
  chips: number;
  startingChips: number;
  handsPlayed: number;
  handsWon: number;
  currentStreak: number;
  bestStreak: number;
  biggestWin: number;
  currentTableId: string | null;
  joinedAt: string;
  lastActiveAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  displayName: string;
  handle: string;
  campusHouse: string;
  chips: number;
  netProfit: number;
  handsPlayed: number;
  handsWon: number;
  winRate: number;
  currentStreak: number;
  currentTableName: string | null;
  isCurrentUser?: boolean;
}

export interface CardItem {
  rank: string;
  suit: '♠' | '♥' | '♦' | '♣';
  value: number;
  hidden?: boolean;
}

export interface BlackjackState {
  handId: string;
  bet: number;
  playerHand: CardItem[];
  dealerHand: CardItem[];
  playerTotal: number;
  dealerTotal: number;
  phase: 'PLAYER_TURN' | 'SETTLED';
  outcome: 'WIN' | 'BLACKJACK' | 'LOSS' | 'PUSH' | null;
  payout: number;
  message: string;
  canDouble: boolean;
}

export interface RouletteResult {
  winningNumber: number;
  color: 'red' | 'black' | 'green';
  betType: string;
  betValue?: number;
  bet: number;
  won: boolean;
  payout: number;
  netChange: number;
  chips: number;
  message: string;
}

export interface DiceResult {
  die1: number;
  die2: number;
  sum: number;
  betChoice: 'low' | 'seven' | 'high' | 'doubles';
  bet: number;
  won: boolean;
  payout: number;
  netChange: number;
  chips: number;
  message: string;
}

export interface ThreeCardState {
  handId: string;
  ante: number;
  playerHand: CardItem[];
  dealerHand: CardItem[];
  playerRankLabel: string;
  dealerRankLabel: string | null;
  phase: 'DECISION' | 'SETTLED';
  outcome: 'WIN' | 'LOSS' | 'PUSH' | 'FOLD' | null;
  dealerQualified?: boolean;
  payout: number;
  chips: number;
  message: string;
}

export interface BaccaratResult {
  playerHand: CardItem[];
  bankerHand: CardItem[];
  playerScore: number;
  bankerScore: number;
  winner: 'player' | 'banker' | 'tie';
  betSide: 'player' | 'banker' | 'tie';
  bet: number;
  won: boolean;
  pushed: boolean;
  payout: number;
  chips: number;
  message: string;
}

export interface HoldemState {
  handId: string;
  ante: number;
  playerHole: CardItem[];
  dealerHole: CardItem[];
  community: CardItem[];
  phase: 'FLOP_DECISION' | 'SETTLED';
  playerBestLabel: string;
  dealerBestLabel: string | null;
  outcome: 'WIN' | 'LOSS' | 'PUSH' | 'FOLD' | null;
  payout: number;
  chips: number;
  message: string;
}

export interface ActivityFeedItem {
  id: string;
  playerName: string;
  tableName: string;
  summary: string;
  netChange: number;
  timestamp: string;
}
