import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';

export default function CartDrawer() {
  const {
    cart,
    totalItems,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
  } = useStore();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]"
          />

          {/* Slide-in Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F4F2EE] text-[#090909] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#090909]/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span className="font-mono-meta text-xs tracking-[0.14em] uppercase font-bold">
                  YOUR BAG ({totalItems})
                </span>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              {cart.length === 0 ? (
                <div className="my-auto flex flex-col items-center text-center gap-3 py-12">
                  <div className="w-14 h-14 rounded-full bg-[#090909]/5 flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[#999999]" />
                  </div>
                  <p className="font-display text-xl font-bold uppercase">
                    YOUR BAG IS EMPTY.
                  </p>
                  <p className="text-sm text-[#999999] max-w-xs">
                    Explore our handmade crochet rail and add your favourite pieces.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 pb-5 border-b border-[#090909]/10"
                  >
                    <div
                      className={`w-24 h-28 rounded-xl shrink-0 flex items-center justify-center p-2 ${
                        item.isDarkImage ? 'bg-[#090909]' : 'bg-white'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-24 object-contain"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-sm font-bold uppercase leading-tight">
                            {item.name}
                          </h4>
                          <p className="font-mono-meta text-[10px] text-[#999999] uppercase mt-1">
                            {item.colour} · {item.size}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#999999] hover:text-[#FF3193] cursor-pointer p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3 border border-[#090909]/20 rounded-full px-3 py-1">
                          <button
                            onClick={() => updateQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="cursor-pointer hover:opacity-60"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono-meta text-[11px] font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="cursor-pointer hover:opacity-60"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-display text-base font-bold">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-[#090909]/15 bg-white">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-meta text-[11px] tracking-[0.12em] uppercase text-[#999999]">
                  SUBTOTAL
                </span>
                <span className="font-display text-2xl font-bold">
                  {formatINR(subtotal)}
                </span>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                className="w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
