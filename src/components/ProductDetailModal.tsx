import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { CoffeeSize, MenuCoffeeItem, SIZE_PRICE_DELTA } from '../data/frostBrewData';
import { BeveragePrepStudio } from './BeveragePrepStudio';

interface ProductDetailModalProps {
  item: MenuCoffeeItem | null;
  onClose: () => void;
  onAddToOrder: (item: MenuCoffeeItem, size: CoffeeSize, quantity: number) => void;
}

const SIZES: CoffeeSize[] = ['Small', 'Regular', 'Large'];

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onAddToOrder,
}) => {
  const [size, setSize] = useState<CoffeeSize>('Regular');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) {
      setSize('Regular');
      setQuantity(1);
    }
  }, [item]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (item) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  const unitPrice = item ? Math.max(2, item.basePrice + SIZE_PRICE_DELTA[size]) : 0;
  const totalPrice = unitPrice * quantity;

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141D28]/88"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-4xl rounded-xl bg-[#22303F] border border-[#C6D7E8]/30 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            <div className="md:col-span-7 border-b md:border-b-0 md:border-r border-[#C6D7E8]/15">
              <BeveragePrepStudio drink={item} />
            </div>

            <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between bg-[#22303F]">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#f4a6c1]">Barista Craft Studio</p>
                    <h3 className="font-serif-display mt-1 text-2xl font-semibold text-[#FFFFFF]">{item.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close product details"
                    className="p-1.5 rounded-lg text-[#C6D7E8] hover:text-[#FFFFFF] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#DCE9F7]">{item.description}</p>
                <p className="mt-3 text-xs text-[#C6D7E8]">{item.tastingNotes}</p>

                <div className="mt-6">
                  <p className="text-xs font-medium text-[#FFFFFF]">Select Cup Size</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {SIZES.map((option) => {
                      const active = size === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSize(option)}
                          className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C42B2B] text-[#FFFFFF] border-[#C42B2B]'
                              : 'bg-[#1D2835]/85 text-[#C6D7E8] border-[#C6D7E8]/22 hover:border-[#f4a6c1]/60 hover:text-[#FFFFFF]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#C6D7E8]">Quantity</p>
                    <div className="mt-1.5 inline-flex items-center gap-3 rounded-lg bg-[#1D2835]/88 border border-[#C6D7E8]/22 px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="text-[#C6D7E8] hover:text-[#FFFFFF] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-medium text-[#FFFFFF] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(12, q + 1))}
                        aria-label="Increase quantity"
                        className="text-[#C6D7E8] hover:text-[#FFFFFF] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#C6D7E8]">Total</p>
                    <p className="mt-1 text-2xl font-semibold text-[#FFFFFF] tabular-nums">
                      ${totalPrice.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToOrder(item, size, quantity);
                  onClose();
                }}
                className="mt-7 w-full py-3 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#D83737] transition-colors cursor-pointer"
              >
                Add to Order · ${totalPrice.toFixed(2)}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
