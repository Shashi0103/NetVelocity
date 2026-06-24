'use client';

import { motion } from 'framer-motion';
import { MapPin, Wifi, Globe } from 'lucide-react';
import type { ISPInfo } from '@/types';

interface ISPInfoCardProps {
  ispInfo: ISPInfo | null;
  isLoading?: boolean;
}

export function ISPInfoCard({ ispInfo, isLoading }: ISPInfoCardProps) {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full max-w-lg"
      >
        <div className="rounded-2xl border border-gray-100 dark:border-slate-800 p-5 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full bg-gray-100 dark:bg-slate-700 animate-pulse" />
              <div className="flex-1 h-4 rounded bg-gray-100 dark:bg-slate-700 animate-pulse" />
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (!ispInfo) return null;

  const locationStr = [ispInfo.city, ispInfo.region, ispInfo.country]
    .filter(Boolean)
    .join(', ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="w-full max-w-lg"
    >
      <div className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 p-5">
        <div className="space-y-3">
          {/* ISP */}
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mt-0.5">
              <Wifi className="w-3.5 h-3.5 text-blue-500" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
                Provider
              </div>
              <div className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate">
                {ispInfo.isp || 'Unknown'}
              </div>
            </div>
          </div>

          {/* IP + ASN */}
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mt-0.5">
              <Globe className="w-3.5 h-3.5 text-blue-500" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
                IP Address
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-800 dark:text-slate-200 font-mono">
                  {ispInfo.ip}
                </span>
                {ispInfo.asn && ispInfo.asn !== 'Unknown' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium">
                    {ispInfo.asn}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          {locationStr && (
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
                  Location
                </div>
                <div className="text-sm font-medium text-gray-800 dark:text-slate-200">
                  {locationStr}
                  {ispInfo.countryCode && (
                    <span className="ml-2 text-base">
                      {getFlagEmoji(ispInfo.countryCode)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '';
  const codePoints = [...countryCode.toUpperCase()].map(
    (c) => 127397 + c.charCodeAt(0)
  );
  return String.fromCodePoint(...codePoints);
}
