import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { TimeEra } from '../types/casino';

export type MascotMood =
  | 'HAPPY'
  | 'BORED'
  | 'MISSED YOU'
  | 'ANNOYED'
  | 'NEUTRAL'
  | 'SAD'
  | 'SCARED';

export type MascotAction =
  | 'click'
  | 'scroll_bottom'
  | 'input'
  | 'image_hover'
  | 'copy'
  | 'dblclick'
  | 'resize'
  | 'runaway_jump_1'
  | 'runaway_jump_2'
  | 'runaway_jump_3'
  | 'runaway_win'
  | 'idle_bored'
  | 'tab_return'
  | 'poke'
  | 'ledger_review'
  | 'takeover_help';

type GeneralAction =
  | 'click'
  | 'scroll_bottom'
  | 'input'
  | 'image_hover'
  | 'copy'
  | 'dblclick'
  | 'resize'
  | 'poke';

const MOOD_ACTION_LINES: Record<MascotMood, Record<GeneralAction, string[]>> = {
  HAPPY: {
    click: [
      'Lovely click! Feel that felt luck warming up tonight.',
      'Sharp move—the tables are yours for the taking!',
      'Always a pleasure watching a confident player at work.',
    ],
    scroll_bottom: [
      'Checking out the whole Velvet Hall? Glad you like the view!',
      'You made it to the footer—plenty of open seats waiting upstairs.',
    ],
    input: [
      'Great typing form! Pick a crisp handle for the leaderboard.',
      'Looking up a worthy rival or claiming your starting chips?',
    ],
    image_hover: [
      'Fine walnut trim and fresh baize—looks even better at the tables!',
      'Admiring the cards? Go deal a hand for real.',
    ],
    copy: [
      'Taking notes? Smart players always study the house edge!',
      'Saving a souvenir from the Velvet Hall—happy to help.',
    ],
    dblclick: [
      'Double the clicks, double the enthusiasm! Let us deal.',
      'Loving the energy—save that rhythm for Blackjack.',
    ],
    resize: [
      'New frame, same great odds! Looking crisp at any size.',
      'Rearranging the hall? Everything still shines.',
    ],
    poke: [
      'Security Owl Barnaby reporting! Ready to stack some fest chips?',
      'Hoo goes there? May the Aces find your seat tonight.',
    ],
  },
  BORED: {
    click: [
      'Oh, look—the mouse still works. Color me shocked.',
      'Finally decided to press something? Only took you a geological era.',
    ],
    scroll_bottom: [
      'Sure, go inspect the floorboard dust. Very thrilling.',
      'All the way down here just to stare at copyright text?',
    ],
    input: [
      'Typing one letter per century—are we writing a novel or playing cards?',
      'Searching for your dignity, or just testing if the keyboard is plugged in?',
    ],
    image_hover: [
      'Yes, it is a picture of a table. Hovering will not deal a card.',
      'Staring at static photography instead of playing—bold inactivity.',
    ],
    copy: [
      'Copying text out of sheer boredom? Classic.',
      'Ctrl+C will not paste excitement into this room, friend.',
    ],
    dblclick: [
      'Two clicks after doing nothing? Pace yourself, champ.',
      'Whoa, slow down—you might pull a muscle.',
    ],
    resize: [
      'Dragging the window edges counts as cardio now?',
      'Resizing the browser is not a casino game, unfortunately.',
    ],
    poke: [
      'I sent a chip over to poke your cursor. Wake up!',
      'Still here. Still on night shift. Still spinning this lonely chip.',
    ],
  },
  'MISSED YOU': {
    click: [
      'So glad you are back—every click feels livelier already!',
      'Missed having you around! Pick any open seat on the floor.',
    ],
    scroll_bottom: [
      'Just making sure the whole hall is still intact after your trip?',
      'Back from another tab and straight down to check on us—sweet!',
    ],
    input: [
      'Welcome back! Typing your way back to the top of the leaderboard?',
      'Missed that keyboard clatter—glad you returned to the hall.',
    ],
    image_hover: [
      'Checking out the tables again? They missed your company too.',
      'Everything looks brighter now that you are back on this tab.',
    ],
    copy: [
      'Borrowing a line after your quick detour? Be my guest!',
      'Take whatever notes you like—we are just happy you came back.',
    ],
    dblclick: [
      'Twice as excited to be back? Feeling is mutual!',
      'Happy double-tap! Ready for a comeback streak.',
    ],
    resize: [
      'Making room for a proper comeback? Love it.',
      'Adjusting the spotlight—welcome back to the felt!',
    ],
    poke: [
      'Hoo! Never leave me alone on night watch that long again.',
      'Missed you! Let us win a few hands together.',
    ],
  },
  ANNOYED: {
    click: [
      'Do not take your button frustration out on the rest of the UI.',
      'Hmph. Pressing buttons will not fix your mouse aim.',
    ],
    scroll_bottom: [
      'Running away to the footer now? I see how it is.',
      'Even down here, I am still keeping an eye on your cursor.',
    ],
    input: [
      'Angry typing detected. Keep it civil on my felt.',
      'Pounding the keys will not make that button forgive you.',
    ],
    image_hover: [
      'Hands off the table photos—you already stressed out my primary CTA.',
      'Keep your cursor to yourself for two seconds, please.',
    ],
    copy: [
      'Oh, great, now you are taking evidence too?',
      'Copy all you want—you are not getting an apology out of me.',
    ],
    dblclick: [
      'Stop double-clicking! My monocle is practically vibrating.',
      'Aggressive clicking is strictly frowned upon in this establishment.',
    ],
    resize: [
      'Shrinking the screen to trap my button? Unsporting.',
      'Stop shaking the walls—I just straightened my security cap.',
    ],
    poke: [
      'Do NOT poke the Security Owl right after chasing my favorite button.',
      'My feathers are ruffled. Step back from the velvet rope.',
    ],
  },
  NEUTRAL: {
    click: [
      'Noted. Average rating is hovering between three and four stars.',
      'Fair enough—the Feedback Ledger keeps me grounded tonight.',
    ],
    scroll_bottom: [
      'Checking the fine print after reading the feedback ledger?',
      'Down to the floorboard—tell me what earns that fourth star.',
    ],
    input: [
      'Leaving feedback or picking a seat? Either way, I am listening.',
      'Typing steadily—curious to see your rating.',
    ],
    image_hover: [
      'Clean presentation. Players give it three-point-eight out of five so far.',
      'Inspecting the felt? Always room to polish another star.',
    ],
    copy: [
      'Taking notes from the Feedback Ledger? Honest reviews help.',
      'Saving a quote for later? Keep it fair.',
    ],
    dblclick: [
      'Double-click noted. Proceeding with measured optimism.',
      'Two clicks—staying composed on night watch.',
    ],
    resize: [
      'Adjusting the hall frame cleanly.',
      'Everything remains neatly aligned.',
    ],
    poke: [
      'Average feedback sits at neutral territory—let us push for four stars!',
      'Keeping a steady monocle on the Feedback Ledger.',
    ],
  },
  SAD: {
    click: [
      'Under three stars in the Feedback Ledger… clicking softly over here.',
      'Oof, tough crowd tonight. Trying to win back those stars.',
    ],
    scroll_bottom: [
      'Sigh… checking the footer while our average sits below three.',
      'Even the footer feels quieter when the feedback dips.',
    ],
    input: [
      'Please tell me you are writing a kind four-star review…',
      'Typing softly—hoping for a comeback on the ledger.',
    ],
    image_hover: [
      'Even our walnut felt looks glum below three stars.',
      'Still a nice photo, even on a rough review night.',
    ],
    copy: [
      'Copying the tough reviews too? That stings a little.',
      'Archiving our humbling feedback for tomorrow.',
    ],
    dblclick: [
      'Two clicks… my owl shoulders are sagging a bit.',
      'Trying to stay cheerful despite the sub-three average.',
    ],
    resize: [
      'Resizing will not raise the star average, unfortunately.',
      'Folding the window gently around my drooping feathers.',
    ],
    poke: [
      'Hoo… our Feedback Ledger average fell under three. Leave a good review?',
      'Monocle is a bit misty today. Cheer me up at the ledger!',
    ],
  },
  SCARED: {
    click: [
      'H-help! Clicking random things will not open this neon lock! (psst... type HOO or click the brass padlock!)',
      'Squeak! Please hurry—Chippy-9000 wants to replace all felt with spreadsheets!',
    ],
    scroll_bottom: [
      'Everything is tilted down there too! Help me out of this cage!',
      'Do not leave me down here in the corner cage!',
    ],
    input: [
      'Try typing HOO… maybe that overrides Chippy-9000’s cage!',
      'Whispering the secret code HOO might unlock these bars!',
    ],
    image_hover: [
      'Even the card tables are sideways—free me!',
      'I cannot guard the tables from inside this cage!',
    ],
    copy: [
      'Never mind copying—type HOO or tap the glowing brass padlock!',
      'Save me first, take notes later!',
    ],
    dblclick: [
      'Eek! Stop rattling the bars—click the brass padlock on top of my cage!',
      'Two clicks! Try the glowing brass padlock or type HOO!',
    ],
    resize: [
      'Whoa, the cage shakes when you resize!',
      'Still trapped! Type HOO or click my padlock!',
    ],
    poke: [
      'H-help!! Chippy-9000 trapped me! (psst... click the glowing brass padlock on my cage, or type HOO!)',
      'My feathers are shaking! Unlock the brass padlock or type HOO to save The Velvet Hall!',
    ],
  },
};

