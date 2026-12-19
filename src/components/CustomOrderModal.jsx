import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CustomOrderModal() {
  const { isCustomOrderOpen, setIsCustomOrderOpen } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    pieceType: 'Crochet Tote / Bag',
    colours: '',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsCustomOrderOpen(false);
      setForm({
        name: '',
        email: '',
        pieceType: 'Crochet Tote / Bag',
        colours: '',
        notes: '',
      });
    }, 1800);
  };

  return (
    <AnimatePresence>
      {isCustomOrderOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsCustomOrderOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.94, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F4F2EE] text-[#090909] rounded-2xl max-w-lg w-full p-6 sm:p-8 relative"
          >
            <button
              onClick={() => setIsCustomOrderOpen(false)}
              aria-label="Close custom order modal"
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193]">
              BESPOKE STUDIO REQUEST
            </span>
            <h3 className="font-display text-3xl font-bold uppercase tracking-tight mt-1 mb-6">
              DREAM IT. WE&apos;LL CROCHET IT.
            </h3>

            {submitted ? (
              <div className="py-12 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#FF3193] text-white flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <p className="font-display text-xl font-bold uppercase">
                  REQUEST RECEIVED
                </p>
                <p className="text-sm text-[#090909]/70 max-w-xs">
                  Our crochet studio will sketch your yarn palette and reply within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                </div>

                <select
                  value={form.pieceType}
                  onChange={(e) => setForm({ ...form, pieceType: e.target.value })}
                  className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                >
                  <option>Crochet Tote / Bag</option>
                  <option>Crochet Cardigan / Top</option>
                  <option>Crochet Flower Bouquet</option>
                  <option>Crochet Bucket Hat</option>
                  <option>Custom Amigurumi Plush</option>
                </select>

                <input
                  required
                  type="text"
                  placeholder="Preferred Yarn Colours (e.g. Cobalt, Blush Pink, Cream)"
                  value={form.colours}
                  onChange={(e) => setForm({ ...form, colours: e.target.value })}
                  className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                />

                <textarea
                  rows={3}
                  placeholder="Dimensions, stitch inspiration, or gift notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                />

                <button
                  type="submit"
                  className="mt-2 bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors"
                >
                  SUBMIT CUSTOM REQUEST
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
