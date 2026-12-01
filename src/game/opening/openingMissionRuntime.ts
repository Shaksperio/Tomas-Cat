import {
  applyOpeningEvent,
  createOpeningProgress,
  type OpeningEvent,
  type OpeningProgress,
  type OpeningTransition,
} from './openingFlow.js';
import {
  restoreOpeningProgress,
  serializeOpeningProgress,
} from './openingProgressStore.js';

/** Minimal storage contract so the mission runtime can use browser storage or a save adapter. */
export interface OpeningMissionStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface OpeningMissionRuntimeOptions {
  storage: OpeningMissionStorage;
  storageKey?: string;
  onProgress?: (progress: OpeningProgress, event: OpeningEvent) => void;
}

export class OpeningMissionRuntime {
  private progress: OpeningProgress;
  private readonly storage: OpeningMissionStorage;
  private readonly storageKey: string;
  private readonly onProgress?: OpeningMissionRuntimeOptions['onProgress'];

  constructor(options: OpeningMissionRuntimeOptions) {
    this.storage = options.storage;
    this.storageKey = options.storageKey ?? 'tomas.opening-progress.v2';
    this.onProgress = options.onProgress;
    const saved = this.storage.getItem(this.storageKey);
    const restored = saved ? restoreOpeningProgress(saved) : null;
    this.progress = restored?.ok ? restored.progress : createOpeningProgress();
    if (saved && !restored?.ok) {
      // Corrupt/obsolete mission data must not block a new mission or mutate the main save.
      this.storage.setItem(this.storageKey, serializeOpeningProgress(this.progress));
    }
  }

  getProgress(): OpeningProgress {
    return { ...this.progress, eventIds: [...this.progress.eventIds] };
  }

  dispatch(event: OpeningEvent): OpeningTransition {
    const result = applyOpeningEvent(this.progress, event);
    if (!result.accepted || result.duplicate) return result;

    // Persist before publishing progress so UI never announces an unlock that failed to save.
    const snapshot = serializeOpeningProgress(result.progress);
    try {
      this.storage.setItem(this.storageKey, snapshot);
    } catch {
      return {
        accepted: false,
        duplicate: false,
        reason: 'Não foi possível salvar o progresso da missão. Tente novamente.',
        progress: this.getProgress(),
      };
    }

    this.progress = result.progress;
    this.onProgress?.(this.getProgress(), event);
    return { ...result, progress: this.getProgress() };
  }
}
