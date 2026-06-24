'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { TestPhase } from '@/types';

interface TestProgressProps {
  phase: TestPhase;
  progress: number;
}

// Maps each phase to a progress range so the bar always moves forward
const PHASE_PROGRESS: Record<TestPhase, number> = {
  idle:       0,
  connecting: 8,
  download:   55,
  upload:     82,
  latency:    92,
  analyzing:  97,
  done:       100,
};

export function TestProgress({ phase, progress }: TestProgressProps) {
  if (phase === 'idle' || phase === 'done') return null;

  // Use a smooth phase-capped progress value — never goes backwards
  const cappedProgress = Math.min(progress, PHASE_PROGRESS[phase] + 3);

  return (
    <AnimatePresence>
      <motion.div
        key="progress-bar"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        // Thin bar fixed at very bottom of viewport
        className="fixed bottom-0 left-0 right-0 z-50 h-[3px] bg-gray-100 dark:bg-slate-900"
      >
        <motion.div
          className="h-full rounded-r-full"
          style={{
            background: 'linear-gradient(90deg, #3385FF 0%, #0066FF 100%)',
            width: `${cappedProgress}%`,
          }}
          initial={{ width: '5%' }}
          animate={{ width: `${cappedProgress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
