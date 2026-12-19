import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CoffeeSize, MenuCoffeeItem, SIZE_PRICE_DELTA } from '../data/frostBrewData';

export interface CartOrderEntry {
  key: string;
  item: MenuCoffeeItem;
  size: CoffeeSize;
  quantity: number;
}

export interface ConfirmedDemoOrder {
  customerName: string;
  contactInfo: string;
  fulfillmentMode: 'delivery' | 'pickup';
  primaryItem: MenuCoffeeItem;
  orderNumber: string;
}

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: CartOrderEntry[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveEntry: (key: string) => void;
  onConfirmOrder: (order: ConfirmedDemoOrder) => void;
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  open,
  onClose,
  entries,
  onUpdateQty,
  onRemoveEntry,
  onConfirmOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [fulfillmentMode, setFulfillmentMode] = useState<'delivery' | 'pickup'>('delivery');
  const [validationError, setValidationError] = useState('');

  const subtotal = entries.reduce((sum, entry) => {
    const unit = Math.max(2, entry.item.basePrice + SIZE_PRICE_DELTA[entry.size]);
    return sum + unit * entry.quantity;
  }, 0);

  const totalQuantity = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const qualifiesForCookie = totalQuantity >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (entries.length === 0) {
      setValidationError('Please add at least one coffee from the menu first.');
      return;
    }
    if (!customerName.trim()) {
      setValidationError('Please enter your name for the café cup label.');
      return;
    }
    if (!contactInfo.trim()) {
      setValidationError('Please provide an email or phone number for pickup notification.');
      return;
    }

    setValidationError('');
    const orderNumber = `FB-${Math.floor(1000 + Math.random() * 9000)}`;
    onConfirmOrder({
      customerName: customerName.trim(),
      contactInfo: contactInfo.trim(),
      fulfillmentMode,
      primaryItem: entries[0].item,
      orderNumber,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#141D28]/80"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Interactive Demo Checkout"
            className="relative z-10 w-full max-w-md h-full bg-[#1D2835] border-l border-[#C6D7E8]/18 flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-[#C6D7E8]/15 flex items-center justify-between bg-[#253445]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#C42B2B] flex items-center justify-center text-[#FFFFFF]">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#FFFFFF]">Your Winter Order</h2>
                  <p className="text-xs text-[#f4a6c1]">Interactive Demo Checkout</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order drawer"
                className="p-2 rounded-lg text-[#C6D7E8] hover:text-[#FFFFFF] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 bg-[#22303F]/90 border-b border-[#C6D7E8]/15">
              <p className="text-xs text-[#C6D7E8]">
                Demo Preview: No payment is charged. Confirming launches our classic Snowman Delivery scene with your cup.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {entries.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#253445] border border-[#C6D7E8]/28 flex items-center justify-center text-[#9ad1f5]">
                    <Coffee className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#FFFFFF]">Your tray is currently empty</p>
                  <p className="mt-1.5 text-xs text-[#C6D7E8]">
                    Choose a signature coffee from the menu to start your demo order.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {entries.map((entry) => {
                      const unit = Math.max(2, entry.item.basePrice + SIZE_PRICE_DELTA[entry.size]);
                      return (
                        <div
                          key={entry.key}
                          className="flex gap-3.5 p-3 rounded-xl bg-[#22303F] border border-[#C6D7E8]/18"
                        >
                          <img
                            src={entry.item.image}
                            alt={entry.item.imageAlt}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="text-sm font-semibold text-[#FFFFFF] truncate">
                                  {entry.item.name}
                                </h3>
                                <p className="text-xs text-[#C6D7E8]">{entry.size} Size</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveEntry(entry.key)}
                                aria-label={`Remove ${entry.item.name}`}
                                className="text-[#C6D7E8] hover:text-[#FFFFFF] p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2.5 rounded-md bg-[#1D2835] border border-[#C6D7E8]/22 px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(entry.key, -1)}
                                  aria-label="Decrease quantity"
                                  className="text-[#C6D7E8] hover:text-[#FFFFFF] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-medium text-[#FFFFFF] tabular-nums w-4 text-center">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(entry.key, 1)}
                                  aria-label="Increase quantity"
                                  className="text-[#C6D7E8] hover:text-[#FFFFFF] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="text-sm font-semibold text-[#FFFFFF] tabular-nums">
                                ${(unit * entry.quantity).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {qualifiesForCookie && (
                    <div className="rounded-lg bg-[#233d3a] border border-[#a2e0ce]/50 px-4 py-2.5">
                      <p className="text-xs font-medium text-[#F7FAFD]">
                        Winter Treat Applied · Complimentary Fresh Cookie Included
                      </p>
                    </div>
                  )}

                  <form id="demo-checkout-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <div>
                      <p className="text-xs font-medium text-[#F7FAFD] mb-2">Fulfillment Option</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFulfillmentMode('delivery')}
                          className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            fulfillmentMode === 'delivery'
                              ? 'bg-[#C42B2B] text-[#FFFFFF] border-[#C42B2B]'
                              : 'bg-[#22303F] text-[#C6D7E8] border-[#C6D7E8]/20 hover:text-[#FFFFFF]'
                          }`}
                        >
                          Village Delivery
                        </button>
                        <button
                          type="button"
                          onClick={() => setFulfillmentMode('pickup')}
                          className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            fulfillmentMode === 'pickup'
                              ? 'bg-[#C42B2B] text-[#FFFFFF] border-[#C42B2B]'
                              : 'bg-[#22303F] text-[#C6D7E8] border-[#C6D7E8]/20 hover:text-[#FFFFFF]'
                          }`}
                        >
                          Cabin Pickup
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="customer-name" className="block text-xs font-medium text-[#F7FAFD] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Clara Lindqvist"
                        className="w-full rounded-lg bg-[#22303F] border border-[#C6D7E8]/22 px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#C6D7E8]/55 focus:outline-none focus:border-[#f4a6c1]"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-info" className="block text-xs font-medium text-[#F7FAFD] mb-1.5">
                        Contact Email or Phone
                      </label>
                      <input
                        id="contact-info"
                        type="text"
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
                        placeholder="e.g. clara@example.com"
                        className="w-full rounded-lg bg-[#22303F] border border-[#C6D7E8]/22 px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#C6D7E8]/55 focus:outline-none focus:border-[#f4a6c1]"
                      />
                    </div>

                    {validationError && (
                      <p className="text-xs text-[#FFFFFF] bg-[#C42B2B]/25 border border-[#C42B2B] rounded-lg px-3 py-2">
                        {validationError}
                      </p>
                    )}
                  </form>
                </>
              )}
            </div>

            <div className="px-6 py-5 border-t border-[#C6D7E8]/15 bg-[#253445] space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#C6D7E8]">Subtotal ({totalQuantity} items)</span>
                <span className="text-lg font-semibold text-[#FFFFFF] tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                form="demo-checkout-form"
                disabled={entries.length === 0}
                className="w-full py-3.5 rounded-lg bg-[#C42B2B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#D83737] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Place Order · Preview Snowman Delivery
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
