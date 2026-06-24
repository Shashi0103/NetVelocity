'use client';

import { motion } from 'framer-motion';
import { getNetworkQuality, getQualityBadgeClass } from '@/utils';

interface QualityBadgeProps {
  downloadSpeed: number;
}

const RATING_ICONS: Record<string, string> = {
  excellent: '🚀',
  good: '✅',
  fair: '🔶',
  poor: '⚠️',
};

export function QualityBadge({ downloadSpeed }: QualityBadgeProps) {
  const quality = getNetworkQuality(downloadSpeed);
  const badgeClass = getQualityBadgeClass(quality.rating);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 20,
        delay: 0.2,
      }}
      className="flex flex-col items-center gap-3"
    >
      {/* Badge */}
      <div className={`quality-badge ${badgeClass}`}>
        <span>{RATING_ICONS[quality.rating]}</span>
        <span>{quality.label}</span>
      </div>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-sm text-gray-500 dark:text-slate-400 text-center max-w-sm leading-relaxed"
      >
        {quality.description}
      </motion.p>
    </motion.div>
  );
}
