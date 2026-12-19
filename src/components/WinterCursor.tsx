import React, { useEffect, useRef, useState } from 'react';

export const WinterCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion || window.innerWidth < 768) return;

    setEnabled(true);
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(el?.closest('a, button, [role="button"], input, canvas'));
      setHoverInteractive(isInteractive);
    };

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 hidden md:block">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 w-8 h-8 rounded-full border transition-[width,height,margin,border-color] duration-200"
        style={{
          borderColor: hoverInteractive ? 'rgba(244, 166, 193, 0.92)' : 'rgba(230, 240, 250, 0.5)',
          width: hoverInteractive ? '38px' : '28px',
          height: hoverInteractive ? '38px' : '28px',
          marginLeft: hoverInteractive ? '-19px' : '-14px',
          marginTop: hoverInteractive ? '-19px' : '-14px',
          boxShadow: hoverInteractive ? '0 0 14px rgba(244, 166, 193, 0.35)' : 'none',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-[#FFFFFF]/95"
      />
    </div>
  );
};
