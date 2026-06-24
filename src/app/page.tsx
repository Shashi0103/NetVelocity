'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSpeedTest } from '@/hooks/useSpeedTest';
import { SpeedDisplay } from '@/components/SpeedDisplay';
import { TestProgress } from '@/components/TestProgress';
import { ResultMetrics } from '@/components/ResultMetrics';
import { ISPInfoCard } from '@/components/ISPInfo';
import { QualityBadge } from '@/components/QualityBadge';
import { Recommendations } from '@/components/Recommendations';
import { AdvancedDetails } from '@/components/AdvancedDetails';
import { HistoryPanel } from '@/components/HistoryPanel';
import { SpeedChart } from '@/components/SpeedChart';
import { ActionButtons } from '@/components/ActionButtons';
import { ThemeToggle } from '@/components/ThemeToggle';
import { APP_NAME } from '@/constants';
import { useSpeedTestStore } from '@/store/speedTestStore';

export default function Home() {
  const {
    phase,
    liveDownloadSpeed,
    liveUploadSpeed,
    progress,
    result,
    ispInfo,
    downloadSamples,
    uploadSamples,
    isDarkMode,
    showAdvanced,
    isLoadingISP,
    error,
    history,
    startTest,
    stopTest,
    toggleDarkMode,
    toggleAdvanced,
    resetTest,
    clearHistory,
    deleteHistoryEntry,
    loadHistory,
  } = useSpeedTest();

  const setDarkMode = useSpeedTestStore((s) => s.setDarkMode);

  // Load history and detect saved theme on mount
  useEffect(() => {
    loadHistory();
    // Sync dark mode state from DOM (set by ThemeScript)
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, [loadHistory, setDarkMode]);

  const isRunning = phase !== 'idle' && phase !== 'done';

  // Which speed number to show in the big hero display per phase
  const heroSpeed = (() => {
    if (phase === 'done' && result) return result.downloadSpeed;
    if (phase === 'download') return liveDownloadSpeed;
    if (phase === 'upload') return liveUploadSpeed;
    // connecting / latency / analyzing: show 0 (no number yet)
    return 0;
  })();

  const handleRetest = () => {
    resetTest();
    setTimeout(() => startTest(), 100);
  };

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--background)' }}>
      {/* ─── Header ─── */}
      <header className="flex items-center justify-between px-6 py-5 flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-200 dark:shadow-blue-900/40">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
                fill="white"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span
            className="text-base font-bold tracking-tight"
            style={{
              fontFamily: 'Space Grotesk, Inter, sans-serif',
              color: 'var(--text)',
            }}
          >
            {APP_NAME}
          </span>
        </div>

        {/* Theme toggle */}
        <ThemeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-8 gap-8 sm:gap-10">
        {/* ── Speed Hero ── */}
        <section className="flex flex-col items-center gap-6 sm:gap-8">
          {/* Giant speed display */}
          <SpeedDisplay
            speed={heroSpeed}
            phase={phase}
          />

          {/* Progress (shown during test) */}
          <AnimatePresence mode="wait">
            {isRunning && (
              <motion.div
                key="progress"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <TestProgress phase={phase} progress={progress} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 max-w-sm text-center"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action buttons */}
          <ActionButtons
            result={result}
            onRetest={phase === 'idle' ? startTest : handleRetest}
            isTestRunning={isRunning}
            onStop={stopTest}
          />
        </section>

        {/* ── Results (shown after test) ── */}
        <AnimatePresence>
          {phase === 'done' && result && (
            <motion.section
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center gap-8 sm:gap-10"
            >
              {/* Metrics row */}
              <ResultMetrics result={result} />

              {/* Quality badge */}
              <QualityBadge downloadSpeed={result.downloadSpeed} />

              {/* ISP info */}
              <ISPInfoCard
                ispInfo={ispInfo}
                isLoading={isLoadingISP}
              />

              {/* Speed chart */}
              <SpeedChart
                downloadSamples={downloadSamples}
                uploadSamples={uploadSamples}
              />

              {/* Recommendations */}
              <Recommendations downloadSpeed={result.downloadSpeed} />

              {/* Advanced details */}
              <AdvancedDetails
                result={result}
                isOpen={showAdvanced}
                onToggle={toggleAdvanced}
              />
            </motion.section>
          )}
        </AnimatePresence>

        {/* ── History (always shown if available) ── */}
        <AnimatePresence>
          {history.length > 0 && (
            <motion.section
              key="history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex justify-center"
            >
              <HistoryPanel
                history={history}
                onDeleteEntry={deleteHistoryEntry}
                onClearAll={clearHistory}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* ─── Footer ─── */}
      <footer className="py-5 px-6 flex-shrink-0 text-center relative">
        <p className="text-xs text-gray-300 dark:text-slate-600">
          {APP_NAME} — Precision internet speed testing
        </p>

        {/* Floating Footer Attribution */}
        <div className="fixed bottom-4 right-4 z-40 text-[10px] sm:text-xs font-medium text-gray-400 dark:text-slate-500 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-100 dark:border-slate-900/50 shadow-sm select-none flex items-center gap-0.5">
          <span>Made with</span>
          <motion.span
            animate={{ scale: [1, 1.25, 1.05, 1.25, 1] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
              times: [0, 0.15, 0.3, 0.45, 1]
            }}
            className="inline-block text-red-500 mx-0.5"
          >
            ❤️
          </motion.span>
          <span>by</span>
          <span className="font-semibold text-gray-600 dark:text-slate-300 ml-1">Shashi Kumar Sahu</span>
        </div>
      </footer>
    </div>
  );
}
