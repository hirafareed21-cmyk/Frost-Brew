import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { MenuCoffeeItem } from '../data/frostBrewData';

interface BeveragePrepStudioProps {
  drink: MenuCoffeeItem;
}

export const BeveragePrepStudio: React.FC<BeveragePrepStudioProps> = ({ drink }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [replaySeq, setReplaySeq] = useState(0);
  const [finishedReveal, setFinishedReveal] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setFinishedReveal(false);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = canvas.clientWidth || 440;
    let height = canvas.clientHeight || 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = canvas.clientWidth || 440;
      height = canvas.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isGlassDrink = drink.id === 'caramel-snow-brew' || drink.id === 'vanilla-cold-brew';
    const isColdDrink = drink.id === 'vanilla-cold-brew';
    const hasWhipped = drink.id === 'winter-mocha' || drink.id === 'classic-hot-chocolate';
    const hasChocBase = drink.id === 'winter-mocha' || drink.id === 'classic-hot-chocolate';
    const hasCinnamon = drink.id === 'cinnamon-cappuccino';
    const hasLatteArt = drink.id === 'snowflake-latte';

    const startTime = performance.now();
    const totalDuration = 10.5;

    const flakesOrDust = Array.from({ length: 34 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 76,
      y: height * 0.25 - Math.random() * 60,
      vy: 42 + Math.random() * 35,
      size: 1.3 + Math.random() * 2.2,
      rot: Math.random() * Math.PI,
      settled: false,
    }));

    const iceCubes = [
      { xOffset: -24, targetY: 0.62, delay: 0.3, rot: -0.25 },
      { xOffset: 16, targetY: 0.66, delay: 0.85, rot: 0.2 },
      { xOffset: -4, targetY: 0.55, delay: 1.4, rot: 0.12 },
    ];

    const condensation = Array.from({ length: 36 }, () => ({
      rx: (Math.random() - 0.5) * 86,
      ry: 0.44 + Math.random() * 0.36,
      r: 1.0 + Math.random() * 1.9,
    }));

    const steam: { x: number; y: number; vx: number; vy: number; r: number; age: number; max: number }[] = [];
    let last = performance.now();
    let steamAcc = 0;
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = prefersReduced ? totalDuration : Math.min((now - startTime) / 1000, totalDuration + 20);
      const progress = Math.min(1, elapsed / totalDuration);

      const nextStep = Math.min(
        drink.prepSteps.length - 1,
        Math.floor(progress * drink.prepSteps.length),
      );
      setStepIdx((prev) => (prev !== nextStep ? nextStep : prev));
      if (progress >= 0.94) setFinishedReveal(true);

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const counterY = height * 0.84;

      // Dark wooden café counter
      const woodGrad = ctx.createLinearGradient(0, counterY - 12, 0, height);
      woodGrad.addColorStop(0, '#2A201C');
      woodGrad.addColorStop(1, '#17191B');
      ctx.fillStyle = woodGrad;
      ctx.fillRect(0, counterY - 8, width, height - counterY + 8);
      ctx.strokeStyle = 'rgba(234, 227, 217, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, counterY - 8);
      ctx.lineTo(width, counterY - 8);
      ctx.stroke();

      const vesselTopY = isGlassDrink ? height * 0.38 : height * 0.47;
      const vesselBottomY = counterY - 6;
      const vesselHeight = vesselBottomY - vesselTopY;
      const halfTopW = isGlassDrink ? 46 : 62;
      const halfBotW = isGlassDrink ? 38 : 42;

      // Fill level timeline
      const baseFill = Math.min(1, Math.max(0, (elapsed - 0.8) / 3.4));
      const milkFill = Math.min(1, Math.max(0, (elapsed - 3.6) / 3.0));
      const totalFill = Math.min(0.92, baseFill * 0.54 + milkFill * 0.38);
      const surfaceY = vesselBottomY - vesselHeight * totalFill;

      // Tilted Pouring Jug / Metal Pitcher (active during pour phases)
      if (elapsed > 0.4 && elapsed < 7.1) {
        const isFirstPour = elapsed < 3.8;
        const jugX = isFirstPour ? cx - 68 : cx + 68;
        const jugY = height * 0.16;
        const tilt = isFirstPour ? 0.52 : -0.52;

        ctx.save();
        ctx.translate(jugX, jugY);
        ctx.rotate(tilt);
        ctx.fillStyle = isFirstPour && hasChocBase ? '#251D1A' : '#8C96A3';
        ctx.strokeStyle = 'rgba(245, 248, 250, 0.3)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-24, -22, 48, 52, 8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Glossy pouring liquid stream with viscosity curve
        const spoutX = isFirstPour ? cx - 44 : cx + 44;
        const streamColor =
          isFirstPour && hasChocBase
            ? '#382A25'
            : isFirstPour
              ? '#4A342B'
              : '#EAE3D9';
        const streamHighlight = isFirstPour ? 'rgba(234, 227, 217, 0.28)' : 'rgba(245, 248, 250, 0.75)';

        ctx.save();
        ctx.strokeStyle = streamColor;
        ctx.lineWidth = isFirstPour && hasChocBase ? 9 : 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(spoutX, jugY + 20);
        ctx.quadraticCurveTo(cx + (isFirstPour ? -12 : 12), (jugY + surfaceY) * 0.52, cx, Math.min(surfaceY + 4, vesselBottomY - 12));
        ctx.stroke();

        ctx.strokeStyle = streamHighlight;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(spoutX + (isFirstPour ? -1 : 1), jugY + 20);
        ctx.quadraticCurveTo(cx + (isFirstPour ? -13 : 13), (jugY + surfaceY) * 0.52, cx - 1, Math.min(surfaceY + 2, vesselBottomY - 12));
        ctx.stroke();
        ctx.restore();
      }

      // Clip interior of cup or tall glass for realistic liquid layers & ripples
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfTopW, vesselTopY);
      ctx.lineTo(cx + halfTopW, vesselTopY);
      ctx.quadraticCurveTo(cx + halfTopW - 4, vesselBottomY, cx + halfBotW, vesselBottomY);
      ctx.lineTo(cx - halfBotW, vesselBottomY);
      ctx.quadraticCurveTo(cx - halfTopW + 4, vesselBottomY, cx - halfTopW, vesselTopY);
      ctx.closePath();

      if (isGlassDrink) {
        ctx.fillStyle = 'rgba(191, 216, 232, 0.1)';
        ctx.fill();
      } else {
        const mugBg = ctx.createLinearGradient(cx - halfTopW, vesselTopY, cx + halfTopW, vesselBottomY);
        mugBg.addColorStop(0, '#EAE3D9');
        mugBg.addColorStop(0.65, '#C7CED5');
        mugBg.addColorStop(1, '#78828E');
        ctx.fillStyle = mugBg;
        ctx.fill();
      }

      // Liquid body inside glass (for layered glass drinks)
      if (isGlassDrink && totalFill > 0.02) {
        ctx.save();
        ctx.clip();

        // Ice cubes dropping into Vanilla Cold Brew
        if (isColdDrink) {
          iceCubes.forEach((cube) => {
            const cAge = Math.max(0, elapsed - cube.delay);
            if (cAge > 0) {
              const dropT = Math.min(1, cAge / 0.55);
              const bounce = Math.sin(dropT * Math.PI) * 14 * (1 - dropT);
              const cyPos = height * (0.25 + (cube.targetY - 0.25) * dropT) - bounce;
              ctx.save();
              ctx.translate(cx + cube.xOffset, cyPos);
              ctx.rotate(cube.rot);
              ctx.fillStyle = 'rgba(245, 248, 250, 0.26)';
              ctx.strokeStyle = 'rgba(245, 248, 250, 0.65)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.roundRect(-14, -14, 28, 28, 5);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          });
        }

        const liqGrad = ctx.createLinearGradient(0, surfaceY, 0, vesselBottomY);
        if (milkFill > 0.05) {
          liqGrad.addColorStop(0, '#EAE3D9');
          liqGrad.addColorStop(0.32 * milkFill + 0.08, '#9D8372');
          liqGrad.addColorStop(0.62, '#4A362E');
          liqGrad.addColorStop(1, '#261C18');
        } else {
          liqGrad.addColorStop(0, '#4A362E');
          liqGrad.addColorStop(1, '#221915');
        }
        ctx.fillStyle = liqGrad;
        ctx.fillRect(cx - halfTopW - 6, surfaceY, halfTopW * 2 + 12, vesselBottomY - surfaceY + 6);

        // Swirling cream eddies inside glass
        if (milkFill > 0.1) {
          ctx.strokeStyle = 'rgba(245, 248, 250, 0.36)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx - 22, surfaceY + 10);
          ctx.bezierCurveTo(cx - 4, surfaceY + 34, cx + 24, surfaceY + 42, cx - 10, surfaceY + 84);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();

      // Ceramic mug rim & handle OR glass specular edges
      if (isGlassDrink) {
        ctx.strokeStyle = 'rgba(245, 248, 250, 0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - halfTopW, vesselTopY);
        ctx.lineTo(cx - halfBotW, vesselBottomY);
        ctx.lineTo(cx + halfBotW, vesselBottomY);
        ctx.lineTo(cx + halfTopW, vesselTopY);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, vesselTopY, halfTopW, 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Glass reflection highlight
        ctx.strokeStyle = 'rgba(245, 248, 250, 0.25)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - halfTopW + 8, vesselTopY + 14);
        ctx.lineTo(cx - halfBotW + 6, vesselBottomY - 14);
        ctx.stroke();

        // Condensation droplets for Vanilla Cold Brew
        if (isColdDrink && elapsed > 3.2) {
          const dropAlpha = Math.min(0.85, (elapsed - 3.2) * 0.25);
          condensation.forEach((d) => {
            ctx.fillStyle = `rgba(245, 248, 250, ${dropAlpha * 0.55})`;
            ctx.beginPath();
            ctx.arc(cx + d.rx * 0.85, height * d.ry, d.r, 0, Math.PI * 2);
            ctx.fill();
          });
        }
      } else {
        // Ceramic Mug Handle
        ctx.strokeStyle = '#C7CED5';
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.arc(cx + halfTopW - 3, vesselTopY + 40, 18, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }

      // Surface Ellipse inside Top of Ceramic Cup (Liquid + Concentric Ripples + Latte Art + Foam)
      if (!isGlassDrink) {
        const rimSurfY = vesselTopY + 8;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, rimSurfY, halfTopW - 4, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1C1614';
        ctx.fill();
        ctx.clip();

        if (totalFill > 0.05) {
          const surfGrad = ctx.createRadialGradient(cx, rimSurfY, 4, cx, rimSurfY, halfTopW);
          if (hasChocBase) {
            surfGrad.addColorStop(0, milkFill > 0.3 ? '#5E4237' : '#4A3128');
            surfGrad.addColorStop(1, '#2B1D17');
          } else {
            surfGrad.addColorStop(0, milkFill > 0.3 ? '#8C6E5B' : '#573E32');
            surfGrad.addColorStop(1, '#382A25');
          }
          ctx.fillStyle = surfGrad;
          ctx.fillRect(cx - halfTopW, rimSurfY - 18, halfTopW * 2, 36);

          // Concentric surface ripples during pouring
          if (elapsed > 0.8 && elapsed < 7.1) {
            for (let r = 0; r < 3; r++) {
              const phase = ((elapsed * 1.4 + r * 0.33) % 1);
              ctx.strokeStyle = `rgba(234, 227, 217, ${(1 - phase) * 0.42})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.ellipse(cx, rimSurfY, 8 + phase * 44, 3 + phase * 10, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          // Snowflake Latte Art rosetta swirling onto surface
          if (hasLatteArt && elapsed > 4.6) {
            const artP = Math.min(1, (elapsed - 4.6) / 2.6);
            ctx.fillStyle = `rgba(245, 248, 250, ${artP * 0.88})`;
            for (let petal = 0; petal < 5; petal++) {
              const py = rimSurfY - 6 + petal * 3;
              const pw = (16 - petal * 2.2) * artP;
              ctx.beginPath();
              ctx.ellipse(cx, py, pw, 2.5, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();

        // Cinnamon Cappuccino: Foam rising cleanly above cup rim
        if (hasCinnamon && elapsed > 4.8) {
          const foamP = Math.min(1, (elapsed - 4.8) / 2.2);
          ctx.save();
          ctx.fillStyle = '#F5F8FA';
          ctx.beginPath();
          ctx.ellipse(cx, vesselTopY + 5 - foamP * 6, (halfTopW - 6) * foamP, 13 * foamP, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Caramel Drizzle for Caramel Snow Brew
      if (drink.id === 'caramel-snow-brew' && elapsed > 6.2) {
        const cP = Math.min(1, (elapsed - 6.2) / 1.8);
        ctx.save();
        ctx.strokeStyle = 'rgba(118, 91, 75, 0.92)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(cx - 26, vesselTopY + 4);
        ctx.bezierCurveTo(cx - 8, vesselTopY + 12, cx + 10, vesselTopY - 4, cx - 26 + 52 * cP, vesselTopY + 5);
        ctx.stroke();
        ctx.restore();
      }

      // Whipped Cream & Chocolate Drizzle (Hot Chocolate & Winter Mocha)
      if (hasWhipped && elapsed > 6.3) {
        const wP = Math.min(1, (elapsed - 6.3) / 1.8);
        ctx.save();
        ctx.fillStyle = '#F5F8FA';
        ctx.beginPath();
        ctx.ellipse(cx, vesselTopY + 4, 38 * wP, 11 * wP, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, vesselTopY - 6 * wP, 26 * wP, 9 * wP, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, vesselTopY - 14 * wP, 14 * wP, 6 * wP, 0, 0, Math.PI * 2);
        ctx.fill();

        if (elapsed > 7.8) {
          const dP = Math.min(1, (elapsed - 7.8) / 1.4);
          ctx.strokeStyle = '#382A25';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 22, vesselTopY - 2);
          ctx.quadraticCurveTo(cx, vesselTopY - 16, cx - 22 + 44 * dP, vesselTopY);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Subtle cream-white & cocoa glow behind hot ceramic mugs
      if (!isColdDrink && totalFill > 0.1) {
        const glowGrad = ctx.createRadialGradient(cx, vesselTopY + 26, 8, cx, vesselTopY + 26, 120);
        glowGrad.addColorStop(0, 'rgba(250, 247, 242, 0.2)');
        glowGrad.addColorStop(1, 'rgba(250, 247, 242, 0)');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(cx - 130, vesselTopY - 95, 260, 240);
      }

      // Falling Chocolate Flakes OR Cinnamon Powder Dust
      if ((hasWhipped || hasCinnamon) && elapsed > 7.2) {
        flakesOrDust.forEach((f) => {
          if (!prefersReduced && !f.settled) {
            f.y += f.vy * dt;
            if (f.y >= vesselTopY - 3) {
              f.y = vesselTopY - 3;
              f.settled = true;
            }
          }
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.fillStyle = hasCinnamon ? 'rgba(118, 91, 75, 0.85)' : '#2A1D18';
          ctx.fillRect(-f.size, -f.size * 0.6, f.size * 2, f.size * 1.2);
          ctx.restore();
        });
      }

      // Floating Marshmallows gently bobbing atop Classic Hot Chocolate
      if (drink.id === 'classic-hot-chocolate' && elapsed > 6.8) {
        const mFade = Math.min(1, (elapsed - 6.8) / 1.0);
        const marshOffsets = [
          { x: -18, y: -14, r: 0.15, phase: 0 },
          { x: 0, y: -20, r: -0.1, phase: 1.8 },
          { x: 17, y: -13, r: 0.2, phase: 3.4 },
        ];
        marshOffsets.forEach((m) => {
          const bob = prefersReduced ? 0 : Math.sin(now * 0.0025 + m.phase) * 2.5;
          ctx.save();
          ctx.translate(cx + m.x, vesselTopY + m.y + bob);
          ctx.rotate(m.r);
          ctx.globalAlpha = mFade;
          ctx.fillStyle = '#FAF6F0';
          ctx.strokeStyle = 'rgba(217, 203, 184, 0.85)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(-7, -6, 14, 12, 3.5);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });
      }

      // Rising Steam for Hot Drinks
      if (!isColdDrink && elapsed > 4.2 && !prefersReduced) {
        steamAcc += dt;
        if (steamAcc > 0.16) {
          steamAcc = 0;
          steam.push({
            x: cx + (Math.random() - 0.5) * 38,
            y: vesselTopY - 10,
            vx: (Math.random() - 0.5) * 14,
            vy: -34 - Math.random() * 14,
            r: 9 + Math.random() * 8,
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
        const alpha = Math.min(1, life * 4) * (1 - life) * 0.34;
        const sg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
        sg.addColorStop(0, `rgba(245, 248, 250, ${alpha})`);
        sg.addColorStop(1, 'rgba(191, 216, 232, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [drink, replaySeq]);

  return (
    <div className="relative h-full min-h-[340px] md:min-h-[430px] bg-[#1D2835] overflow-hidden flex flex-col justify-between">
      {/* Subtle Blurred Cabin Backdrop + Final Macro Photo Crossfade */}
      <img
        src={drink.image}
        alt={drink.imageAlt}
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
          finishedReveal ? 'opacity-90' : 'opacity-20 blur-sm scale-105'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 bg-gradient-to-t from-[#1D2835] via-[#253445]/65 to-[#1D2835]/75 ${
          finishedReveal ? 'opacity-45' : 'opacity-100'
        }`}
      />

      {/* Fluid & Ingredient Pour Simulation Canvas */}
      <canvas
        ref={canvasRef}
        className={`relative z-10 w-full flex-1 transition-opacity duration-700 ${
          finishedReveal ? 'opacity-25' : 'opacity-100'
        }`}
      />

      {/* Top Controls & Replay */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2">
        <span className="px-2.5 py-1 rounded-md bg-[#1D2835]/90 border border-[#C6D7E8]/28 text-[11px] font-medium text-[#F7FAFD]">
          {finishedReveal ? 'Finished Craft' : 'Live Preparation'}
        </span>
        <button
          type="button"
          onClick={() => setReplaySeq((c) => c + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#1D2835]/90 border border-[#C6D7E8]/28 text-[11px] font-semibold text-[#FFFFFF] hover:bg-[#C42B2B] hover:border-[#C42B2B] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#9ad1f5]" />
          <span>Replay</span>
        </button>
      </div>

      {/* Ingredient Sequence Footer */}
      <div className="relative z-20 px-4 py-3 bg-[#1D2835]/94 border-t border-[#C6D7E8]/15">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#F7FAFD] truncate">{drink.prepSteps[stepIdx]}</p>
          <span className="text-[11px] text-[#f4a6c1] tabular-nums shrink-0">
            {stepIdx + 1}/{drink.prepSteps.length}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1">
          {drink.prepSteps.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-colors duration-300 ${
                idx <= stepIdx ? 'bg-[#C42B2B]' : 'bg-[#C6D7E8]/25'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
