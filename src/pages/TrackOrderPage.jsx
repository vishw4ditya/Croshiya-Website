import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Package,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import { detectLiveAddress } from '../lib/location';
import BannerBar from '../components/BannerBar';
import Navbar from '../components/Navbar';
import NewsletterAndFooter from '../components/NewsletterAndFooter';

function OrderCard({ order }) {
  const itemsTotal = (order.items || []).reduce(
    (sum, item) => sum + Number(item.unitPrice || 0) * Number(item.quantity || 1),
    0
  );
  const grandTotal = Math.max(
    0,
    itemsTotal - Number(order.discount || 0) + Number(order.shipping || 0)
  );
  const timeline = Array.isArray(order.timeline) ? order.timeline : [];

  return (
    <div className="bg-white rounded-2xl border border-[#090909]/10 p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#090909]/10">
        <div>
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
            ORDER ID · {order.orderDate}
          </span>
          <h3 className="font-display text-2xl font-bold uppercase tracking-tight">
            {order.id}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase px-3 py-1.5 rounded-full bg-[#F4F2EE] text-[#090909]">
            {order.paymentMethod} · {order.paymentStatus}
          </span>
          <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase px-3.5 py-1.5 rounded-full bg-[#FF3193] text-white font-bold">
            {order.orderStatus || 'Pending'}
          </span>
        </div>
      </div>

      {/* Live 5-Step Progress Timeline */}
      {timeline.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-2">
          {timeline.map((step, idx) => (
            <div
              key={`${step.step}-${idx}`}
              className={`rounded-xl p-3 border ${
                step.completed
                  ? 'bg-[#090909] text-white border-[#090909]'
                  : 'bg-[#F4F2EE] text-[#090909]/60 border-[#090909]/10'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                {step.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF3193] shrink-0" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-[#999999] shrink-0" />
                )}
                <span className="font-mono-meta text-[9px] tracking-[0.1em] uppercase font-bold">
                  0{idx + 1}
                </span>
              </div>
              <p className="font-display text-xs font-bold uppercase leading-tight">
                {step.step}
              </p>
              <p className="font-mono-meta text-[9px] opacity-75 mt-1">
                {step.date || 'Pending'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <div className="flex flex-col gap-3">
        {(order.items || []).map((item, idx) => (
          <div
            key={`${item.productId}-${idx}`}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-[#F4F2EE] flex items-center justify-center p-1 shrink-0">
                <img
                  src={item.image || '/images/cobalt-tote.jpg'}
                  alt={item.name}
                  className="max-h-10 object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold uppercase truncate">
                  {item.name}
                </p>
                <p className="font-mono-meta text-[10px] text-[#999999]">
                  QTY {item.quantity} × {formatINR(item.unitPrice)}
                </p>
              </div>
            </div>
            <span className="font-display text-sm font-bold shrink-0">
              {formatINR(Number(item.unitPrice) * Number(item.quantity))}
            </span>
          </div>
        ))}
      </div>

      {/* Footer Totals */}
      <div className="pt-4 border-t border-[#090909]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-mono-meta text-[10px] text-[#999999] uppercase">
          SHIPPING TO: {order.shippingAddress || order.customerName}
        </span>
        <div className="flex items-baseline gap-3">
          {Number(order.discount || 0) > 0 && (
            <span className="font-mono-meta text-[10px] text-[#2447E8]">
              -{formatINR(order.discount)} DISC
            </span>
          )}
          <span className="font-display text-lg font-bold">
            TOTAL {formatINR(grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const {
    user,
    userProfile,
    storeSettings,
    userOrders,
    userCustomOrders,
    logout,
    updateUserProfile,
    setIsAuthModalOpen,
  } = useStore();

  const [lookupInput, setLookupInput] = useState(initialId);
  const [trackedOrderId, setTrackedOrderId] = useState(initialId.trim().toUpperCase());
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupNotFound, setLookupNotFound] = useState(false);

  // Profile editor state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    shippingAddress: '',
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [locatingProfileAddr, setLocatingProfileAddr] = useState(false);
  const [profileLocationErr, setProfileLocationErr] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Real-time listener on trackedOrderId
  useEffect(() => {
    if (!trackedOrderId) return;

    const unsub = onSnapshot(
      doc(db, 'orders', trackedOrderId),
      (snap) => {
        setLookupLoading(false);
        if (snap.exists()) {
          setTrackedOrder({ id: snap.id, ...snap.data() });
          setLookupNotFound(false);
        } else {
          setTrackedOrder(null);
          setLookupNotFound(true);
        }
      },
      () => {
        setLookupLoading(false);
        setLookupNotFound(true);
      }
    );

    return () => unsub();
  }, [trackedOrderId]);

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setTrackedOrder(null);
      setLookupNotFound(false);
      setTrackedOrderId('');
      return;
    }
    setLookupLoading(true);
    setLookupNotFound(false);
    setTrackedOrderId(cleaned);
    setSearchParams({ id: cleaned });
  };

  const handleStartEditProfile = () => {
    setProfileForm({
      name: userProfile?.name || user?.displayName || '',
      phone: userProfile?.phone || '',
      shippingAddress: userProfile?.shippingAddress || '',
    });
    setEditingProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateUserProfile(profileForm);
    setEditingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleGetProfileAddress = async () => {
    setLocatingProfileAddr(true);
    setProfileLocationErr('');
    try {
      const fullAddress = await detectLiveAddress();
      setProfileForm((prev) => ({ ...prev, shippingAddress: fullAddress }));
    } catch (err) {
      setProfileLocationErr(err?.message || 'Unable to detect your address.');
    } finally {
      setLocatingProfileAddr(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen w-full bg-[#F4F2EE] text-[#090909] flex flex-col"
    >
      <BannerBar />
      <Navbar />

      <main className="flex-1 px-5 sm:px-8 lg:px-12 py-12 sm:py-16 max-w-6xl w-full mx-auto flex flex-col gap-12">
        {/* Live Order Tracking Lookup */}
        <section className="bg-[#090909] text-white rounded-3xl p-6 sm:p-10">
          <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#FF3193]">
            {(storeSettings?.storeName || 'KNOTÉ').toUpperCase()} LIVE STUDIO TRACKING
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-2 mb-3">
            TRACK YOUR ORDER.
          </h1>
          <p className="text-sm text-white/70 max-w-lg mb-6">
            Enter your Order ID (for example <span className="text-white font-mono-meta">ORD-4821</span>) to watch real-time updates from our crochet studio.
          </p>

          <form
            onSubmit={handleLookupSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl"
          >
            <div className="flex-1 flex items-center gap-3 bg-white/10 border border-white/20 rounded-full px-5 py-3.5">
              <Search className="w-4 h-4 text-white/60" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Order ID (e.g. ORD-1234)"
                className="w-full bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none uppercase font-mono-meta"
              />
            </div>
            <button
              type="submit"
              className="bg-[#FF3193] text-[#090909] font-mono-meta text-[11px] font-bold tracking-[0.14em] uppercase px-7 py-3.5 rounded-full cursor-pointer hover:bg-white transition-colors"
            >
              TRACK ORDER
            </button>
          </form>

          {lookupLoading && (
            <p className="mt-5 font-mono-meta text-xs text-white/70">
              CONNECTING TO LIVE ORDER...
            </p>
          )}
          {lookupNotFound && !lookupLoading && (
            <p className="mt-5 font-mono-meta text-xs text-[#FF3193]">
              No order found with ID &ldquo;{trackedOrderId}&rdquo;. Double-check your confirmation ID.
            </p>
          )}
        </section>

        {trackedOrder && (
          <section className="flex flex-col gap-3">
            <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#2447E8] font-bold">
              ● LIVE TRACKING RESULT
            </span>
            <OrderCard order={trackedOrder} />
          </section>
        )}

        {/* Member Account & Order History */}
        <section className="border-t border-[#090909]/10 pt-10 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
                CUSTOMER ACCOUNT
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight mt-1">
                {user
                  ? `HELLO, ${(userProfile?.name || user.displayName || 'MAKER').toUpperCase()}.`
                  : 'YOUR ORDERS & PROFILE.'}
              </h2>
            </div>

            {user ? (
              <button
                onClick={logout}
                className="inline-flex items-center gap-2 border border-[#090909]/25 rounded-full px-5 py-2.5 font-mono-meta text-[11px] tracking-[0.12em] uppercase hover:bg-[#090909] hover:text-white transition-colors cursor-pointer self-start"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>SIGN OUT</span>
              </button>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-2 bg-[#090909] text-white rounded-full px-6 py-3 font-mono-meta text-[11px] tracking-[0.12em] uppercase hover:bg-[#FF3193] transition-colors cursor-pointer self-start"
              >
                <User className="w-3.5 h-3.5" />
                <span>SIGN IN / REGISTER</span>
              </button>
            )}
          </div>

          {!user ? (
            <div className="bg-white rounded-2xl border border-[#090909]/10 p-8 text-center flex flex-col items-center gap-3">
              <Package className="w-8 h-8 text-[#FF3193]" />
              <p className="font-display text-xl font-bold uppercase">
                SIGN IN TO VIEW ALL YOUR ORDERS
              </p>
              <p className="text-sm text-[#999999] max-w-md">
                Register or sign in with the email you used at checkout to see live order progress, custom crochet quotes, and saved shipping details.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Saved Profile Card */}
              <div className="lg:col-span-4 bg-white rounded-2xl border border-[#090909]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono-meta text-[10px] tracking-[0.14em] uppercase text-[#999999]">
                    SAVED PROFILE
                  </span>
                  {!editingProfile && (
                    <button
                      onClick={handleStartEditProfile}
                      className="font-mono-meta text-[10px] tracking-[0.12em] uppercase underline cursor-pointer hover:text-[#FF3193]"
                    >
                      EDIT
                    </button>
                  )}
                </div>

                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
                    <input
                      required
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      placeholder="Full Name"
                      className="bg-[#F4F2EE] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      placeholder="Phone"
                      className="bg-[#F4F2EE] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-meta text-[9px] tracking-[0.1em] uppercase text-[#999999]">
                          DEFAULT ADDRESS
                        </span>
                        <button
                          type="button"
                          onClick={handleGetProfileAddress}
                          disabled={locatingProfileAddr}
                          className="inline-flex items-center gap-1 bg-[#090909] text-white font-mono-meta text-[9px] tracking-[0.1em] uppercase px-2.5 py-1 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-50"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>
                            {locatingProfileAddr ? 'LOCATING...' : 'GET YOUR ADDRESS'}
                          </span>
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={profileForm.shippingAddress}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            shippingAddress: e.target.value,
                          })
                        }
                        placeholder="Default Shipping Address"
                        className="bg-[#F4F2EE] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                      />
                      {profileLocationErr && (
                        <p className="font-mono-meta text-[10px] text-[#FF3193]">
                          {profileLocationErr}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-[#090909] text-white font-mono-meta text-[10px] uppercase py-2.5 rounded-full cursor-pointer"
                      >
                        SAVE
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProfile(false)}
                        className="px-4 border border-[#090909]/20 font-mono-meta text-[10px] uppercase py-2.5 rounded-full cursor-pointer"
                      >
                        CANCEL
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-col gap-3 text-sm">
                    <div>
                      <p className="font-mono-meta text-[10px] text-[#999999] uppercase">
                        NAME
                      </p>
                      <p className="font-medium">
                        {userProfile?.name || user.displayName || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-meta text-[10px] text-[#999999] uppercase">
                        EMAIL
                      </p>
                      <p className="font-medium break-all">{user.email}</p>
                    </div>
                    <div>
                      <p className="font-mono-meta text-[10px] text-[#999999] uppercase">
                        PHONE
                      </p>
                      <p className="font-medium">{userProfile?.phone || 'Not added'}</p>
                    </div>
                    <div>
                      <p className="font-mono-meta text-[10px] text-[#999999] uppercase">
                        SHIPPING ADDRESS
                      </p>
                      <p className="font-medium">
                        {userProfile?.shippingAddress || 'Not saved yet'}
                      </p>
                    </div>
                    {profileSaved && (
                      <p className="font-mono-meta text-[10px] text-[#2447E8] uppercase">
                        PROFILE UPDATED LIVE
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Orders + Custom Requests */}
              <div className="lg:col-span-8 flex flex-col gap-8">
                <div className="flex flex-col gap-4">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight">
                    MY ORDERS ({userOrders.length})
                  </h3>
                  {userOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#090909]/10 p-6 text-sm text-[#999999]">
                      No orders placed with {user.email} yet.
                    </div>
                  ) : (
                    userOrders.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))
                  )}
                </div>

                {/* Custom Crochet Requests */}
                <div className="flex flex-col gap-4">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#FF3193]" />
                    <span>CUSTOM REQUESTS ({userCustomOrders.length})</span>
                  </h3>
                  {userCustomOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#090909]/10 p-6 text-sm text-[#999999]">
                      No custom crochet requests submitted yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {userCustomOrders.map((req) => {
                        const quoteTotal =
                          Number(req.quotation?.materialCost || 0) +
                          Number(req.quotation?.labourCost || 0) +
                          Number(req.quotation?.additionalCost || 0);
                        return (
                          <div
                            key={req.id}
                            className="bg-white rounded-2xl border border-[#090909]/10 p-5 flex flex-col gap-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-meta text-[10px] text-[#999999]">
                                {req.id} · {req.requestDate}
                              </span>
                              <span className="font-mono-meta text-[10px] uppercase px-2.5 py-1 rounded-full bg-[#F8C9DC] text-[#090909] font-bold">
                                {req.status}
                              </span>
                            </div>
                            <h4 className="font-display text-base font-bold uppercase">
                              {req.productType}
                            </h4>
                            <p className="font-mono-meta text-[11px] text-[#999999]">
                              {req.requestedColour} · Size {req.size}
                            </p>
                            {quoteTotal > 0 && (
                              <p className="font-display text-sm font-bold text-[#2447E8] mt-1">
                                STUDIO QUOTE: {formatINR(quoteTotal)}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <NewsletterAndFooter />
    </motion.div>
  );
}
