'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { TestResult } from '@/types';

interface AdvancedDetailsProps {
  result: TestResult;
  isOpen: boolean;
  onToggle: () => void;
}

interface DetailRowProps {
  label: string;
  value: string | number;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-slate-800 last:border-0">
      <span className="text-xs font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm font-medium text-gray-700 dark:text-slate-300 font-mono">
        {value}
      </span>
    </div>
  );
}

export function AdvancedDetails({ result, isOpen, onToggle }: AdvancedDetailsProps) {
  const { ispInfo, deviceInfo } = result;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.8 }}
      className="w-full max-w-lg"
    >
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="btn btn-ghost w-full flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
        aria-expanded={isOpen}
        aria-controls="advanced-details"
      >
        <span>Show More Information</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>

      {/* Details panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="advanced-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50 p-4">
              <div className="space-y-0">
                {/* Speed metrics */}
                <DetailRow
                  label="Download Speed"
                  value={`${result.downloadSpeed >= 100 ? Math.round(result.downloadSpeed) : result.downloadSpeed.toFixed(1)} Mbps`}
                />
                <DetailRow
                  label="Upload Speed"
                  value={`${result.uploadSpeed >= 100 ? Math.round(result.uploadSpeed) : result.uploadSpeed.toFixed(1)} Mbps`}
                />
                <DetailRow label="Ping" value={`${result.ping} ms`} />
                <DetailRow label="Latency" value={`${result.latency} ms`} />
                <DetailRow label="Jitter" value={`${result.jitter} ms`} />
                <DetailRow label="Packet Loss" value={`${result.packetLoss}%`} />

                {/* ISP info */}
                {ispInfo && (
                  <>
                    <DetailRow label="ISP" value={ispInfo.isp || '—'} />
                    <DetailRow label="ASN" value={ispInfo.asn || '—'} />
                    <DetailRow label="Public IP" value={ispInfo.ip || '—'} />
                    {ispInfo.city && (
                      <DetailRow
                        label="Location"
                        value={[ispInfo.city, ispInfo.region, ispInfo.country]
                          .filter(Boolean)
                          .join(', ')}
                      />
                    )}
                  </>
                )}

                {/* Device info */}
                {deviceInfo && (
                  <>
                    <DetailRow
                      label="Browser"
                      value={
                        deviceInfo.browserVersion
                          ? `${deviceInfo.browser} ${deviceInfo.browserVersion}`
                          : deviceInfo.browser
                      }
                    />
                    <DetailRow label="Operating System" value={deviceInfo.os} />
                    <DetailRow
                      label="Device Type"
                      value={
                        deviceInfo.deviceType.charAt(0).toUpperCase() +
                        deviceInfo.deviceType.slice(1)
                      }
                    />
                    <DetailRow
                      label="Connection Type"
                      value={
                        deviceInfo.connectionType === 'unknown'
                          ? 'Unknown'
                          : deviceInfo.connectionType.charAt(0).toUpperCase() +
                            deviceInfo.connectionType.slice(1)
                      }
                    />
                  </>
                )}

                <DetailRow
                  label="Test Duration"
                  value={`${result.testDuration}s`}
                />
                <DetailRow
                  label="Tested At"
                  value={new Date(result.timestamp).toLocaleString()}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
