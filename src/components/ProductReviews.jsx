import { useMemo, useState } from 'react';
import { Star, Check } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';

export default function ProductReviews({ productId, productName }) {
  const { reviews } = useStore();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const productReviews = useMemo(() => {
    const matching = reviews.filter(
      (r) => !r.productId || r.productId === productId
    );
    return [...matching].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }, [reviews, productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    setSubmitting(true);

    try {
      await addDoc(collection(db, 'reviews'), {
        productId,
        productName,
        customerName: name.trim(),
        rating: Number(rating),
        comment: comment.trim(),
        status: 'Pending',
        featured: false,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setSubmitted(true);
      setName('');
      setComment('');
      setRating(5);
      setTimeout(() => setSubmitted(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-[#F4F2EE] text-[#090909] py-16 sm:py-20 px-5 sm:px-8 lg:px-12 border-t border-[#090909]/10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Approved Reviews */}
        <div className="lg:col-span-7">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
            STUDIO FEEDBACK · {productReviews.length} APPROVED
          </span>
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-2 mb-8">
            WORN &amp; LOVED.
          </h3>

          {productReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#090909]/10 bg-white p-8 text-sm text-[#999999]">
              No approved reviews for this piece yet. Be the first to share your thoughts.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productReviews.map((rev) => (
                <article
                  key={rev.id}
                  className={`rounded-2xl p-5 border ${
                    rev.featured
                      ? 'bg-[#F8C9DC] border-[#FF3193]/40'
                      : 'bg-white border-[#090909]/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < (rev.rating || 5)
                              ? 'fill-[#090909] text-[#090909]'
                              : 'text-[#999999]/40'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.featured && (
                      <span className="font-mono-meta text-[9px] tracking-[0.12em] uppercase bg-[#090909] text-white px-2.5 py-0.5 rounded-full">
                        FEATURED
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#090909]/85 leading-relaxed mb-3">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <div className="font-mono-meta text-[10px] tracking-[0.1em] uppercase text-[#090909]/60">
                    {rev.customerName || 'Verified Buyer'}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Write a Review Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#090909]/10 p-6 sm:p-8">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193]">
            SHARE YOUR PIECE
          </span>
          <h4 className="font-display text-2xl font-bold uppercase tracking-tight mt-1 mb-5">
            LEAVE A REVIEW.
          </h4>

          {submitted ? (
            <div className="py-8 flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-[#FF3193] text-white flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <p className="font-display text-lg font-bold uppercase">
                THANK YOU!
              </p>
              <p className="text-xs text-[#999999]">
                Your review was sent for studio approval and will appear once approved.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="bg-[#F4F2EE] border border-[#090909]/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
              />

              <div className="flex items-center justify-between bg-[#F4F2EE] rounded-xl px-4 py-3">
                <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
                  RATING
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className="cursor-pointer p-0.5"
                      aria-label={`Rate ${num} stars`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          num <= rating
                            ? 'fill-[#FF3193] text-[#FF3193]'
                            : 'text-[#999999]/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about the stitches, yarn feel, and fit..."
                className="bg-[#F4F2EE] border border-[#090909]/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-3.5 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-50"
              >
                {submitting ? 'SUBMITTING...' : 'SUBMIT REVIEW'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
