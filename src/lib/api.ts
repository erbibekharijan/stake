import type {
  ActivityFeedItem,
  BaccaratResult,
  BlackjackState,
  CasinoTable,
  DiceResult,
  HoldemState,
  LeaderboardEntry,
  PlayerProfile,
  RouletteResult,
  ThreeCardState,
} from '../types/casino';

export interface FloorSnapshot {
  tables: CasinoTable[];
  leaderboard: LeaderboardEntry[];
  recentActivity: ActivityFeedItem[];
  stats: {
    totalPlayers: number;
    openSeats: number;
    totalSeats: number;
    activeTables: number;
  };
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  }

  fetchFloor() {
    return this.request<FloorSnapshot>('/api/floor');
  }

  register(payload: {
    displayName: string;
    handle: string;
    campusHouse: string;
    password: string;
    bonusSource?: 'barnaby' | 'standard';
  }) {
    return this.request<{ token: string; player: PlayerProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  login(payload: { handle: string; password: string }) {
    return this.request<{ token: string; player: PlayerProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  me() {
    return this.request<{ player: PlayerProfile }>('/api/auth/me');
  }

  refillChips() {
    return this.request<{ player: PlayerProfile }>('/api/players/refill', {
      method: 'POST',
    });
  }

  joinTable(tableId: string, seatNumber?: number) {
    return this.request<{ table: CasinoTable; player: PlayerProfile; seatNumber: number }>(
      `/api/tables/${encodeURIComponent(tableId)}/join`,
      {
        method: 'POST',
        body: JSON.stringify({ seatNumber }),
      }
    );
  }

  leaveTable(tableId: string) {
    return this.request<{ table: CasinoTable; player: PlayerProfile }>(
      `/api/tables/${encodeURIComponent(tableId)}/leave`,
      { method: 'POST' }
    );
  }

  startBlackjack(bet: number) {
    return this.request<BlackjackState & { chips: number }>('/api/games/blackjack/start', {
      method: 'POST',
      body: JSON.stringify({ bet }),
    });
  }

  actionBlackjack(handId: string, action: 'hit' | 'stand' | 'double') {
    return this.request<BlackjackState & { chips: number }>('/api/games/blackjack/action', {
      method: 'POST',
      body: JSON.stringify({ handId, action }),
    });
  }

  spinRoulette(payload: { bet: number; betType: string; betValue?: number }) {
    return this.request<RouletteResult>('/api/games/roulette/spin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  rollDice(payload: { bet: number; betChoice: 'low' | 'seven' | 'high' | 'doubles' }) {
    return this.request<DiceResult>('/api/games/dice/roll', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  dealThreeCard(ante: number) {
    return this.request<ThreeCardState>('/api/games/threecard/deal', {
      method: 'POST',
      body: JSON.stringify({ ante }),
    });
  }

  resolveThreeCard(handId: string, action: 'play' | 'fold') {
    return this.request<ThreeCardState>('/api/games/threecard/resolve', {
      method: 'POST',
      body: JSON.stringify({ handId, action }),
    });
  }

  dealBaccarat(payload: { bet: number; betSide: 'player' | 'banker' | 'tie' }) {
    return this.request<BaccaratResult>('/api/games/baccarat/deal', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  dealHoldem(ante: number) {
    return this.request<HoldemState>('/api/games/holdem/deal', {
      method: 'POST',
      body: JSON.stringify({ ante }),
    });
  }

  resolveHoldem(handId: string, action: 'call' | 'fold') {
    return this.request<HoldemState>('/api/games/holdem/resolve', {
      method: 'POST',
      body: JSON.stringify({ handId, action }),
    });
  }
}

export const api = new ApiClient();
