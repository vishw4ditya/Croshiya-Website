import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Upload, X } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';

const DEFAULT_REF_IMAGE = '/images/shoulder-bag.jpg';

function compressImageToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => resolve(DEFAULT_REF_IMAGE);
      img.src = ev.target?.result;
    };
    reader.onerror = () => resolve(DEFAULT_REF_IMAGE);
    reader.readAsDataURL(file);
  });
}

export default function CustomOrderModal() {
  const { user, userProfile, isCustomOrderOpen, setIsCustomOrderOpen } = useStore();
  const [submittedId, setSubmittedId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    productType: 'Crochet Tote / Bag',
    requestedColour: '',
    size: 'One Size',
    expectedBudget: '1500',
    instructions: '',
    referenceImage: DEFAULT_REF_IMAGE,
    fileName: '',
  });

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageToDataUrl(file);
    setForm((prev) => ({
      ...prev,
      referenceImage: compressed,
      fileName: file.name,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    const reqId = `CST-${Date.now().toString().slice(-3)}`;
    const payload = {
      id: reqId,
      userId: user?.uid || null,
      customerName: (form.customerName || userProfile?.name || user?.displayName || '').trim(),
      email: (form.email || user?.email || '').trim().toLowerCase(),
      phone: (form.phone || userProfile?.phone || '').trim(),
      productType: form.productType,
      requestedColour: form.requestedColour.trim(),
      size: form.size.trim() || 'Custom',
      referenceImage: form.referenceImage || DEFAULT_REF_IMAGE,
      instructions: form.instructions.trim(),
      expectedBudget: Number(form.expectedBudget) || 0,
      requestDate: new Date().toISOString().slice(0, 10),
      status: 'New Request',
      estimatedTime: '7–14 Days',
      quotation: {
        materialCost: 0,
        labourCost: 0,
        additionalCost: 0,
        estimatedDelivery: '',
      },
    };

    try {
      await setDoc(doc(db, 'customOrders', reqId), payload);
      setSubmittedId(reqId);
      setTimeout(() => {
        setSubmittedId('');
        setIsCustomOrderOpen(false);
        setForm({
          customerName: '',
          email: '',
          phone: '',
          productType: 'Crochet Tote / Bag',
          requestedColour: '',
          size: 'One Size',
          expectedBudget: '1500',
          instructions: '',
          referenceImage: DEFAULT_REF_IMAGE,
          fileName: '',
        });
      }, 2200);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isCustomOrderOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsCustomOrderOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.94, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F4F2EE] text-[#090909] rounded-2xl max-w-lg w-full p-6 sm:p-8 relative my-auto max-h-[90vh] overflow-y-auto"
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

            {submittedId ? (
              <div className="py-12 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#FF3193] text-white flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <span className="font-mono-meta text-[11px] tracking-[0.12em] uppercase text-[#2447E8] font-bold">
                  REQUEST ID: {submittedId}
                </span>
                <p className="font-display text-xl font-bold uppercase">
                  REQUEST RECEIVED
                </p>
                <p className="text-sm text-[#090909]/70 max-w-xs">
                  Your bespoke request is live in our studio queue. We&apos;ll send your yarn palette &amp; quote within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Your Name"
                    value={form.customerName}
                    onChange={(e) =>
                      setForm({ ...form, customerName: e.target.value })
                    }
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                </div>

                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={form.productType}
                    onChange={(e) =>
                      setForm({ ...form, productType: e.target.value })
                    }
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  >
                    <option>Crochet Tote / Bag</option>
                    <option>Crochet Cardigan / Top</option>
                    <option>Crochet Flower Bouquet</option>
                    <option>Crochet Bucket Hat</option>
                    <option>Custom Amigurumi Plush</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Size (e.g. M, One Size)"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Yarn Colours (e.g. Cobalt, Pink)"
                    value={form.requestedColour}
                    onChange={(e) =>
                      setForm({ ...form, requestedColour: e.target.value })
                    }
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                  <input
                    required
                    type="number"
                    min="200"
                    placeholder="Expected Budget (₹)"
                    value={form.expectedBudget}
                    onChange={(e) =>
                      setForm({ ...form, expectedBudget: e.target.value })
                    }
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                </div>

                <label className="flex items-center justify-between bg-white border border-dashed border-[#090909]/25 rounded-xl px-4 py-3 text-xs cursor-pointer hover:border-[#FF3193] transition-colors">
                  <span className="font-mono-meta text-[10px] uppercase text-[#090909]/70 truncate">
                    {form.fileName || 'Upload Reference Image (Optional)'}
                  </span>
                  <Upload className="w-4 h-4 text-[#FF3193] shrink-0" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <textarea
                  rows={3}
                  placeholder="Dimensions, stitch inspiration, or gift notes..."
                  value={form.instructions}
                  onChange={(e) =>
                    setForm({ ...form, instructions: e.target.value })
                  }
                  className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                />

                {errorMsg && (
                  <p className="font-mono-meta text-[11px] text-[#FF3193]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-50"
                >
                  {submitting ? 'SENDING REQUEST...' : 'SUBMIT CUSTOM REQUEST'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
