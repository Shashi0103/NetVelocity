// NetVelocity - Type Definitions

export type TestPhase =
  | 'idle'
  | 'connecting'
  | 'download'
  | 'upload'
  | 'latency'
  | 'analyzing'
  | 'done';

export type ConnectionType = 'wifi' | 'ethernet' | 'cellular' | 'unknown';

export type QualityRating = 'excellent' | 'good' | 'fair' | 'poor';

export interface SpeedSample {
  timestamp: number;
  speed: number; // Mbps
}

export interface TestResult {
  id: string;
  timestamp: number;
  downloadSpeed: number; // Mbps
  uploadSpeed: number;   // Mbps
  ping: number;          // ms
  latency: number;       // ms
  jitter: number;        // ms
  packetLoss: number;    // percentage
  ispInfo: ISPInfo | null;
  deviceInfo: DeviceInfo | null;
  testDuration: number;  // seconds
  speedSamples: SpeedSample[];
}

export interface ISPInfo {
  ip: string;
  isp: string;
  org: string;
  asn: string;
  country: string;
  region: string;
  city: string;
  countryCode: string;
  lat?: number;
  lon?: number;
  timezone?: string;
}

export interface DeviceInfo {
  browser: string;
  browserVersion: string;
  os: string;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  connectionType: ConnectionType;
}

export interface NetworkQuality {
  rating: QualityRating;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface Recommendation {
  icon: string;
  label: string;
  minSpeed: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  date: string;
  downloadSpeed: number;
  uploadSpeed: number;
  ping: number;
  isp?: string;
  city?: string;
}
