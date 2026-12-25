import type { Design } from '@sendwish/shared';
import { getPalette } from '@sendwish/templates';
import { useEffect, useRef } from 'react';

interface P { x: number; y: number; vx: number; vy: number; r: number; spin: number; turn: number; life: number; colour: string; kind: 'dot' | 'petal' | 'square' | 'heart' | 'puff' | 'spark' }
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]!;

/** Falling and rising decorations, painted on one canvas. Stops when hidden, paused or finished. */
export function Effects({ design, playing, playKey }: { design: Design; playing: boolean; playKey: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const effect = design.effect;
    if (!canvas || !playing || effect === 'none') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d')!;
    const p = getPalette(design.palette);
    const colours = [p.a, p.b, p.c, p.glow];
    let w = 0, h = 0, frame = 0, last = performance.now(), clock = 0, next = 0;
    let parts: P[] = [];
    const size = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(canvas);
    const area = () => Math.min(1.6, (w * h) / 500_000 + 0.5);

    const drop = (kind: P['kind'], up = false, colour = pick(colours)): P => ({ x: Math.random() * w, y: up ? h + 10 : -12, vx: (Math.random() - 0.5) * 24, vy: (up ? -1 : 1) * (28 + Math.random() * 45), r: 3 + Math.random() * 5, spin: Math.random() * 6.3, turn: (Math.random() - 0.5) * 2.4, life: up ? 5 + Math.random() * 3 : 60, colour, kind });
    const burst = (kind: P['kind'], n: number, x: number, y: number, speed: number, life: number) => {
      const colour = pick(colours);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
        const s = speed * (0.55 + Math.random() * 0.6);
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: kind === 'puff' ? 22 + Math.random() * 46 : 1.6 + Math.random() * 1.4, spin: 0, turn: 0, life: life * (0.7 + Math.random() * 0.5), colour: kind === 'puff' ? pick(colours) : colour, kind });
      }
    };
    // Lively at first, calm after eight seconds so the message stays easy to read.
    const emit = () => {
      const early = clock < 8;
      switch (effect) {
        case 'fireworks': burst('spark', 34, w * (0.12 + Math.random() * 0.76), h * (0.08 + Math.random() * 0.3), 110, 1.5); return early ? 0.75 : 3.2;
        case 'colours': burst('puff', 7, Math.random() * w, h * (0.15 + Math.random() * 0.8), 46, 2.8); return early ? 0.7 : 3.4;
        case 'confetti': parts.push(drop('square')); return (early ? 0.035 : 0.4) / area();
        case 'petals': parts.push(drop('petal')); return (early ? 0.16 : 0.6) / area();
        case 'hearts': parts.push(drop('heart', true)); return (early ? 0.2 : 0.75) / area();
        case 'snow': parts.push({ ...drop('dot', false, '#ffffff'), r: 1.2 + Math.random() * 3 }); return (early ? 0.06 : 0.12) / area();
        case 'embers': parts.push({ ...drop('dot', true, pick([p.a, p.glow])), r: 0.8 + Math.random() * 2 }); return (early ? 0.09 : 0.24) / area();
        default: parts.push({ ...drop('spark'), x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, r: 1.4 + Math.random() * 2.6, life: 1.1 + Math.random(), colour: pick([p.glow, p.a, '#ffffff']) }); return (early ? 0.07 : 0.22) / area();
      }
    };
    const paint = (o: P) => {
      ctx.globalAlpha = Math.max(0, Math.min(o.kind === 'puff' ? 0.2 : 0.95, o.life * (o.kind === 'puff' ? 0.12 : 1)));
      ctx.fillStyle = o.colour;
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.spin);
      ctx.beginPath();
      if (o.kind === 'petal') {
        ctx.ellipse(0, 0, o.r * 1.7, o.r * 0.8 * Math.abs(Math.cos(o.spin * 0.8)) + 1, 0, 0, 7);
      } else if (o.kind === 'square') ctx.rect(-o.r, -o.r * 0.6 * Math.cos(o.spin * 2), o.r * 2, o.r * 1.2 * Math.cos(o.spin * 2));
      else if (o.kind === 'heart') {
        const s = o.r * 1.5;
        ctx.rotate(-o.spin);
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 1.7, -s * 0.3, -s * 0.8, -s * 1.4, 0, -s * 0.5);
        ctx.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.7, -s * 0.3, 0, s * 0.9);
      } else ctx.arc(0, 0, o.r, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      for (let guard = 0; clock > next && guard < 6; guard++) next = Math.max(next, clock - 0.1) + emit();
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((o) => o.life > 0 && o.y < h + 20 && o.y > -30);
      if (parts.length > 420) parts.splice(0, parts.length - 420);
      for (const o of parts) {
        o.life -= dt;
        o.spin += o.turn * dt;
        if (o.kind === 'spark' && effect === 'fireworks') {
          o.vy += 48 * dt;
          o.vx *= 0.985;
        } else if (o.kind !== 'puff') o.x += Math.sin(clock * 1.4 + o.r * 9) * 14 * dt;
        else o.r += 12 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        paint(o);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      ctx.clearRect(0, 0, w, h);
    };
  }, [design.effect, design.palette, playing, playKey]);
  return <canvas ref={ref} aria-hidden className="no-print pointer-events-none absolute inset-0 size-full" />;
}
