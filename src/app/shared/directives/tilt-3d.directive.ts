import {
  Directive,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Renderer2
} from '@angular/core';

@Directive({
  selector: '[appTilt3d]'
})
export class Tilt3dDirective implements OnInit, OnDestroy {
  @Input() tiltMax = 10;
  @Input() tiltScale = 1.025;
  @Input() tiltPerspective = 1050;

  private listeners: Array<() => void> = [];
  private rafId: number | null = null;
  private reducedMotion = false;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const host = this.el.nativeElement;
    this.renderer.addClass(host, 'tilt-3d-host');

    if (this.reducedMotion) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.listeners.push(
        this.renderer.listen(host, 'pointermove', (event: PointerEvent) => {
          if (event.pointerType === 'touch') {
            return;
          }
          this.handlePointerMove(event);
        }),
        this.renderer.listen(host, 'pointerenter', (event: PointerEvent) => {
          if (event.pointerType === 'touch') {
            return;
          }
          this.renderer.addClass(host, 'tilt-active');
        }),
        this.renderer.listen(host, 'pointerleave', () => {
          this.resetTilt();
        }),
        this.renderer.listen(host, 'pointerdown', () => {
          this.renderer.addClass(host, 'tilt-pressed');
        }),
        this.renderer.listen(host, 'pointerup', () => {
          this.renderer.removeClass(host, 'tilt-pressed');
        }),
        this.renderer.listen(host, 'pointercancel', () => {
          this.renderer.removeClass(host, 'tilt-pressed');
          this.resetTilt();
        })
      );
    });
  }

  private handlePointerMove(event: PointerEvent): void {
    const host = this.el.nativeElement;
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }

    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

    const rotateY = (px - 0.5) * 2 * this.tiltMax;
    const rotateX = (0.5 - py) * 2 * this.tiltMax;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }

    this.rafId = requestAnimationFrame(() => {
      host.style.transform = `perspective(${this.tiltPerspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${this.tiltScale}, ${this.tiltScale}, ${this.tiltScale})`;
      host.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      host.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      host.style.setProperty('--glare-opacity', '1');
      this.rafId = null;
    });
  }

  private resetTilt(): void {
    const host = this.el.nativeElement;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.renderer.removeClass(host, 'tilt-active');
    this.renderer.removeClass(host, 'tilt-pressed');
    host.style.transform = '';
    host.style.setProperty('--glare-opacity', '0');
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.listeners.forEach((unlisten) => unlisten());
    this.listeners = [];
  }
}
