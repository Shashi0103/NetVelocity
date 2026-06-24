// NetVelocity - Speed Test Service
// Implements real download/upload measurements via streaming fetch

import type { SpeedSample } from '@/types';
import { calculateStdDev, sleep } from '@/utils';

// Cloudflare Speed Test endpoints
const CF_DOWN = (bytes: number) =>
  `https://speed.cloudflare.com/__down?bytes=${bytes}`;
const CF_UP = 'https://speed.cloudflare.com/__up';

export interface DownloadOptions {
  onProgress?: (speedMbps: number, sample: SpeedSample) => void;
  signal?: AbortSignal;
  durationMs?: number;
}

export interface UploadOptions {
  onProgress?: (speedMbps: number, sample: SpeedSample) => void;
  signal?: AbortSignal;
  durationMs?: number;
}

export interface LatencyResult {
  ping: number;
  jitter: number;
  packetLoss: number;
}

export interface SpeedResult {
  speed: number;
  samples: SpeedSample[];
}

// ─── PING ─────────────────────────────────────────────────────────────────────

async function measureOnePing(signal?: AbortSignal): Promise<number> {
  const t0 = performance.now();
  try {
    await fetch('https://speed.cloudflare.com/__down?bytes=0', {
      method: 'HEAD',
      cache: 'no-store',
      signal,
    });
    return performance.now() - t0;
  } catch {
    return -1;
  }
}

export async function measureLatency(
  sampleCount = 4,
  signal?: AbortSignal
): Promise<LatencyResult> {
  const promises = Array.from({ length: sampleCount }, async (_, idx) => {
    try {
      await sleep(idx * 50); // Stagger requests by 50ms to prevent collisions
      if (signal?.aborted) return -1;
      return await measureOnePing(signal);
    } catch {
      return -1;
    }
  });

  const results = await Promise.all(promises);
  const pings = results.filter((t) => t > 0);
  const failures = results.filter((t) => t <= 0).length;

  if (pings.length === 0) return { ping: 0, jitter: 0, packetLoss: 100 };

  const sorted = [...pings].sort((a, b) => a - b);
  // Trim outermost values if we have enough samples
  const trim = sorted.length >= 4 ? 1 : 0;
  const trimmed = sorted.slice(trim, sorted.length - trim);
  if (trimmed.length === 0) trimmed.push(...sorted);

  const ping = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
  const jitter = calculateStdDev(trimmed);
  const packetLoss = (failures / sampleCount) * 100;

  return {
    ping: Math.round(ping),
    jitter: Math.round(jitter * 10) / 10,
    packetLoss: Math.round(packetLoss * 10) / 10,
  };
}

// ─── DOWNLOAD ─────────────────────────────────────────────────────────────────

export async function measureDownloadSpeed(opts: DownloadOptions = {}): Promise<SpeedResult> {
  const { onProgress, signal, durationMs = 14000 } = opts;
  const samples: SpeedSample[] = [];
  const testStart = performance.now();

  // Create a localized abort controller for duration bounding
  const downloadAbort = new AbortController();
  const timeoutId = setTimeout(() => downloadAbort.abort(), durationMs);

  if (signal?.aborted) downloadAbort.abort();
  const onSignalAbort = () => downloadAbort.abort();
  signal?.addEventListener('abort', onSignalAbort);

  // Chunk sizes ramp up as connection speed is proven
  const SIZES = [2_000_000, 5_000_000, 10_000_000, 25_000_000];
  let sizeIdx = 0;

  let windowStart = testStart;
  let windowBytes = 0;
  let displaySpeed = 0;

  // Emit speed every 150ms for fluid display
  const EMIT_INTERVAL = 150;

  try {
    while (performance.now() - testStart < durationMs && !downloadAbort.signal.aborted) {
      const bytes = SIZES[Math.min(sizeIdx, SIZES.length - 1)];
      const url = CF_DOWN(bytes);

      let fetchStart!: number;
      let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
      try {
        fetchStart = performance.now();
        const res = await fetch(url, {
          signal: downloadAbort.signal,
          cache: 'no-store',
          headers: { 'Accept-Encoding': 'identity' },
        });
        if (!res.body) break;

        reader = res.body.getReader();

        while (true) {
          if (downloadAbort.signal.aborted) break;
          const { done, value } = await reader.read();
          if (done) break;

          const chunkBytes = value?.byteLength ?? 0;
          windowBytes += chunkBytes;

          const now = performance.now();
          const elapsed = now - windowStart;

          if (elapsed >= EMIT_INTERVAL && windowBytes > 0) {
            // Instantaneous speed over the measurement window
            const speedMbps = (windowBytes * 8) / (elapsed * 1000);
            const sample: SpeedSample = { timestamp: now, speed: speedMbps };
            samples.push(sample);

            // Apply gradual time-based ramp factor (4 seconds ramp-up duration)
            const rampFactor = Math.min(1, (now - testStart) / 4000);
            const rampedSpeed = speedMbps * rampFactor;

            if (displaySpeed === 0) {
              displaySpeed = rampedSpeed;
            } else {
              // Asymmetric smoothing: climbs smoothly (0.25), descends slowly (0.15) to minimize jumps
              const alpha = rampedSpeed > displaySpeed ? 0.25 : 0.15;
              displaySpeed = displaySpeed + (rampedSpeed - displaySpeed) * alpha;
            }

            onProgress?.(displaySpeed, sample);
            windowStart = now;
            windowBytes = 0;
          }
        }

        // Speed up chunk size if this fetch was fast
        const chunkMs = performance.now() - fetchStart;
        if (chunkMs < 1500 && sizeIdx < SIZES.length - 1) sizeIdx++;

      } catch {
        break;
      } finally {
        if (reader) {
          await reader.cancel().catch(() => {});
        }
      }
    }
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onSignalAbort);
  }

  if (samples.length === 0) return { speed: 0, samples };

  // Final speed: median of top 30% of samples (discard cold-start slowness)
  const validSamples = samples.slice(Math.max(0, Math.floor(samples.length * 0.15)));
  const sorted = validSamples.map(s => s.speed).sort((a, b) => b - a);
  const topN = Math.max(1, Math.floor(sorted.length * 0.3));
  const finalSpeed = sorted.slice(0, topN).reduce((a, b) => a + b, 0) / topN;

  return { speed: Math.round(finalSpeed * 100) / 100, samples };
}

