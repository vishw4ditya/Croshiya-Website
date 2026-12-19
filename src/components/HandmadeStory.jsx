import { motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

const PILLARS = [
  {
    num: '01',
    title: 'HANDMADE CRAFTSMANSHIP',
    desc: 'Zero factory looms. Every stitch is tensioned and looped by hand with a single crochet hook.',
  },
  {
    num: '02',
    title: 'UNIQUE DESIGNS',
    desc: 'Small-batch colourways and sculptural silhouettes you will never see in mass-market fast fashion.',
  },
  {
    num: '03',
    title: 'PREMIUM YARN',
    desc: 'Combed organic cotton, mercerized floral threads, and breathable merino-blend yarns built to hold shape.',
  },
  {
    num: '04',
    title: 'MADE WITH CARE',
    desc: 'Each piece takes 6 to 18 hours of focused studio craft before being steamed, tagged, and packed.',
  },
];

export default function HandmadeStory() {
  const { storeSettings } = useStore();
  return (
    <section
      id="story"
      className="w-full bg-[#2447E8] text-white py-20 sm:py-28 px-5 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Editorial Typography & Pillars */}
        <div className="lg:col-span-7">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#F8C9DC]">
            {(storeSettings?.storeName || 'KNOTÉ').toUpperCase()} STUDIO · SLOW FASHION · EVERY PIECE IS SPECIAL
          </span>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase leading-[0.92] tracking-tight mt-3 mb-8"
          >
            HANDMADE
            <br />
            WITH LOVE.
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/20 pt-8">
            {PILLARS.map((item) => (
              <div key={item.num} className="flex flex-col gap-2">
                <span className="font-mono-meta text-[11px] text-[#F8C9DC]">
                  {item.num}
                </span>
                <h3 className="font-display text-base font-bold uppercase tracking-tight">
                  {item.title}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Editorial Collage */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl bg-[#F4F2EE] p-4 flex items-center justify-center h-64 sm:h-72"
          >
            <img
              src="/images/pink-cardigan.jpg"
              alt="Handmade pink granny square cardigan"
              className="max-h-56 object-contain mix-blend-multiply"
            />
          </motion.div>
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl bg-[#F8C9DC] p-4 flex items-center justify-center h-64 sm:h-72 mt-6"
          >
            <img
              src="/images/flower-bouquet.jpg"
              alt="Handmade crochet flower bouquet"
              className="max-h-56 object-contain mix-blend-multiply"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
