import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const THEME_STORAGE_KEY = 'vichar-theme';
const FONT_SCALE_STORAGE_KEY = 'vichar-font-scale';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private renderer: Renderer2;
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  private fontScaleSubject = new BehaviorSubject<number>(1);

  public readonly isDarkMode$ = this.darkModeSubject.asObservable();
  public readonly fontScale$ = this.fontScaleSubject.asObservable();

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

  toggleDarkMode(): void {
    this.applyDarkMode(!this.darkModeSubject.value, true);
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
