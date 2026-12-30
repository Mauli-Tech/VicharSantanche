import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-reading-controls',
  template: `
    <div class="scroll-progress-track" aria-hidden="true">
      <div class="scroll-progress-bar" [style.transform]="'scaleX(' + scrollProgress + ')'"></div>
    </div>

    <button
      type="button"
      class="back-to-top-orb"
      [class.is-visible]="showBackToTop"
      appMagnetic
      [magneticStrength]="0.28"
      (click)="scrollToTop()"
      aria-label="वर जा">
      <svg class="orb-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle class="orb-track" cx="22" cy="22" r="19"></circle>
        <circle
          class="orb-fill"
          cx="22"
          cy="22"
          r="19"
          [style.stroke-dasharray]="circumference"
          [style.stroke-dashoffset]="circumference * (1 - scrollProgress)">
        </circle>
      </svg>
      <span class="orb-arrow" aria-hidden="true">↑</span>
    </button>
  `
})
export class ReadingControlsComponent implements OnInit, OnDestroy {
  scrollProgress = 0;
  showBackToTop = false;
  readonly circumference = 2 * Math.PI * 19;

  private rafPending = false;
  private boundScroll = () => this.scheduleUpdate();

  constructor(private ngZone: NgZone) {}

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.boundScroll, { passive: true });
      window.addEventListener('resize', this.boundScroll, { passive: true });
    });
    this.updateProgress();
  }

  private scheduleUpdate(): void {
    if (this.rafPending) {
      return;
    }
    this.rafPending = true;
    requestAnimationFrame(() => {
      this.rafPending = false;
      this.ngZone.run(() => this.updateProgress());
    });
  }

  private updateProgress(): void {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop || 0;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    this.scrollProgress = Math.max(0, Math.min(1, scrollTop / maxScroll));
    this.showBackToTop = scrollTop > 260;
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.boundScroll);
    window.removeEventListener('resize', this.boundScroll);
  }
}