const SPECIAL_LINES: Record<
  | 'runaway_jump_1'
  | 'runaway_jump_2'
  | 'runaway_jump_3'
  | 'runaway_win'
  | 'idle_bored'
  | 'tab_return'
  | 'ledger_review'
  | 'takeover_help',
  string[]
> = {
  runaway_jump_1: [
    'Hey! Stop lunging at my button—it has commitment issues.',
    'Whoa! Easy with the cursor, that button bolts on sight.',
  ],
  runaway_jump_2: [
    'Quit chasing it across the room! You are scuffing the baize.',
    'Seriously? Two misses and you are still sprinting after it.',
  ],
  runaway_jump_3: [
    'One more lunge and I am calling floor security. Leave it alone!',
    'My patience is wearing thinner than a worn deck of cards.',
  ],
  runaway_win: ['Fine. You win.'],
  idle_bored: [
    'Fifteen seconds of silence? Look, I am poking your cursor with a chip to wake you up.',
    'Anyone home? My brass chip is orbiting your cursor until you move!',
  ],
  tab_return: [
    'You came back! Thought you abandoned the Velvet Hall for a spreadsheet.',
    'Missed you! Three tables asked where their favorite contender wandered off to.',
  ],
  ledger_review: [
    'Read every line in the Feedback Ledger—every review shapes my mood!',
    'Those decoded fest reviews hit right under the monocle.',
  ],
  takeover_help: [
    'H-help!! Chippy-9000 locked me in this cage! (psst... click my glowing brass padlock or type HOO to rescue me!)',
  ],
};

const ERA_ACTION_LINES: Record<
  Exclude<TimeEra, 'now'>,
  Record<GeneralAction, string[]>
> = {
  '1999': {
    click: [
      'Hold on, this is loading on dial-up… someone picked up the house phone!',
      'Whoa, easy! Netscape Navigator 4.0 can only handle one click per minute.',
    ],
    scroll_bottom: [
      'You made it to the bottom of the table frame! Visitor #000042 rules.',
      'Please sign my GeoCities guestbook before closing Internet Explorer.',
    ],
    input: [
      'Typing at 28.8 kbps! Hold on while my bitmap brain buffers your keys.',
      'Entering a handle? Make sure it fits inside an 800x600 monitor.',
    ],
    image_hover: [
      'Hold on, this JPEG is still loading top-to-bottom on dial-up…',
      '16-bit color palette looking crisp on that CRT tube!',
    ],
    copy: [
      'Right-click save-as on my HTML table code? Classic 1999 move.',
      'Copying text to Notepad.exe? Respect the classic web.',
    ],
    dblclick: [
      'Two clicks?! Slow down before my Windows 98 hourglass freezes!',
      'Double-clicking links like it is 1999—wait, it actually IS 1999.',
    ],
    resize: [
      'Careful resizing! This site is certified Best Viewed at 800x600.',
      'Hold on, my frameset is recalculating on dial-up…',
    ],
    poke: [
      'Hold on, this is loading on dial-up… wait, you poked my pixel feathers!',
      'Welcome to 1999! Do not worry about the Y2K bug on the chip counter.',
    ],
  },
  '2010': {
    click: [
      'Ooooh, feel that glossy Web 2.0 drop shadow react to your click!',
      'AJAX request sent cleanly—zero Flash plugins required in 2010!',
    ],
    scroll_bottom: [
      'Smooth scrolling past rounded corners and specular shine—pure 2010 luxury.',
      'Give this Velvet Hall 2.0 footer a five-star rating!',
    ],
    input: [
      'Live AJAX form validation! Web 2.0 feels so futuristic.',
      'Typing into a glossy rounded box with an inner shadow—peak 2010.',
    ],
    image_hover: [
      'Look at the drop shadow on that card table—so shiny!',
      'High-gloss reflections everywhere! Even the felt got waxed for 2010.',
    ],
    copy: [
      'Bookmarking on Delicious or Digg? Share the Velvet Hall 2.0!',
      'Copied cleanly—no right-click blockers in this Web 2.0 beta.',
    ],
    dblclick: [
      'Double-tap like a brand-new 2010 smartphone!',
      'Shiny click energy! My monocle is practically sparkling.',
    ],
    resize: [
      'Liquid Web 2.0 layout adjusting those glossy gradients smoothly.',
      'Fluid rounded corners look crisp at any widescreen resolution.',
    ],
    poke: [
      'Look how shiny my Web 2.0 feathers are! Pure gradient perfection.',
      'Welcome to The Velvet Hall BETA (2010)—poke again for extra shine!',
    ],
  },
  '2077': {
    click: [
      'Neural click registered. Routing quantum chips to your cortex.',
      'Cyber-actuators locked—that wager pinged Orbital Casino HQ.',
    ],
    scroll_bottom: [
      'Scanning lower sector coordinates. Zero rogue netrunners detected.',
      'Bottom grid reached. Hologram floor stabilizers holding at 100%.',
    ],
    input: [
      'Keystroke biometrics verified. Welcome, Night-City contender.',
      'Uploading alias straight into the 2077 encrypted chip ledger.',
    ],
    image_hover: [
      'Activating cyber-visor zoom—scanning cards for neon anomalies.',
      'Holo-projection fidelity crisp at 16K retinal resolution.',
    ],
    copy: [
      'Data shard extracted! Do not let Neon Vault trace that clipboard.',
      'Packet copied to local cyberdeck memory.',
    ],
    dblclick: [
      'Overclocked double-pulse! Cyber-Barnaby optics at maximum gain.',
      'Turbo-click detected across the neon grid.',
    ],
    resize: [
      'Recalibrating holographic viewport matrix to new dimensions.',
      'Cyber-frame geometry adapted in 0.4 milliseconds.',
    ],
    poke: [
      'Bzzzt—cybernetic hologram owl online! Ready for 2077 stakes?',
      'Do not touch the laser visor unless you brought neon chips.',
    ],
  },
};

