import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const CURRENT_YEAR = new Date().getFullYear();

export default function NewsletterAndFooter() {
  const { storeSettings } = useStore();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | success

  const storeName = storeSettings?.storeName || 'KNOTÉ';
  const storeDescription =
    storeSettings?.storeDescription ||
    'Handmade crochet fashion, bags, and botanical objects crafted stitch by stitch.';

  const handleSubscribe = (e) => {
    e.preventDefault();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!isValid) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#090909] text-white">
      {/* Newsletter Band */}
      <div className="border-b border-white/15 py-16 sm:py-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193]">
              STUDIO DISPATCH
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
              STAY IN THE LOOP.
            </h2>
            <p className="text-sm text-white/65 mt-2">
              First access to small-batch crochet drops, custom slots, and studio stories.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            noValidate
            className="w-full lg:w-[440px] flex flex-col gap-2"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Enter your email"
                aria-label="Email address"
                className="flex-1 bg-white/10 border border-white/20 rounded-full px-5 py-3.5 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#FF3193]"
              />
              <button
                type="submit"
                className="bg-[#FF3193] text-[#090909] font-mono-meta text-[11px] font-bold tracking-[0.14em] uppercase px-7 py-3.5 rounded-full cursor-pointer hover:bg-white transition-colors shrink-0"
              >
                SUBSCRIBE
              </button>
            </div>

            {status === 'error' && (
              <p className="font-mono-meta text-[11px] text-[#FF3193] px-2">
                Please enter a valid email address.
              </p>
            )}
            {status === 'success' && (
              <p className="font-mono-meta text-[11px] text-[#F8C9DC] px-2">
                You&apos;re in the loop. Watch your inbox for our next handmade drop.
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Footer Links */}
      <div className="py-14 px-5 sm:px-8 lg:px-12 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-12 gap-8">
        <div className="col-span-2 lg:col-span-4">
          <Link to="/" className="font-display text-3xl font-bold tracking-tight">
            {storeName}
          </Link>
          <p className="text-sm text-white/60 mt-3 max-w-xs leading-relaxed">
            {storeDescription}
          </p>
          <div className="mt-4 space-y-1 text-xs text-white/55 font-mono-meta">
            {storeSettings?.contactEmail && <p>{storeSettings.contactEmail}</p>}
            {storeSettings?.phone && <p>{storeSettings.phone}</p>}
            {storeSettings?.address && (
              <p className="leading-relaxed">{storeSettings.address}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2.5">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999] mb-1">
            SHOP
          </span>
          <Link to="/collection" className="text-sm text-white/80 hover:text-[#FF3193]">
            All Pieces
          </Link>
          <Link
            to="/collection?category=Crochet%20Bags"
            className="text-sm text-white/80 hover:text-[#FF3193]"
          >
            Crochet Bags
          </Link>
          <Link
            to="/collection?category=Crochet%20Clothing"
            className="text-sm text-white/80 hover:text-[#FF3193]"
          >
            Crochet Clothing
          </Link>
          <Link
            to="/collection?category=Crochet%20Flowers"
            className="text-sm text-white/80 hover:text-[#FF3193]"
          >
            Crochet Flowers
          </Link>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2.5">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999] mb-1">
            COLLECTIONS
          </span>
          <a href="/#hero" className="text-sm text-white/80 hover:text-[#FF3193]">
            New Drop
          </a>
          <a href="/#best-sellers" className="text-sm text-white/80 hover:text-[#FF3193]">
            Best Sellers
          </a>
          <a href="/#bundle" className="text-sm text-white/80 hover:text-[#FF3193]">
            Stack It Louder
          </a>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2.5">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999] mb-1">
            STUDIO
          </span>
          <a href="/#story" className="text-sm text-white/80 hover:text-[#FF3193]">
            About Us
          </a>
          <Link to="/track-order" className="text-sm text-white/80 hover:text-[#FF3193]">
            Track Order
          </Link>
          <Link to="/account" className="text-sm text-white/80 hover:text-[#FF3193]">
            My Account
          </Link>
          <a href="/#custom-order" className="text-sm text-white/80 hover:text-[#FF3193]">
            Contact
          </a>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-2.5">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999] mb-1">
            SOCIAL
          </span>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-white/80 hover:text-[#FF3193]"
          >
            Instagram ↗
          </a>
          <a
            href="https://pinterest.com"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-white/80 hover:text-[#FF3193]"
          >
            Pinterest ↗
          </a>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10 py-6 px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
        <span>© {CURRENT_YEAR} {storeName.toUpperCase()} HANDMADE CROCHET STUDIO.</span>
        <span>WEAR YOUR CREATIVITY.</span>
      </div>
    </footer>
  );
}
