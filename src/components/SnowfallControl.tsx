import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Snowflake } from 'lucide-react';

interface SnowfallControlProps {
  enabled: boolean;
  onChange: (next: boolean) => void;
}

export const SnowfallControl: React.FC<SnowfallControlProps> = ({ enabled, onChange }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  return (
    <div ref={rootRef} className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex items-center gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-44 rounded-lg bg-[#1D2835]/96 border border-[#C6D7E8]/28 p-2 shadow-2xl"
          >
            <p className="px-2.5 py-1.5 text-[11px] font-medium text-[#C6D7E8] tracking-wide">
              Snowfall Control
            </p>
            <div className="mt-1 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onChange(true);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  enabled
                    ? 'bg-[#C42B2B] text-[#FFFFFF]'
                    : 'text-[#C6D7E8] hover:bg-white/5 hover:text-[#FFFFFF]'
                }`}
              >
                <span>ON</span>
                <span className={`w-1.5 h-1.5 rounded-full ${enabled ? 'bg-[#FFFFFF]' : 'bg-[#C6D7E8]/30'}`} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(false);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  !enabled
                    ? 'bg-[#2C3E52] text-[#FFFFFF] border border-[#C6D7E8]/30'
                    : 'text-[#C6D7E8] hover:bg-white/5 hover:text-[#FFFFFF]'
                }`}
              >
                <span>OFF</span>
                <span className={`w-1.5 h-1.5 rounded-full ${!enabled ? 'bg-[#FFFFFF]' : 'bg-[#C6D7E8]/30'}`} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Snowfall is ${enabled ? 'ON' : 'OFF'}. Toggle snowfall.`}
        aria-expanded={open}
        title={`Snowfall: ${enabled ? 'ON' : 'OFF'}`}
        className={`px-3 h-10 rounded-full flex items-center justify-center gap-1.5 border transition-all duration-300 shadow-lg cursor-pointer ${
          enabled
            ? 'bg-[#1D2835]/95 border-[#9ad1f5]/60 text-[#FFFFFF] hover:bg-[#C42B2B] hover:border-[#C42B2B]'
            : 'bg-[#1D2835]/95 border-[#C6D7E8]/25 text-[#C6D7E8] hover:text-[#FFFFFF]'
        }`}
      >
        <Snowflake className="w-4 h-4" />
        <span className="text-[11px] font-semibold tracking-wider">{enabled ? 'ON' : 'OFF'}</span>
      </button>
    </div>
  );
};
