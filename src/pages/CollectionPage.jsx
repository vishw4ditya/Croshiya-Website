import { useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import BannerBar from '../components/BannerBar';
import Navbar from '../components/Navbar';
import NewsletterAndFooter from '../components/NewsletterAndFooter';
import HangingCrochetProduct from '../components/HangingCrochetProduct';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';

const BG_THEMES = {
  pink: 'bg-burst-pink',
  blue: 'bg-burst-blue',
  softpink: 'bg-burst-softpink',
  black: 'bg-[#090909]',
};

export default function CollectionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, addItem } = useStore();

  const filterTabs = useMemo(() => {
    const cats = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['ALL', ...cats];
  }, [products]);

  const paramCat = searchParams.get('category');
  const activeFilter =
    paramCat && filterTabs.includes(paramCat) ? paramCat : 'ALL';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filtered = useMemo(() => {
    if (activeFilter === 'ALL') return products;
    return products.filter((p) => p.category === activeFilter);
  }, [activeFilter, products]);

  const handleFilterChange = (tab) => {
    if (tab === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ category: tab });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen w-full bg-[#F4F2EE] text-[#090909] flex flex-col"
    >
      <BannerBar />
      <Navbar />

      <main className="flex-1 px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
              COMPLETE ARCHIVE · {filtered.length} PIECES
            </span>
            <h1 className="font-display text-5xl sm:text-6xl font-bold uppercase tracking-tight mt-2">
              THE FULL RAIL.
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => handleFilterChange(tab)}
                  className={`font-mono-meta text-[10px] tracking-[0.12em] uppercase px-4 py-2 rounded-full cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#090909] text-white'
                      : 'bg-white border border-[#090909]/15 text-[#090909] hover:border-[#090909]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((product, index) => {
            const isBlack = product.cardTheme === 'black';
            return (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                className="group flex flex-col"
              >
                <div
                  className={`relative rounded-2xl overflow-hidden h-[380px] flex flex-col items-center justify-start pt-4 px-5 ${
                    BG_THEMES[product.cardTheme]
                  }`}
                >
                  <div
                    className={`absolute top-5 inset-x-0 h-[3px] z-10 ${
                      isBlack
                        ? 'bg-gradient-to-r from-[#444] via-[#aaa] to-[#444]'
                        : 'bg-gradient-to-r from-[#777] via-[#e2e2e2] to-[#777]'
                    }`}
                  />

                  <Link
                    to={`/product/${product.id}`}
                    className="relative z-10 w-full flex-1 flex items-start justify-center pt-1"
                  >
                    <HangingCrochetProduct
                      image={product.image}
                      alt={product.name}
                      isDarkImage={product.isDarkImage}
                      phaseOffset={index * 0.5}
                      duration={5.2}
                      amplitude={1.4}
                      hookColor={isBlack ? '#CCCCCC' : '#333333'}
                      imgClassName="max-h-[295px]"
                    />
                  </Link>

                  <span
                    className={`absolute bottom-4 left-4 z-20 font-mono-meta text-[10px] tracking-[0.12em] uppercase px-3.5 py-1.5 rounded-full font-bold ${
                      product.badge === 'LIMITED' || product.badge === 'OUT OF STOCK'
                        ? 'bg-[#FF3193] text-white'
                        : 'bg-white text-[#090909]'
                    }`}
                  >
                    {product.badge}
                  </span>
                </div>

                <div className="pt-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      className="font-display text-base font-bold uppercase tracking-tight hover:text-[#FF3193] transition-colors truncate"
                    >
                      {product.shortName}
                    </Link>
                    <span className="font-display text-base font-bold shrink-0">
                      {formatINR(product.price)}
                    </span>
                  </div>
                  <p className="font-mono-meta text-[11px] text-[#999999]">
                    {product.colours[0]?.name} · {product.sizeLabel}
                  </p>
                  <button
                    disabled={product.isOutOfStock}
                    onClick={() => addItem(product)}
                    className="mt-2 w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.12em] uppercase py-3 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {product.isOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </main>

      <NewsletterAndFooter />
    </motion.div>
  );
}
