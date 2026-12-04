import { useEffect, useState } from 'react';
import type { TimeEra } from '../types/casino';

type ReplyKind = 'witty' | 'safe' | 'cringe';
type DifficultyMode = 'Easy' | 'Normal' | 'Hard';
type GameStage = 'START' | 'PLAYING' | 'HIRED' | 'FIRED';

interface ReplyOption {
  text: string;
  kind: ReplyKind;
  damage: number;
  reaction: string;
}

interface InterviewQuestion {
  question: string;
  replies: ReplyOption[];
}

interface RecordStats {
  wins: number;
  losses: number;
  hiredUnlocked: boolean;
}

const STORAGE_KEY = 'velvet_hall_interview_record';

const QUESTIONS_POOL: InterviewQuestion[] = [
  {
    question: 'Why should Neon Vault hire a security owl from The Velvet Hall over a smart toaster?',
    replies: [
      {
        text: 'A toaster burns bread. I make sure nobody burns 1,000 play chips in thirty seconds.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 scoffs: "Okay, that actually sounded decent on paper."',
      },
      {
        text: 'I have experience watching six casino tables and greeting guests politely.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 nods slowly: "Standard resume answer. Boring, but acceptable."',
      },
      {
        text: 'Actually, toasters are pretty cool. Do you have snacks in the breakroom?',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 sighs: "Security, please note the candidate just lost to an appliance."',
      },
    ],
  },
  {
    question: 'Your primary Claim Chips button literally runs away across the screen. Call that UX?',
    replies: [
      {
        text: 'It filters out bots and builds wrist endurance before Blackjack. Pure cardio.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 blinks: "Turning a prank into onboarding telemetry... annoying, yet clever."',
      },
      {
        text: 'It gives up on the fourth try and keyboard Tab users are never blocked.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 types: "Accessibility compliance noted. Still weird though."',
      },
      {
        text: 'Honestly, I scared the button myself on my first shift.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 laughs: "You cannot even intimidate your own HTML button?"',
      },
    ],
  },
  {
    question: 'The Velvet Hall uses play-money chips with zero cash payout. Where is the corporate hustle?',
    replies: [
      {
        text: 'Nobody goes broke at our college fest, and bragging rights on the leaderboard cost zero tuition.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 winces: "Ugh, wholesome fest energy. My crypto spreadsheets hate that."',
      },
      {
        text: 'Play-money keeps the fest legal, friendly, and open to every student.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 mutters: "Sensible compliance talk. Yawn."',
      },
      {
        text: 'Wait, I thought these plastic chips paid my dorm rent?',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 shakes its screen: "Please read your own platform footer."',
      },
    ],
  },
  {
    question: 'Why do you send a poker chip to poke visitors cursors after 15 seconds of silence?',
    replies: [
      {
        text: 'If a player stares at the felt for 15 seconds, someone has to wake them before Roulette spins.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 squints: "Retention metrics via brass chip harassment. Bold."',
      },
      {
        text: 'It is just a friendly idle reminder so people know the hall is still interactive.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 logs: "Mildly charming, mildly pushy."',
      },
      {
        text: 'I get lonely in the bottom-left corner and the cursor looks shiny.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 groans: "We are hiring a Pit Boss, not a moth."',
      },
    ],
  },
  {
    question: 'Six tables at once—Blackjack, Roulette, Dice, Poker, Baccarat, Holdem. Too much for one owl?',
    replies: [
      {
        text: 'I track six games with 360-degree owl vision while your bot lags on one spin.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 overheats slightly: "My processor does NOT lag!"',
      },
      {
        text: 'Each table has simple rules right beside the felt, so players mostly guide themselves.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 replies: "Self-service UI. Fair enough."',
      },
      {
        text: 'Between you and me, I still confuse Straight Flush with Flush.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 stamps a red mark: "A Pit Boss who cannot rank poker hands?"',
      },
    ],
  },
  {
    question: 'Visitors get 1,000 chips at the cage, yet 1,500 if they hover over you. Favoritism?',
    replies: [
      {
        text: 'It rewards curious explorers who notice the Pit Boss instead of rushing past.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 mutters: "Secret easter-egg funnel... stop making sense."',
      },
      {
        text: 'It is a small fest-night bonus controlled safely on the server.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 nods: "Good, server-side validation matters."',
      },
      {
        text: 'I just like bribes in the form of mouse hovers.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 writes: "Candidate openly admits to taking hover bribes."',
      },
    ],
  },
  {
    question: 'Neon Vault runs predictive AI pricing. Your Dice table just rolls two ivory cubes. Explain.',
    replies: [
      {
        text: 'Real 3D dice tumbles beat soulless buzzwords every night of college fest.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 sparks: "Hey! Buzzwords built this cobalt office!"',
      },
      {
        text: 'Simple odds like Low, High, and Lucky Seven let first-timers play immediately.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 shrugs: "Low barrier to entry. Not terrible."',
      },
      {
        text: 'I forgot what the number on the bottom of the cube means.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 facepalms: "Next question, before my visor cracks."',
      },
    ],
  },
  {
    question: 'Where do you see yourself in five minutes if Neon Vault passes on your feathers?',
    replies: [
      {
        text: 'Back at The Velvet Hall wearing a CEO hat while your servers wish they had my vibe.',
        kind: 'witty',
        damage: 25,
        reaction: 'Chippy-9000 trembles: "Confidence levels are dangerously high!"',
      },
      {
        text: 'Back on the Velvet Hall floor helping students check live table seats.',
        kind: 'safe',
        damage: 10,
        reaction: 'Chippy-9000 says: "Loyal to your home floor. Respectable."',
      },
      {
        text: 'Probably hiding in a footer div eating virtual pretzels.',
        kind: 'cringe',
        damage: 20,
        reaction: 'Chippy-9000 sighs: "At least you have realistic career goals."',
      },
    ],
  },
];

