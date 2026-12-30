import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
  Renderer2
} from '@angular/core';

export interface SwipeFeedback {
  direction: 'prev' | 'next' | null;
  progress: number;
}

@Directive({
  selector: '[appSwipeNav]'
})
export class SwipeNavDirective implements OnInit, OnDestroy {
  @Input() swipeEnabled = true;
  @Input() swipeThreshold = 72;

  @Output() swipePrev = new EventEmitter<void>();
  @Output() swipeNext = new EventEmitter<void>();
  @Output() swipeFeedback = new EventEmitter<SwipeFeedback>();

  private listeners: Array<() => void> = [];
  private startX = 0;
  private startY = 0;
  private tracking = false;
  private horizontalLocked = false;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    const host = this.el.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      this.listeners.push(
        this.renderer.listen(host, 'touchstart', (event: TouchEvent) => {
          if (!this.swipeEnabled || event.touches.length !== 1) {
            return;
          }
          const touch = event.touches[0];
          this.startX = touch.clientX;
          this.startY = touch.clientY;
          this.tracking = true;
          this.horizontalLocked = false;
        }),
        this.renderer.listen(host, 'touchmove', (event: TouchEvent) => {
          if (!this.tracking || event.touches.length !== 1) {
            return;
          }
          const touch = event.touches[0];
          const dx = touch.clientX - this.startX;
          const dy = touch.clientY - this.startY;

          if (!this.horizontalLocked) {
            if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.4) {
              this.horizontalLocked = true;
            } else if (Math.abs(dy) > 18) {
              this.tracking = false;
              this.emitFeedback({ direction: null, progress: 0 });
              return;
            }
          }

          if (this.horizontalLocked) {
            const progress = Math.min(1, Math.abs(dx) / this.swipeThreshold);
            const direction = dx > 0 ? 'prev' : 'next';
            this.emitFeedback({ direction, progress });
          }
        }),
        this.renderer.listen(host, 'touchend', (event: TouchEvent) => {
          if (!this.tracking) {
            return;
          }
          const touch = event.changedTouches[0];
          const dx = touch ? touch.clientX - this.startX : 0;
          const wasLocked = this.horizontalLocked;
          this.tracking = false;
          this.horizontalLocked = false;

          this.emitFeedback({ direction: null, progress: 0 });

          if (wasLocked && Math.abs(dx) >= this.swipeThreshold) {
            this.ngZone.run(() => {
              if (dx > 0) {
                this.swipePrev.emit();
              } else {
                this.swipeNext.emit();
              }
            });
          }
        }),
        this.renderer.listen(host, 'touchcancel', () => {
          this.tracking = false;
          this.horizontalLocked = false;
          this.emitFeedback({ direction: null, progress: 0 });
        }),
        this.renderer.listen(window, 'keydown', (event: KeyboardEvent) => {
          if (!this.swipeEnabled) {
            return;
          }
          const tag = (event.target as HTMLElement | null)?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
            return;
          }
          if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
          }
          if (event.key === 'ArrowLeft') {
            this.ngZone.run(() => this.swipePrev.emit());
          } else if (event.key === 'ArrowRight') {
            this.ngZone.run(() => this.swipeNext.emit());
          }
        })
      );
    });
  }

  private emitFeedback(feedback: SwipeFeedback): void {
    this.ngZone.run(() => this.swipeFeedback.emit(feedback));
  }

  ngOnDestroy(): void {
    this.listeners.forEach((unlisten) => unlisten());
    this.listeners = [];
  }
}
