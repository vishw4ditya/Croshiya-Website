import { useState, useMemo } from 'react';
import { Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CHECKOUT_ADDONS, formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

const SLOT_COLORS = ['#FF3193', '#2447E8', '#F8C9DC', '#FF3193'];

const TIERS = [
  { count: 2, discount: 10, label: '2 PIECES', badge: '10% OFF' },
  { count: 3, discount: 15, label: '3 PIECES', badge: '15% OFF' },
  { count: 4, discount: 20, label: '4 PIECES', badge: '20% OFF' },
];

export default function StackItLouder() {
  const { products, addManyItems, addItem } = useStore();

  const [selectedIds, setSelectedIds] = useState([
    'cobalt-chunky-tote',
    'striped-bucket-hat',
    'tulip-daisy-bouquet',
  ]);
  const [pickerSlotIndex, setPickerSlotIndex] = useState(null);

  const selectedProducts = useMemo(() => {
    const matched = selectedIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
    if (matched.length === 0 && products.length >= 3) {
      return products.slice(0, 3);
    }
    return matched;
  }, [selectedIds, products]);

  const pieceCount = selectedProducts.length;
  const activeDiscount =
    pieceCount >= 4 ? 20 : pieceCount === 3 ? 15 : pieceCount === 2 ? 10 : 0;

  const originalTotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const discountAmount = (originalTotal * activeDiscount) / 100;
  const finalTotal = Math.round(originalTotal - discountAmount);

  const handleRemoveSlot = (idx) => {
    setSelectedIds((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSelectProductForSlot = (productId) => {
    if (pickerSlotIndex === null) return;
    setSelectedIds((prev) => {
      const next = [...prev];
      if (pickerSlotIndex < next.length) {
        next[pickerSlotIndex] = productId;
      } else if (next.length < 4) {
        next.push(productId);
      }
      return next;
    });
    setPickerSlotIndex(null);
  };

  const handleTierClick = (targetCount) => {
    if (targetCount > selectedIds.length) {
      const available = products.filter((p) => !selectedIds.includes(p.id));
      const needed = targetCount - selectedIds.length;
      setSelectedIds((prev) => [
        ...prev,
        ...available.slice(0, needed).map((p) => p.id),
      ]);
    } else if (targetCount < selectedIds.length) {
      setSelectedIds((prev) => prev.slice(0, targetCount));
    }
  };

  return (
    <section
      id="bundle"
      className="w-full bg-[#090909] text-white py-20 sm:py-24 px-5 sm:px-8 lg:px-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: Heading & Interactive Discount Tiers */}
        <div className="lg:col-span-4 flex flex-col">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193] mb-3">
            ADD MORE, PAY LESS
          </span>

          <h2 className="font-display text-5xl sm:text-6xl font-bold uppercase leading-[0.94] tracking-tight mb-5">
            STACK IT
            <br />
            LOUDER.
          </h2>

          <p className="text-sm text-white/70 max-w-xs mb-10 leading-relaxed">
            More handmade pieces. More creativity. Mix any crochet pieces from the drop.
          </p>

          {/* Discount Tier Pills */}
          <div className="flex flex-col gap-3 max-w-xs">
            {TIERS.map((tier) => {
              const isActive =
                (tier.count === 2 && pieceCount === 2) ||
                (tier.count === 3 && pieceCount === 3) ||
                (tier.count === 4 && pieceCount >= 4);

              return (
                <button
                  key={tier.count}
                  onClick={() => handleTierClick(tier.count)}
                  className={`flex items-center justify-between px-5 py-3.5 rounded-full font-mono-meta text-[11px] tracking-[0.12em] uppercase cursor-pointer transition-all ${
                    isActive
                      ? 'bg-[#FF3193] text-[#090909] font-bold shadow-[0_0_24px_rgba(255,49,147,0.35)]'
                      : 'bg-transparent text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span>{tier.label}</span>
                  <span className="font-bold">{tier.badge}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: 4 Bundle Slots + Summary Bar + Add at Checkout */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* 4-Slot Product Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((slotIdx) => {
              const product = selectedProducts[slotIdx];
              const bgHex = SLOT_COLORS[slotIdx];

              if (!product) {
                return (
                  <button
                    key={`empty-${slotIdx}`}
                    onClick={() => setPickerSlotIndex(slotIdx)}
                    className="group flex flex-col cursor-pointer text-left"
                  >
                    <div className="w-full h-[220px] sm:h-[250px] rounded-2xl border border-dashed border-white/25 hover:border-[#FF3193] flex items-center justify-center transition-colors">
                      <Plus className="w-8 h-8 text-[#FF3193] group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="mt-3 font-mono-meta text-[10px] tracking-[0.12em] uppercase text-white/60">
                      ADD A {slotIdx === 3 ? '4TH' : 'PIECE'}
                    </span>
                    <span className="font-display text-sm font-bold text-[#FF3193]">
                      {slotIdx === 3 ? 'SAVE 20%' : 'PICK PIECE'}
                    </span>
                  </button>
                );
              }

              return (
                <div key={`${product.id}-${slotIdx}`} className="flex flex-col">
                  <div
                    style={{ backgroundColor: bgHex }}
                    className="relative w-full h-[220px] sm:h-[250px] rounded-2xl overflow-hidden flex items-center justify-center p-4 group"
                  >
                    <button
                      onClick={() => handleRemoveSlot(slotIdx)}
                      aria-label={`Remove ${product.name}`}
                      className="absolute top-2.5 right-2.5 z-20 w-6 h-6 rounded-full bg-[#090909]/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div
                      onClick={() => setPickerSlotIndex(slotIdx)}
                      className="w-full h-full flex items-center justify-center cursor-pointer"
                      title="Click to swap piece"
                    >
                      <HangingCrochetProduct
                        image={product.image}
                        alt={product.name}
                        isDarkImage={product.isDarkImage}
                        phaseOffset={slotIdx * 0.5}
                        duration={5 + slotIdx * 0.3}
                        amplitude={1.2}
                        showHook={false}
                        imgClassName="max-h-[190px]"
                      />
                    </div>
                  </div>
                  <span className="mt-3 font-mono-meta text-[10px] tracking-[0.1em] uppercase text-white/80 truncate">
                    {product.shortName}
                  </span>
                  <span className="font-display text-sm font-bold text-white">
                    {formatINR(product.price)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Dynamic Bundle Summary Pill Bar */}
          <div className="w-full bg-[#F4F2EE] text-[#090909] rounded-2xl sm:rounded-full px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-mono-meta text-[11px] tracking-[0.12em] uppercase text-[#090909]/75">
              {pieceCount} {pieceCount === 1 ? 'PIECE' : 'PIECES'} ·{' '}
              {activeDiscount > 0 ? `${activeDiscount}% OFF` : 'ADD 1 MORE FOR 10% OFF'}
            </span>

            <div className="flex items-center gap-4">
              {activeDiscount > 0 && (
                <span className="font-display text-base text-[#999999] line-through">
                  {formatINR(originalTotal)}
                </span>
              )}
              <span className="font-display text-2xl font-bold">
                {formatINR(finalTotal)}
              </span>

              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={pieceCount === 0}
                onClick={() => addManyItems(selectedProducts)}
                className="bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.12em] uppercase px-6 py-3 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-40"
              >
                ADD ALL {pieceCount}
              </motion.button>
            </div>
          </div>

          {/* Add At Checkout Mini Crochet Accessories */}
          <div className="pt-2">
            <p className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-white/60 mb-3">
              ADD AT CHECKOUT
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {CHECKOUT_ADDONS.map((addon) => (
                <div
                  key={addon.id}
                  className="bg-[#151515] border border-white/10 rounded-full px-4 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center p-1">
                      <img
                        src={addon.image}
                        alt={addon.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono-meta text-[10px] tracking-[0.1em] uppercase text-white truncate">
                        {addon.name}
                      </p>
                      <p className="font-mono-meta text-[11px] text-white/60">
                        {formatINR(addon.price)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => addItem(addon)}
                    aria-label={`Add ${addon.name} to bag`}
                    className="w-8 h-8 rounded-full bg-[#FF3193] text-[#090909] flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inline Swap / Add Piece Picker Modal */}
      <AnimatePresence>
        {pickerSlotIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPickerSlotIndex(null)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#141414] border border-white/15 rounded-2xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-xl font-bold uppercase">
                  PICK A HANDMADE PIECE
                </h3>
                <button
                  onClick={() => setPickerSlotIndex(null)}
                  className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {products.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectProductForSlot(p.id)}
                    className="bg-[#1F1F1F] hover:border-[#FF3193] border border-white/10 rounded-xl p-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="h-28 bg-white rounded-lg flex items-center justify-center p-2 mb-2">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="max-h-24 object-contain"
                      />
                    </div>
                    <p className="font-mono-meta text-[10px] uppercase truncate text-white">
                      {p.shortName}
                    </p>
                    <p className="font-display text-sm font-bold text-[#FF3193]">
                      {formatINR(p.price)}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