const COUNTER_LINES = [
  'Barnaby leans forward: "Wait—why does Neon Vault charge a virtual fee just to view the leaderboard?"',
  'Barnaby adjusts his monocle: "Tell me, Chippy-9000, how many cookie popups does a student click before seeing a single card?"',
];

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function loadRecord(): RecordStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        losses: Number(parsed.losses) || 0,
        hiredUnlocked: Boolean(parsed.hiredUnlocked),
      };
    }
  } catch {
    return { wins: 0, losses: 0, hiredUnlocked: false };
  }
  return { wins: 0, losses: 0, hiredUnlocked: false };
}

function saveRecord(next: RecordStats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return;
  }
}

export function InterviewShowdown({
  onUnlockReward,
  era = 'now',
  onChangeEra,
}: {
  onUnlockReward: () => void;
  era?: TimeEra;
  onChangeEra?: (next: TimeEra) => void;
}) {
  const [stage, setStage] = useState<GameStage>('START');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('Normal');
  const [deck, setDeck] = useState<InterviewQuestion[]>([]);
  const [round, setRound] = useState(0);
  const [confidence, setConfidence] = useState(100);
  const [patience, setPatience] = useState(100);
  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [reactionText, setReactionText] = useState('Chippy-9000 powers up its clipboard.');
  const [wittyStreak, setWittyStreak] = useState(0);
  const [wittyCharge, setWittyCharge] = useState(0);
  const [shakeTarget, setShakeTarget] = useState<'confidence' | 'patience' | null>(null);
  const [lockedRound, setLockedRound] = useState(false);
  const [record, setRecord] = useState<RecordStats>(() => loadRecord());

  const maxSeconds = difficulty === 'Easy' ? 12 : difficulty === 'Hard' ? 7 : 10;
  const currentQuestion = deck[round] || null;
  const barnabyMood =
    confidence >= 65 ? 'CONFIDENT' : confidence >= 30 ? 'NERVOUS' : 'PANICKING';

  const startMatch = (chosenDiff: DifficultyMode = difficulty) => {
    const shuffledQuestions = shuffleList(QUESTIONS_POOL).map((q) => ({
      question: q.question,
      replies: shuffleList(q.replies),
    }));
    setDifficulty(chosenDiff);
    setDeck(shuffledQuestions);
    setRound(0);
    setConfidence(100);
    setPatience(100);
    setWittyStreak(0);
    setWittyCharge(0);
    setTypedText('');
    setTypingDone(false);
    setLockedRound(false);
    setTimeLeft(chosenDiff === 'Easy' ? 12 : chosenDiff === 'Hard' ? 7 : 10);
    setReactionText('Neon Vault HR bot Chippy-9000 opens your folder.');
    setStage('PLAYING');
  };

  useEffect(() => {
    if (stage !== 'PLAYING' || !currentQuestion) return;

    setTypedText('');
    setTypingDone(false);
    setLockedRound(false);
    setTimeLeft(maxSeconds);

    const fullText = currentQuestion.question;
    let index = 0;

    const typer = window.setInterval(() => {
      index += 1;
      setTypedText(fullText.slice(0, index));
      if (index >= fullText.length) {
        window.clearInterval(typer);
        setTypingDone(true);
      }
    }, 22);

    return () => window.clearInterval(typer);
  }, [stage, round, currentQuestion, maxSeconds]);

  const finishMatch = (outcome: 'HIRED' | 'FIRED') => {
    setStage(outcome);
    const updated: RecordStats = {
      wins: outcome === 'HIRED' ? record.wins + 1 : record.wins,
      losses: outcome === 'FIRED' ? record.losses + 1 : record.losses,
      hiredUnlocked: record.hiredUnlocked || outcome === 'HIRED',
    };
    setRecord(updated);
    saveRecord(updated);
    if (outcome === 'HIRED') {
      onUnlockReward();
    }
  };

  const triggerHitFlash = (target: 'confidence' | 'patience') => {
    setShakeTarget(target);
    window.setTimeout(() => setShakeTarget(null), 450);
  };

  const advanceOrEnd = (nextConf: number, nextPat: number) => {
    if (nextPat <= 0) {
      window.setTimeout(() => finishMatch('HIRED'), 700);
      return;
    }
    if (nextConf <= 0) {
      window.setTimeout(() => finishMatch('FIRED'), 700);
      return;
    }

    window.setTimeout(() => {
      setRound((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
    }, 950);
  };

  const handleTimeout = () => {
    if (lockedRound || stage !== 'PLAYING') return;
    setLockedRound(true);
    const penalty = difficulty === 'Hard' ? 25 : 20;
    const nextConf = Math.max(0, confidence - penalty);
    setConfidence(nextConf);
    setWittyStreak(0);
    setReactionText(
      `Time ran out! Chippy-9000 clicks its pen: "Awkward silence costs you ${penalty} Confidence."`
    );
    triggerHitFlash('confidence');
    advanceOrEnd(nextConf, patience);
  };

  useEffect(() => {
    if (stage !== 'PLAYING' || !typingDone || lockedRound) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stage, typingDone, lockedRound]);

  useEffect(() => {
    if (stage === 'PLAYING' && typingDone && !lockedRound && timeLeft === 0) {
      handleTimeout();
    }
  });

  const handlePickReply = (reply: ReplyOption) => {
    if (lockedRound || !typingDone || stage !== 'PLAYING') return;
    setLockedRound(true);

    if (reply.kind === 'cringe') {
      const penalty = difficulty === 'Easy' ? 15 : difficulty === 'Hard' ? 25 : reply.damage;
      const nextConf = Math.max(0, confidence - penalty);
      setConfidence(nextConf);
      setWittyStreak(0);
      setReactionText(reply.reaction);
      triggerHitFlash('confidence');
      advanceOrEnd(nextConf, patience);
      return;
    }

    if (reply.kind === 'witty') {
      const nextStreak = wittyStreak + 1;
      const isCombo = nextStreak >= 3;
      const hit = isCombo ? reply.damage * 2 : reply.damage;
      const nextPat = Math.max(0, patience - hit);
      setPatience(nextPat);
      setWittyStreak(isCombo ? 0 : nextStreak);
      setWittyCharge((c) => Math.min(2, c + 1));
      setReactionText(
        isCombo
          ? `3x WITTY COMBO! DOUBLE DAMAGE (-${hit} Patience)! ${reply.reaction}`
          : reply.reaction
      );
      triggerHitFlash('patience');
      advanceOrEnd(confidence, nextPat);
      return;
    }

    const nextPat = Math.max(0, patience - reply.damage);
    setPatience(nextPat);
    setWittyStreak(0);
    setReactionText(reply.reaction);
    triggerHitFlash('patience');
    advanceOrEnd(confidence, nextPat);
  };

  const handleCounterQuestion = () => {
    if (lockedRound || !typingDone || wittyCharge < 2 || stage !== 'PLAYING') return;
    setLockedRound(true);
    setWittyCharge(0);

    const nextPat = Math.max(0, patience - 35);
    const nextConf = Math.min(100, confidence + 10);
    setPatience(nextPat);
    setConfidence(nextConf);
    const line = COUNTER_LINES[round % COUNTER_LINES.length];
    setReactionText(
      `SUPER MOVE! ${line} Chippy-9000 stammers (-35 Patience, +10 Confidence)!`
    );
    triggerHitFlash('patience');
    advanceOrEnd(nextConf, nextPat);
  };

  const is1999 = era === '1999';
  const is2010 = era === '2010';
  const is2077 = era === '2077';
  const isNow = era === 'now';

  const arenaCardClass = is1999
    ? 'rounded-none bg-[#C0C0C0] border-4 border-t-white border-l-white border-r-[#404040] border-b-[#404040] p-4 sm:p-6 shadow-[8px_8px_0_#000000] text-[#000000]'
    : is2010
      ? 'rounded-2xl bg-gradient-to-b from-[#1E4A78] via-[#133254] to-[#0D213A] border border-[#93C5FD]/60 p-5 sm:p-7 shadow-[0_20px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] text-[#F8FAFC]'
      : is2077
        ? 'rounded-xl bg-[#050814] border-2 border-[#00F5D4] p-5 sm:p-7 shadow-[0_0_32px_rgba(0,245,212,0.3)] text-[#E2F8FF]'
        : 'rounded-2xl bg-[#F7F5EE] border-2 border-[#C5A46D]/70 p-5 sm:p-7 shadow-2xl text-[#10251F]';

  const meterBoxLeft = is1999
    ? 'p-3 bg-[#000080] border-2 border-inset border-[#FFFFFF] text-white'
    : is2010
      ? 'p-3 rounded-xl bg-gradient-to-b from-[#1F446E] to-[#132C4A] border border-[#93C5FD]/45 shadow-md'
      : is2077
        ? 'p-3 rounded-lg bg-[#080F24] border border-[#FF2A85]/70 shadow-[0_0_14px_rgba(255,42,133,0.22)]'
        : 'p-3 rounded-xl bg-white border border-[#C5A46D]/60 text-[#10251F] shadow-sm';

  const meterBoxRight = is1999
    ? 'p-3 bg-[#000080] border-2 border-inset border-[#FFFFFF] text-white'
    : is2010
      ? 'p-3 rounded-xl bg-gradient-to-b from-[#1F446E] to-[#132C4A] border border-[#7DD3FC]/60 shadow-md'
      : is2077
        ? 'p-3 rounded-lg bg-[#080F24] border border-[#00F5D4]/75 shadow-[0_0_14px_rgba(0,245,212,0.22)]'
        : 'p-3 rounded-xl bg-white border border-[#19382E]/25 text-[#10251F] shadow-sm';

  const questionPanelClass = is1999
    ? 'md:col-span-9 p-5 bg-[#000000] border-2 border-[#00FF00] space-y-3 text-[#00FF00] font-mono'
    : is2010
      ? 'md:col-span-9 p-5 rounded-xl bg-gradient-to-b from-[#255589] to-[#163659] border border-[#BAE6FD]/50 shadow-lg space-y-3'
      : is2077
        ? 'md:col-span-9 p-5 rounded-xl bg-[#070E22] border border-[#00F5D4]/75 shadow-[0_0_18px_rgba(0,245,212,0.2)] space-y-3'
        : 'md:col-span-9 p-5 rounded-xl bg-white border border-[#19382E]/20 shadow-sm space-y-3 text-[#10251F]';

  const replyBtnClass = is1999
    ? 'w-full text-left p-3.5 bg-[#D4D0C8] border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] hover:bg-[#FFFFCC] text-sm text-[#000000] font-bold disabled:opacity-50'
    : is2010
      ? 'w-full text-left p-4 rounded-xl bg-gradient-to-b from-[#265484] to-[#173657] border border-[#93C5FD]/45 hover:from-[#0284C7] hover:to-[#0369A1] transition-colors disabled:opacity-50 text-sm text-white shadow-md'
      : is2077
        ? 'w-full text-left p-4 rounded-lg bg-[#09122B] border border-[#FF2A85]/50 hover:border-[#00F5D4] hover:shadow-[0_0_14px_rgba(0,245,212,0.3)] transition-all disabled:opacity-50 text-sm text-[#E2F8FF]'
        : 'w-full text-left p-4 rounded-xl bg-white border border-[#19382E]/20 hover:border-[#19382E] hover:bg-[#EDE9DD] transition-colors disabled:opacity-50 text-sm text-[#10251F] shadow-sm';

  const renderBarnabyFace = (mode: 'CONFIDENT' | 'NERVOUS' | 'PANICKING') => {
    if (is1999) {
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-16 h-16">
          <rect x="2" y="1" width="2" height="2" fill="#FFFF00" />
          <rect x="12" y="1" width="2" height="2" fill="#FFFF00" />
          <rect x="3" y="3" width="10" height="8" fill="#008080" />
          <rect x="4" y="5" width="3" height="3" fill="#FFFFFF" />
          <rect x="9" y="5" width="3" height="3" fill="#FFFFFF" />
          <rect x="5" y="6" width="1" height="1" fill="#000000" />
          <rect x="10" y="6" width="1" height="1" fill="#000000" />
          <rect x="9" y="5" width="3" height="3" fill="none" stroke="#FFFF00" strokeWidth="0.7" />
          <rect x="7" y="8" width="2" height="2" fill="#FFFF00" />
          {mode !== 'CONFIDENT' && <rect x="12" y="4" width="1" height="2" fill="#00FFFF" />}
        </svg>
      );
    }

    if (is2077) {
      return (
        <svg viewBox="0 0 80 76" className="w-16 h-16">
          <path d="M18 22 L12 8 L28 16 Z" fill="#071226" stroke="#FF2A85" strokeWidth="1.8" />
          <path d="M62 22 L68 8 L52 16 Z" fill="#071226" stroke="#FF2A85" strokeWidth="1.8" />
          <ellipse cx="40" cy="40" rx="22" ry="18" fill="#091833" stroke="#00F5D4" strokeWidth="1.8" />
          <circle cx="31" cy="36" r="5.5" fill="#00F5D4" />
          <circle cx="31" cy="36" r="2.2" fill="#040711" />
          <rect x="40" y="30" width="17" height="10" rx="2" fill="#FF2A85" stroke="#9BF6FF" strokeWidth="1.3" />
          <line x1="43" y1="35" x2="54" y2="35" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M36 43 L44 43 L40 49 Z" fill="#00F5D4" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 80 76" className="w-16 h-16">
        <path d="M18 22 L12 8 L28 16 Z" fill="#10251F" stroke="#C5A46D" strokeWidth="1.5" />
        <path d="M62 22 L68 8 L52 16 Z" fill="#10251F" stroke="#C5A46D" strokeWidth="1.5" />
        <ellipse
          cx="40"
          cy="40"
          rx="22"
          ry="18"
          fill={is2010 ? '#1E4E7E' : '#19382E'}
          stroke={is2010 ? '#BAE6FD' : '#C5A46D'}
          strokeWidth="1.5"
        />
        {mode === 'PANICKING' ? (
          <g>
            <circle cx="31" cy="36" r="7.5" fill="#E9E5D9" />
            <circle cx="49" cy="36" r="7.5" fill="#E9E5D9" />
            <circle cx="31" cy="36" r="2" fill="#10251F" />
            <circle cx="49" cy="36" r="2" fill="#10251F" />
            <path d="M23 26 L36 29" stroke="#C44536" strokeWidth="2.2" />
            <path d="M57 26 L44 29" stroke="#C44536" strokeWidth="2.2" />
            <ellipse cx="62" cy="32" rx="2.5" ry="4" fill="#A7B89B" />
          </g>
        ) : mode === 'NERVOUS' ? (
          <g>
            <circle cx="31" cy="36" r="6" fill="#E9E5D9" />
            <circle cx="49" cy="36" r="6" fill="#E9E5D9" />
            <circle cx="33" cy="37" r="2.6" fill="#10251F" />
            <circle cx="51" cy="37" r="2.6" fill="#10251F" />
            <line x1="25" y1="28" x2="36" y2="27" stroke="#A7B89B" strokeWidth="2" />
            <line x1="44" y1="27" x2="55" y2="28" stroke="#A7B89B" strokeWidth="2" />
            <ellipse cx="60" cy="30" rx="2" ry="3.2" fill="#A7B89B" />
          </g>
        ) : (
          <g>
            <circle cx="31" cy="36" r="6" fill="#E9E5D9" />
            <circle cx="49" cy="36" r="6" fill="#E9E5D9" />
            <circle cx="31" cy="36" r="2.8" fill="#10251F" />
            <circle cx="49" cy="36" r="2.8" fill="#10251F" />
            <path d="M24 27 L36 29" stroke="#C5A46D" strokeWidth="2" />
            <path d="M56 27 L44 29" stroke="#C5A46D" strokeWidth="2" />
          </g>
        )}
        <circle cx="49" cy="36" r="8" fill="none" stroke="#C5A46D" strokeWidth="1.8" />
        <path d="M36 42 L44 42 L40 48 Z" fill="#C5A46D" />
      </svg>
    );
  };

  return (
    <section id="showdown" className="relative z-10 py-14 sm:py-16 pb-24 border-b border-[#E9E5D9]/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs text-[#A7B89B]">
              {is1999
                ? 'PIXEL OFFICE 1999 · NEON_VAULT.EXE'
                : is2010
                  ? 'NEON VAULT 2.0 BETA · GLOSSY BOARDROOM'
                  : is2077
                    ? 'NEON VAULT SPIRE · SECTOR 2077'
                    : 'Barnaby vs. Rival Platform Neon Vault · White-Suite Word Battle'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#E9E5D9] mt-1">
              Hire or Fire — Interview Showdown
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-[#E9E5D9]">
            <span>Wins: {record.wins}</span>
            <span>Losses: {record.losses}</span>
            {record.hiredUnlocked && (
              <span className="text-[#C5A46D] font-semibold">CEO Reward Unlocked</span>
            )}
            {onChangeEra && (
              <div className="flex items-center gap-1 bg-[#19382E] border border-[#E9E5D9]/20 rounded-md p-0.5">
                {(['1999', '2010', '2077', 'now'] as TimeEra[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onChangeEra(item)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold ${
                      era === item
                        ? 'bg-[#C5A46D] text-[#10251F]'
                        : 'text-[#A7B89B] hover:text-[#E9E5D9]'
                    }`}
                  >
                    {item === 'now' ? 'Now' : item}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={arenaCardClass}>
          {is1999 && (
            <div className="mb-4 px-3 py-1.5 bg-gradient-to-r from-[#000080] to-[#1084D0] text-white font-mono text-xs font-bold flex items-center justify-between">
              <span>C:\NEON_VAULT\INTERVIEW_99.EXE</span>
              <span className="bg-[#C0C0C0] text-black px-1.5 border border-white">_ [ ] X</span>
            </div>
          )}

          {is2010 && (
            <div className="mb-4 px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#38BDF8]/30 to-[#0284C7]/20 border border-[#BAE6FD]/40 text-xs flex items-center justify-between">
              <span className="font-semibold text-[#E0F2FE]">
                NeonVault Web 2.0 Interview Suite
              </span>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#A3E635] to-[#4D7C0F] text-[#0F172A] font-bold">
                Web 2.0
              </span>
            </div>
          )}

          {is2077 && (
            <div className="mb-4 px-3.5 py-2 rounded-lg bg-[#080F24] border border-[#FF2A85]/60 text-xs font-mono flex items-center justify-between text-[#00F5D4]">
              <span>NEON VAULT // HOLOGRAPHIC HR MATRIX 2077</span>
              <span className="text-[#FF77B7]">CYBER-OFFICE</span>
            </div>
          )}

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b ${
              isNow ? 'border-[#10251F]/12' : 'border-[#2563EB]/30'
            }`}
          >
            <div
              className={`${meterBoxLeft} transition-transform ${
                shakeTarget === 'confidence' ? 'translate-x-2 ring-2 ring-[#C44536]' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold">
                  Barnaby Confidence ({barnabyMood})
                </span>
                <span
                  className={`font-mono tabular-nums font-bold ${
                    isNow ? 'text-[#9A7840]' : 'text-[#C5A46D]'
                  }`}
                >
                  {confidence} / 100
                </span>
              </div>
              <div
                className={`h-3 rounded-full overflow-hidden ${
                  isNow ? 'bg-[#E5E0D3]' : 'bg-[#1F2937]'
                }`}
              >
                <div
                  className="h-full bg-[#C5A46D] transition-all duration-300"
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>

            <div
              className={`${meterBoxRight} transition-transform ${
                shakeTarget === 'patience'
                  ? isNow
                    ? '-translate-x-2 ring-2 ring-[#19382E]'
                    : '-translate-x-2 ring-2 ring-[#38BDF8]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold">
                  Chippy-9000 Patience (Neon Vault)
                </span>
                <span
                  className={`font-mono tabular-nums font-bold ${
                    isNow ? 'text-[#19382E]' : 'text-[#60A5FA]'
                  }`}
                >
                  {patience} / 100
                </span>
              </div>
              <div
                className={`h-3 rounded-full overflow-hidden ${
                  isNow ? 'bg-[#E5E0D3]' : 'bg-[#1F2937]'
                }`}
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    isNow ? 'bg-[#19382E]' : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${patience}%` }}
                />
              </div>
            </div>
          </div>

          {stage === 'START' && (
            <div className="py-8 text-center space-y-6">
              <div className="flex items-center justify-center gap-8 sm:gap-14">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 rounded-2xl bg-[#19382E] border-2 border-[#C5A46D] flex items-center justify-center shadow-lg">
                    {renderBarnabyFace('CONFIDENT')}
                  </div>
                  <span className="text-xs font-semibold mt-2">
                    Barnaby (Candidate)
                  </span>
                </div>

                <span
                  className={`font-mono text-sm font-bold ${
                    isNow ? 'text-[#19382E]/70' : 'text-[#60A5FA]'
                  }`}
                >
                  VS
                </span>

                <div className="flex flex-col items-center">
                  <div
                    className={`w-20 h-20 rounded-2xl border-2 flex items-center justify-center shadow-lg ${
                      isNow
                        ? 'bg-white border-[#19382E]/30'
                        : 'bg-[#1E293B] border-[#2563EB]'
                    }`}
                  >
                    {is1999 ? (
                      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-14 h-14">
                        <rect x="2" y="2" width="12" height="10" fill="#808080" />
                        <rect x="3" y="3" width="10" height="7" fill="#000080" />
                        <rect x="5" y="5" width="2" height="2" fill="#00FF00" />
                        <rect x="9" y="5" width="2" height="2" fill="#00FF00" />
                        <rect x="5" y="8" width="6" height="1" fill="#00FF00" />
                        <rect x="5" y="12" width="6" height="2" fill="#C0C0C0" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 80 80" className="w-14 h-14">
                        <rect
                          x="16"
                          y="16"
                          width="48"
                          height="48"
                          rx="10"
                          fill={isNow ? '#10251F' : '#0F172A'}
                          stroke={is2077 ? '#FF2A85' : isNow ? '#C5A46D' : '#38BDF8'}
                          strokeWidth="2.5"
                        />
                        <line
                          x1="40"
                          y1="6"
                          x2="40"
                          y2="16"
                          stroke={is2077 ? '#00F5D4' : isNow ? '#19382E' : '#38BDF8'}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="40"
                          cy="6"
                          r="3"
                          fill={is2077 ? '#FF2A85' : isNow ? '#C5A46D' : '#60A5FA'}
                        />
                        <rect
                          x="24"
                          y="28"
                          width="32"
                          height="12"
                          rx="4"
                          fill={is2077 ? '#FF2A85' : isNow ? '#19382E' : '#2563EB'}
                        />
                        <circle cx="33" cy="34" r="2.5" fill="#E9E5D9" />
                        <circle cx="47" cy="34" r="2.5" fill="#E9E5D9" />
                        <line
                          x1="28"
                          y1="50"
                          x2="52"
                          y2="50"
                          stroke={is2077 ? '#00F5D4' : isNow ? '#C5A46D' : '#93C5FD'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-xs font-semibold mt-2">
                    Chippy-9000 (Neon Vault)
                  </span>
                </div>
              </div>

              <p className="text-sm max-w-xl mx-auto leading-relaxed opacity-85">
                Rival platform Neon Vault is interviewing Barnaby. Land witty comebacks before
                the countdown expires to drain Chippy-9000’s Patience to 0 and unlock Barnaby’s
                CEO outfit.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(['Easy', 'Normal', 'Hard'] as DifficultyMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDifficulty(mode)}
                    className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      difficulty === mode
                        ? isNow
                          ? 'bg-[#19382E] text-[#E9E5D9] border-[#19382E]'
                          : 'bg-[#2563EB] text-white border-[#60A5FA]'
                        : isNow
                          ? 'bg-white text-[#10251F] border-[#19382E]/25 hover:border-[#19382E]'
                          : 'bg-[#111827] text-[#94A3B8] border-[#334155] hover:text-white'
                    }`}
                  >
                    {mode} ({mode === 'Easy' ? '12s' : mode === 'Hard' ? '7s' : '10s'})
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => startMatch(difficulty)}
                className={`min-h-[46px] px-7 py-3 rounded-xl text-sm font-semibold transition-colors shadow-lg ${
                  isNow
                    ? 'bg-[#19382E] hover:bg-[#10251F] text-[#E9E5D9]'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                }`}
              >
                Walk Into Interview ({difficulty})
              </button>
            </div>
          )}

          {stage === 'PLAYING' && currentQuestion && (
            <div className="pt-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold">
                    Question {round + 1} · {difficulty}
                  </span>
                  {wittyStreak > 0 && (
                    <span
                      className={`font-mono font-semibold ${
                        isNow ? 'text-[#9A7840]' : 'text-[#C5A46D]'
                      }`}
                    >
                      Witty Streak: {wittyStreak}/3
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={wittyCharge < 2 || lockedRound || !typingDone}
                    onClick={handleCounterQuestion}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      wittyCharge >= 2 && typingDone && !lockedRound
                        ? 'bg-[#C5A46D] text-[#10251F] border-[#10251F]/30 animate-bounce'
                        : isNow
                          ? 'bg-[#EDE9DD] text-[#10251F]/45 border-[#10251F]/15 cursor-not-allowed'
                          : 'bg-[#111827] text-[#64748B] border-[#334155] cursor-not-allowed'
                    }`}
                  >
                    Counter-Question ({wittyCharge}/2)
                  </button>

                  <span
                    className={`font-mono tabular-nums text-sm font-bold px-2.5 py-1 rounded-lg border ${
                      timeLeft <= 3
                        ? 'bg-[#9A2E23] text-white border-[#9A2E23]'
                        : isNow
                          ? 'bg-white text-[#19382E] border-[#19382E]/30'
                          : 'bg-[#111827] text-[#60A5FA] border-[#2563EB]/50'
                    }`}
                  >
                    {typingDone ? `${timeLeft}s` : '...'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div
                  className={`md:col-span-3 flex flex-col items-center p-4 rounded-xl border ${
                    isNow
                      ? 'bg-[#19382E] border-[#C5A46D]/60 text-[#E9E5D9]'
                      : 'bg-[#111827] border-[#C5A46D]/30'
                  }`}
                >
                  <div style={{ perspective: '600px' }}>
                    <div
                      className="w-16 h-16 flex items-center justify-center transition-transform duration-300"
                      style={{
                        transform:
                          barnabyMood === 'PANICKING'
                            ? 'rotateY(-18deg) rotateZ(-8deg) scale(0.95)'
                            : barnabyMood === 'NERVOUS'
                              ? 'rotateY(12deg) rotateX(-8deg)'
                              : 'rotateY(-6deg) rotateX(6deg)',
                      }}
                    >
                      {renderBarnabyFace(barnabyMood)}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#C5A46D] mt-1">
                    {barnabyMood}
                  </span>
                </div>

                <div className={questionPanelClass}>
                  <div className="flex items-center justify-between text-xs opacity-75">
                    <span className="font-semibold">Chippy-9000 asks:</span>
                    <span className="font-mono">
                      {is1999 ? 'CUBICLE_99' : is2077 ? 'CYBER_HR' : 'Neon Vault HR'}
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-medium min-h-[3.5rem] leading-relaxed">
                    {typedText}
                    {!typingDone && (
                      <span
                        className={`inline-block w-2 h-4 ml-1 animate-pulse ${
                          isNow ? 'bg-[#19382E]' : 'bg-[#60A5FA]'
                        }`}
                      />
                    )}
                  </p>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-lg border text-xs sm:text-sm ${
                  is1999
                    ? 'bg-[#FFFFFF] border-[#000000] text-[#000000] font-mono'
                    : isNow
                      ? 'bg-[#EDE9DD] border-[#19382E]/15 text-[#10251F]'
                      : 'bg-[#111827] border-[#334155] text-[#CBD5E1]'
                }`}
              >
                {reactionText}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.replies.map((reply, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={!typingDone || lockedRound}
                    onClick={() => handlePickReply(reply)}
                    className={replyBtnClass}
                  >
                    <span className="font-mono text-xs mr-2.5 opacity-70">
                      0{idx + 1}.
                    </span>
                    {reply.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {stage === 'HIRED' && (
            <div className="py-10 text-center space-y-5">
              <p
                className={`font-mono text-xs tracking-widest ${
                  isNow ? 'text-[#9A7840]' : 'text-[#C5A46D]'
                }`}
              >
                PATIENCE REDUCED TO ZERO
              </p>
              <h3 className="font-display text-4xl sm:text-5xl font-bold">
                YOU’RE HIRED!
              </h3>
              <p className="text-sm max-w-md mx-auto leading-relaxed opacity-85">
                Chippy-9000 resigned on the spot. Barnaby’s <strong>CEO Top Hat &amp; Employee of the Month</strong> outfit is now unlocked on the main site.
              </p>
              <button
                type="button"
                onClick={() => startMatch(difficulty)}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#C5A46D] text-[#10251F] text-sm font-semibold hover:bg-[#d1b37f] transition-colors"
              >
                Rematch
              </button>
            </div>
          )}

          {stage === 'FIRED' && (
            <div className="py-10 text-center space-y-5">
              <p
                className={`font-mono text-xs tracking-widest ${
                  isNow ? 'text-[#19382E]' : 'text-[#93C5FD]'
                }`}
              >
                CONFIDENCE REDUCED TO ZERO
              </p>
              <h3 className="font-display text-4xl sm:text-5xl font-bold">
                We’ll get back to you…
              </h3>
              <p className="text-sm max-w-md mx-auto leading-relaxed opacity-85">
                Neon Vault’s HR bot escorted Barnaby back to the elevator. Catch your breath and try another round.
              </p>
              <button
                type="button"
                onClick={() => startMatch(difficulty)}
                className={`min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isNow
                    ? 'bg-[#19382E] text-[#E9E5D9] hover:bg-[#10251F]'
                    : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                }`}
              >
                Rematch
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