// ─── UPLOAD ───────────────────────────────────────────────────────────────────

export async function measureUploadSpeed(opts: UploadOptions = {}): Promise<SpeedResult> {
  const { onProgress, signal, durationMs = 10000 } = opts;
  const samples: SpeedSample[] = [];
  const testStart = performance.now();

  // Create a localized abort controller for duration bounding
  const uploadAbort = new AbortController();
  const timeoutId = setTimeout(() => uploadAbort.abort(), durationMs);

  if (signal?.aborted) uploadAbort.abort();
  const onSignalAbort = () => uploadAbort.abort();
  signal?.addEventListener('abort', onSignalAbort);

  // Dynamic chunk sizes for upload to report progress instantly
  const SIZES = [250_000, 750_000, 2_000_000, 4_000_000];
  let sizeIdx = 0;

  // Build a reusable base string payload to avoid preflight issues
  const basePayloadStr = 'a'.repeat(SIZES[SIZES.length - 1]);

  let cumulativeBytes = 0;
  let displaySpeed = 0;

  // Run parallel upload streams
  const runStream = async () => {
    while (!uploadAbort.signal.aborted && performance.now() - testStart < durationMs) {
      const size = SIZES[Math.min(sizeIdx, SIZES.length - 1)];
      const payloadChunk = basePayloadStr.slice(0, size);
      const t0 = performance.now();
      try {
        await fetch(CF_UP, {
          method: 'POST',
          body: payloadChunk,
          signal: uploadAbort.signal,
          cache: 'no-store',
          headers: { 'Content-Type': 'text/plain' }, // Bypass preflight
        });
        const dt = performance.now() - t0;

        const speedMbps = (size * 8) / (dt * 1000);
        const sample: SpeedSample = { timestamp: performance.now(), speed: speedMbps };
        samples.push(sample);

        // Update global upload stats to measure cumulative throughput
        cumulativeBytes += size;
        const now = performance.now();
        const elapsed = now - testStart;
        const cumulativeSpeedMbps = (cumulativeBytes * 8) / (elapsed * 1000);

        // Apply gradual time-based ramp factor for upload (3 seconds ramp-up duration)
        const rampFactor = Math.min(1, elapsed / 3000);
        const rampedSpeed = cumulativeSpeedMbps * rampFactor;

        if (displaySpeed === 0) {
          displaySpeed = rampedSpeed;
        } else {
          // Asymmetric smoothing for upload cumulative speed
          const alpha = rampedSpeed > displaySpeed ? 0.25 : 0.15;
          displaySpeed = displaySpeed + (rampedSpeed - displaySpeed) * alpha;
        }

        onProgress?.(displaySpeed, sample);

        // Scale upload chunk sizes based on performance
        if (dt < 1000 && sizeIdx < SIZES.length - 1) {
          sizeIdx++;
        }
      } catch {
        break;
      }
    }
  };

  try {
    // Three parallel streams for more accurate measurement
    await Promise.allSettled([runStream(), runStream(), runStream()]);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onSignalAbort);
  }

  if (samples.length === 0) return { speed: 0, samples };

  const validSamples = samples.slice(Math.max(0, Math.floor(samples.length * 0.15)));
  const sorted = validSamples.map(s => s.speed).sort((a, b) => b - a);
  const topN = Math.max(1, Math.floor(sorted.length * 0.3));
  const finalSpeed = sorted.slice(0, topN).reduce((a, b) => a + b, 0) / topN;

  return { speed: Math.round(finalSpeed * 100) / 100, samples };
}
