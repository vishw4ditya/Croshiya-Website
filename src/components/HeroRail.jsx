import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

const RAIL_SLOTS = [
  { left: '4%', top: '8%', width: '48%', zIndex: 30, opacity: 1, phase: 0, duration: 5.2, amp: 1.7 },
  { left: '34%', top: '18%', width: '27%', zIndex: 24, opacity: 0.96, phase: 0.8, duration: 4.7, amp: 2.1 },
  { left: '46%', top: '24%', width: '22%', zIndex: 20, opacity: 0.93, phase: 1.5, duration: 5.6, amp: 1.9 },
  { left: '56%', top: '29%', width: '18%', zIndex: 16, opacity: 0.9, phase: 2.2, duration: 4.9, amp: 2.3 },
  { left: '65%', top: '34%', width: '15%', zIndex: 12, opacity: 0.86, phase: 0.4, duration: 5.9, amp: 1.8 },
  { left: '72%', top: '38%', width: '12.5%', zIndex: 8, opacity: 0.82, phase: 1.9, duration: 5.1, amp: 2.2 },
  { left: '78%', top: '41.5%', width: '10.5%', zIndex: 4, opacity: 0.78, phase: 2.8, duration: 4.6, amp: 2.0 },
];

export default function HeroRail() {
  const { products, websiteContent, addItem } = useStore();
  const heroCfg = websiteContent?.hero || {};

  // Compute initial index from featuredProduct if provided in websiteContent/main
  const defaultIdx = useMemo(() => {
    if (heroCfg.featuredProduct) {
      const idx = products.findIndex(
        (p) =>
          p.id === heroCfg.featuredProduct ||
          p.name.toLowerCase() === String(heroCfg.featuredProduct).toLowerCase()
      );
      if (idx >= 0) return idx;
    }
    return Math.min(2, Math.max(0, products.length - 1));
  }, [products, heroCfg.featuredProduct]);

  const [userIndex, setUserIndex] = useState(null);
  const total = products.length;
  const activeIndex = userIndex !== null ? userIndex % total : defaultIdx;
  const activeProduct = products[activeIndex] || products[0];

  if (!activeProduct) return null;

  const goPrev = () => setUserIndex((activeIndex - 1 + total) % total);
  const goNext = () => setUserIndex((activeIndex + 1) % total);

  const visibleSlotCount = Math.min(RAIL_SLOTS.length, total);
  const railItems = RAIL_SLOTS.slice(0, visibleSlotCount).map((slot, offset) => {
    const productIndex = (activeIndex + offset) % total;
    return {
      slot,
      offset,
      productIndex,
      product: products[productIndex],
    };
  });

  const handleDragEnd = (_event, info) => {
    if (info.offset.x < -45) goNext();
    else if (info.offset.x > 45) goPrev();
  };

  const progressRatio = (activeIndex + 1) / total;

  return (
    <section
      id="hero"
      style={
        heroCfg.backgroundImage
          ? {
              backgroundImage: `linear-gradient(rgba(244,242,238,0.88), rgba(244,242,238,0.92)), url(${heroCfg.backgroundImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
      className="relative w-full min-h-[calc(100vh-76px)] bg-[#F4F2EE] flex flex-col justify-between overflow-hidden px-5 sm:px-8 lg:px-12 pb-7 pt-2"
    >
      {/* Main Grid: Left Rail Stage + Right Editorial Info */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Far-Left Vertical Index Track (Desktop) */}
        <div className="hidden xl:flex flex-col items-center justify-center gap-3 absolute left-0 top-1/2 -translate-y-1/2 z-20">
          <span className="font-mono-meta text-[10px] text-[#090909]/60">01</span>
          <div className="relative w-[1px] h-28 bg-[#090909]/20">
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 w-[3px] h-4 bg-[#090909] rounded-full"
              animate={{ top: `${Math.min(86, Math.max(0, progressRatio * 86))}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            />
          </div>
          <span className="font-mono-meta text-[10px] text-[#090909]/60">
            {String(total).padStart(2, '0')}
          </span>
        </div>

        {/* Left/Center: Interactive Perspective Rail & Hanging Crochet Products */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          className="lg:col-span-8 relative h-[430px] sm:h-[520px] lg:h-[600px] xl:pl-8 cursor-grab active:cursor-grabbing select-none"
        >
          <svg
            viewBox="0 0 1000 560"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="metalRail" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#999999" />
                <stop offset="45%" stopColor="#2E2E2E" />
                <stop offset="70%" stopColor="#D6D6D6" />
                <stop offset="100%" stopColor="#555555" />
              </linearGradient>
            </defs>
            <line
              x1="150"
              y1="6"
              x2="925"
              y2="294"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="150"
              y1="0"
              x2="925"
              y2="288"
              stroke="url(#metalRail)"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="928" cy="289" r="7" fill="#777777" stroke="#222222" strokeWidth="1.5" />
          </svg>

          <div className="relative w-full h-full">
            {railItems.map(({ slot, offset, productIndex, product }) => {
              const isFront = offset === 0;
              return (
                <motion.div
                  key={`${product.id}-${offset}`}
                  style={{
                    left: slot.left,
                    top: slot.top,
                    width: slot.width,
                    zIndex: slot.zIndex,
                  }}
                  initial={isFront ? { opacity: 0, x: 35, scale: 0.94 } : { opacity: slot.opacity }}
                  animate={{ opacity: slot.opacity, x: 0, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute ${!isFront ? 'cursor-pointer hidden sm:block' : ''}`}
                  onClick={() => {
                    if (!isFront) setUserIndex(productIndex);
                  }}
                >
                  <HangingCrochetProduct
                    image={product.image}
                    alt={product.name}
                    isDarkImage={product.isDarkImage}
                    phaseOffset={slot.phase}
                    duration={slot.duration}
                    amplitude={slot.amp}
                    showHook={true}
                    hookColor={isFront ? '#333333' : '#666666'}
                    imgClassName={
                      isFront
                        ? 'max-h-[370px] sm:max-h-[460px] lg:max-h-[510px] drop-shadow-[0_24px_30px_rgba(0,0,0,0.14)]'
                        : 'max-h-[330px] drop-shadow-[0_14px_18px_rgba(0,0,0,0.1)]'
                    }
                  />
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Side: Editorial Product Information */}
        <div className="lg:col-span-4 flex flex-col justify-center max-w-md lg:ml-auto w-full z-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <p className="font-mono-meta text-[11px] tracking-[0.14em] uppercase text-[#090909]/70 mb-3">
                {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} —{' '}
                {activeProduct.isOutOfStock ? 'OUT OF STOCK' : heroCfg.heading || 'NEW DROP'}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[52px] font-bold uppercase leading-[0.94] tracking-tight text-[#090909]">
                {activeProduct.name}
              </h1>

              <div className="w-6 h-[2px] bg-[#090909] my-4" />

              <p className="text-sm text-[#090909]/75 leading-relaxed mb-5">
                {heroCfg.subtitle && activeIndex === defaultIdx
                  ? heroCfg.subtitle
                  : activeProduct.description}
              </p>

              {/* Spec Table */}
              <div className="border-t border-[#090909]/15 text-xs">
                <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/15">
                  <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
                    MATERIAL
                  </span>
                  <span className="font-mono-meta text-[11px] text-[#090909]">
                    {activeProduct.material || 'Handmade Crochet'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/15">
                  <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
                    COLOUR
                  </span>
                  <span className="font-mono-meta text-[11px] text-[#090909]">
                    {activeProduct.colours.map((c) => c.name).slice(0, 2).join(' / ')}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/15">
                  <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
                    SIZE
                  </span>
                  <span className="font-mono-meta text-[11px] text-[#090909]">
                    {activeProduct.sizeLabel}
                  </span>
                </div>
              </div>

              <div className="mt-5 mb-4 flex items-baseline gap-3">
                <span className="font-display text-2xl font-bold text-[#090909]">
                  {formatINR(activeProduct.price)}
                </span>
                {activeProduct.originalPrice && (
                  <span className="font-display text-base text-[#999999] line-through">
                    {formatINR(activeProduct.originalPrice)}
                  </span>
                )}
              </div>

              <motion.button
                whileHover={activeProduct.isOutOfStock ? undefined : { scale: 1.015 }}
                whileTap={activeProduct.isOutOfStock ? undefined : { scale: 0.985 }}
                disabled={activeProduct.isOutOfStock}
                onClick={() => addItem(activeProduct)}
                className="w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {activeProduct.isOutOfStock
                  ? 'OUT OF STOCK'
                  : heroCfg.ctaText || 'ADD TO BAG'}
              </motion.button>

              <Link
                to={heroCfg.ctaLink || `/product/${activeProduct.id}`}
                className="inline-flex items-center gap-1.5 mt-4 font-mono-meta text-[11px] tracking-[0.12em] uppercase text-[#090909] border-b border-[#090909] pb-0.5 hover:text-[#2447E8] hover:border-[#2447E8] transition-colors"
              >
                <span>VIEW DETAILS</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
        <p className="font-display text-lg sm:text-xl font-bold tracking-tight uppercase">
          WEAR YOUR CREATIVITY.
        </p>

        <p className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#090909]/65 text-center">
          ← DRAG TO EXPLORE THE COLLECTION →
        </p>

        <div className="flex items-center gap-4">
          <button
            onClick={goPrev}
            aria-label="Previous crochet piece"
            className="w-10 h-10 rounded-full border border-[#090909]/25 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-meta text-[11px] tracking-[0.12em]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            onClick={goNext}
            aria-label="Next crochet piece"
            className="w-10 h-10 rounded-full border border-[#090909]/25 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
