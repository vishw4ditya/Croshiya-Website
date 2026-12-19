import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

const GALLERY_TABS = [
  { id: 'front', label: '01 FRONT VIEW' },
  { id: 'back', label: '02 BACK VIEW' },
  { id: 'texture', label: '03 TEXTURE' },
];

export default function ProductDetailSection({
  initialProductId,
  isStandalonePage = false,
}) {
  const navigate = useNavigate();
  const { products, addItem } = useStore();

  const initialIdx = initialProductId
    ? Math.max(
        0,
        products.findIndex((p) => p.id === initialProductId)
      )
    : 0;

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [selectedColour, setSelectedColour] = useState(0);
  const [selectedSize, setSelectedSize] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('front');

  const total = products.length;
  const safeIndex = activeIndex % total;
  const product = products[safeIndex] || products[0];

  if (!product) return null;

  const goPrev = () => {
    const nextIdx = (safeIndex - 1 + total) % total;
    setActiveIndex(nextIdx);
    setSelectedColour(0);
    setSelectedSize(0);
    setQuantity(1);
    if (isStandalonePage) navigate(`/product/${products[nextIdx].id}`, { replace: true });
  };

  const goNext = () => {
    const nextIdx = (safeIndex + 1) % total;
    setActiveIndex(nextIdx);
    setSelectedColour(0);
    setSelectedSize(0);
    setQuantity(1);
    if (isStandalonePage) navigate(`/product/${products[nextIdx].id}`, { replace: true });
  };

  const handleAddToBag = () => {
    addItem(product, {
      colour: product.colours[selectedColour]?.name,
      size: product.sizes[selectedSize],
      quantity,
    });
  };

  const railBehind = [1, 2, 3]
    .filter((offset) => offset < total)
    .map((offset) => products[(safeIndex + offset) % total]);

  return (
    <section
      id="product-spotlight"
      className="relative w-full bg-[#FF3193] text-[#090909] overflow-hidden px-5 sm:px-8 lg:px-12 py-10 lg:py-14 min-h-[760px] flex flex-col justify-between"
    >
      {/* Top Right Back Link */}
      <div className="flex items-center justify-between mb-4 z-20">
        <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#090909]/75">
          STUDIO DETAIL VIEW
        </span>
        <button
          onClick={() => {
            if (isStandalonePage) {
              navigate('/');
            } else {
              document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="inline-flex items-center gap-2 font-mono-meta text-[11px] tracking-[0.12em] uppercase text-[#090909] hover:opacity-70 cursor-pointer"
        >
          <span>BACK TO THE RAIL</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main 3-Column Split Layout */}
      <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Vertical Index Indicator */}
        <div className="hidden xl:flex flex-col items-center gap-3 absolute left-0 top-1/2 -translate-y-1/2 z-20">
          <span className="font-mono-meta text-[10px] text-[#090909]/75">01</span>
          <div className="relative w-[1px] h-28 bg-[#090909]/25">
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 w-[3px] h-4 bg-[#090909] rounded-full"
              animate={{ top: `${((safeIndex + 1) / total) * 86}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            />
          </div>
          <span className="font-mono-meta text-[10px] text-[#090909]/75">
            {String(total).padStart(2, '0')}
          </span>
        </div>

        {/* Left Column: Hanging Main Product on Diagonal Rail */}
        <div className="lg:col-span-5 relative h-[400px] sm:h-[490px] xl:pl-8 flex items-start justify-center">
          {/* Diagonal Metal Rail */}
          <svg
            viewBox="0 0 600 400"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              x1="150"
              y1="0"
              x2="585"
              y2="255"
              stroke="#E5E5E5"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="585" cy="255" r="6" fill="#D4D4D4" />
          </svg>

          {/* Main Hanging Crochet Product */}
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.35 }}
              className="relative z-20 w-[72%] sm:w-[68%] mt-5"
            >
              <HangingCrochetProduct
                image={product.image}
                alt={product.name}
                isDarkImage={product.isDarkImage}
                phaseOffset={0.2}
                duration={5.1}
                amplitude={1.6}
                hookColor="#222222"
                imgClassName="max-h-[360px] sm:max-h-[430px] drop-shadow-[0_24px_30px_rgba(0,0,0,0.22)]"
              />
            </motion.div>
          </AnimatePresence>

          {/* Receding Pieces Behind */}
          {railBehind.map((item, idx) => (
            <div
              key={item.id}
              style={{
                right: `${14 - idx * 6}%`,
                top: `${16 + idx * 7}%`,
                width: `${28 - idx * 5}%`,
                zIndex: 15 - idx * 3,
              }}
              className="hidden sm:block absolute opacity-85 pointer-events-none"
            >
              <HangingCrochetProduct
                image={item.image}
                alt={item.name}
                isDarkImage={item.isDarkImage}
                phaseOffset={idx + 0.8}
                duration={4.8 + idx * 0.5}
                amplitude={1.5}
                hoverBoost={false}
              />
            </div>
          ))}
        </div>

        {/* Center Column: Product Info + Interactive Variants */}
        <div className="lg:col-span-4 flex flex-col justify-center z-20">
          <p className="font-mono-meta text-[11px] tracking-[0.14em] uppercase text-[#090909]/80 mb-2">
            {product.number} / {String(total).padStart(2, '0')} — NEW DROP
          </p>

          <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase leading-[0.94] tracking-tight text-white">
            {product.name}
          </h2>

          <div className="w-6 h-[2px] bg-[#090909] my-4" />

          <p className="text-sm text-[#090909]/85 leading-relaxed mb-5">
            {product.description}
          </p>

          {/* Spec & Variant Controls */}
          <div className="border-t border-[#090909]/20 text-xs">
            <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/20">
              <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#090909]/70">
                MATERIAL
              </span>
              <span className="font-mono-meta text-[11px] text-[#090909] font-medium">
                {product.material}
              </span>
            </div>

            {/* Interactive Colour Swatches */}
            <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/20">
              <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#090909]/70">
                COLOUR
              </span>
              <div className="flex items-center gap-2">
                {product.colours.map((c, idx) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColour(idx)}
                    title={c.name}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono-meta cursor-pointer transition-all ${
                      selectedColour === idx
                        ? 'border-[#090909] bg-[#090909] text-white'
                        : 'border-[#090909]/25 bg-white/30 text-[#090909]'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: c.hex }}
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                    />
                    <span className="hidden sm:inline">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Size Selector */}
            <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/20">
              <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#090909]/70">
                SIZE
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {product.sizes.map((size, idx) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(idx)}
                    className={`px-2.5 py-1 rounded-full font-mono-meta text-[10px] cursor-pointer transition-all ${
                      selectedSize === idx
                        ? 'bg-[#090909] text-white'
                        : 'bg-white/30 text-[#090909] hover:bg-white/55'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center justify-between py-2.5 border-b border-[#090909]/20">
              <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#090909]/70">
                QUANTITY
              </span>
              <div className="flex items-center gap-3 bg-white/30 rounded-full px-3 py-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="cursor-pointer hover:opacity-60"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono-meta text-[11px] font-bold w-4 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="cursor-pointer hover:opacity-60"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 mb-4 font-display text-2xl font-bold text-[#090909]">
            {formatINR(product.price * quantity)}
          </div>

          <motion.button
            whileHover={product.isOutOfStock ? undefined : { scale: 1.015 }}
            whileTap={product.isOutOfStock ? undefined : { scale: 0.985 }}
            disabled={product.isOutOfStock}
            onClick={handleAddToBag}
            className="w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-white hover:text-[#090909] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {product.isOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}
          </motion.button>
        </div>

        {/* Right Column: 01 FRONT / 02 BACK / 03 TEXTURE Gallery */}
        <div className="lg:col-span-3 flex flex-col gap-4 z-20">
          {/* Tabs */}
          <div className="flex items-center justify-between gap-2 border-b border-[#090909]/20 pb-2">
            {GALLERY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative font-mono-meta text-[10px] tracking-[0.1em] uppercase pb-1 cursor-pointer transition-opacity ${
                    isActive ? 'font-bold opacity-100' : 'opacity-60 hover:opacity-90'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="detailTabUnderline"
                      className="absolute left-0 right-0 -bottom-[9px] h-[2px] bg-[#090909]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Translucent Pink Gallery Frame */}
          <div className="relative h-[340px] sm:h-[390px] rounded-2xl bg-white/20 border border-white/25 overflow-hidden flex items-center justify-center p-5">
            <AnimatePresence mode="wait">
              {activeTab === 'front' && (
                <motion.div
                  key="front"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.28 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  <HangingCrochetProduct
                    image={product.image}
                    alt={`${product.name} front view`}
                    isDarkImage={product.isDarkImage}
                    amplitude={1.1}
                    hookColor="#222222"
                    imgClassName="max-h-[290px]"
                  />
                </motion.div>
              )}

              {activeTab === 'back' && (
                <motion.div
                  key="back"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.28 }}
                  className="w-full h-full flex flex-col items-center justify-center"
                >
                  <div className="w-full flex items-center justify-center -scale-x-100">
                    <HangingCrochetProduct
                      image={product.image}
                      alt={`${product.name} back view`}
                      isDarkImage={product.isDarkImage}
                      amplitude={1.1}
                      hookColor="#222222"
                      imgClassName="max-h-[270px] brightness-95"
                    />
                  </div>
                  <span className="mt-2 font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#090909]/70">
                    REVERSE STITCH SILHOUETTE
                  </span>
                </motion.div>
              )}

              {activeTab === 'texture' && (
                <motion.div
                  key="texture"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.32 }}
                  className="relative w-full h-full rounded-xl overflow-hidden bg-white/30 flex items-center justify-center"
                >
                  <img
                    src={product.image}
                    alt={`${product.name} crochet stitch texture`}
                    className={`w-full h-full object-cover scale-[2.15] contrast-110 ${
                      product.isDarkImage ? 'mix-blend-normal' : 'mix-blend-multiply'
                    }`}
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-[#090909]/80 text-white px-3 py-2 rounded-lg font-mono-meta text-[10px] tracking-[0.1em] uppercase flex items-center justify-between">
                    <span>MACRO YARN STITCH</span>
                    <span>HAND-LOOPED</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mt-8 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
        <p className="font-display text-lg sm:text-xl font-bold tracking-tight uppercase">
          WEAR YOUR CREATIVITY.
        </p>

        <div className="flex items-center gap-4">
          <button
            onClick={goPrev}
            aria-label="Previous product"
            className="w-10 h-10 rounded-full border border-[#090909]/30 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-mono-meta text-[11px] tracking-[0.12em]">
            {product.number} / {String(total).padStart(2, '0')}
          </span>
          <button
            onClick={goNext}
            aria-label="Next product"
            className="w-10 h-10 rounded-full border border-[#090909]/30 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
