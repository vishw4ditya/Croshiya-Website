import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

export default function BestSellersRail() {
  const railRef = useRef(null);
  const { products, addItem } = useStore();
  const bestSellers = products.filter((p) => p.isBestSeller);
  const list = bestSellers.length > 0 ? bestSellers : products.slice(0, 6);

  const scrollByAmount = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  return (
    <section
      id="best-sellers"
      className="w-full bg-[#F4F2EE] py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-[#090909]/10"
    >
      <div className="flex items-end justify-between gap-4 mb-10">
        <div>
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
            MOST LOVED PIECES
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
            BEST SELLERS.
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
            className="w-10 h-10 rounded-full border border-[#090909]/25 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
            className="w-10 h-10 rounded-full border border-[#090909]/25 flex items-center justify-center hover:bg-[#090909] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Product Rail */}
      <div
        ref={railRef}
        className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-4"
      >
        {list.map((product, idx) => {
          const isBlack = product.cardTheme === 'black';
          const bgClass =
            product.cardTheme === 'pink'
              ? 'bg-[#FF3193]'
              : product.cardTheme === 'blue'
              ? 'bg-[#2447E8]'
              : product.cardTheme === 'black'
              ? 'bg-[#090909]'
              : 'bg-[#F8C9DC]';

          return (
            <motion.div
              key={product.id}
              whileHover={{ y: -4 }}
              className="w-[270px] sm:w-[300px] shrink-0 flex flex-col"
            >
              <Link
                to={`/product/${product.id}`}
                className={`relative h-[320px] rounded-2xl overflow-hidden flex items-center justify-center p-5 ${bgClass}`}
              >
                <div className="absolute top-4 inset-x-0 h-[2px] bg-white/30" />
                <HangingCrochetProduct
                  image={product.image}
                  alt={product.name}
                  isDarkImage={product.isDarkImage}
                  phaseOffset={idx * 0.5}
                  duration={5.2}
                  amplitude={1.3}
                  hookColor={isBlack ? '#CCCCCC' : '#222222'}
                  imgClassName="max-h-[245px]"
                />
              </Link>

              <div className="pt-3.5 flex items-center justify-between gap-2">
                <Link
                  to={`/product/${product.id}`}
                  className="font-display text-sm font-bold uppercase tracking-tight hover:text-[#FF3193] transition-colors truncate"
                >
                  {product.shortName}
                </Link>
                <span className="font-display text-sm font-bold shrink-0">
                  {formatINR(product.price)}
                </span>
              </div>

              <button
                disabled={product.isOutOfStock}
                onClick={() => addItem(product)}
                className="mt-2.5 w-full border border-[#090909] text-[#090909] font-mono-meta text-[10px] tracking-[0.12em] uppercase py-2.5 rounded-full cursor-pointer hover:bg-[#090909] hover:text-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {product.isOutOfStock ? 'OUT OF STOCK' : 'QUICK ADD'}
              </button>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
