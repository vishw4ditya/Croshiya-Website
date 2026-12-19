import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';

export default function SearchOverlay() {
  const { products, isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query, products]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#090909]/85 backdrop-blur-md flex flex-col p-5 sm:p-10 overflow-y-auto"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full mx-auto bg-[#F4F2EE] text-[#090909] rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-3 border-b border-[#090909]/20 pb-4">
              <Search className="w-5 h-5 text-[#999999]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search crochet bags, cardigans, bucket hats, flowers..."
                className="flex-1 bg-transparent text-base sm:text-lg focus:outline-none"
              />
              <button
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6">
              <p className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999] mb-4">
                {query.trim() ? `${results.length} RESULTS` : 'FEATURED PIECES'}
              </p>

              {results.length === 0 ? (
                <p className="text-sm text-[#999999] py-8 text-center">
                  No handmade crochet pieces matched &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-3.5 p-3 rounded-xl bg-white hover:ring-2 hover:ring-[#FF3193] transition-all"
                    >
                      <div
                        className={`w-16 h-16 rounded-lg shrink-0 flex items-center justify-center p-1.5 ${
                          product.isDarkImage ? 'bg-[#090909]' : 'bg-[#F4F2EE]'
                        }`}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="max-h-14 object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold uppercase truncate">
                          {product.shortName}
                        </p>
                        <p className="font-mono-meta text-[10px] text-[#999999] truncate">
                          {product.category}
                        </p>
                        <p className="font-display text-sm font-bold mt-0.5">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
