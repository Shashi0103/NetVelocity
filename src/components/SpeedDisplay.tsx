'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { getSpeedUnit } from '@/utils';
import type { TestPhase } from '@/types';

interface SpeedDisplayProps {
  speed: number;
  phase: TestPhase;
}

// Smoothly animate a number value toward a target using requestAnimationFrame
function useAnimatedValue(target: number, phase: TestPhase) {
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset to 0 when idle, connecting, or starting upload to prevent previous phase countdown
    if (phase === 'idle' || phase === 'connecting' || phase === 'upload') {
      currentRef.current = 0;
      setDisplay(0);
    }
  }, [phase]);

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const animate = () => {
      const current = currentRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.05) {
        currentRef.current = target;
        setDisplay(target);
        return;
      }

      // Determine lerp step size based on phase and direction
      let factor = 0.18; // default fast convergence (for idle/done/latency)

      if (phase === 'download' || phase === 'upload') {
        if (diff > 0) {
          // Climbing: follow smooth gradual ramp-up target closely
          factor = 0.08; 
        } else {
          // Falling: follow downward movement slowly
          factor = 0.04;
        }
      }

      const step = diff * factor;
      currentRef.current = current + step;
      setDisplay(currentRef.current);
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, phase]);

  return display;
}

function formatValue(speed: number, phase: TestPhase): string {
  if (phase === 'idle') return '0';

  if (speed === 0) return '0';

  const unit = getSpeedUnit(speed);
  if (unit === 'Kbps') {
    const kbps = speed * 1000;
    return kbps < 10 ? kbps.toFixed(1) : Math.round(kbps).toString();
  }
  if (unit === 'Gbps') {
    return (speed / 1000).toFixed(2);
  }
  // Mbps
  if (speed >= 100) return Math.round(speed).toString();
  if (speed >= 10) return speed.toFixed(1);
  return speed.toFixed(2);
}

const UNIT_TRANSITION = { duration: 0.25, ease: [0.4, 0, 0.2, 1] as const };

export function SpeedDisplay({ speed, phase }: SpeedDisplayProps) {
  const animatedSpeed = useAnimatedValue(speed, phase);
  const unit = getSpeedUnit(speed);
  const displayStr = formatValue(animatedSpeed, phase);

  // Responsive font size based on digit length
  const digits = displayStr.replace(/[^0-9]/g, '').length;
  const sizeClass =
    digits >= 4
      ? 'text-[5.5rem] sm:text-[7rem] md:text-[9rem] lg:text-[11rem] xl:text-[13rem]'
      : digits === 3
      ? 'text-[7rem] sm:text-[9rem] md:text-[11rem] lg:text-[13rem] xl:text-[15rem]'
      : 'text-[9rem] sm:text-[12rem] md:text-[14rem] lg:text-[17rem] xl:text-[19rem]';

  const isIdle = phase === 'idle';
  const isNoSpeed = isIdle || ((phase === 'connecting' || phase === 'latency' || phase === 'analyzing') && speed === 0);
  const isDone = phase === 'done';
  const isTesting = !isIdle && !isDone;

  return (
    <div className="flex flex-col items-center select-none">
      {/* Big speed number */}
      <div
        className={[
          'speed-number leading-none tabular transition-colors duration-300',
          sizeClass,
          isNoSpeed ? 'text-gray-200 dark:text-slate-800' : 'text-[#0066FF] dark:text-blue-400',
        ].join(' ')}
        aria-live="polite"
        aria-label={`${Math.round(speed)} ${unit}`}
      >
        {displayStr}
      </div>

      {/* Unit */}
      <AnimatePresence mode="wait">
        <motion.div
          key={unit + isIdle}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={UNIT_TRANSITION}
          className={[
            'mt-1 text-xl sm:text-2xl md:text-3xl font-semibold tracking-[0.2em] uppercase',
            isIdle
              ? 'text-gray-300 dark:text-slate-700'
              : 'text-gray-400 dark:text-slate-500',
          ].join(' ')}
        >
          {unit}
        </motion.div>
      </AnimatePresence>

      {/* Status label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mt-6 min-h-[44px] flex items-center justify-center"
        >
          {isIdle && (
            <span className="text-sm text-gray-400 dark:text-slate-500 tracking-wide">
              Click below to start the test
            </span>
          )}
          {isTesting && <LiveStatusLabel phase={phase} />}
          {isDone && (
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-200 bg-blue-50/50 text-[#0066FF] dark:border-blue-900/30 dark:bg-blue-950/20 dark:text-blue-400 text-xs sm:text-sm font-semibold tracking-wider uppercase">
              Download Speed
            </span>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const PHASE_LABELS: Partial<Record<TestPhase, string>> = {
  connecting: 'Connecting to server',
  download:   'Measuring download speed',
  upload:     'Measuring upload speed',
  latency:    'Measuring latency',
  analyzing:  'Analyzing your connection',
};

function LiveStatusLabel({ phase }: { phase: TestPhase }) {
  const label = PHASE_LABELS[phase] ?? '';
  
  // High-visibility, premium color configurations for pulsing lights
  const config = (() => {
    switch (phase) {
      case 'connecting':
        return {
          dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
          ping: 'bg-amber-400',
          badge: 'border-amber-200/50 bg-amber-50/40 text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/10 dark:text-amber-400',
        };
      case 'download':
        return {
          dot: 'bg-[#0066FF] shadow-[0_0_10px_rgba(0,102,255,0.6)]',
          ping: 'bg-blue-400',
          badge: 'border-blue-200/50 bg-blue-50/40 text-[#0066FF] dark:border-blue-900/30 dark:bg-blue-950/10 dark:text-blue-400',
        };
      case 'upload':
        return {
          dot: 'bg-indigo-600 shadow-[0_0_10px_rgba(99,102,241,0.6)]',
          ping: 'bg-indigo-400',
          badge: 'border-indigo-200/50 bg-indigo-50/40 text-indigo-700 dark:border-indigo-900/30 dark:bg-indigo-950/10 dark:text-indigo-400',
        };
      case 'latency':
        return {
          dot: 'bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.6)]',
          ping: 'bg-teal-400',
          badge: 'border-teal-200/50 bg-teal-50/40 text-teal-700 dark:border-teal-900/30 dark:bg-teal-950/10 dark:text-teal-400',
        };
      case 'analyzing':
        return {
          dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
          ping: 'bg-emerald-400',
          badge: 'border-emerald-200/50 bg-emerald-50/40 text-emerald-700 dark:border-emerald-900/30 dark:bg-emerald-950/10 dark:text-emerald-400',
        };
      default:
        return {
          dot: 'bg-gray-400',
          ping: 'bg-gray-300',
          badge: 'border-gray-200 bg-gray-50 text-gray-600',
        };
    }
  })();

  return (
    <span className={`inline-flex items-center gap-2.5 px-4.5 py-1.5 rounded-full border text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 ${config.badge}`}>
      {/* Blinking indicator light */}
      <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.ping} opacity-75`}
        />
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${config.dot}`} />
      </span>
      <span>{label}</span>
    </span>
  );
}
