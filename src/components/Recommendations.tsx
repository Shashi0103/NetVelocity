'use client';

import { motion } from 'framer-motion';
import { ALL_RECOMMENDATIONS } from '@/constants';

interface RecommendationsProps {
  downloadSpeed: number;
}

export function Recommendations({ downloadSpeed }: RecommendationsProps) {
  const supported = ALL_RECOMMENDATIONS.filter(
    (r) => downloadSpeed >= r.minSpeed
  );
  const unsupported = ALL_RECOMMENDATIONS.filter(
    (r) => downloadSpeed < r.minSpeed
  );

  // Show max 8 supported + 4 unsupported
  const displaySupported = supported.slice(-8);
  const displayUnsupported = unsupported.slice(0, 4);
  const display = [...displaySupported, ...displayUnsupported];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="w-full max-w-2xl"
    >
      <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-4 text-center">
        What can you do with this speed?
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {display.map((rec, i) => {
          const isSupported = downloadSpeed >= rec.minSpeed;
          return (
            <motion.div
              key={rec.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * i + 0.6, duration: 0.3 }}
              className={`rec-chip ${isSupported ? 'supported' : ''}`}
            >
              <span
                className={
                  isSupported
                    ? 'text-base'
                    : 'text-base grayscale opacity-40'
                }
              >
                {rec.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div
                  className={`text-xs font-medium truncate ${
                    isSupported
                      ? 'text-gray-700 dark:text-slate-200'
                      : 'text-gray-400 dark:text-slate-600'
                  }`}
                >
                  {rec.label}
                </div>
                {isSupported && (
                  <div className="w-full h-0.5 bg-emerald-500/20 rounded-full mt-1">
                    <div className="h-full bg-emerald-500 rounded-full w-full" />
                  </div>
                )}
              </div>
              <span
                className={`text-sm flex-shrink-0 ${
                  isSupported ? 'text-emerald-500' : 'text-gray-300 dark:text-slate-700'
                }`}
              >
                {isSupported ? '✓' : '✗'}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