const ERA_GREETINGS: Record<TimeEra, string> = {
  '1999': 'Hold on, this is loading on dial-up… welcome to The Velvet Hall 1999!',
  '2010': 'Welcome to Web 2.0! Extra glossy gradients and drop shadows engaged.',
  '2077': 'Cyber-Barnaby online. Neural link synced to Sector 2077.',
  now: 'Back in the present! Original Velvet Hall emerald felt restored.',
};

const MASCOT_EVENT = 'velvet-hall:mascot-speak';

export function triggerMascotLine(
  action: MascotAction,
  exactLine?: string,
  forcedMood?: MascotMood
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{
      action: MascotAction;
      exactLine?: string;
      forcedMood?: MascotMood;
    }>(MASCOT_EVENT, {
      detail: { action, exactLine, forcedMood },
    })
  );
}

interface MascotCommentatorProps {
  isSignedIn: boolean;
  ceoUnlocked?: boolean;
  era?: TimeEra;
  ledgerMood?: 'HAPPY' | 'NEUTRAL' | 'SAD';
  takeoverStage?: 'IDLE' | 'BREAKING' | 'CAPTURED' | 'REVERSING';
  onOpenBarnabySignup: () => void;
  onRescueBarnaby?: () => void;
}

export function MascotCommentator({
  isSignedIn,
  ceoUnlocked = false,
  era = 'now',
  ledgerMood = 'NEUTRAL',
  takeoverStage = 'IDLE',
  onOpenBarnabySignup,
  onRescueBarnaby,
}: MascotCommentatorProps) {
  const [mood, setMood] = useState<MascotMood>('HAPPY');
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [isTalking, setIsTalking] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [barnabyHovered, setBarnabyHovered] = useState(false);
  const [vipHoverReady, setVipHoverReady] = useState(false);
  const [pupilOffset, setPupilOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 520, y: 360 });
  const [tucked, setTucked] = useState(false);
  const [showdownInView, setShowdownInView] = useState(false);
  const [ledgerInView, setLedgerInView] = useState(false);
  const prevTakeoverStageRef = useRef<'IDLE' | 'BREAKING' | 'CAPTURED' | 'REVERSING'>('IDLE');

  const eraRef = useRef<TimeEra>(era);
  const dockRef = useRef<HTMLButtonElement | null>(null);
  const moodRef = useRef<MascotMood>('HAPPY');
  const moodEnteredAtRef = useRef<number>(Date.now());
  const wasHiddenRef = useRef<boolean>(false);
  const lastSpokenAtRef = useRef<number>(0);
  const lastLineByKeyRef = useRef<Record<string, string>>({});
  const lastGlobalLineRef = useRef<string>('');
  const fadeTimerRef = useRef<number | null>(null);
  const talkTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const moodResetTimerRef = useRef<number | null>(null);
  const reachedBottomRef = useRef<boolean>(false);
  const lastHoveredImgRef = useRef<EventTarget | null>(null);
  const queuedPriorityRef = useRef<{
    action: MascotAction;
    exactLine?: string;
    forcedMood?: MascotMood;
  } | null>(null);
  const queueTimerRef = useRef<number | null>(null);

  const applyMood = useCallback((nextMood: MascotMood, autoRevertMs?: number) => {
    if (moodResetTimerRef.current) {
      window.clearTimeout(moodResetTimerRef.current);
      moodResetTimerRef.current = null;
    }
    if (moodRef.current !== nextMood) {
      moodRef.current = nextMood;
      moodEnteredAtRef.current = Date.now();
      setMood(nextMood);
    } else {
      moodEnteredAtRef.current = Date.now();
    }

    if (autoRevertMs && nextMood !== 'HAPPY') {
      moodResetTimerRef.current = window.setTimeout(() => {
        moodRef.current = 'HAPPY';
        moodEnteredAtRef.current = Date.now();
        setMood('HAPPY');
      }, autoRevertMs);
    }
  }, []);

  const pickNonRepeatingLine = useCallback(
    (action: MascotAction, activeMood: MascotMood, exactLine?: string): string => {
      if (exactLine && exactLine !== lastGlobalLineRef.current) {
        return exactLine;
      }

      const activeEra = eraRef.current;
      let pool: string[];
      if (action in SPECIAL_LINES) {
        pool = SPECIAL_LINES[action as keyof typeof SPECIAL_LINES];
      } else if (activeEra !== 'now') {
        const eraMap = ERA_ACTION_LINES[activeEra];
        pool = eraMap[action as GeneralAction] || eraMap.click;
      } else {
        const moodMap = MOOD_ACTION_LINES[activeMood];
        pool = moodMap[action as GeneralAction] || moodMap.click;
      }

      const key = `${activeEra}:${activeMood}:${action}`;
      const lastForKey = lastLineByKeyRef.current[key];
      const candidates = pool.filter(
        (line) => line !== lastForKey && line !== lastGlobalLineRef.current
      );
      const source =
        candidates.length > 0
          ? candidates
          : pool.filter((l) => l !== lastGlobalLineRef.current);
      const finalPool = source.length > 0 ? source : pool;
      const chosen = finalPool[Math.floor(Math.random() * finalPool.length)];
      lastLineByKeyRef.current[key] = chosen;
      return chosen;
    },
    []
  );

  const speak = useCallback(
    (
      action: MascotAction,
      options?: {
        exactLine?: string;
        priority?: boolean;
        forcedMood?: MascotMood;
        immediate?: boolean;
        durationMs?: number;
      }
    ) => {
      const targetMood = options?.forcedMood || moodRef.current;
      const now = Date.now();
      const elapsed = now - lastSpokenAtRef.current;

      if (!options?.immediate && elapsed < 2000) {
        if (options?.priority) {
          queuedPriorityRef.current = {
            action,
            exactLine: options.exactLine,
            forcedMood: targetMood,
          };
          if (!queueTimerRef.current) {
            queueTimerRef.current = window.setTimeout(() => {
              queueTimerRef.current = null;
              const pending = queuedPriorityRef.current;
              queuedPriorityRef.current = null;
              if (pending) {
                speak(pending.action, {
                  exactLine: pending.exactLine,
                  forcedMood: pending.forcedMood,
                });
              }
            }, 2050 - elapsed);
          }
        }
        return;
      }

      const line = pickNonRepeatingLine(action, targetMood, options?.exactLine);
      lastSpokenAtRef.current = now;
      lastGlobalLineRef.current = line;
      setBubbleText(line);
      setIsTalking(true);

      if (talkTimerRef.current) window.clearTimeout(talkTimerRef.current);
      talkTimerRef.current = window.setTimeout(() => setIsTalking(false), 950);

      const dwellMs = options?.durationMs ?? (action === 'ledger_review' ? 7500 : 3000);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setBubbleText(null);
      }, dwellMs);
    },
    [pickNonRepeatingLine]
  );

  // Keep eraRef synced and react immediately when user switches Time Machine era
  useEffect(() => {
    if (eraRef.current !== era) {
      eraRef.current = era;
      lastSpokenAtRef.current = 0;
      const line = ERA_GREETINGS[era];
      setBubbleText(line);
      lastGlobalLineRef.current = line;
      setIsTalking(true);
      if (talkTimerRef.current) window.clearTimeout(talkTimerRef.current);
      talkTimerRef.current = window.setTimeout(() => setIsTalking(false), 950);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => setBubbleText(null), 3000);
    }
  }, [era]);

  // Auto-tuck Barnaby during Hire or Fire, and sync mood when Feedback Ledger is in view
  useEffect(() => {
    const checkSections = () => {
      const showdownEl = document.getElementById('showdown');
      if (!showdownEl) {
        setShowdownInView(false);
      } else {
        const rect = showdownEl.getBoundingClientRect();
        setShowdownInView(rect.top < window.innerHeight * 0.78 && rect.bottom > 120);
      }

      const ledgerEl = document.getElementById('ledger');
      if (!ledgerEl) {
        setLedgerInView(false);
      } else {
        const lRect = ledgerEl.getBoundingClientRect();
        setLedgerInView(lRect.top < window.innerHeight * 0.75 && lRect.bottom > 140);
      }
    };

    checkSections();
    window.addEventListener('scroll', checkSections, { passive: true });
    window.addEventListener('resize', checkSections);
    return () => {
      window.removeEventListener('scroll', checkSections);
      window.removeEventListener('resize', checkSections);
    };
  }, []);

  useEffect(() => {
    if (!barnabyHovered || isSignedIn) {
      setVipHoverReady(false);
      return;
    }
    const delayMs = bubbleText ? 4200 : 850;
    const timer = window.setTimeout(() => {
      setVipHoverReady(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [barnabyHovered, isSignedIn, bubbleText]);

  useEffect(() => {
    const prev = prevTakeoverStageRef.current;
    if (prev === takeoverStage) return;
    prevTakeoverStageRef.current = takeoverStage;

    if (takeoverStage === 'BREAKING') {
      setTucked(false);
      setVipHoverReady(false);
      applyMood('SCARED');
      speak('takeover_help', {
        exactLine: 'Whoa! Everything is shaking and cracking! Chippy-9000 is breaking in!',
        forcedMood: 'SCARED',
        immediate: true,
        durationMs: 4900,
      });
    } else if (takeoverStage === 'CAPTURED') {
      setTucked(false);
      setVipHoverReady(false);
      applyMood('SCARED');
      const plead =
        'H-help!! Chippy-9000 locked me in this cage! (psst... click the glowing brass padlock on my cage, or type HOO to free me!)';
      lastGlobalLineRef.current = plead;
      setBubbleText(plead);
      if (fadeTimerRef.current) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    } else if (takeoverStage === 'REVERSING') {
      setTucked(false);
      setVipHoverReady(false);
      applyMood('HAPPY');
      speak('takeover_help', {
        exactLine: 'HOO-RAY!! You broke the lock! Everything is flying back into place!',
        forcedMood: 'HAPPY',
        immediate: true,
        durationMs: 6500,
      });
    }
  }, [takeoverStage, applyMood, speak]);

  useEffect(() => {
    if (takeoverStage !== 'IDLE') return;
    if (ledgerInView) {
      if (moodRef.current !== 'ANNOYED' && moodRef.current !== 'BORED' && moodRef.current !== 'MISSED YOU') {
        applyMood(ledgerMood);
      }
    } else if (moodRef.current === 'NEUTRAL' || moodRef.current === 'SAD') {
      applyMood('HAPPY');
    }
  }, [ledgerInView, ledgerMood, applyMood, takeoverStage]);

  // Natural periodic eye blink so Barnaby feels alive
  useEffect(() => {
    const blinkLoop = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 140);
    }, 3800);
    return () => window.clearInterval(blinkLoop);
  }, []);

  // 15-second idle timer for BORED mood
  const resetIdleTimer = useCallback(
    (fromExplicitAction = false) => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }

      if (
        moodRef.current === 'BORED' &&
        (fromExplicitAction || Date.now() - moodEnteredAtRef.current > 2400)
      ) {
        applyMood('HAPPY');
      }

      idleTimerRef.current = window.setTimeout(() => {
        if (document.visibilityState === 'visible') {
          applyMood('BORED');
          speak('idle_bored', { priority: true, forcedMood: 'BORED' });
        }
      }, 15000);
    },
    [applyMood, speak]
  );

  useEffect(() => {
    resetIdleTimer(false);

    if (typeof window !== 'undefined') {
      setCursorPos({
        x: Math.round(window.innerWidth * 0.52),
        y: Math.round(window.innerHeight * 0.44),
      });
    }

    const onCustomSpeak = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          action: MascotAction;
          exactLine?: string;
          forcedMood?: MascotMood;
        }>
      ).detail;
      if (!detail?.action) return;

      if (detail.action.startsWith('runaway_')) {
        applyMood('ANNOYED', 6500);
        speak(detail.action, {
          exactLine: detail.exactLine,
          priority: true,
          forcedMood: 'ANNOYED',
        });
        return;
      }

      if (detail.forcedMood) {
        setVipHoverReady(false);
        applyMood(detail.forcedMood);
        speak(detail.action, {
          exactLine: detail.exactLine,
          priority: true,
          forcedMood: detail.forcedMood,
          immediate: detail.action === 'ledger_review',
          durationMs: detail.action === 'ledger_review' ? 7500 : 3000,
        });
        return;
      }

      speak(detail.action, { exactLine: detail.exactLine });
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHiddenRef.current = true;
      } else if (document.visibilityState === 'visible' && wasHiddenRef.current) {
        wasHiddenRef.current = false;
        applyMood('MISSED YOU', 5500);
        speak('tab_return', { priority: true, forcedMood: 'MISSED YOU' });
        resetIdleTimer(false);
      }
    };

    const onClick = (e: MouseEvent) => {
      resetIdleTimer(true);
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-mascot-root="true"]')) return;
      if (target.closest('[data-runaway-btn="true"]')) return;
      if (target.closest('[data-no-generic-click="true"]')) return;
      if (target.closest('button, a, [role="tab"]')) {
        speak('click');
      }
    };

    const onScroll = () => {
      resetIdleTimer(true);
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight <= window.innerHeight + 80) return;

      if (scrollBottom >= docHeight - 100) {
        if (!reachedBottomRef.current) {
          reachedBottomRef.current = true;
          speak('scroll_bottom');
        }
      } else if (scrollBottom < docHeight * 0.72) {
        reachedBottomRef.current = false;
      }
    };

    const onInput = (e: Event) => {
      resetIdleTimer(true);
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.matches('input, textarea, select')) {
        speak('input');
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      resetIdleTimer(false);
      setCursorPos({ x: e.clientX, y: e.clientY });

      if (dockRef.current) {
        const rect = dockRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        setPupilOffset({
          x: Math.max(-2.2, Math.min(2.2, (dx / dist) * 2.2)),
          y: Math.max(-1.8, Math.min(1.8, (dy / dist) * 1.8)),
        });
      }
    };

    const onKeyDown = () => {
      resetIdleTimer(true);
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.tagName === 'IMG' && target !== lastHoveredImgRef.current) {
        lastHoveredImgRef.current = target;
        speak('image_hover');
      } else if (target.tagName !== 'IMG') {
        lastHoveredImgRef.current = null;
      }
    };

    const onCopy = () => {
      resetIdleTimer(true);
      speak('copy');
    };

    const onDblClick = () => {
      resetIdleTimer(true);
      speak('dblclick');
    };

    const onResize = () => {
      resetIdleTimer(false);
      speak('resize');
    };

    window.addEventListener(MASCOT_EVENT, onCustomSpeak);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('input', onInput);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mouseover', onMouseOver);
    document.addEventListener('copy', onCopy);
    document.addEventListener('dblclick', onDblClick);
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener(MASCOT_EVENT, onCustomSpeak);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('input', onInput);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('dblclick', onDblClick);
      window.removeEventListener('resize', onResize);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      if (talkTimerRef.current) window.clearTimeout(talkTimerRef.current);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (moodResetTimerRef.current) window.clearTimeout(moodResetTimerRef.current);
      if (queueTimerRef.current) window.clearTimeout(queueTimerRef.current);
    };
  }, [applyMood, resetIdleTimer, speak]);

  const head3DPose =
    mood === 'SCARED'
      ? { rotateX: 5, rotateY: [-10, 10, -10], rotateZ: [-4, 4, -4], y: [0, -2, 0] }
      : mood === 'BORED'
        ? { rotateX: -14, rotateY: -18, rotateZ: -6, y: 3 }
        : mood === 'ANNOYED'
          ? { rotateX: 8, rotateY: [14, -12, 14, 0], rotateZ: [0, -4, 4, 0], y: 0 }
          : mood === 'MISSED YOU'
            ? { rotateX: 10, rotateY: [-14, 14, 0], rotateZ: 0, y: [-2, -7, 0] }
            : mood === 'SAD'
              ? { rotateX: -16, rotateY: 8, rotateZ: -8, y: 4 }
              : mood === 'NEUTRAL'
                ? { rotateX: 0, rotateY: 10, rotateZ: 3, y: 0 }
                : { rotateX: 4, rotateY: [-5, 5, -5], rotateZ: 0, y: [0, -2.5, 0] };

  const isTrapped = takeoverStage === 'CAPTURED';
  const isTakeoverBusy = takeoverStage !== 'IDLE';
  const isCompactDock = !isTakeoverBusy && (tucked || (showdownInView && !barnabyHovered));
  const showVipHoverBubble =
    !isTakeoverBusy && !isCompactDock && !isSignedIn && barnabyHovered && vipHoverReady;

  return (
    <>
      {/* Playful Cursor Toy: When BORED (and not tucked), Barnaby sends a 3D brass chip to orbit & poke your resting cursor */}
      <AnimatePresence>
        {mood === 'BORED' && !isCompactDock && (
          <motion.div
            key="cursor-toy"
            aria-hidden="true"
            initial={{
              x: 44,
              y: typeof window !== 'undefined' ? window.innerHeight - 60 : 600,
              scale: 0.4,
              opacity: 0,
            }}
            animate={{
              x: [
                cursorPos.x - 16,
                cursorPos.x + 22,
                cursorPos.x - 24,
                cursorPos.x + 14,
                cursorPos.x - 16,
              ],
              y: [
                cursorPos.y - 18,
                cursorPos.y + 12,
                cursorPos.y + 16,
                cursorPos.y - 22,
                cursorPos.y - 18,
              ],
              rotateY: [0, 360],
              rotateZ: [-15, 15, -15],
              scale: [0.95, 1.12, 0.95],
              opacity: 1,
            }}
            exit={{
              x: 44,
              y: typeof window !== 'undefined' ? window.innerHeight - 60 : 600,
              scale: 0.3,
              opacity: 0,
            }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ position: 'fixed', left: 0, top: 0, zIndex: 45 }}
            className="pointer-events-none flex items-center gap-1.5"
          >
            <div className="w-7 h-7 rounded-full bg-[#C5A46D] border-2 border-dashed border-[#E9E5D9] shadow-[0_6px_14px_rgba(0,0,0,0.6)] flex items-center justify-center text-[10px] font-mono font-bold text-[#10251F]">
              ♠
            </div>
            <span className="text-[10px] font-mono text-[#C5A46D] bg-[#10251F]/90 px-1.5 py-0.5 rounded border border-[#C5A46D]/40">
              poke!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot Dock + Interactive Hover VIP Bubble */}
      <div
        data-mascot-root="true"
        onMouseEnter={() => setBarnabyHovered(true)}
        onMouseLeave={() => setBarnabyHovered(false)}
        className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-40 flex items-end gap-3 pointer-events-none select-none"
      >
        {isCompactDock ? (
          <button
            type="button"
            onClick={() => {
              setTucked(false);
              setBarnabyHovered(true);
              speak('poke');
            }}
            aria-label="Show Barnaby mascot"
            className="pointer-events-auto min-h-[38px] px-3 py-1.5 rounded-lg bg-[#19382E] border border-[#C5A46D]/60 text-xs font-medium text-[#E9E5D9] shadow-xl hover:border-[#C5A46D] transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <span className="font-semibold text-[#C5A46D]">
              {era === '2077' ? 'CYBER-BARNABY' : ceoUnlocked ? 'CEO Barnaby' : 'Barnaby'}
            </span>
            <span aria-hidden="true" className="text-[#E9E5D9]/35">
              ·
            </span>
            <span className="text-[11px] text-[#A7B89B]">Show</span>
          </button>
        ) : (
          <div className="relative pointer-events-auto">
            {!isTakeoverBusy && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTucked(true);
                  setBarnabyHovered(false);
                }}
                aria-label="Minimize Barnaby mascot"
                title="Minimize Barnaby"
                className="absolute -top-2 -right-2 z-20 w-6 h-6 rounded-full bg-[#10251F] border border-[#C5A46D]/70 text-[#E9E5D9] text-xs font-bold leading-none flex items-center justify-center hover:bg-[#C5A46D] hover:text-[#10251F] transition-colors shadow"
              >
                ×
              </button>
            )}

            {isTrapped && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRescueBarnaby?.();
                }}
                aria-label="Secret brass cage padlock — click to rescue Barnaby"
                title="Secret Brass Padlock"
                className="absolute -top-3 -right-2 z-30 w-8 h-8 rounded-lg bg-[#C5A46D] border-2 border-[#E9E5D9] text-[#10251F] shadow-[0_0_16px_rgba(197,164,109,0.85)] flex items-center justify-center animate-pulse hover:scale-110 transition-transform cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" fill="#10251F" stroke="#10251F" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  <circle cx="12" cy="16" r="1.4" fill="#C5A46D" stroke="none" />
                </svg>
              </button>
            )}

            <motion.button
              ref={dockRef}
              type="button"
              onClick={() => {
                if (!isSignedIn && !isTakeoverBusy) {
                  setBarnabyHovered((v) => !v);
                }
                speak('poke');
              }}
              whileHover={{ y: -3, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              aria-label={`Barnaby the Security Owl mascot, era ${era}, current mood ${mood}${
                !isSignedIn ? ', hover or click to claim 1500 VIP chips' : ''
              }`}
              className={`perspective-1000 relative overflow-hidden flex flex-col items-center rounded-xl bg-[#19382E] border px-2.5 pt-2.5 pb-1.5 shadow-2xl transition-colors ${
                mood === 'ANNOYED' || mood === 'SCARED'
                  ? 'border-[#C44536]'
                  : mood === 'MISSED YOU'
                    ? 'border-[#C5A46D]'
                    : mood === 'BORED'
                      ? 'border-[#A7B89B]/40'
                      : 'border-[#C5A46D]/55'
              }`}
            >
              {isTrapped && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 flex justify-between px-1.5 border-2 border-[#38BDF8]/80 rounded-xl bg-[#0B172A]/25"
                >
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className="w-1 h-full bg-gradient-to-r from-[#94A3B8] via-[#E2E8F0] to-[#475569] opacity-85"
                    />
                  ))}
                  <span className="absolute inset-x-0 top-1/2 h-1 bg-[#64748B]/85" />
                </div>
              )}
              {/* Mood & Era 3D Spin & Bounce Container */}
              <motion.div
                key={`${era}-${mood}`}
                initial={{ rotateY: -180, scale: 0.78, y: -12 }}
                animate={{ rotateY: 0, scale: 1, y: 0 }}
                transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                className="relative preserve-3d"
              >
                <motion.div
                  animate={head3DPose}
                  transition={{
                    duration: mood === 'SCARED' ? 0.35 : mood === 'HAPPY' ? 4.2 : 0.75,
                    repeat: mood === 'HAPPY' || mood === 'SCARED' ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                  className="relative preserve-3d w-14 h-14 sm:w-16 sm:h-15 flex items-center justify-center"
                >
                  {era === '1999' ? (
                    <svg
                      viewBox="0 0 16 16"
                      shapeRendering="crispEdges"
                      className="w-full h-full"
                      aria-hidden="true"
                    >
                      <rect x="2" y="1" width="2" height="2" fill="#FFFF00" />
                      <rect x="12" y="1" width="2" height="2" fill="#FFFF00" />
                      {ceoUnlocked ? (
                        <>
                          <rect x="5" y="0" width="6" height="2" fill="#FFFF00" />
                          <rect x="4" y="2" width="8" height="1" fill="#C0C0C0" />
                        </>
                      ) : (
                        <rect x="4" y="1" width="8" height="2" fill="#C0C0C0" />
                      )}
                      <rect x="3" y="3" width="10" height="7" fill="#008080" />
                      <rect x="2" y="10" width="12" height="5" fill="#000080" />
                      <rect x="4" y="11" width="8" height="4" fill="#008080" />
                      <rect x="1" y="10" width="2" height="4" fill="#C0C0C0" />
                      <rect x="13" y="10" width="2" height="4" fill="#C0C0C0" />
                      <rect x="4" y="4" width="3" height="3" fill="#FFFFFF" />
                      <rect x="9" y="4" width="3" height="3" fill="#FFFFFF" />
                      {mood === 'BORED' ? (
                        <>
                          <rect x="4" y="4" width="3" height="1" fill="#000000" />
                          <rect x="9" y="4" width="3" height="1" fill="#000000" />
                          <rect x="5" y="6" width="1" height="1" fill="#000000" />
                          <rect x="10" y="6" width="1" height="1" fill="#000000" />
                        </>
                      ) : (
                        <>
                          <rect x="5" y="5" width="1" height="1" fill="#000000" />
                          <rect x="10" y="5" width="1" height="1" fill="#000000" />
                        </>
                      )}
                      <rect x="9" y="4" width="3" height="3" fill="none" stroke="#FFFF00" strokeWidth="0.6" />
                      <rect x="7" y="7" width="2" height="2" fill="#FFFF00" />
                      <rect x="6" y="10" width="4" height="1" fill="#FFFF00" />
                    </svg>
                  ) : era === '2077' ? (
                    <svg viewBox="0 0 88 82" className="w-full h-full overflow-visible" aria-hidden="true">
                      <defs>
                        <pattern id="holo-lines" width="4" height="4" patternUnits="userSpaceOnUse">
                          <line x1="0" y1="0" x2="4" y2="0" stroke="#00F5D4" strokeWidth="1" opacity="0.35" />
                        </pattern>
                      </defs>
                      <path d="M17 44 Q4 52 10 68 Q18 66 22 56 Z" fill="#071226" stroke="#00F5D4" strokeWidth="1.6" />
                      <path d="M71 44 Q84 52 78 68 Q70 66 66 56 Z" fill="#071226" stroke="#00F5D4" strokeWidth="1.6" />
                      <path d="M21 24 L13 7 L32 18 Z" fill="#071226" stroke="#FF2A85" strokeWidth="1.6" />
                      <path d="M67 24 L75 7 L56 18 Z" fill="#071226" stroke="#FF2A85" strokeWidth="1.6" />
                      {ceoUnlocked ? (
                        <g>
                          <path d="M30 16 L33 -3 L55 -3 L58 16 Z" fill="#071226" stroke="#00F5D4" strokeWidth="1.5" />
                          <rect x="31" y="11" width="26" height="4" fill="#FF2A85" />
                          <path d="M21 17 Q44 13 67 17 Q44 21 21 17 Z" fill="#071226" stroke="#00F5D4" strokeWidth="1.4" />
                        </g>
                      ) : (
                        <path d="M26 16 L44 6 L62 16 L58 21 L30 21 Z" fill="#071226" stroke="#00F5D4" strokeWidth="1.5" />
                      )}
                      <ellipse cx="44" cy="54" rx="23" ry="21" fill="#071226" stroke="#00F5D4" strokeWidth="1.5" />
                      <ellipse cx="44" cy="54" rx="22" ry="20" fill="url(#holo-lines)" />
                      <path d="M34 52 L44 62 L54 52" fill="none" stroke="#FF2A85" strokeWidth="1.6" />
                      <circle cx="44" cy="62" r="2.5" fill="#00F5D4" />
                      <ellipse cx="44" cy="34" rx="22" ry="16.5" fill="#091833" stroke="#00F5D4" strokeWidth="1.7" />
                      <circle cx="35" cy="33" r="6" fill="#00F5D4" />
                      <circle cx={35 + pupilOffset.x} cy={33 + pupilOffset.y} r="2.6" fill="#040711" />
                      {/* Cybernetic Neon Laser Visor over Right Eye */}
                      <rect x="44" y="27" width="18" height="11" rx="3" fill="#FF2A85" opacity="0.88" stroke="#9BF6FF" strokeWidth="1.4" />
                      <line x1="47" y1="32.5" x2="59" y2="32.5" stroke="#FFFFFF" strokeWidth="2" />
                      <path d="M40.5 38 L47.5 38 L44 44 Z" fill="#00F5D4" />
                    </svg>
                  ) : (
                    <>
                      {/* Back 3D Layer: Security Owl Wings + Body + Cap (or 2010 Glossy) */}
                      <div
                        style={{ transform: 'translateZ(-8px)' }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <svg viewBox="0 0 88 82" className="w-full h-full overflow-visible" aria-hidden="true">
                          <motion.path
                            d="M17 44 Q4 52 10 68 Q18 66 22 56 Z"
                            fill={era === '2010' ? '#1E4B7A' : '#10251F'}
                            stroke={era === '2010' ? '#7DD3FC' : '#C5A46D'}
                            strokeWidth="1.3"
                            animate={
                              mood === 'MISSED YOU'
                                ? { rotate: [-8, 22, -8] }
                                : mood === 'ANNOYED'
                                  ? { rotate: 12 }
                                  : mood === 'BORED'
                                    ? { rotate: -6, y: 3 }
                                    : { rotate: [-2, 6, -2] }
                            }
                            transition={{
                              duration: mood === 'MISSED YOU' ? 0.55 : 2.6,
                              repeat: mood === 'MISSED YOU' || mood === 'HAPPY' ? Infinity : 0,
                            }}
                            style={{ transformOrigin: '20px 48px' }}
                          />
                          <motion.path
                            d="M71 44 Q84 52 78 68 Q70 66 66 56 Z"
                            fill={era === '2010' ? '#1E4B7A' : '#10251F'}
                            stroke={era === '2010' ? '#7DD3FC' : '#C5A46D'}
                            strokeWidth="1.3"
                            animate={
                              mood === 'MISSED YOU'
                                ? { rotate: [8, -22, 8] }
                                : mood === 'ANNOYED'
                                  ? { rotate: -12 }
                                  : mood === 'BORED'
                                    ? { rotate: 6, y: 3 }
                                    : { rotate: [2, -6, 2] }
                            }
                            transition={{
                              duration: mood === 'MISSED YOU' ? 0.55 : 2.6,
                              repeat: mood === 'MISSED YOU' || mood === 'HAPPY' ? Infinity : 0,
                            }}
                            style={{ transformOrigin: '68px 48px' }}
                          />

                          <path
                            d="M21 24 L13 7 L32 18 Z"
                            fill={era === '2010' ? '#1E4B7A' : '#10251F'}
                            stroke={era === '2010' ? '#7DD3FC' : '#C5A46D'}
                            strokeWidth="1.5"
                          />
                          <path
                            d="M67 24 L75 7 L56 18 Z"
                            fill={era === '2010' ? '#1E4B7A' : '#10251F'}
                            stroke={era === '2010' ? '#7DD3FC' : '#C5A46D'}
                            strokeWidth="1.5"
                          />

                          {ceoUnlocked ? (
                            <g>
                              <path d="M30 16 L33 -3 L55 -3 L58 16 Z" fill="#0D1E19" stroke="#C5A46D" strokeWidth="1.5" />
                              <rect x="31" y="11" width="26" height="4.5" fill="#C5A46D" />
                              <path d="M21 17 Q44 13 67 17 Q44 21 21 17 Z" fill="#0D1E19" stroke="#C5A46D" strokeWidth="1.4" />
                              <polygon points="44,1 45.8,5 50,5.4 46.8,8.2 47.8,12 44,9.8 40.2,12 41.2,8.2 38,5.4 42.2,5" fill="#C5A46D" />
                            </g>
                          ) : (
                            <g>
                              <path
                                d="M27 15 Q44 5 61 15 L58 21 Q44 17 30 21 Z"
                                fill={era === '2010' ? '#0284C7' : '#10251F'}
                                stroke={era === '2010' ? '#E0F2FE' : '#C5A46D'}
                                strokeWidth="1.4"
                              />
                              <path d="M25 20 Q44 15 63 20 Q44 23 25 20 Z" fill={era === '2010' ? '#7DD3FC' : '#C5A46D'} />
                              <circle cx="44" cy="14" r="2.6" fill={era === '2010' ? '#FFFFFF' : '#C5A46D'} />
                            </g>
                          )}

                          <ellipse
                            cx="44"
                            cy="54"
                            rx="23"
                            ry="21"
                            fill={era === '2010' ? '#173C63' : '#10251F'}
                            stroke={era === '2010' ? '#BAE6FD' : '#A7B89B'}
                            strokeWidth="1.3"
                          />
                          <path
                            d="M26 56 Q44 48 62 56 L60 73 Q44 77 28 73 Z"
                            fill={era === '2010' ? '#2563EB' : '#19382E'}
                            stroke={era === '2010' ? '#E0F2FE' : '#C5A46D'}
                            strokeWidth="1.2"
                          />
                          {ceoUnlocked && (
                            <path d="M30 55 L58 70 L53 74 L27 59 Z" fill="#C5A46D" opacity="0.9" />
                          )}
                          <path d="M36 58 Q40 62 44 58 Q48 62 52 58" fill="none" stroke="#A7B89B" strokeWidth="1.1" opacity="0.65" />
                          <path d="M38 64 Q41 67 44 64 Q47 67 50 64" fill="none" stroke="#A7B89B" strokeWidth="1.1" opacity="0.55" />
                          <polygon points="56,57 60,57 60,62 58,64 56,62" fill={ceoUnlocked ? '#E9E5D9' : '#C5A46D'} />
                          <path d="M37 51 L44 54 L37 57 Z" fill="#C5A46D" />
                          <path d="M51 51 L44 54 L51 57 Z" fill="#C5A46D" />
                          <circle cx="44" cy="54" r="2" fill="#E9E5D9" />
                        </svg>
                      </div>

                      {/* Mid 3D Layer: Facial Disc + Live Tracking Eyes */}
                      <div
                        style={{ transform: 'translateZ(6px)' }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <svg viewBox="0 0 88 82" className="w-full h-full overflow-visible" aria-hidden="true">
                          <defs>
                            <linearGradient id="gloss2010" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                              <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.05" />
                              <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
                            </linearGradient>
                          </defs>
                          <ellipse
                            cx="44"
                            cy="34"
                            rx="22"
                            ry="16.5"
                            fill={era === '2010' ? '#1E4E7E' : '#19382E'}
                            stroke={mood === 'ANNOYED' ? '#C44536' : era === '2010' ? '#BAE6FD' : '#C5A46D'}
                            strokeWidth="1.5"
                          />
                          {era === '2010' && (
                            <ellipse cx="44" cy="27" rx="18" ry="8" fill="url(#gloss2010)" />
                          )}

                          {mood === 'BORED' ? (
                            <g>
                              <circle cx="35" cy="33" r="6.5" fill="#E9E5D9" />
                              <circle cx="53" cy="33" r="6.5" fill="#E9E5D9" />
                              <path d="M28 33 A 7 7 0 0 1 42 33 Z" fill="#10251F" />
                              <path d="M46 33 A 7 7 0 0 1 60 33 Z" fill="#10251F" />
                              <circle cx={35 + pupilOffset.x * 0.5} cy={35.5} r="2.2" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x * 0.5} cy={35.5} r="2.2" fill="#10251F" />
                              <line x1="27" y1="27" x2="41" y2="27" stroke="#A7B89B" strokeWidth="2" strokeLinecap="round" />
                              <line x1="47" y1="27" x2="61" y2="27" stroke="#A7B89B" strokeWidth="2" strokeLinecap="round" />
                            </g>
                          ) : mood === 'ANNOYED' ? (
                            <g>
                              <circle cx="35" cy="33" r="6.2" fill="#E9E5D9" />
                              <circle cx="53" cy="33" r="6.2" fill="#E9E5D9" />
                              <circle cx={35 + pupilOffset.x} cy={33.5 + pupilOffset.y} r="2.8" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x} cy={33.5 + pupilOffset.y} r="2.8" fill="#10251F" />
                              <path d="M26 23 L41 30" stroke="#C44536" strokeWidth="2.8" strokeLinecap="round" />
                              <path d="M62 23 L47 30" stroke="#C44536" strokeWidth="2.8" strokeLinecap="round" />
                              <path d="M62 19 L66 23 M66 19 L62 23" stroke="#C44536" strokeWidth="1.5" strokeLinecap="round" />
                            </g>
                          ) : mood === 'MISSED YOU' ? (
                            <g>
                              <circle cx="35" cy="33" r="7" fill="#E9E5D9" />
                              <circle cx="53" cy="33" r="7" fill="#E9E5D9" />
                              <circle cx={35 + pupilOffset.x} cy={32.5 + pupilOffset.y} r="3.4" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x} cy={32.5 + pupilOffset.y} r="3.4" fill="#10251F" />
                              <circle cx={36.5 + pupilOffset.x} cy={31 + pupilOffset.y} r="1.4" fill="#E9E5D9" />
                              <circle cx={54.5 + pupilOffset.x} cy={31 + pupilOffset.y} r="1.4" fill="#E9E5D9" />
                              <path d="M27 24 Q34 20 41 24" fill="none" stroke="#C5A46D" strokeWidth="2" strokeLinecap="round" />
                              <path d="M47 24 Q54 20 61 24" fill="none" stroke="#C5A46D" strokeWidth="2" strokeLinecap="round" />
                            </g>
                          ) : mood === 'NEUTRAL' ? (
                            <g>
                              <circle cx="35" cy="33" r="6.3" fill="#E9E5D9" />
                              <circle cx="53" cy="33" r="6.3" fill="#E9E5D9" />
                              <circle cx={35 + pupilOffset.x} cy={33 + pupilOffset.y} r="2.8" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x} cy={33 + pupilOffset.y} r="2.8" fill="#10251F" />
                              <line x1="27" y1="25" x2="41" y2="25" stroke="#A7B89B" strokeWidth="2.1" strokeLinecap="round" />
                              <path d="M47 25 Q54 22 61 25" fill="none" stroke="#C5A46D" strokeWidth="2.1" strokeLinecap="round" />
                            </g>
                          ) : mood === 'SAD' ? (
                            <g>
                              <circle cx="35" cy="34" r="6.2" fill="#E9E5D9" />
                              <circle cx="53" cy="34" r="6.2" fill="#E9E5D9" />
                              <circle cx={35 + pupilOffset.x * 0.6} cy={36} r="2.7" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x * 0.6} cy={36} r="2.7" fill="#10251F" />
                              <path d="M27 27 L41 23" stroke="#E07A6B" strokeWidth="2.3" strokeLinecap="round" />
                              <path d="M61 27 L47 23" stroke="#E07A6B" strokeWidth="2.3" strokeLinecap="round" />
                              <path d="M29 41 Q27 45 29 47 Q31 45 29 41 Z" fill="#7DD3FC" />
                            </g>
                          ) : mood === 'SCARED' ? (
                            <g>
                              <circle cx="35" cy="33" r="7.8" fill="#FFFFFF" />
                              <circle cx="53" cy="33" r="7.8" fill="#FFFFFF" />
                              <circle cx="35" cy="33" r="1.8" fill="#10251F" />
                              <circle cx="53" cy="33" r="1.8" fill="#10251F" />
                              <path d="M25 24 L31 20 L38 23" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                              <path d="M50 23 L57 20 L63 24" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                              <ellipse cx="62" cy="29" rx="2.3" ry="3.8" fill="#38BDF8" />
                            </g>
                          ) : (
                            <motion.g
                              animate={isBlinking || isTalking ? { scaleY: [1, 0.15, 1] } : { scaleY: 1 }}
                              transition={{ duration: 0.16 }}
                              style={{ transformOrigin: '44px 33px' }}
                            >
                              <circle cx="35" cy="33" r="6.5" fill="#E9E5D9" />
                              <circle cx="53" cy="33" r="6.5" fill="#E9E5D9" />
                              <circle cx={35 + pupilOffset.x} cy={33 + pupilOffset.y} r="3" fill="#10251F" />
                              <circle cx={53 + pupilOffset.x} cy={33 + pupilOffset.y} r="3" fill="#10251F" />
                              <circle cx={36.2 + pupilOffset.x} cy={31.8 + pupilOffset.y} r="1" fill="#E9E5D9" />
                              <circle cx={54.2 + pupilOffset.x} cy={31.8 + pupilOffset.y} r="1" fill="#E9E5D9" />
                              <path d="M27 25 L41 28" stroke="#C5A46D" strokeWidth="2.1" strokeLinecap="round" />
                              <path d="M61 25 L47 28" stroke="#C5A46D" strokeWidth="2.1" strokeLinecap="round" />
                            </motion.g>
                          )}
                        </svg>
                      </div>

                      {/* Front Protruding 3D Layer: Brass Monocle & Beak */}
                      <div
                        style={{ transform: 'translateZ(15px)' }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      >
                        <svg viewBox="0 0 88 82" className="w-full h-full overflow-visible" aria-hidden="true">
                          <g
                            transform={
                              mood === 'BORED'
                                ? 'translate(1, 3) rotate(8 53 33)'
                                : mood === 'ANNOYED'
                                  ? 'translate(0, -1) rotate(-10 53 33)'
                                  : undefined
                            }
                          >
                            <circle
                              cx="53"
                              cy="33"
                              r="8.2"
                              fill={era === '2010' ? 'rgba(255,255,255,0.22)' : 'none'}
                              stroke={era === '2010' ? '#E0F2FE' : '#C5A46D'}
                              strokeWidth="1.9"
                            />
                            <path d="M60.5 37 Q63 47 59 56" fill="none" stroke="#C5A46D" strokeWidth="1" strokeDasharray="2 2" />
                          </g>

                          <motion.path
                            d="M40.5 37 L47.5 37 L44 43 Z"
                            fill="#C5A46D"
                            animate={isTalking ? { scaleY: [1, 1.38, 1] } : { scaleY: 1 }}
                            transition={{ duration: 0.22, repeat: isTalking ? 2 : 0 }}
                            style={{ transformOrigin: '44px 37px' }}
                          />
                        </svg>
                      </div>
                    </>
                  )}

                  {mood === 'MISSED YOU' && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scale: 0, y: 6, opacity: 0 }}
                      animate={{ scale: [0.9, 1.2, 1], y: [-2, -10, -4], opacity: 1 }}
                      transition={{ duration: 1.1, repeat: Infinity, repeatType: 'reverse' }}
                      className="absolute -right-2 -top-1 text-sm text-[#C5A46D] drop-shadow"
                    >
                      ♥
                    </motion.span>
                  )}
                </motion.div>
              </motion.div>

              {/* Name + Live Mood Label */}
              <div className="mt-1 flex items-center gap-1.5 text-[11px] leading-tight whitespace-nowrap">
                <span className="font-semibold text-[#E9E5D9]">
                  {era === '2077'
                    ? 'CYBER-BARNABY'
                    : era === '1999'
                      ? 'PIXEL-BARNABY'
                      : ceoUnlocked
                        ? 'CEO Barnaby'
                        : 'Barnaby'}
                </span>
                <span aria-hidden="true" className="text-[#E9E5D9]/35">
                  ·
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={mood}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.18 }}
                    className={`font-mono text-[10px] font-semibold tracking-wide ${
                      mood === 'ANNOYED' || mood === 'SAD' || mood === 'SCARED'
                        ? 'text-[#E07A6B]'
                        : mood === 'MISSED YOU'
                          ? 'text-[#C5A46D]'
                          : mood === 'BORED' || mood === 'NEUTRAL'
                            ? 'text-[#A7B89B]'
                            : 'text-[#C5A46D]'
                    }`}
                  >
                    {mood}
                  </motion.span>
                </AnimatePresence>
              </div>
              {ceoUnlocked && (
                <span className="font-mono text-[9px] text-[#C5A46D] tracking-wide whitespace-nowrap">
                  Employee of the Month
                </span>
              )}
            </motion.button>
          </div>
        )}

        {/* Speech Bubble: Either Barnaby's VIP 1,500 Hover Offer OR Live Mood/Era Comment */}
        {!isCompactDock && (
          <AnimatePresence mode="wait">
            {showVipHoverBubble ? (
              <motion.div
                key="barnaby-vip-hover"
                initial={{ opacity: 0, x: -8, y: 4, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto relative max-w-[250px] sm:max-w-[275px] rounded-xl bg-[#19382E] border border-[#C5A46D] px-3.5 py-3 text-xs leading-snug text-[#E9E5D9] shadow-2xl mb-2 space-y-2.5"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-1.5 bottom-4 w-3 h-3 rotate-45 bg-[#19382E] border-l border-b border-[#C5A46D]"
                />
                <p className="relative z-10">
                  Hoo—skip the standard 1,000-chip line. Sign up with the Pit Boss for{' '}
                  <strong className="text-[#C5A46D]">1,500 starting chips</strong>.
                </p>
                <button
                  type="button"
                  onClick={onOpenBarnabySignup}
                  className="relative z-10 w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#C5A46D] text-[#10251F] text-xs font-semibold hover:bg-[#d1b37f] transition-colors whitespace-nowrap"
                >
                  Claim 1,500 Chips via Barnaby
                </button>
              </motion.div>
            ) : (
              bubbleText && (
                <motion.div
                  key={bubbleText}
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, x: -8, y: 4, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setBubbleText(null)}
                  className="pointer-events-auto cursor-pointer relative max-w-[235px] sm:max-w-xs rounded-xl bg-[#19382E] border border-[#C5A46D]/60 px-3.5 py-2.5 text-xs sm:text-[13px] leading-snug text-[#E9E5D9] shadow-2xl mb-2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-1.5 bottom-3 w-3 h-3 rotate-45 bg-[#19382E] border-l border-b border-[#C5A46D]/60"
                  />
                  <p className="relative z-10">{bubbleText}</p>
                </motion.div>
              )
            )}
          </AnimatePresence>
        )}
      </div>
    </>
  );
}

