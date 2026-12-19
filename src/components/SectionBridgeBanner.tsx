import React, { useEffect, useState } from 'react';

export const SectionBridgeBanner: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docHeight)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const travelerPercent = 8 + scrollProgress * 84;

  return (
    <div
      aria-hidden="true"
      className="relative h-14 overflow-hidden bg-[#22303F] border-y border-[#C6D7E8]/15 select-none"
    >
      <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#E8F2FC]/22 to-transparent" />

      <div className="max-w-7xl mx-auto h-full relative px-6">
        {[12, 34, 58, 79, 92].map((pos, idx) => (
          <div
            key={pos}
            style={{ left: `${pos}%` }}
            className="absolute bottom-1 flex flex-col items-center opacity-70"
          >
            <div
              className="w-0 h-0 border-l-[8px] border-r-[8px] border-b-[18px] border-l-transparent border-r-transparent border-b-[#1B4936]"
              style={{ transform: `scale(${0.85 + (idx % 2) * 0.25})` }}
            />
          </div>
        ))}

        {/* Scroll-linked classic red-scarf top-hat snowman silhouette gliding across snow trail */}
        <div
          style={{ left: `${travelerPercent.toFixed(2)}%` }}
          className="absolute bottom-1.5 -translate-x-1/2 flex flex-col items-center transition-[left] duration-150 ease-out"
        >
          <div className="w-2.5 h-2 bg-[#1A1F26] rounded-t-[2px] -mb-[1px]" />
          <div className="w-3.5 h-[2px] bg-[#C42B2B]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#F7FBFF] shadow-sm -mb-0.5" />
          <div className="w-3.5 h-1 rounded-full bg-[#C42B2B]" />
          <div className="w-4 h-3.5 rounded-full bg-[#F7FBFF] shadow-sm" />
        </div>
      </div>
    </div>
  );
};
