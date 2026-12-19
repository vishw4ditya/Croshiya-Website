import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CategoryGrid() {
  const navigate = useNavigate();
  const { categories, setIsCustomOrderOpen } = useStore();

  const handleCategoryClick = (filter) => {
    if (filter === 'CUSTOM' || String(filter).toLowerCase().includes('custom')) {
      setIsCustomOrderOpen(true);
    } else {
      navigate(`/collection?category=${encodeURIComponent(filter)}`);
    }
  };

  return (
    <section
      id="categories"
      className="w-full bg-[#F4F2EE] py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-[#090909]/10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div>
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
            EXPLORE BY CRAFT
          </span>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight mt-2">
            SHOP BY CATEGORY.
          </h2>
        </div>
        <p className="text-sm text-[#090909]/70 max-w-sm">
          Every silhouette is looped by hand in small studio batches — from chunky bags to keepsake florals.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat, idx) => {
          const isBlack = cat.bg === '#090909';
          return (
            <motion.button
              key={cat.id || cat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              onClick={() => handleCategoryClick(cat.filter || cat.title)}
              className="group relative rounded-2xl overflow-hidden text-left cursor-pointer border border-[#090909]/10 bg-white"
            >
              <div
                style={{ backgroundColor: cat.bg }}
                className="relative h-64 sm:h-72 flex items-center justify-center p-6 overflow-hidden"
              >
                <motion.img
                  src={cat.image}
                  alt={cat.title}
                  className={`max-h-52 object-contain transition-transform duration-500 group-hover:scale-108 ${
                    isBlack ? 'mix-blend-lighten' : 'mix-blend-multiply'
                  }`}
                />
                <span
                  className={`absolute top-4 left-4 font-mono-meta text-[10px] tracking-[0.12em] uppercase px-3 py-1 rounded-full ${
                    isBlack
                      ? 'bg-white/15 text-white'
                      : 'bg-white/85 text-[#090909]'
                  }`}
                >
                  {cat.count}
                </span>
                <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white text-[#090909] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="px-5 py-4 flex items-center justify-between bg-[#F4F2EE]">
                <div>
                  <h3 className="font-display text-lg font-bold uppercase tracking-tight">
                    {cat.title}
                  </h3>
                  {cat.description && (
                    <p className="text-xs text-[#999999] mt-0.5 line-clamp-1">
                      {cat.description}
                    </p>
                  )}
                </div>
                <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] group-hover:text-[#FF3193] transition-colors shrink-0 ml-2">
                  EXPLORE →
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
