// NetVelocity - Utility Functions

import type { DeviceInfo, NetworkQuality, QualityRating } from '@/types';

/**
 * Format a speed value to a human-readable string with appropriate unit.
 */
export function formatSpeed(mbps: number): { value: string; unit: string } {
  if (mbps < 1) {
    return { value: Math.round(mbps * 1000).toString(), unit: 'Kbps' };
  }
  if (mbps >= 1000) {
    return { value: (mbps / 1000).toFixed(2), unit: 'Gbps' };
  }
  // For display: no decimals if >= 10 Mbps, one decimal if < 10
  if (mbps >= 100) {
    return { value: Math.round(mbps).toString(), unit: 'Mbps' };
  }
  if (mbps >= 10) {
    return { value: Math.round(mbps).toString(), unit: 'Mbps' };
  }
  return { value: mbps.toFixed(1), unit: 'Mbps' };
}

/**
 * Format a speed number for display (large hero number).
 */
export function formatSpeedDisplay(mbps: number): string {
  if (mbps >= 1000) return (mbps / 1000).toFixed(2);
  if (mbps >= 100) return Math.round(mbps).toString();
  if (mbps >= 10) return Math.round(mbps).toString();
  return mbps.toFixed(1);
}

/**
 * Get the appropriate unit for a speed value.
 */
export function getSpeedUnit(mbps: number): string {
  if (mbps < 1) return 'Kbps';
  if (mbps >= 1000) return 'Gbps';
  return 'Mbps';
}

/**
 * Determine network quality rating based on download speed.
 */
export function getNetworkQuality(downloadMbps: number): NetworkQuality {
  if (downloadMbps >= 100) {
    return {
      rating: 'excellent',
      label: 'Excellent',
      description:
        'Your connection is excellent for 4K streaming, cloud gaming, remote work, and large file transfers.',
      color: '#10B981',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-200 dark:border-emerald-800',
    };
  }
  if (downloadMbps >= 25) {
    return {
      rating: 'good',
      label: 'Good',
      description:
        'Your connection is suitable for HD streaming, video conferencing, online learning, and daily internet usage.',
      color: '#0066FF',
      bgColor: 'bg-blue-50 dark:bg-blue-950/30',
      borderColor: 'border-blue-200 dark:border-blue-800',
    };
  }
  if (downloadMbps >= 5) {
    return {
      rating: 'fair',
      label: 'Fair',
      description:
        'Your connection supports standard streaming and basic tasks but may struggle with HD video calls or gaming.',
      color: '#F59E0B',
      bgColor: 'bg-amber-50 dark:bg-amber-950/30',
      borderColor: 'border-amber-200 dark:border-amber-800',
    };
  }
  return {
    rating: 'poor',
    label: 'Poor',
    description:
      'Your connection may experience buffering during high-quality streaming and online gaming.',
    color: '#EF4444',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    borderColor: 'border-red-200 dark:border-red-800',
  };
}

/**
 * Format a date timestamp to a human-readable string.
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Generate a random ID.
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Detect device information from the browser.
 */
export function detectDeviceInfo(): DeviceInfo {
  if (typeof window === 'undefined') {
    return {
      browser: 'Unknown',
      browserVersion: '',
      os: 'Unknown',
      deviceType: 'desktop',
      connectionType: 'unknown',
    };
  }

  const ua = navigator.userAgent;

  // Browser detection
  let browser = 'Unknown';
  let browserVersion = '';

  if (ua.includes('Chrome') && !ua.includes('Edg') && !ua.includes('OPR')) {
    browser = 'Chrome';
    const match = ua.match(/Chrome\/([\d.]+)/);
    browserVersion = match ? match[1].split('.')[0] : '';
  } else if (ua.includes('Firefox')) {
    browser = 'Firefox';
    const match = ua.match(/Firefox\/([\d.]+)/);
    browserVersion = match ? match[1].split('.')[0] : '';
  } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
    browser = 'Safari';
    const match = ua.match(/Version\/([\d.]+)/);
    browserVersion = match ? match[1].split('.')[0] : '';
  } else if (ua.includes('Edg')) {
    browser = 'Edge';
    const match = ua.match(/Edg\/([\d.]+)/);
    browserVersion = match ? match[1].split('.')[0] : '';
  } else if (ua.includes('OPR') || ua.includes('Opera')) {
    browser = 'Opera';
  }

  // OS detection
  let os = 'Unknown';
  if (ua.includes('Windows NT 10.0')) os = 'Windows 11/10';
  else if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS X')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  // Device type
  let deviceType: DeviceInfo['deviceType'] = 'desktop';
  if (/Mobi|Android/i.test(ua)) deviceType = 'mobile';
  else if (/iPad|Tablet/i.test(ua)) deviceType = 'tablet';

  // Connection type
  let connectionType: DeviceInfo['connectionType'] = 'unknown';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const connection = (navigator as any).connection;
  if (connection) {
    const type = connection.effectiveType || connection.type;
    if (type === 'wifi' || type === '4g' || type === '5g') {
      connectionType = type === 'wifi' ? 'wifi' : 'cellular';
    } else if (type === 'ethernet') {
      connectionType = 'ethernet';
    }
  }

  return { browser, browserVersion, os, deviceType, connectionType };
}

/**
 * Calculate standard deviation for jitter.
 */
export function calculateStdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquaredDiff);
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Sleep for a given duration.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get quality badge color class based on rating.
 */
export function getQualityBadgeClass(rating: QualityRating): string {
  switch (rating) {
    case 'excellent':
      return 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40';
    case 'good':
      return 'text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/40';
    case 'fair':
      return 'text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40';
    case 'poor':
      return 'text-red-600 dark:text-red-400 border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-950/40';
  }
}
