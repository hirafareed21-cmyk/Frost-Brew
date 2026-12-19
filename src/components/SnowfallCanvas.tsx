import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speedY: number;
  driftX: number;
  alpha: number;
  depth: number;
  phase: number;
  layer: 'far' | 'mid' | 'bokeh';
}

interface SnowfallCanvasProps {
  enabled: boolean;
}

export const SnowfallCanvas: React.FC<SnowfallCanvasProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false };
    let lastMouseX = -999;
    let lastMouseY = -999;

    const onMouseMove = (e: MouseEvent) => {
      if (lastMouseX !== -999) {
        pointer.vx = THREE_CLAMP(e.clientX - lastMouseX, -40, 40);
        pointer.vy = THREE_CLAMP(e.clientY - lastMouseY, -40, 40);
      }
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    const bokehSprite = document.createElement('canvas');
    bokehSprite.width = 48;
    bokehSprite.height = 48;
    const bctx = bokehSprite.getContext('2d')!;
    const bGrad = bctx.createRadialGradient(24, 24, 2, 24, 24, 22);
    bGrad.addColorStop(0, 'rgba(245, 248, 250, 0.85)');
    bGrad.addColorStop(0.5, 'rgba(191, 216, 232, 0.35)');
    bGrad.addColorStop(0.85, 'rgba(191, 216, 232, 0.08)');
    bGrad.addColorStop(1, 'rgba(191, 216, 232, 0)');
    bctx.fillStyle = bGrad;
    bctx.fillRect(0, 0, 48, 48);

    const crispSprite = document.createElement('canvas');
    crispSprite.width = 20;
    crispSprite.height = 20;
    const cctx = crispSprite.getContext('2d')!;
    const cGrad = cctx.createRadialGradient(10, 10, 1, 10, 10, 9);
    cGrad.addColorStop(0, 'rgba(245, 248, 250, 0.96)');
    cGrad.addColorStop(0.55, 'rgba(234, 242, 248, 0.5)');
    cGrad.addColorStop(1, 'rgba(191, 216, 232, 0)');
    cctx.fillStyle = cGrad;
    cctx.fillRect(0, 0, 20, 20);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = isMobile ? 30 : 66;
    const flakes: Snowflake[] = Array.from({ length: count }, (_, i) => {
      const mod = i % 10;
      const layer: Snowflake['layer'] = mod === 0 ? 'bokeh' : mod < 4 ? 'mid' : 'far';
      const depth = layer === 'bokeh' ? 0.92 : layer === 'mid' ? 0.58 : 0.28;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        radius:
          layer === 'bokeh'
            ? 7 + Math.random() * 6
            : layer === 'mid'
              ? 2.2 + Math.random() * 1.4
              : 1.0 + Math.random() * 1.0,
        speedY:
          layer === 'bokeh'
            ? 32 + Math.random() * 18
            : layer === 'mid'
              ? 18 + Math.random() * 12
              : 11 + Math.random() * 7,
        driftX: (Math.random() - 0.5) * (layer === 'bokeh' ? 14 : 6),
        alpha:
          layer === 'bokeh'
            ? 0.09 + Math.random() * 0.09
            : layer === 'mid'
              ? 0.28 + Math.random() * 0.26
              : 0.16 + Math.random() * 0.16,
        depth,
        phase: Math.random() * Math.PI * 2,
        layer,
      };
    });

    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      // Occasional realistic breeze gust across depth layers
      const breeze = Math.max(0, Math.sin(t * 0.17) - 0.45) * 48;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(t * 0.72 + f.phase) * (5 + f.depth * 8);

        // Cursor-reactive scattering when pointer sweeps near snowflakes
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const radius = 115;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 210 * f.depth;
            f.vx += (dx / dist) * force * dt + pointer.vx * 1.4 * dt;
            f.vy += (dy / dist) * force * dt + pointer.vy * 1.1 * dt;
          }
        }

        // Viscous air damping on cursor push
        f.vx *= Math.pow(0.18, dt);
        f.vy *= Math.pow(0.18, dt);

        f.x += (f.driftX + sway + breeze * f.depth + f.vx) * dt;
        f.y += (f.speedY + f.vy) * dt;

        if (f.y > height + 24) {
          f.y = -24;
          f.x = Math.random() * width;
          f.vx = 0;
          f.vy = 0;
        }
        if (f.x > width + 24) f.x = -24;
        if (f.x < -24) f.x = width + 24;

        const centerDist = Math.abs(f.x - width * 0.5) / Math.max(width * 0.5, 1);
        const readabilityAttenuation = f.layer === 'bokeh' ? 0.55 + centerDist * 0.45 : 0.62 + centerDist * 0.38;

        ctx.globalAlpha = f.alpha * readabilityAttenuation;
        if (f.layer === 'bokeh') {
          const size = f.radius * 2.2;
          ctx.drawImage(bokehSprite, f.x - size * 0.5, f.y - size * 0.5, size, size);
        } else if (f.layer === 'mid') {
          const size = f.radius * 2.3;
          ctx.drawImage(crispSprite, f.x - size * 0.5, f.y - size * 0.5, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 0.65, 0, Math.PI * 2);
          ctx.fillStyle = '#F5F8FA';
          ctx.fill();
        }
      }

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-30 pointer-events-none transition-opacity duration-700 ${
        enabled ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
};

function THREE_CLAMP(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
