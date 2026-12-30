import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  ViewChild
} from '@angular/core';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

@Component({
  selector: 'app-sacred-canvas',
  template: `<canvas #canvas class="sacred-canvas" aria-hidden="true"></canvas>`,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        display: block;
        pointer-events: none;
        overflow: hidden;
        border-radius: inherit;
      }

      .sacred-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
    `
  ]
})
export class SacredCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() particleCount = 46;

  private ctx: CanvasRenderingContext2D | null = null;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private particles: Particle[] = [];
  private ripples: Ripple[] = [];
  private pointer = { x: -9999, y: -9999, active: false };
  private rafId: number | null = null;
  private isVisible = true;
  private reducedMotion = false;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private hostEl: HTMLElement | null = null;

  private boundPointerMove = (e: PointerEvent) => this.onPointerMove(e);
  private boundPointerLeave = () => this.onPointerLeave();
  private boundPointerDown = (e: PointerEvent) => this.onPointerDown(e);
  private boundVisibilityChange = () => this.onVisibilityChange();

  constructor(private host: ElementRef<HTMLElement>, private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      return;
    }

    this.hostEl = this.host.nativeElement.parentElement || this.host.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      this.resize();
      this.initParticles();

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => {
          this.resize();
          if (this.reducedMotion) {
            this.renderFrame(0);
          }
        });
        this.resizeObserver.observe(this.host.nativeElement);
      }

      if (typeof IntersectionObserver !== 'undefined') {
        this.intersectionObserver = new IntersectionObserver(
          (entries) => {
            this.isVisible = entries[0]?.isIntersecting ?? true;
            if (this.isVisible && !this.reducedMotion && this.rafId === null) {
              this.startLoop();
            }
          },
          { threshold: 0.02 }
        );
        this.intersectionObserver.observe(this.host.nativeElement);
      }

      this.hostEl?.addEventListener('pointermove', this.boundPointerMove, { passive: true });
      this.hostEl?.addEventListener('pointerleave', this.boundPointerLeave, { passive: true });
      this.hostEl?.addEventListener('pointerdown', this.boundPointerDown, { passive: true });
      document.addEventListener('visibilitychange', this.boundVisibilityChange);

      if (this.reducedMotion) {
        this.renderFrame(0);
      } else {
        this.startLoop();
      }
    });
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(this.width * this.dpr);
    canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private initParticles(): void {
    const count = this.width < 540 ? Math.round(this.particleCount * 0.6) : this.particleCount;
    this.particles = Array.from({ length: count }, () => {
      const z = 0.35 + Math.random() * 0.85;
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        z,
        vx: (Math.random() - 0.5) * 0.28 * z,
        vy: (-0.12 - Math.random() * 0.26) * z,
        radius: 1.1 + z * 1.9,
        alpha: 0.22 + Math.random() * 0.52,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.012 + Math.random() * 0.022
      };
    });
  }

  private onPointerMove(e: PointerEvent): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.pointer.x = e.clientX - rect.left;
    this.pointer.y = e.clientY - rect.top;
    this.pointer.active = true;
  }

  private onPointerLeave(): void {
    this.pointer.active = false;
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.reducedMotion) {
      return;
    }
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.ripples.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      radius: 8,
      maxRadius: Math.min(this.width, this.height) * 0.45,
      alpha: 0.42
    });
    if (this.ripples.length > 5) {
      this.ripples.shift();
    }
  }

  private onVisibilityChange(): void {
    if (document.visibilityState === 'visible' && this.isVisible && !this.reducedMotion && this.rafId === null) {
      this.startLoop();
    }
  }

  private startLoop(): void {
    const step = (time: number) => {
      if (!this.isVisible || document.visibilityState !== 'visible') {
        this.rafId = null;
        return;
      }
      this.renderFrame(time);
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  private renderFrame(time: number): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, this.width, this.height);

    // Soft ambient radial glow following pointer
    if (this.pointer.active) {
      const glow = ctx.createRadialGradient(
        this.pointer.x,
        this.pointer.y,
        0,
        this.pointer.x,
        this.pointer.y,
        190
      );
      glow.addColorStop(0, 'rgba(231, 189, 114, 0.14)');
      glow.addColorStop(1, 'rgba(231, 189, 114, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Update & draw golden motes
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!this.reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinklePhase += p.twinkleSpeed;

        // Gentle magnetic drift toward pointer
        if (this.pointer.active) {
          const dx = this.pointer.x - p.x;
          const dy = this.pointer.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25000 && distSq > 400) {
            const dist = Math.sqrt(distSq);
            p.x += (dx / dist) * 0.35 * p.z;
            p.y += (dy / dist) * 0.35 * p.z;
          }
        }

        if (p.y < -12) {
          p.y = this.height + 12;
          p.x = Math.random() * this.width;
        }
        if (p.x < -12) p.x = this.width + 12;
        if (p.x > this.width + 12) p.x = -12;
      }

      const twinkle = 0.6 + 0.4 * Math.sin(p.twinklePhase + time * 0.0005);
      const alpha = p.alpha * twinkle;

      // Soft halo
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.2);
      halo.addColorStop(0, `rgba(247, 214, 146, ${alpha.toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(231, 189, 114, ${(alpha * 0.35).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(231, 189, 114, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Core spark
      ctx.fillStyle = `rgba(255, 246, 224, ${Math.min(1, alpha + 0.2).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Connect nearby particles delicately near the pointer
      if (this.pointer.active) {
        const pdx = this.pointer.x - p.x;
        const pdy = this.pointer.y - p.y;
        if (pdx * pdx + pdy * pdy < 28000) {
          for (let j = i + 1; j < this.particles.length; j++) {
            const q = this.particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 11000) {
              const lineAlpha = (1 - Math.sqrt(d2) / 105) * 0.24;
              ctx.strokeStyle = `rgba(231, 189, 114, ${lineAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
    }

    // Draw interactive touch/click sacred ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += 2.6;
      r.alpha *= 0.962;

      if (r.alpha < 0.015 || r.radius > r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(231, 189, 114, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();

      if (r.radius > 18) {
        ctx.strokeStyle = `rgba(255, 250, 240, ${(r.alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.hostEl?.removeEventListener('pointermove', this.boundPointerMove);
    this.hostEl?.removeEventListener('pointerleave', this.boundPointerLeave);
    this.hostEl?.removeEventListener('pointerdown', this.boundPointerDown);
    document.removeEventListener('visibilitychange', this.boundVisibilityChange);
  }
}
