import React, { useEffect, useRef } from 'react';
import { Shovel } from 'lucide-react';
import { MenuCoffeeItem } from '../data/frostBrewData';

interface MenuCoffeeCardProps {
  coffee: MenuCoffeeItem;
  cardIndex: number;
  onInspect: (item: MenuCoffeeItem) => void;
  onQuickAdd: (item: MenuCoffeeItem) => void;
}

export const MenuCoffeeCard: React.FC<MenuCoffeeCardProps> = ({
  coffee,
  cardIndex,
  onInspect,
  onQuickAdd,
}) => {
  const snowStripRef = useRef<HTMLCanvasElement | null>(null);
  const triggerSweepRef = useRef(0);

  // Interactive Canvas Strip directly under each coffee showing cool icy blue-white snow mounds
  // cleared repeatedly by the classic red-scarf, red-band top-hat, orange-carrot-nose snowman with shovel!
  useEffect(() => {
    const canvas = snowStripRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = canvas.clientWidth || 360;
    const height = 58;

    const resize = () => {
      width = canvas.clientWidth || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const iceSegments = Array.from({ length: 18 }, (_, i) => ({
      x: (i / 17) * width,
      height: 11 + (i % 3) * 4,
      clearedAmount: 0,
    }));

    const flyingFlakes: { x: number; y: number; vx: number; vy: number; r: number; life: number }[] = [];

    let cycleTime = cardIndex * 1.35;
    let lastSweepRequest = triggerSweepRef.current;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (triggerSweepRef.current !== lastSweepRequest) {
        lastSweepRequest = triggerSweepRef.current;
        cycleTime = 0.8;
      }

      if (!prefersReduced) {
        cycleTime = (cycleTime + dt) % 8.5;
      }

      let snowmanX = -32;
      let isShoveling = false;

      if (cycleTime < 1.2) {
        snowmanX = -28;
        iceSegments.forEach((seg) => {
          seg.clearedAmount = Math.max(0, seg.clearedAmount - dt * 1.8);
        });
      } else if (cycleTime < 5.4) {
        const sweepP = (cycleTime - 1.2) / 4.2;
        snowmanX = -24 + sweepP * (width + 48);
        isShoveling = true;

        iceSegments.forEach((seg) => {
          if (seg.x < snowmanX + 16 && seg.clearedAmount < 1) {
            seg.clearedAmount = Math.min(1, seg.clearedAmount + dt * 6);
            if (Math.random() < 0.35 && flyingFlakes.length < 24) {
              flyingFlakes.push({
                x: snowmanX + 18,
                y: height - 10,
                vx: 38 + Math.random() * 55,
                vy: -42 - Math.random() * 48,
                r: 1.5 + Math.random() * 2.2,
                life: 1,
              });
            }
          }
        });
      } else if (cycleTime < 7.2) {
        snowmanX = width + 24;
      } else {
        const refillP = (cycleTime - 7.2) / 1.3;
        iceSegments.forEach((seg) => {
          seg.clearedAmount = Math.max(0, 1 - refillP);
        });
      }

      ctx.clearRect(0, 0, width, height);

      // Misty Alpine Slate-Blue Shelf Background
      const shelfGrad = ctx.createLinearGradient(0, 0, 0, height);
      shelfGrad.addColorStop(0, '#2A3B4E');
      shelfGrad.addColorStop(1, '#1B2531');
      ctx.fillStyle = shelfGrad;
      ctx.fillRect(0, 0, width, height);

      // Cobblestone / slate ledge strip
      ctx.fillStyle = '#405366';
      ctx.fillRect(0, height - 6, width, 6);

      // Piled Icy Blue-White Snow Mounds & Sharp Ice Crystals under coffee
      for (let i = 0; i < iceSegments.length; i++) {
        const seg = iceSegments[i];
        const remaining = 1 - seg.clearedAmount;
        if (remaining <= 0.04) continue;
        const h = seg.height * remaining;
        const segW = width / (iceSegments.length - 1) + 4;

        ctx.fillStyle = `rgba(242, 248, 255, ${0.92 * remaining})`;
        ctx.beginPath();
        ctx.ellipse(seg.x, height - 5, segW * 0.72, h, 0, Math.PI, 0);
        ctx.fill();

        if (i % 2 === 0 && remaining > 0.25) {
          ctx.fillStyle = `rgba(196, 224, 248, ${0.95 * remaining})`;
          ctx.strokeStyle = `rgba(108, 146, 184, ${0.55 * remaining})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(seg.x - 6, height - 5);
          ctx.lineTo(seg.x - 2, height - 5 - h * 0.95);
          ctx.lineTo(seg.x + 6, height - 5 - h * 0.55);
          ctx.lineTo(seg.x + 8, height - 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // Flying snow flakes kicked up by shovel
      for (let i = flyingFlakes.length - 1; i >= 0; i--) {
        const f = flyingFlakes[i];
        f.vy += 170 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.life -= dt * 1.9;
        if (f.life <= 0 || f.y > height) {
          flyingFlakes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(245, 250, 255, ${f.life})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Classic Snowman matching image_cbeb9223.png clearing snow with red shovel!
      if (snowmanX > -30 && snowmanX < width + 30) {
        const scoopMotion = isShoveling ? Math.sin(now * 0.01) * 4.5 : 0;
        const baseY = height - 6;

        ctx.save();
        ctx.translate(snowmanX, baseY);
        ctx.rotate(isShoveling ? 0.14 + scoopMotion * 0.012 : 0);

        // Chubby 3-snowball white body with cool blue-white shading
        ctx.fillStyle = '#F7FBFF';
        ctx.beginPath();
        ctx.arc(0, -10.5, 9.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, -23.5, 7.2, 0, Math.PI * 2);
        ctx.fill();

        // Coal buttons
        ctx.fillStyle = '#14171C';
        ctx.beginPath();
        ctx.arc(2.8, -11, 1.3, 0, Math.PI * 2);
        ctx.arc(2.8, -22, 1.2, 0, Math.PI * 2);
        ctx.fill();

        // Vibrant Red Knitted Scarf & Fringed Tail
        ctx.fillStyle = '#C42B2B';
        ctx.fillRect(-6.5, -29.5, 13, 3.4);
        ctx.fillRect(-6, -27, 3.4, 8);
        ctx.fillStyle = '#8F1A1A';
        ctx.fillRect(-6, -19.5, 1, 2);
        ctx.fillRect(-4.2, -19.5, 1, 2);

        // Head
        ctx.fillStyle = '#F7FBFF';
        ctx.beginPath();
        ctx.arc(0, -34.5, 5.8, 0, Math.PI * 2);
        ctx.fill();

        // Coal Eye & Dot Smile
        ctx.fillStyle = '#14171C';
        ctx.beginPath();
        ctx.arc(2.3, -35.6, 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(1.8, -32.2, 0.7, 0, Math.PI * 2);
        ctx.arc(3.2, -32.6, 0.7, 0, Math.PI * 2);
        ctx.fill();

        // Bright Orange Carrot Nose
        ctx.fillStyle = '#EE7522';
        ctx.beginPath();
        ctx.moveTo(4.2, -34.8);
        ctx.lineTo(10.0, -33.7);
        ctx.lineTo(4.2, -32.6);
        ctx.closePath();
        ctx.fill();

        // Classic Black Top Hat with Red Band & Snow Rim Dusting
        ctx.fillStyle = '#1A1F26';
        ctx.fillRect(-7.5, -40.2, 15, 1.9);
        ctx.fillRect(-5.0, -47.0, 10, 7.2);
        ctx.fillStyle = '#C42B2B';
        ctx.fillRect(-5.0, -42.2, 10, 2.0);
        ctx.fillStyle = '#F7FBFF';
        ctx.fillRect(-5.0, -47.2, 10, 1.3);

        // Wooden Shovel Handle + Red Scoop Blade clearing ice!
        const bladeX = 16 + scoopMotion;
        ctx.strokeStyle = '#6A442E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-1, -22);
        ctx.lineTo(bladeX, -4);
        ctx.stroke();

        ctx.fillStyle = '#C42B2B';
        ctx.strokeStyle = '#7D1919';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.roundRect(bladeX - 2, -9.5, 9.5, 8.5, 2);
        ctx.fill();
        ctx.stroke();

        // Brown Twig Arm holding shovel
        ctx.strokeStyle = '#5C3C28';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(2, -24);
        ctx.lineTo(6.5 + scoopMotion * 0.4, -15);
        ctx.stroke();

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [cardIndex]);

  return (
    <div className="gsap-reveal group rounded-xl bg-[#22303F] border border-[#C6D7E8]/20 hover:border-[#f4a6c1]/60 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col shadow-xl">
      <div
        onClick={() => onInspect(coffee)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect(coffee);
          }
        }}
        aria-label={`Watch preparation animation and customize ${coffee.name}`}
        className="relative h-56 overflow-hidden bg-[#1D2835] cursor-pointer"
      >
        <img
          src={coffee.image}
          alt={coffee.imageAlt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-8 flex justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        >
          <span className="w-3 h-10 rounded-full bg-[#FFFFFF]/45 blur-md animate-steam-1" />
          <span className="w-4 h-12 rounded-full bg-[#E6F1FC]/35 blur-md animate-steam-2" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#22303F] via-[#22303F]/30 to-transparent" />
        <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-md bg-[#1D2835]/90 border border-[#C6D7E8]/30 text-[11px] font-medium text-[#F7FAFD]">
          Watch Brew
        </span>
      </div>

      {/* Icy Snow Mound Resting Beneath Coffee + Classic Red-Scarf Top-Hat Snowman Shoveling It */}
      <div
        onClick={() => {
          triggerSweepRef.current += 1;
        }}
        title="Click to call snowman with shovel tool to clear snow & ice"
        className="relative border-y border-[#C6D7E8]/18 bg-[#1B2531] cursor-pointer select-none"
      >
        <canvas ref={snowStripRef} className="block w-full h-[58px]" />
        <div className="pointer-events-none absolute top-1.5 right-2.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#C6D7E8]">
          <Shovel className="w-3 h-3 text-[#9ad1f5]" />
          <span>Clearing Ice</span>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between bg-[#22303F]">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <h3
              onClick={() => onInspect(coffee)}
              className="font-serif-display text-xl font-semibold text-[#FFFFFF] hover:text-[#f4a6c1] transition-colors cursor-pointer"
            >
              {coffee.name}
            </h3>
            <span className="text-base font-semibold text-[#F7FAFD] tabular-nums shrink-0">
              ${coffee.basePrice.toFixed(2)}
            </span>
          </div>
          <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#C6D7E8]">
            {coffee.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#C6D7E8]/14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onInspect(coffee)}
            className="text-xs font-medium text-[#DCE9F7] hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            Prepare &amp; Customize
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd(coffee)}
            className="px-4 py-2 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#D83737] transition-colors cursor-pointer whitespace-nowrap"
          >
            Add to Order
          </button>
        </div>
      </div>
    </div>
  );
};
