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
  selector: '[appMagnetic]'
})
export class MagneticDirective implements OnInit, OnDestroy {
  @Input() magneticStrength = 0.24;

  private listeners: Array<() => void> = [];
  private rafId: number | null = null;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      return;
    }

    const host = this.el.nativeElement;
    this.renderer.addClass(host, 'magnetic-host');

    this.ngZone.runOutsideAngular(() => {
      this.listeners.push(
        this.renderer.listen(host, 'pointermove', (event: PointerEvent) => {
          if (event.pointerType === 'touch') {
            return;
          }
          const rect = host.getBoundingClientRect();
          const dx = (event.clientX - (rect.left + rect.width / 2)) * this.magneticStrength;
          const dy = (event.clientY - (rect.top + rect.height / 2)) * this.magneticStrength;

          if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
          }
          this.rafId = requestAnimationFrame(() => {
            host.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            this.rafId = null;
          });
        }),
        this.renderer.listen(host, 'pointerleave', () => {
          if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
          }
          host.style.transform = '';
        })
      );
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.listeners.forEach((unlisten) => unlisten());
    this.listeners = [];
  }
}
