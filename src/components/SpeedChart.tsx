'use client';

import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { SpeedSample } from '@/types';

interface SpeedChartProps {
  downloadSamples: SpeedSample[];
  uploadSamples: SpeedSample[];
}

interface ChartDataPoint {
  time: number;
  download?: number;
  upload?: number;
}

// Custom tooltip
function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }> }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 shadow-xl p-3 text-xs">
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: p.color }}
          />
          <span className="text-gray-500 dark:text-slate-400 capitalize">
            {p.name}:
          </span>
          <span className="font-semibold text-gray-800 dark:text-slate-200">
            {p.value.toFixed(1)} Mbps
          </span>
        </div>
      ))}
    </div>
  );
}

export function SpeedChart({ downloadSamples, uploadSamples }: SpeedChartProps) {
  if (downloadSamples.length < 3 && uploadSamples.length < 3) return null;

  // Merge samples into a time series
  const startTime =
    downloadSamples[0]?.timestamp || uploadSamples[0]?.timestamp || Date.now();

  const downloadData: ChartDataPoint[] = downloadSamples.map((s) => ({
    time: Math.round((s.timestamp - startTime) / 1000),
    download: Math.max(0, Math.round(s.speed * 10) / 10),
  }));

  const uploadData: ChartDataPoint[] = uploadSamples.map((s) => ({
    time: Math.round((s.timestamp - startTime) / 1000),
    upload: Math.max(0, Math.round(s.speed * 10) / 10),
  }));

  // Merge by time
  const timeMap = new Map<number, ChartDataPoint>();
  downloadData.forEach((d) => {
    timeMap.set(d.time, { ...timeMap.get(d.time), ...d });
  });
  uploadData.forEach((u) => {
    timeMap.set(u.time, { ...timeMap.get(u.time), ...u });
  });

  const chartData = Array.from(timeMap.values()).sort((a, b) => a.time - b.time);

  if (chartData.length < 3) return null;

  const maxVal = Math.max(
    ...chartData.map((d) => Math.max(d.download || 0, d.upload || 0))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.7 }}
      className="w-full max-w-2xl"
    >
      <h3 className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-4 text-center">
        Speed Over Time
      </h3>
      <div className="h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 4, right: 4, left: -20, bottom: 4 }}
          >
            <defs>
              <linearGradient id="downloadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0066FF" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#0066FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" strokeOpacity={0.5} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}s`}
            />
            <YAxis
              domain={[0, Math.ceil(maxVal * 1.1)]}
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            {downloadSamples.length > 0 && (
              <Area
                type="monotone"
                dataKey="download"
                name="download"
                stroke="#0066FF"
                strokeWidth={2}
                fill="url(#downloadGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#0066FF' }}
              />
            )}
            {uploadSamples.length > 0 && (
              <Area
                type="monotone"
                dataKey="upload"
                name="upload"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#uploadGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#10B981' }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-2">
        {downloadSamples.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-blue-500 rounded-full" />
            <span className="text-xs text-gray-400 dark:text-slate-500">Download</span>
          </div>
        )}
        {uploadSamples.length > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-emerald-500 rounded-full" />
            <span className="text-xs text-gray-400 dark:text-slate-500">Upload</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
