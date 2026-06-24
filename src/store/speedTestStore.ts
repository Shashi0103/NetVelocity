// NetVelocity - Zustand Global State Store

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { TestPhase, TestResult, ISPInfo, DeviceInfo, SpeedSample, HistoryEntry } from '@/types';
import { HISTORY_KEY, HISTORY_MAX_ENTRIES } from '@/constants';
import { generateId, formatDate } from '@/utils';

interface SpeedTestState {
  // Test phase
  phase: TestPhase;
  
  // Live metrics (updating during test)
  liveDownloadSpeed: number;
  liveUploadSpeed: number;
  livePing: number;
  progress: number;
  
  // Final results
  result: TestResult | null;
  
  // ISP / Device info
  ispInfo: ISPInfo | null;
  deviceInfo: DeviceInfo | null;
  
  // Speed samples for chart
  downloadSamples: SpeedSample[];
  uploadSamples: SpeedSample[];
  
  // History
  history: HistoryEntry[];
  
  // UI state
  isDarkMode: boolean;
  showAdvanced: boolean;
  isLoadingISP: boolean;
  
  // Error state
  error: string | null;
  
  // Test abort controller ref (not serialized)
  abortController: AbortController | null;

  // Actions
  setPhase: (phase: TestPhase) => void;
  setLiveDownloadSpeed: (speed: number) => void;
  setLiveUploadSpeed: (speed: number) => void;
  setLivePing: (ping: number) => void;
  setProgress: (progress: number) => void;
  setResult: (result: TestResult) => void;
  setISPInfo: (info: ISPInfo) => void;
  setDeviceInfo: (info: DeviceInfo) => void;
  addDownloadSample: (sample: SpeedSample) => void;
  addUploadSample: (sample: SpeedSample) => void;
  setIsLoadingISP: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAbortController: (ctrl: AbortController | null) => void;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
  toggleAdvanced: () => void;
  resetTest: () => void;
  addToHistory: (result: TestResult) => void;
  clearHistory: () => void;
  deleteHistoryEntry: (id: string) => void;
  loadHistory: () => void;
}

function loadHistoryFromStorage(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistoryToStorage(history: HistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {}
}

export const useSpeedTestStore = create<SpeedTestState>()(
  devtools(
    (set, get) => ({
      phase: 'idle',
      liveDownloadSpeed: 0,
      liveUploadSpeed: 0,
      livePing: 0,
      progress: 0,
      result: null,
      ispInfo: null,
      deviceInfo: null,
      downloadSamples: [],
      uploadSamples: [],
      history: [],
      isDarkMode: false,
      showAdvanced: false,
      isLoadingISP: false,
      error: null,
      abortController: null,

      setPhase: (phase) => set({ phase }),
      setLiveDownloadSpeed: (speed) => set({ liveDownloadSpeed: speed }),
      setLiveUploadSpeed: (speed) => set({ liveUploadSpeed: speed }),
      setLivePing: (ping) => set({ livePing: ping }),
      setProgress: (progress) => set({ progress }),
      setResult: (result) => set({ result }),
      setISPInfo: (ispInfo) => set({ ispInfo }),
      setDeviceInfo: (deviceInfo) => set({ deviceInfo }),
      addDownloadSample: (sample) =>
        set((state) => ({
          downloadSamples: [...state.downloadSamples.slice(-60), sample],
        })),
      addUploadSample: (sample) =>
        set((state) => ({
          uploadSamples: [...state.uploadSamples.slice(-60), sample],
        })),
      setIsLoadingISP: (isLoadingISP) => set({ isLoadingISP }),
      setError: (error) => set({ error }),
      setAbortController: (abortController) => set({ abortController }),

      toggleDarkMode: () => {
        const newDark = !get().isDarkMode;
        set({ isDarkMode: newDark });
        if (typeof window !== 'undefined') {
          document.documentElement.classList.toggle('dark', newDark);
          localStorage.setItem('netvelocity_theme', newDark ? 'dark' : 'light');
        }
      },

      setDarkMode: (dark) => {
        set({ isDarkMode: dark });
        if (typeof window !== 'undefined') {
          document.documentElement.classList.toggle('dark', dark);
        }
      },

      toggleAdvanced: () => set((state) => ({ showAdvanced: !state.showAdvanced })),

      resetTest: () =>
        set({
          phase: 'idle',
          liveDownloadSpeed: 0,
          liveUploadSpeed: 0,
          livePing: 0,
          progress: 0,
          result: null,
          downloadSamples: [],
          uploadSamples: [],
          error: null,
        }),

      addToHistory: (result) => {
        const entry: HistoryEntry = {
          id: result.id,
          timestamp: result.timestamp,
          date: formatDate(result.timestamp),
          downloadSpeed: result.downloadSpeed,
          uploadSpeed: result.uploadSpeed,
          ping: result.ping,
          isp: result.ispInfo?.isp,
          city: result.ispInfo?.city,
        };

        const current = get().history;
        const updated = [entry, ...current].slice(0, HISTORY_MAX_ENTRIES);
        set({ history: updated });
        saveHistoryToStorage(updated);
      },

      clearHistory: () => {
        set({ history: [] });
        saveHistoryToStorage([]);
      },

      deleteHistoryEntry: (id) => {
        const updated = get().history.filter((h) => h.id !== id);
        set({ history: updated });
        saveHistoryToStorage(updated);
      },

      loadHistory: () => {
        const history = loadHistoryFromStorage();
        set({ history });
      },

      generateId,
    }),
    { name: 'NetVelocity Store' }
  )
);
