import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

export default function Navbar({ variant = 'light' }) {
  const {
    user,
    userProfile,
    storeSettings,
    totalItems,
    setIsCartOpen,
    setIsSearchOpen,
    setIsAuthModalOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isPink = variant === 'pink';
  const firstName = (userProfile?.name || user?.displayName || '').split(' ')[0];

  const handleNavClick = (target) => {
    setMobileOpen(false);
    if (target.startsWith('#')) {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(target);
    }
  };

  const navItems = [
    { label: 'HOME', target: '/' },
    { label: 'NEW IN', target: '#hero' },
    { label: 'COLLECTION', target: '/collection' },
    { label: 'BEST SELLERS', target: '#best-sellers' },
    { label: 'TRACK ORDER', target: '/track-order' },
  ];

  return (
    <>
      <header
        className={`w-full z-40 px-5 sm:px-8 lg:px-12 py-5 flex items-center justify-between transition-colors ${
          isPink ? 'bg-transparent text-[#090909]' : 'bg-[#F4F2EE]/95 backdrop-blur-sm text-[#090909]'
        }`}
      >
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-none flex items-center gap-1.5"
        >
          <span>{storeSettings.storeName || 'KNOTÉ'}</span>
        </Link>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9">
          {navItems.map((item) => {
            const isActive =
              (item.target === '/' && location.pathname === '/') ||
              (item.target === '/collection' && location.pathname === '/collection') ||
              (item.target === '/track-order' &&
                (location.pathname === '/track-order' || location.pathname === '/account'));
            return (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.target)}
                className={`font-mono-meta text-[11px] tracking-[0.12em] uppercase cursor-pointer transition-opacity hover:opacity-65 pb-1 ${
                  isActive ? 'border-b border-[#090909] font-bold' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="hidden sm:inline-block font-mono-meta text-[11px] tracking-[0.12em] uppercase cursor-pointer hover:opacity-65 transition-opacity"
          >
            SEARCH
          </button>

          {user ? (
            <button
              onClick={() => navigate('/account')}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono-meta text-[11px] tracking-[0.12em] uppercase cursor-pointer hover:text-[#FF3193] transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>{firstName || 'ACCOUNT'}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="hidden sm:inline-block font-mono-meta text-[11px] tracking-[0.12em] uppercase cursor-pointer hover:text-[#FF3193] transition-colors"
            >
              LOGIN
            </button>
          )}

          <button
            onClick={() => setIsCartOpen(true)}
            className="bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.12em] uppercase px-5 py-2.5 rounded-full cursor-pointer hover:bg-[#2447E8] transition-colors"
          >
            BAG {totalItems}
          </button>

          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="md:hidden p-1.5 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
            className="fixed inset-0 z-50 bg-[#090909] text-white flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl font-bold tracking-tight">
                {storeSettings.storeName || 'KNOTÉ'}
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col gap-6 my-auto">
              {navItems.map((item, idx) => (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.target)}
                  className="text-left font-display text-3xl font-bold tracking-tight hover:text-[#FF3193] transition-colors cursor-pointer"
                >
                  <span className="font-mono-meta text-xs text-[#999999] mr-3">
                    0{idx + 1}
                  </span>
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setIsSearchOpen(true);
                }}
                className="text-left font-display text-3xl font-bold tracking-tight hover:text-[#FF3193] transition-colors cursor-pointer"
              >
                <span className="font-mono-meta text-xs text-[#999999] mr-3">05</span>
                SEARCH
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  if (user) {
                    navigate('/account');
                  } else {
                    setIsAuthModalOpen(true);
                  }
                }}
                className="text-left font-display text-3xl font-bold tracking-tight hover:text-[#FF3193] transition-colors cursor-pointer"
              >
                <span className="font-mono-meta text-xs text-[#999999] mr-3">06</span>
                {user ? `ACCOUNT (${firstName || 'ME'})` : 'LOGIN / REGISTER'}
              </button>
            </div>

            <div className="font-mono-meta text-[11px] text-[#999999] tracking-[0.12em] uppercase">
              HANDMADE CROCHET STUDIO · WEAR YOUR CREATIVITY.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
