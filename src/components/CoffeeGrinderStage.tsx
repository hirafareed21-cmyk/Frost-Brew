import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { STORY_MEDIA } from '../data/frostBrewData';

interface CoffeeGrinderStageProps {
  replayTrigger: number;
}

const STORY_PHASES = [
  { id: 0, label: '01 · Beans Falling', caption: 'Whole Nordic-roasted beans tumble into the burr hopper.' },
  { id: 1, label: '02 · Precision Grind', caption: 'Fresh aromatic grounds sift smoothly into the steel portafilter.' },
  { id: 2, label: '03 · Espresso Extraction', caption: 'Dark velvety espresso pulls slow with natural crema.' },
  { id: 3, label: '04 · Steamed Milk & Steam', caption: 'Silky microfoam settles while warm steam curls into cold air.' },
];

export const CoffeeGrinderStage: React.FC<CoffeeGrinderStageProps> = ({ replayTrigger }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activePhase, setActivePhase] = useState(0);
  const [localReplay, setLocalReplay] = useState(0);
  const startTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    startTimeRef.current = performance.now();
    setActivePhase(0);
  }, [replayTrigger, localReplay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = canvas.clientWidth || 560;
    let height = canvas.clientHeight || 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = canvas.clientWidth || 560;
      height = canvas.clientHeight || 420;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Physics coffee beans
    const beans = Array.from({ length: 24 }, (_, i) => ({
      x: width * 0.5 + (Math.random() - 0.5) * 44,
      y: -20 - i * 16,
      vx: (Math.random() - 0.5) * 28,
      vy: 65 + Math.random() * 45,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 4,
      rx: 6.2,
      ry: 4.1,
    }));

    const grounds = Array.from({ length: 48 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 24,
      y: height * 0.34,
      vy: 75 + Math.random() * 55,
      r: 1.1 + Math.random() * 1.4,
      alpha: 0.45 + Math.random() * 0.45,
    }));

    const steam: { x: number; y: number; vx: number; vy: number; r: number; age: number; max: number }[] = [];
    let last = performance.now();
    let steamAcc = 0;
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = ((now - startTimeRef.current) / 1000) % 12;

      const phase = elapsed < 3.0 ? 0 : elapsed < 6.0 ? 1 : elapsed < 9.0 ? 2 : 3;
      setActivePhase((prev) => (prev !== phase ? phase : prev));

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const hopperY = height * 0.24;
      const portafilterY = height * 0.54;
      const cupBottomY = height * 0.85;
      const cupTopY = height * 0.65;

      // Subtle glass grinder hopper silhouette
      ctx.save();
      ctx.strokeStyle = 'rgba(191, 216, 232, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 46, height * 0.11);
      ctx.lineTo(cx + 46, height * 0.11);
      ctx.lineTo(cx + 22, hopperY + 26);
      ctx.lineTo(cx - 22, hopperY + 26);
      ctx.closePath();
      ctx.fillStyle = 'rgba(23, 35, 49, 0.45)';
      ctx.fill();
      ctx.stroke();

      // Phase 0: Beans falling & bouncing into hopper
      beans.forEach((b, idx) => {
        if (!prefersReduced) {
          if (elapsed < 0.12) {
            b.y = -20 - idx * 14;
            b.x = cx + (Math.random() - 0.5) * 38;
            b.vy = 60 + Math.random() * 45;
          }
          b.vy += 260 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.rot += b.vrot * dt;

          const floorY = hopperY + 18 - (idx % 4) * 5;
          if (b.y > floorY) {
            b.y = floorY;
            b.vy *= -0.32;
            b.vx *= 0.72;
            b.vrot *= 0.6;
          }
          if (b.x < cx - 22) b.x = cx - 22;
          if (b.x > cx + 22) b.x = cx + 22;
        }

        // Realistic dark coffee bean with center crease
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = '#382A25';
        ctx.beginPath();
        ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(234, 227, 217, 0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-b.rx * 0.7, 0);
        ctx.quadraticCurveTo(0, 1.8, b.rx * 0.7, 0);
        ctx.strokeStyle = '#17191B';
        ctx.stroke();
        ctx.restore();
      });

      // Grinder burr chamber & Portafilter basket
      ctx.fillStyle = '#17191B';
      ctx.strokeStyle = 'rgba(199, 206, 213, 0.35)';
      ctx.beginPath();
      ctx.roundRect(cx - 32, hopperY + 28, 64, 30, 5);
      ctx.fill();
      ctx.stroke();

      // Phase 1: Fresh grounds sifting into portafilter
      if (phase === 1 || phase === 2) {
        grounds.forEach((g) => {
          if (!prefersReduced) {
            g.y += g.vy * dt;
            if (g.y > portafilterY - 4) {
              g.y = hopperY + 58;
              g.x = cx + (Math.random() - 0.5) * 26;
            }
          }
          ctx.fillStyle = `rgba(56, 42, 37, ${g.alpha})`;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Stainless Steel Portafilter
      ctx.fillStyle = '#24292E';
      ctx.strokeStyle = 'rgba(199, 206, 213, 0.48)';
      ctx.beginPath();
      ctx.roundRect(cx - 34, portafilterY - 6, 68, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx + 34, portafilterY - 3, 56, 8, 4);
      ctx.fill();

      // Phase 2-3: Twin-stream Espresso Extraction into Ceramic Cup
      const brewLevel = phase < 2 ? 0 : phase === 2 ? (elapsed - 6) / 3 : 1;
      if (phase >= 2 && phase <= 3) {
        const streamAlpha = phase === 2 ? 0.95 : Math.max(0, 1 - (elapsed - 9) * 1.4);
        if (streamAlpha > 0.02) {
          const grad = ctx.createLinearGradient(cx, portafilterY + 10, cx, cupBottomY - 12);
          grad.addColorStop(0, `rgba(118, 91, 75, ${streamAlpha})`);
          grad.addColorStop(0.5, `rgba(56, 42, 37, ${streamAlpha})`);
          grad.addColorStop(1, `rgba(234, 227, 217, ${streamAlpha * 0.7})`);
          ctx.fillStyle = grad;
          ctx.fillRect(cx - 8, portafilterY + 10, 3.5, cupTopY + 28 - portafilterY);
          ctx.fillRect(cx + 4.5, portafilterY + 10, 3.5, cupTopY + 28 - portafilterY);
        }
      }

      // Ceramic Espresso Cup
      const cupGrad = ctx.createLinearGradient(cx - 42, cupTopY, cx + 42, cupBottomY);
      cupGrad.addColorStop(0, '#EAE3D9');
      cupGrad.addColorStop(0.55, '#C7CED5');
      cupGrad.addColorStop(1, '#7D8792');
      ctx.fillStyle = cupGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 42, cupTopY);
      ctx.lineTo(cx + 42, cupTopY);
      ctx.quadraticCurveTo(cx + 38, cupBottomY, cx + 22, cupBottomY);
      ctx.lineTo(cx - 22, cupBottomY);
      ctx.quadraticCurveTo(cx - 38, cupBottomY, cx - 42, cupTopY);
      ctx.closePath();
      ctx.fill();

      // Cup handle
      ctx.strokeStyle = '#C7CED5';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx + 42, cupTopY + 24, 13, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // Espresso Crema & Steamed Milk inside Cup Rim
      if (brewLevel > 0.05) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cupTopY + 4, 38, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = phase === 3 ? '#765B4B' : '#382A25';
        ctx.fill();

        if (phase === 3) {
          const milkP = Math.min(1, (elapsed - 9) / 2.2);
          ctx.beginPath();
          ctx.ellipse(cx, cupTopY + 4, 24 * milkP, 5.5 * milkP, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 248, 250, 0.85)';
          ctx.fill();
        }
        ctx.restore();
      }

      // Phase 2-3: Delicate Steam Rising
      if (phase >= 2 && !prefersReduced) {
        steamAcc += dt;
        if (steamAcc > 0.16) {
          steamAcc = 0;
          steam.push({
            x: cx + (Math.random() - 0.5) * 26,
            y: cupTopY - 2,
            vx: (Math.random() - 0.5) * 14,
            vy: -32 - Math.random() * 14,
            r: 8 + Math.random() * 7,
            age: 0,
            max: 2.0,
          });
        }
      }

      for (let i = steam.length - 1; i >= 0; i--) {
        const s = steam[i];
        s.age += dt;
        if (s.age >= s.max) {
          steam.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += dt * 6;
        const life = s.age / s.max;
        const alpha = Math.min(1, life * 4) * (1 - life) * 0.32;
        const sg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
        sg.addColorStop(0, `rgba(245, 248, 250, ${alpha})`);
        sg.addColorStop(1, 'rgba(191, 216, 232, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative rounded-2xl bg-[#22303F] border border-[#C6D7E8]/22 overflow-hidden shadow-2xl">
      {/* Real Photorealistic Coffee Beans & Extraction Backdrop */}
      <img
        src={activePhase >= 2 ? STORY_MEDIA.pouroverBackdrop : STORY_MEDIA.beansBackdrop}
        alt="Freshly roasted coffee beans and steaming espresso extraction"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-28 transition-opacity duration-700"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1D2835] via-[#253445]/75 to-[#1D2835]/80"
      />

      <div className="relative z-10 h-[370px] sm:h-[420px]">
        <canvas ref={canvasRef} className="w-full h-full" />

        <button
          type="button"
          onClick={() => setLocalReplay((r) => r + 1)}
          className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D2835]/90 border border-[#C6D7E8]/28 text-xs font-medium text-[#FFFFFF] hover:bg-[#C42B2B] hover:border-[#C42B2B] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#9ad1f5]" />
          <span>Replay Grind &amp; Brew</span>
        </button>

        <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-[#1D2835]/92 border border-[#C6D7E8]/18 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#f4a6c1]">{STORY_PHASES[activePhase].label}</span>
            <div className="flex items-center gap-1.5">
              {STORY_PHASES.map((p) => (
                <span
                  key={p.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    p.id === activePhase ? 'w-6 bg-[#C42B2B]' : 'w-2 bg-[#C6D7E8]/30'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-[#C6D7E8]">{STORY_PHASES[activePhase].caption}</p>
        </div>
      </div>
    </div>
  );
};
