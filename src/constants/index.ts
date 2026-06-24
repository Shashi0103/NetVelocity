// NetVelocity - Constants

import type { Recommendation } from '@/types';

export const APP_NAME = 'NetVelocity';
export const APP_TAGLINE = 'Precision internet speed testing';
export const APP_DESCRIPTION =
  'Test your internet speed with NetVelocity — accurate download, upload, ping, jitter, and packet loss measurements powered by real network requests.';

export const COLORS = {
  primary: '#0066FF',
  primaryLight: '#3385FF',
  primaryDark: '#0052CC',
  background: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
} as const;

export const DARK_COLORS = {
  background: '#0F172A',
  surface: '#111827',
  primary: '#3B82F6',
  text: '#FFFFFF',
  muted: '#9CA3AF',
} as const;

export const TEST_PHASES = {
  idle: 'Ready to test',
  connecting: 'Connecting...',
  download: 'Measuring download speed...',
  upload: 'Measuring upload speed...',
  latency: 'Measuring latency...',
  analyzing: 'Analyzing connection...',
  done: 'Test complete',
} as const;

export const PHASE_PROGRESS = {
  idle: 0,
  connecting: 5,
  download: 35,
  upload: 65,
  latency: 85,
  analyzing: 95,
  done: 100,
} as const;

// Download test endpoints — large public files from CDNs
export const DOWNLOAD_URLS = [
  'https://speed.cloudflare.com/__down?bytes=10000000',
  'https://speed.cloudflare.com/__down?bytes=25000000',
  'https://speed.cloudflare.com/__down?bytes=50000000',
];

// Upload test endpoint
export const UPLOAD_URL = 'https://speed.cloudflare.com/__up';

// IP Geolocation API
export const IP_API_URL = 'https://ipapi.co/json/';
export const IP_API_FALLBACK = 'https://ip-api.com/json/?fields=status,message,country,regionName,city,isp,org,as,query';

// Number of ping samples for jitter calculation
export const PING_SAMPLES = 10;

// All recommendations with minimum speeds
export const ALL_RECOMMENDATIONS: Recommendation[] = [
  { icon: '🌐', label: 'Web Browsing', minSpeed: 1 },
  { icon: '📧', label: 'Email & Chat', minSpeed: 1 },
  { icon: '📞', label: 'Voice Calls', minSpeed: 2 },
  { icon: '🎓', label: 'Online Classes', minSpeed: 5 },
  { icon: '📹', label: 'SD Video Streaming', minSpeed: 5 },
  { icon: '📡', label: 'HD Video Calls', minSpeed: 8 },
  { icon: '🎬', label: 'HD Streaming', minSpeed: 10 },
  { icon: '🎮', label: 'Online Gaming', minSpeed: 15 },
  { icon: '☁️', label: 'Cloud Storage Sync', minSpeed: 20 },
  { icon: '📺', label: '4K Streaming', minSpeed: 25 },
  { icon: '📱', label: 'Multiple Devices', minSpeed: 50 },
  { icon: '⬇️', label: 'Large File Downloads', minSpeed: 50 },
  { icon: '☁️', label: 'Cloud Gaming', minSpeed: 100 },
  { icon: '🎥', label: '8K Streaming', minSpeed: 200 },
  { icon: '🎙️', label: 'Professional Streaming', minSpeed: 200 },
  { icon: '🖥️', label: 'Content Creation', minSpeed: 300 },
];

export const HISTORY_KEY = 'netvelocity_history';
export const HISTORY_MAX_ENTRIES = 20;
export const THEME_KEY = 'netvelocity_theme';
