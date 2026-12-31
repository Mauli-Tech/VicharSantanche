import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReadingMode, ThemeService } from 'src/app/services/theme.service';
import { SwipeFeedback } from '../../directives/swipe-nav.directive';

@Component({
  selector: 'app-reader-toolbar',
  template: `
    <div class="reader-toolbar" appReveal revealVariant="up">
      <a class="toolbar-back" [routerLink]="backLink">
        <span aria-hidden="true">←</span>
        <span>{{ backLabel }}</span>
      </a>

      <div class="toolbar-actions">
        <div class="mode-switcher" *ngIf="showModeToggle" role="group" aria-label="वाचन पद्धत">
          <button
            type="button"
            class="mode-btn"
            [class.is-active]="(readingMode$ | async) === 'book'"
            (click)="setMode('book')"
            [attr.aria-pressed]="(readingMode$ | async) === 'book'">
            <span aria-hidden="true">📖</span>
            <span>ग्रंथ</span>
          </button>
          <button
            type="button"
            class="mode-btn"
            [class.is-active]="(readingMode$ | async) === 'scroll'"
            (click)="setMode('scroll')"
            [attr.aria-pressed]="(readingMode$ | async) === 'scroll'">
            <span aria-hidden="true">📜</span>
            <span>स्क्रोल</span>
          </button>
        </div>

        <div class="font-controls" role="group" aria-label="अक्षराचा आकार">
          <button
            type="button"
            class="tool-btn"
            (click)="decreaseFont()"
            [disabled]="(fontScale$ | async)! <= 0.85"
            aria-label="अक्षर लहान करा"
            title="अक्षर लहान करा">
            अ-
          </button>
          <button
            type="button"
            class="tool-btn tool-btn-reset"
            (click)="resetFont()"
            aria-label="मूळ अक्षर आकार"
            title="मूळ अक्षर आकार">
            अ
          </button>
          <button
            type="button"
            class="tool-btn"
            (click)="increaseFont()"
            [disabled]="(fontScale$ | async)! >= 1.35"
            aria-label="अक्षर मोठे करा"
            title="अक्षर मोठे करा">
            अ+
          </button>
        </div>

        <div class="chapter-quick-nav" *ngIf="hasPrev || hasNext">
          <button
            type="button"
            class="tool-btn nav-pill"
            [disabled]="!hasPrev"
            (click)="prevClick.emit()"
            [attr.aria-label]="prevLabel || 'मागील'">
            ← <span class="nav-pill-text">{{ prevLabel || 'मागील' }}</span>
          </button>
          <button
            type="button"
            class="tool-btn nav-pill"
            [disabled]="!hasNext"
            (click)="nextClick.emit()"
            [attr.aria-label]="nextLabel || 'पुढील'">
            <span class="nav-pill-text">{{ nextLabel || 'पुढील' }}</span> →
          </button>
        </div>
      </div>
    </div>

    <div
      class="swipe-edge-indicator swipe-left"
      *ngIf="swipeState.direction === 'prev' && hasPrev && swipeState.progress > 0.12"
      [style.opacity]="swipeState.progress"
      [style.transform]="'translateY(-50%) translateX(' + ((swipeState.progress - 1) * 26) + 'px)'"
      aria-hidden="true">
      <span class="swipe-arrow">←</span>
      <span>{{ prevLabel || 'मागील' }}</span>
    </div>

    <div
      class="swipe-edge-indicator swipe-right"
      *ngIf="swipeState.direction === 'next' && hasNext && swipeState.progress > 0.12"
      [style.opacity]="swipeState.progress"
      [style.transform]="'translateY(-50%) translateX(' + ((1 - swipeState.progress) * 26) + 'px)'"
      aria-hidden="true">
      <span>{{ nextLabel || 'पुढील' }}</span>
      <span class="swipe-arrow">→</span>
    </div>

    <div class="reader-toast" [class.is-visible]="!!toastMessage" role="status" aria-live="polite">
      <span class="toast-icon" aria-hidden="true">✦</span>
      <span>{{ toastMessage }}</span>
    </div>
  `
})
export class ReaderToolbarComponent {
  @Input() backLink = '/';
  @Input() backLabel = 'मागे जा';
  @Input() showModeToggle = false;
  @Input() hasPrev = false;
  @Input() hasNext = false;
  @Input() prevLabel = 'मागील';
  @Input() nextLabel = 'पुढील';
  @Input() swipeState: SwipeFeedback = { direction: null, progress: 0 };
  @Input() toastMessage = '';

  @Output() prevClick = new EventEmitter<void>();
  @Output() nextClick = new EventEmitter<void>();

  readonly fontScale$ = this.themeService.fontScale$;
  readonly readingMode$ = this.themeService.readingMode$;

  constructor(private themeService: ThemeService) {}

  setMode(mode: ReadingMode): void {
    this.themeService.setReadingMode(mode);
  }

  decreaseFont(): void {
    this.themeService.decreaseFontScale();
  }

  resetFont(): void {
    this.themeService.resetFontScale();
  }

  increaseFont(): void {
    this.themeService.increaseFontScale();
  }
}
