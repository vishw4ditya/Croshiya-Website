import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import HangingCrochetProduct from './HangingCrochetProduct';

export default function CustomOrderSection() {
  const { setIsCustomOrderOpen } = useStore();

  return (
    <section
      id="custom-order"
      className="w-full bg-[#F8C9DC] text-[#090909] py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-t border-[#090909]/10 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-2 font-mono-meta text-[10px] tracking-[0.14em] uppercase bg-white/70 px-3.5 py-1.5 rounded-full mb-5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF3193]" />
            BESPOKE CROCHET STUDIO
          </span>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[0.94] tracking-tight mb-5">
            DREAM IT.
            <br />
            WE&apos;LL CROCHET IT.
          </h2>

          <p className="text-sm sm:text-base text-[#090909]/80 max-w-md mb-8 leading-relaxed">
            Want a custom colourway, bespoke measurements, or a one-of-one crochet gift? Tell us your vision and our studio artisans will loop it to order.
          </p>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCustomOrderOpen(true)}
            className="bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase px-8 py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors"
          >
            CUSTOM ORDER
          </motion.button>
        </div>

        <div className="lg:col-span-6 grid grid-cols-3 gap-4 items-center">
          <div className="rounded-2xl bg-white/65 p-3 h-52 sm:h-64 flex items-center justify-center">
            <HangingCrochetProduct
              image="/images/crochet-top.jpg"
              alt="Custom crochet halter top"
              phaseOffset={0.1}
              amplitude={1.3}
              showHook={false}
              imgClassName="max-h-44"
            />
          </div>
          <div className="rounded-2xl bg-[#FF3193] p-3 h-60 sm:h-72 flex items-center justify-center">
            <HangingCrochetProduct
              image="/images/plush-bunny.jpg"
              alt="Custom amigurumi plushie"
              phaseOffset={0.8}
              amplitude={1.4}
              showHook={false}
              imgClassName="max-h-52"
            />
          </div>
          <div className="rounded-2xl bg-white/65 p-3 h-52 sm:h-64 flex items-center justify-center">
            <HangingCrochetProduct
              image="/images/shoulder-bag.jpg"
              alt="Custom checkered shoulder bag"
              phaseOffset={1.4}
              amplitude={1.3}
              showHook={false}
              imgClassName="max-h-44"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
