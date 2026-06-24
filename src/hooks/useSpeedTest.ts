// NetVelocity - Main Speed Test Hook

'use client';

import { useCallback, useRef } from 'react';
import { useSpeedTestStore } from '@/store/speedTestStore';
import {
  measureDownloadSpeed,
  measureUploadSpeed,
  measureLatency,
} from '@/services/speedTestService';
import { fetchISPInfo } from '@/services/ispService';
import { detectDeviceInfo, generateId } from '@/utils';
import type { TestResult, SpeedSample } from '@/types';

export function useSpeedTest() {
  const store = useSpeedTestStore();
  const abortRef = useRef<AbortController | null>(null);

  const startTest = useCallback(async () => {
    // Abort any in-flight test
    abortRef.current?.abort();

    // Reset UI state
    store.resetTest();

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    store.setAbortController(ctrl);

    const testStart = performance.now();
    const testTimestamp = Date.now();

    try {
      // ── 1. CONNECTING ────────────────────────────────────────────────────
      store.setPhase('connecting');
      store.setProgress(5);

      const deviceInfo = detectDeviceInfo();
      store.setDeviceInfo(deviceInfo);

      // Fetch ISP info in parallel — don't block the test
      store.setIsLoadingISP(true);
      const ispPromise = fetchISPInfo()
        .then(info => { store.setISPInfo(info); store.setIsLoadingISP(false); })
        .catch(() => { store.setIsLoadingISP(false); });

      // Brief connecting delay so user reads the phase
      await new Promise(r => setTimeout(r, 600));
      if (ctrl.signal.aborted) return;

      // ── 2. DOWNLOAD ──────────────────────────────────────────────────────
      store.setPhase('download');
      store.setProgress(8);

      const downloadSamples: SpeedSample[] = [];
      // Track elapsed download time to animate progress bar 8→55 %
      const dlStart = performance.now();
      const DL_DURATION = 14000;

      const downloadResult = await measureDownloadSpeed({
        signal: ctrl.signal,
        durationMs: DL_DURATION,
        onProgress: (speedMbps, sample) => {
          if (ctrl.signal.aborted) return;
          store.setLiveDownloadSpeed(speedMbps);
          store.addDownloadSample(sample);
          downloadSamples.push(sample);
          // Smooth progress from 8% → 54%
          const elapsed = Math.min(performance.now() - dlStart, DL_DURATION);
          store.setProgress(8 + Math.round((elapsed / DL_DURATION) * 46));
        },
      });

      if (ctrl.signal.aborted) return;

      // Freeze the display on the final download speed
      store.setLiveDownloadSpeed(downloadResult.speed);
      store.setProgress(54);

      // ── 3. UPLOAD ────────────────────────────────────────────────────────
      store.setPhase('upload');
      store.setProgress(56);

      const uploadSamples: SpeedSample[] = [];
      const ulStart = performance.now();
      const UL_DURATION = 10000;

      const uploadResult = await measureUploadSpeed({
        signal: ctrl.signal,
        durationMs: UL_DURATION,
        onProgress: (speedMbps, sample) => {
          if (ctrl.signal.aborted) return;
          store.setLiveUploadSpeed(speedMbps);
          store.addUploadSample(sample);
          uploadSamples.push(sample);
          // Progress 56% → 84%
          const elapsed = Math.min(performance.now() - ulStart, UL_DURATION);
          store.setProgress(56 + Math.round((elapsed / UL_DURATION) * 28));
        },
      });

      if (ctrl.signal.aborted) return;

      store.setProgress(84);

      // ── 4. ANALYZING & BACKGROUND LATENCY ────────────────────────────────
      store.setPhase('analyzing');
      store.setProgress(90);

      // Measure latency in background during analyzing phase (4 samples)
      const latencyPromise = measureLatency(4, ctrl.signal).then((res) => {
        if (!ctrl.signal.aborted) {
          store.setLivePing(res.ping);
        }
        return res;
      });

      // Wait for latency measurement, ISP lookup, and a brief pause (400ms)
      const [latencyResult] = await Promise.all([
        latencyPromise,
        ispPromise,
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);

      if (ctrl.signal.aborted) return;

      // ── 5. DONE ──────────────────────────────────────────────────────────
      const testDurationSec = Math.round((performance.now() - testStart) / 1000);

      const finalResult: TestResult = {
        id: generateId(),
        timestamp: testTimestamp,
        downloadSpeed: downloadResult.speed,
        uploadSpeed: uploadResult.speed,
        ping: latencyResult.ping,
        latency: latencyResult.ping,
        jitter: latencyResult.jitter,
        packetLoss: latencyResult.packetLoss,
        ispInfo: store.ispInfo,
        deviceInfo,
        testDuration: testDurationSec,
        speedSamples: downloadSamples,
      };

      store.setResult(finalResult);
      store.setProgress(100);
      store.setPhase('done');
      store.addToHistory(finalResult);

    } catch {
      if (!ctrl.signal.aborted) {
        store.setError('Speed test failed. Please check your connection and try again.');
        store.setPhase('idle');
      } else {
        store.resetTest();
      }
    } finally {
      store.setAbortController(null);
      abortRef.current = null;
    }
  }, [store]);

  const stopTest = useCallback(() => {
    abortRef.current?.abort();
    store.resetTest();
  }, [store]);

  return {
    phase:             store.phase,
    liveDownloadSpeed: store.liveDownloadSpeed,
    liveUploadSpeed:   store.liveUploadSpeed,
    livePing:          store.livePing,
    progress:          store.progress,
    result:            store.result,
    ispInfo:           store.ispInfo,
    deviceInfo:        store.deviceInfo,
    downloadSamples:   store.downloadSamples,
    uploadSamples:     store.uploadSamples,
    isDarkMode:        store.isDarkMode,
    showAdvanced:      store.showAdvanced,
    isLoadingISP:      store.isLoadingISP,
    error:             store.error,
    history:           store.history,
    startTest,
    stopTest,
    toggleDarkMode:      store.toggleDarkMode,
    toggleAdvanced:      store.toggleAdvanced,
    resetTest:           store.resetTest,
    clearHistory:        store.clearHistory,
    deleteHistoryEntry:  store.deleteHistoryEntry,
    loadHistory:         store.loadHistory,
  };
}
