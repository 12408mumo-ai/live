import { useEffect, useRef } from 'react';
import { hexToRgbTriplet } from '../lib/theme';

interface ParticlesProps {
  density?: number;
  /** Theme particle color (bright core). */
  color?: string;
  /** Theme accent color (soft halo). */
  accentColor?: string;
}

/**
 * Slowly drifting themed dust on a canvas — GPU-friendly, capped particle
 * count, paused for reduced-motion users (they get a calm static field).
 */
export default function Particles({ density = 1, color = '#F5DE9A', accentColor = '#D4AF37' }: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let width = 0;
    let height = 0;

    interface Mote {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      phase: number;
      speed: number;
      alpha: number;
    }
    let motes: Mote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(
        Math.min(90, Math.max(28, (width * height) / 16000)) * density,
      );
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.9,
        vy: -(0.08 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.012,
        alpha: 0.25 + Math.random() * 0.6,
      }));
    };

    const coreRgb = hexToRgbTriplet(color);
    const haloRgb = hexToRgbTriplet(accentColor);

    const drawMote = (m: Mote, t: number) => {
      const twinkle = reducedMotion ? m.alpha : m.alpha * (0.55 + 0.45 * Math.sin(t * m.speed * 60 + m.phase));
      const gradient = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
      gradient.addColorStop(0, `rgba(${coreRgb},${twinkle})`);
      gradient.addColorStop(0.35, `rgba(${haloRgb},${twinkle * 0.55})`);
      gradient.addColorStop(1, `rgba(${haloRgb},0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        if (!reducedMotion) {
          m.y += m.vy;
          m.x += m.vx + Math.sin(t * 0.0004 + m.phase) * 0.08;
          if (m.y < -8) {
            m.y = height + 8;
            m.x = Math.random() * width;
          }
          if (m.x < -8) m.x = width + 8;
          if (m.x > width + 8) m.x = -8;
        }
        drawMote(m, t);
      }
      if (!reducedMotion) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [density, color, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
