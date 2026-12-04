import { motion, AnimatePresence } from 'motion/react';

export type TakeoverStage = 'IDLE' | 'BREAKING' | 'CAPTURED' | 'REVERSING';

interface HostileTakeoverOverlayProps {
  stage: TakeoverStage;
}

export function HostileTakeoverOverlay({ stage }: HostileTakeoverOverlayProps) {
  const showCracks = stage === 'BREAKING' || stage === 'CAPTURED' || stage === 'REVERSING';

  return (
    <>
      <AnimatePresence>
        {showCracks && (
          <motion.div
            key="takeover-cracks"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'REVERSING' ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: stage === 'REVERSING' ? 1.8 : 0.6 }}
            className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="w-full h-full opacity-75"
            >
              <motion.path
                d="M 120 0 L 185 170 L 145 290 L 260 440 L 210 620 L 310 900"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: stage === 'REVERSING' ? 0 : 1 }}
                transition={{ duration: 2.6, ease: 'easeInOut' }}
              />
              <motion.path
                d="M 185 170 L 340 230 L 420 190"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: stage === 'REVERSING' ? 0 : 1 }}
                transition={{ duration: 2.2, delay: 0.4 }}
              />
              <motion.path
                d="M 1280 0 L 1190 210 L 1250 380 L 1110 560 L 1170 760 L 1060 900"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: stage === 'REVERSING' ? 0 : 1 }}
                transition={{ duration: 2.8, delay: 0.2, ease: 'easeInOut' }}
              />
              <motion.path
                d="M 1190 210 L 980 280 L 910 245"
                fill="none"
                stroke="#EF4444"
                strokeWidth="2"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: stage === 'REVERSING' ? 0 : 1 }}
                transition={{ duration: 2.1, delay: 0.6 }}
              />
              <motion.path
                d="M 640 0 L 690 190 L 620 340 L 740 510"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="1.8"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: stage === 'REVERSING' ? 0 : 1 }}
                transition={{ duration: 3, delay: 0.3 }}
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(stage === 'CAPTURED' || stage === 'REVERSING') && (
          <motion.div
            key="rival-takeover-panel"
            initial={{ opacity: 0, y: -60, scale: 0.92 }}
            animate={
              stage === 'REVERSING'
                ? { opacity: 0, y: -140, scale: 0.85, rotate: -6 }
                : { opacity: 1, y: 0, scale: 1, rotate: 0 }
            }
            exit={{ opacity: 0, y: -120 }}
            transition={{ duration: stage === 'REVERSING' ? 1.2 : 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-14 sm:top-20 z-[35] flex justify-center px-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#0B172A] border-2 border-[#38BDF8] shadow-[0_28px_70px_rgba(2,6,23,0.85)] p-6 sm:p-8 text-[#F8FAFC]">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="shrink-0 w-24 h-24 rounded-2xl bg-[#13294B] border-2 border-[#F59E0B] flex items-center justify-center shadow-lg">
                  <motion.svg
                    viewBox="0 0 90 90"
                    className="w-20 h-20 overflow-visible"
                    animate={
                      stage === 'REVERSING'
                        ? { rotate: [-12, 14, -12], y: [0, -8, 0] }
                        : { y: [0, -4, 0] }
                    }
                    transition={{ duration: stage === 'REVERSING' ? 0.35 : 2.2, repeat: Infinity }}
                    aria-hidden="true"
                  >
                    <polygon
                      points="26,20 34,7 45,16 56,7 64,20"
                      fill="#F59E0B"
                      stroke="#FDE68A"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="20"
                      y="20"
                      width="50"
                      height="50"
                      rx="11"
                      fill="#1E3A8A"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                    />
                    <rect x="27" y="32" width="36" height="14" rx="5" fill="#0F172A" />
                    {stage === 'REVERSING' ? (
                      <>
                        <path d="M33 36 L40 42 M40 36 L33 42" stroke="#EF4444" strokeWidth="2.4" />
                        <path d="M50 36 L57 42 M57 36 L50 42" stroke="#EF4444" strokeWidth="2.4" />
                      </>
                    ) : (
                      <>
                        <circle cx="37" cy="39" r="3.2" fill="#38BDF8" />
                        <circle cx="53" cy="39" r="3.2" fill="#38BDF8" />
                      </>
                    )}
                    <path
                      d={stage === 'REVERSING' ? 'M34 59 Q45 52 56 59' : 'M33 55 Q45 63 57 55'}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                </div>

                <div className="space-y-2.5 text-center sm:text-left">
                  <p className="font-mono text-xs tracking-wider text-[#38BDF8] font-semibold">
                    NEON VAULT CORP · CHIPPY-9000 EXECUTIVE OVERRIDE
                  </p>
                  <h2 className="font-sans text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                    {stage === 'REVERSING'
                      ? 'Wait—Stop Rewinding!'
                      : '“Don’t worry, we fixed it.”'}
                  </h2>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    {stage === 'REVERSING'
                      ? 'Hey! Who unlocked the velvet cage?! My cobalt styling is flying backwards!'
                      : 'We retired The Velvet Hall’s slow, monocle-polishing night owl and upgraded everything to cold, ruthless Neon Vault Cobalt™. No owls. No whimsy. Just spreadsheets.'}
                  </p>
                </div>
              </div>

              {stage === 'CAPTURED' && (
                <div className="mt-6 pt-4 border-t border-[#38BDF8]/25 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#13294B] border border-[#38BDF8]/30">
                    <p className="font-semibold text-[#38BDF8]">Owl Downtime</p>
                    <p className="text-[#CBD5E1] mt-1">
                      Barnaby spent 15 seconds blinking. Replaced with 24/7 LED glare.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#13294B] border border-[#38BDF8]/30">
                    <p className="font-semibold text-[#38BDF8]">Zero Personality</p>
                    <p className="text-[#CBD5E1] mt-1">
                      Buttons no longer run away. Fun has been audited and removed.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#13294B] border border-[#F59E0B]/40">
                    <p className="font-semibold text-[#F59E0B]">Mascot Status</p>
                    <p className="text-[#CBD5E1] mt-1">
                      Confined in bottom-left cage. Listen closely if he whispers.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
