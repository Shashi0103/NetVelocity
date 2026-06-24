'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { HistoryEntry } from '@/types';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryPanel({
  history,
  onDeleteEntry,
  onClearAll,
}: HistoryPanelProps) {
  if (history.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 1 }}
      className="w-full max-w-2xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest">
          Test History
        </h3>
        {history.length > 1 && (
          <button
            onClick={onClearAll}
            className="text-xs text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-2">
        {/* Header */}
        <div
          className="grid gap-2 px-3 pb-1"
          style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr auto' }}
        >
          {['Date', 'Download', 'Upload', 'Ping', ''].map((h) => (
            <span
              key={h}
              className="text-xs font-semibold text-gray-400 dark:text-slate-600 uppercase tracking-wider"
            >
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        <AnimatePresence>
          {history.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10, height: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className="history-row"
              style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr auto' }}
            >
              <span className="text-xs text-gray-500 dark:text-slate-400 truncate">
                {entry.date}
              </span>
              <span className="text-sm font-semibold text-[#0066FF] dark:text-blue-400 tabular">
                {entry.downloadSpeed >= 100
                  ? Math.round(entry.downloadSpeed)
                  : entry.downloadSpeed.toFixed(1)}{' '}
                <span className="text-xs font-normal text-gray-400">Mbps</span>
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300 tabular">
                {entry.uploadSpeed >= 100
                  ? Math.round(entry.uploadSpeed)
                  : entry.uploadSpeed.toFixed(1)}{' '}
                <span className="text-xs font-normal text-gray-400">Mbps</span>
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300 tabular">
                {entry.ping}{' '}
                <span className="text-xs font-normal text-gray-400">ms</span>
              </span>
              <button
                onClick={() => onDeleteEntry(entry.id)}
                className="p-1.5 rounded-lg text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                aria-label="Delete entry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
