import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

const CARD_BG_MAP = {
  pink: 'bg-burst-pink',
  blue: 'bg-burst-blue',
  softpink: 'bg-burst-softpink',
  black: 'bg-[#090909]',
};

const CARD_THEMES = ['pink', 'blue', 'softpink', 'black'];

export default function CollectionShowcase() {
  const { products, addItem } = useStore();

  // Prefer featured or newArrival products, up to 4 cards
  const featured = products.filter((p) => p.featured || p.isNewIn);
  const showcaseProducts = (featured.length >= 4 ? featured : products).slice(0, 4);

  return (
    <section
      id="collection"
      className="w-full bg-[#F4F2EE] py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-[#090909]/10"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-[0.92] text-[#090909]"
        >
          THE COLLECTION.
        </motion.h2>

        <div className="flex flex-col items-start md:items-end gap-4">
          <p className="text-sm text-[#090909]/75 max-w-xs md:text-right">
            Handcrafted with love. Designed to be different.
          </p>
          <Link
            to="/collection"
            className="inline-flex items-center gap-2 border border-[#090909] rounded-full px-5 py-2.5 font-mono-meta text-[11px] tracking-[0.12em] uppercase hover:bg-[#090909] hover:text-white transition-colors"
          >
            <span>SHOP ALL {products.length}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 4-Column Editorial Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {showcaseProducts.map((product, index) => {
          const theme = CARD_THEMES[index] || product.cardTheme;
          const isBlackCard = theme === 'black';
          const badgeIsPink =
            product.badge === 'LIMITED' || product.badge === 'OUT OF STOCK';

          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="group flex flex-col"
            >
              {/* Vibrant Hanging Card Canvas */}
              <div
                className={`relative rounded-2xl overflow-hidden h-[390px] sm:h-[420px] flex flex-col items-center justify-start pt-4 px-5 transition-transform duration-500 ${CARD_BG_MAP[theme]}`}
              >
                <div
                  className={`absolute top-5 inset-x-0 h-[3px] z-10 ${
                    isBlackCard
                      ? 'bg-gradient-to-r from-[#444] via-[#aaa] to-[#444]'
                      : 'bg-gradient-to-r from-[#777] via-[#e2e2e2] to-[#777]'
                  }`}
                />

                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300 pointer-events-none" />

                <Link
                  to={`/product/${product.id}`}
                  className="relative z-10 w-full flex-1 flex items-start justify-center pt-1"
                >
                  <HangingCrochetProduct
                    image={product.image}
                    alt={product.name}
                    isDarkImage={product.isDarkImage}
                    phaseOffset={index * 0.6}
                    duration={5 + index * 0.4}
                    amplitude={1.4}
                    hookColor={isBlackCard ? '#CCCCCC' : '#333333'}
                    imgClassName="max-h-[300px] sm:max-h-[325px] object-contain"
                  />
                </Link>

                <span
                  className={`absolute bottom-4 left-4 z-20 font-mono-meta text-[10px] tracking-[0.12em] uppercase px-3.5 py-1.5 rounded-full font-bold ${
                    badgeIsPink
                      ? 'bg-[#FF3193] text-white'
                      : 'bg-white text-[#090909]'
                  }`}
                >
                  {product.badge}
                </span>

                <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {product.colours.map((c) => (
                    <span
                      key={c.name}
                      title={c.name}
                      style={{ backgroundColor: c.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-sm"
                    />
                  ))}
                </div>
              </div>

              {/* Card Metadata */}
              <div className="pt-4 flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    to={`/product/${product.id}`}
                    className="font-display text-base font-bold uppercase tracking-tight hover:text-[#FF3193] transition-colors truncate"
                  >
                    {product.shortName}
                  </Link>
                  <div className="flex items-baseline gap-2 shrink-0">
                    {product.originalPrice && (
                      <span className="font-display text-xs text-[#999999] line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                    )}
                    <span className="font-display text-base font-bold">
                      {formatINR(product.price)}
                    </span>
                  </div>
                </div>

                <p className="font-mono-meta text-[11px] text-[#999999] truncate">
                  {product.colours[0]?.name} · {product.sizeLabel}
                </p>

                <motion.button
                  whileTap={product.isOutOfStock ? undefined : { scale: 0.98 }}
                  disabled={product.isOutOfStock}
                  onClick={() => addItem(product)}
                  className="mt-2 w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.12em] uppercase py-3 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {product.isOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}
                </motion.button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
