import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const THEME_STORAGE_KEY = 'vichar-theme';
const FONT_SCALE_STORAGE_KEY = 'vichar-font-scale';
const READING_MODE_KEY = 'vichar-reading-mode';
const PAGE_SOUND_KEY = 'vichar-page-sound';
const BOOKMARKS_KEY = 'vichar-bookmarks';

export type ReadingMode = 'book' | 'scroll';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private renderer: Renderer2;
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  private fontScaleSubject = new BehaviorSubject<number>(1);
  private readingModeSubject = new BehaviorSubject<ReadingMode>('book');
  private pageSoundSubject = new BehaviorSubject<boolean>(true);
  private audioCtx: AudioContext | null = null;

  public readonly isDarkMode$ = this.darkModeSubject.asObservable();
  public readonly fontScale$ = this.fontScaleSubject.asObservable();
  public readonly readingMode$ = this.readingModeSubject.asObservable();
  public readonly pageSound$ = this.pageSoundSubject.asObservable();

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.initFromStorage();
  }

  private initFromStorage(): void {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark') {
        this.applyDarkMode(true, false);
      }

      const savedScale = Number(localStorage.getItem(FONT_SCALE_STORAGE_KEY));
      if (Number.isFinite(savedScale) && savedScale >= 0.85 && savedScale <= 1.35) {
        this.applyFontScale(savedScale, false);
      } else {
        this.applyFontScale(1, false);
      }

      const savedMode = localStorage.getItem(READING_MODE_KEY);
      if (savedMode === 'book' || savedMode === 'scroll') {
        this.readingModeSubject.next(savedMode);
      }

      const savedSound = localStorage.getItem(PAGE_SOUND_KEY);
      if (savedSound === 'off') {
        this.pageSoundSubject.next(false);
      }
    } catch {
      this.applyFontScale(1, false);
    }
  }

  get isDarkMode(): boolean {
    return this.darkModeSubject.value;
  }

  get fontScale(): number {
    return this.fontScaleSubject.value;
  }

  get readingMode(): ReadingMode {
    return this.readingModeSubject.value;
  }

  get pageSoundEnabled(): boolean {
    return this.pageSoundSubject.value;
  }

  toggleDarkMode(): void {
    this.applyDarkMode(!this.darkModeSubject.value, true);
  }

  setReadingMode(mode: ReadingMode): void {
    this.readingModeSubject.next(mode);
    try {
      localStorage.setItem(READING_MODE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }

  toggleReadingMode(): void {
    this.setReadingMode(this.readingModeSubject.value === 'book' ? 'scroll' : 'book');
  }

  togglePageSound(): void {
    const next = !this.pageSoundSubject.value;
    this.pageSoundSubject.next(next);
    try {
      localStorage.setItem(PAGE_SOUND_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage errors
    }
    if (next) {
      this.playPageTurnSound();
    }
  }

  /**
   * Synthesizes a subtle, warm cotton-paper page-turn rustle using Web Audio API.
   */
  playPageTurnSound(): void {
    if (!this.pageSoundSubject.value || typeof window === 'undefined') {
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      const ctx = this.audioCtx;
      const duration = 0.16;
      const sampleRate = ctx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const progress = i / bufferSize;
        const envelope = Math.sin(progress * Math.PI) * Math.pow(1 - progress, 0.7);
        data[i] = (Math.random() * 2 - 1) * envelope * 0.16;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + duration);
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.45, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch {
      // Ignore audio errors when autoplay is restricted
    }
  }

  getBookmark(key: string): number | null {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (!raw) {
        return null;
      }
      const map = JSON.parse(raw) as Record<string, number>;
      const page = Number(map[key]);
      return Number.isFinite(page) && page >= 0 ? page : null;
    } catch {
      return null;
    }
  }

  setBookmark(key: string, pageIndex: number | null): void {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      const map: Record<string, number> = raw ? JSON.parse(raw) : {};
      if (pageIndex === null) {
        delete map[key];
      } else {
        map[key] = pageIndex;
      }
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  }

  increaseFontScale(): void {
    const next = Math.min(1.35, Number((this.fontScaleSubject.value + 0.1).toFixed(2)));
    this.applyFontScale(next, true);
  }

  decreaseFontScale(): void {
    const next = Math.max(0.85, Number((this.fontScaleSubject.value - 0.1).toFixed(2)));
    this.applyFontScale(next, true);
  }

  resetFontScale(): void {
    this.applyFontScale(1, true);
  }

  private applyDarkMode(isDark: boolean, persist: boolean): void {
    this.darkModeSubject.next(isDark);
    if (isDark) {
      this.renderer.addClass(document.body, 'night-mode');
    } else {
      this.renderer.removeClass(document.body, 'night-mode');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#141715' : '#173d37');
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
      } catch {
        // Ignore storage errors in private mode
      }
    }
  }

  private applyFontScale(scale: number, persist: boolean): void {
    this.fontScaleSubject.next(scale);
    document.documentElement.style.setProperty('--reader-scale', String(scale));
    if (persist) {
      try {
        localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(scale));
      } catch {
        // Ignore storage errors in private mode
      }
    }
  }
}
