'use client';

import { motion } from 'framer-motion';
import { RotateCcw, Share2, Copy, Download } from 'lucide-react';
import type { TestResult } from '@/types';
import { useCallback } from 'react';

interface ActionButtonsProps {
  result: TestResult | null;
  onRetest: () => void;
  isTestRunning: boolean;
  onStop: () => void;
}

export function ActionButtons({
  result,
  onRetest,
  isTestRunning,
  onStop,
}: ActionButtonsProps) {
  const handleCopy = useCallback(() => {
    if (!result) return;
    const text = [
      `NetVelocity Speed Test Results`,
      `Date: ${new Date(result.timestamp).toLocaleString()}`,
      `Download: ${result.downloadSpeed.toFixed(1)} Mbps`,
      `Upload: ${result.uploadSpeed.toFixed(1)} Mbps`,
      `Ping: ${result.ping} ms`,
      `Jitter: ${result.jitter} ms`,
      `Packet Loss: ${result.packetLoss}%`,
      result.ispInfo ? `ISP: ${result.ispInfo.isp}` : '',
      result.ispInfo ? `IP: ${result.ispInfo.ip}` : '',
      result.ispInfo
        ? `Location: ${[result.ispInfo.city, result.ispInfo.region, result.ispInfo.country].filter(Boolean).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast here
    });
  }, [result]);

  const handleShare = useCallback(() => {
    if (!result) return;
    const text = `My internet speed: ${result.downloadSpeed.toFixed(0)} Mbps ↓ | ${result.uploadSpeed.toFixed(0)} Mbps ↑ | ${result.ping}ms ping — tested with NetVelocity`;
    
    if (navigator.share) {
      navigator.share({
        title: 'NetVelocity Speed Test',
        text,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
    }
  }, [result]);

  const handleDownload = useCallback(async () => {
    if (!result) return;

    // Create a canvas with the result
    const canvas = document.createElement('canvas');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = 800 * dpr;
    canvas.height = 400 * dpr;
    canvas.style.width = '800px';
    canvas.style.height = '400px';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 400);

    // Blue header bar
    ctx.fillStyle = '#0066FF';
    ctx.fillRect(0, 0, 800, 6);

    // Title
    ctx.fillStyle = '#0066FF';
    ctx.font = 'bold 28px "Space Grotesk", Inter, sans-serif';
    ctx.fillText('NetVelocity', 40, 60);

    ctx.fillStyle = '#6B7280';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText(new Date(result.timestamp).toLocaleString(), 40, 82);

    // Big download speed
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 96px "Space Grotesk", Inter, sans-serif';
    ctx.fillText(
      result.downloadSpeed >= 100
        ? Math.round(result.downloadSpeed).toString()
        : result.downloadSpeed.toFixed(1),
      40,
      200
    );

    ctx.fillStyle = '#6B7280';
    ctx.font = '24px Inter, sans-serif';
    ctx.fillText('Mbps Download', 40, 230);

    // Divider
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 260);
    ctx.lineTo(760, 260);
    ctx.stroke();

    // Metrics
    const metrics = [
      { label: 'Upload', value: `${result.uploadSpeed.toFixed(0)} Mbps` },
      { label: 'Ping', value: `${result.ping} ms` },
      { label: 'Jitter', value: `${result.jitter} ms` },
      { label: 'Packet Loss', value: `${result.packetLoss}%` },
    ];

    metrics.forEach((m, i) => {
      const x = 40 + i * 185;
      ctx.fillStyle = '#6B7280';
      ctx.font = '11px Inter, sans-serif';
      ctx.fillText(m.label.toUpperCase(), x, 295);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 22px "Space Grotesk", Inter, sans-serif';
      ctx.fillText(m.value, x, 325);
    });

    // ISP info
    if (result.ispInfo) {
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '13px Inter, sans-serif';
      ctx.fillText(
        `${result.ispInfo.isp} · ${result.ispInfo.ip} · ${[result.ispInfo.city, result.ispInfo.country].filter(Boolean).join(', ')}`,
        40,
        370
      );
    }

    // Watermark
    ctx.fillStyle = '#D1D5DB';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('netvelocity.app', 760, 370);

    // Download
    const link = document.createElement('a');
    link.download = `netvelocity-result-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [result]);

  if (isTestRunning) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center"
      >
        <button
          onClick={onStop}
          className="btn btn-ghost text-gray-400"
          aria-label="Stop test"
        >
          Stop Test
        </button>
      </motion.div>
    );
  }

  if (result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-wrap items-center justify-center gap-3"
      >
        {/* Primary: Retest */}
        <button
          onClick={onRetest}
          className="btn btn-primary gap-2"
          aria-label="Run test again"
        >
          <RotateCcw className="w-4 h-4" />
          Test Again
        </button>

        {/* Secondary actions */}
        <button
          onClick={handleShare}
          className="btn btn-ghost gap-2"
          aria-label="Share results"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>

        <button
          onClick={handleCopy}
          className="btn btn-ghost gap-2"
          aria-label="Copy results to clipboard"
        >
          <Copy className="w-4 h-4" />
          Copy
        </button>

        <button
          onClick={handleDownload}
          className="btn btn-ghost gap-2"
          aria-label="Download result as PNG"
        >
          <Download className="w-4 h-4" />
          Save PNG
        </button>
      </motion.div>
    );
  }

  // Idle state — start button
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex justify-center"
    >
      <button
        onClick={onRetest}
        className="btn btn-primary text-lg px-10 py-4 animate-glow-pulse"
        aria-label="Start speed test"
        id="start-test-btn"
      >
        Start Test
      </button>
    </motion.div>
  );
}
