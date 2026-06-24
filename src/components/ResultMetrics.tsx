'use client';

import { motion } from 'framer-motion';
import type { TestResult } from '@/types';

interface ResultMetricsProps {
  result: TestResult;
}

interface MetricItemProps {
  label: string;
  value: string | number;
  unit: string;
  delay?: number;
}

function MetricItem({ label, value, unit, delay = 0 }: MetricItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
      className="result-item"
    >
      <span className="result-label">{label}</span>
      <div className="flex items-baseline gap-1">
        <span className="result-value tabular">{value}</span>
        <span className="result-unit">{unit}</span>
      </div>
    </motion.div>
  );
}

export function ResultMetrics({ result }: ResultMetricsProps) {
  const { uploadSpeed, ping, jitter, packetLoss } = result;

  // Format upload speed
  const uploadDisplay = uploadSpeed >= 100
    ? Math.round(uploadSpeed).toString()
    : uploadSpeed >= 10
    ? Math.round(uploadSpeed).toString()
    : uploadSpeed.toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-lg"
    >
      {/* Divider */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full h-px bg-gray-100 dark:bg-slate-800 mb-8"
      />

      {/* Metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
        <MetricItem
          label="Upload"
          value={uploadDisplay}
          unit="Mbps"
          delay={0.1}
        />
        <MetricItem
          label="Latency"
          value={ping}
          unit="ms"
          delay={0.2}
        />
        <MetricItem
          label="Jitter"
          value={jitter}
          unit="ms"
          delay={0.3}
        />
        <MetricItem
          label="Packet Loss"
          value={packetLoss}
          unit="%"
          delay={0.4}
        />
      </div>
    </motion.div>
  );
}
