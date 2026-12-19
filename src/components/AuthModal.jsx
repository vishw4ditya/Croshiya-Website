import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthModal() {
  const { storeSettings, isAuthModalOpen, setIsAuthModalOpen, login, register } = useStore();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, phone, password });
      }
      setIsAuthModalOpen(false);
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
    } catch (err) {
      const msg = err?.code
        ? err.code.replace('auth/', '').replace(/-/g, ' ')
        : err?.message;
      setError(msg || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsAuthModalOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.94, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F4F2EE] text-[#090909] rounded-2xl max-w-md w-full p-6 sm:p-8 relative"
          >
            <button
              onClick={() => setIsAuthModalOpen(false)}
              aria-label="Close login modal"
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-[#FF3193]" />
              <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193]">
                {(storeSettings?.storeName || 'KNOTÉ').toUpperCase()} MEMBER STUDIO
              </span>
            </div>

            <h3 className="font-display text-3xl font-bold uppercase tracking-tight mb-5">
              {mode === 'login' ? 'WELCOME BACK.' : 'JOIN THE STUDIO.'}
            </h3>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-white p-1 rounded-full border border-[#090909]/10 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 rounded-full font-mono-meta text-[10px] tracking-[0.12em] uppercase cursor-pointer transition-colors ${
                  mode === 'login'
                    ? 'bg-[#090909] text-white font-bold'
                    : 'text-[#090909]/65 hover:text-[#090909]'
                }`}
              >
                SIGN IN
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-2 rounded-full font-mono-meta text-[10px] tracking-[0.12em] uppercase cursor-pointer transition-colors ${
                  mode === 'register'
                    ? 'bg-[#090909] text-white font-bold'
                    : 'text-[#090909]/65 hover:text-[#090909]'
                }`}
              >
                REGISTER
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {mode === 'register' && (
                <>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                  />
                </>
              )}

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
              />

              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                className="bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
              />

              {error && (
                <p className="font-mono-meta text-[11px] uppercase text-[#FF3193]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-50"
              >
                {loading
                  ? 'PLEASE WAIT...'
                  : mode === 'login'
                  ? 'SIGN IN'
                  : 'CREATE ACCOUNT'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
