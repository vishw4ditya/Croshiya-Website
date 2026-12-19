import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  deleteObject,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/products';
import { validateCoupon } from '../lib/firestoreMappers';
import { detectLiveAddress } from '../lib/location';
import PaymentScreenshotUploader from './PaymentScreenshotUploader';

const PAYMENT_METHODS = ['UPI (GPay)', 'Credit Card', 'Cash on Delivery'];

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    user,
    userProfile,
    storeSettings,
    cart,
    totalItems,
    subtotal,
    discounts,
    isCartOpen,
    setIsCartOpen,
    setIsAuthModalOpen,
    updateQuantity,
    removeItem,
    clearCart,
  } = useStore();

  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'confirmed'
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [locatingAddress, setLocatingAddress] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay)');
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [uploadError, setUploadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState('');
  const [upiSettings, setUpiSettings] = useState({
    enabled: true,
    merchantName: 'KNOTÉ Studio',
    upiId: 'knote.studio@okicici',
    qrCodeUrl: '',
    instructions: '',
  });
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'paymentSettings', 'upi'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setUpiSettings((prev) => ({ ...prev, ...data }));
          if (data.enabled === false) {
            setPaymentMethod((curr) => (curr === 'UPI (GPay)' ? 'Cash on Delivery' : curr));
          }
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const configuredShipping = Number(storeSettings?.shippingCharge ?? 99);
  const freeThreshold = Number(storeSettings?.freeShippingThreshold ?? 1999);
  const estimatedDelivery = storeSettings?.estimatedDelivery || '4–7 Business Days';
  const shippingFee =
    subtotal === 0 || subtotal >= freeThreshold ? 0 : configuredShipping;
  const appliedDiscountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal - appliedDiscountAmount + shippingFee);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    const match = discounts.find(
      (d) => String(d.code || '').trim().toUpperCase() === code
    );
    if (!match) {
      setAppliedCoupon(null);
      setCouponMsg('Coupon code not found.');
      return;
    }

    const res = validateCoupon(match, subtotal);
    if (!res.valid) {
      setAppliedCoupon(null);
      setCouponMsg(res.reason);
      return;
    }

    setAppliedCoupon(res);
    setCouponMsg(`Applied ${res.code} (${res.label})`);
  };

  const handleGetLiveAddress = async () => {
    setLocatingAddress(true);
    setLocationError('');
    try {
      const fullAddress = await detectLiveAddress();
      setShippingAddress(fullAddress);
    } catch (err) {
      setLocationError(err?.message || 'Unable to detect your address.');
    } finally {
      setLocatingAddress(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;

    if (!user) {
      setSubmitError('Please sign in or register before placing an order.');
      setIsAuthModalOpen(true);
      return;
    }

    const isUpi = paymentMethod === 'UPI (GPay)';
    const normalizedUtr = utr.trim().toUpperCase();

    if (isUpi) {
      if (!/^[A-Z0-9]{8,24}$/.test(normalizedUtr)) {
        setSubmitError('Please enter a valid 8–24 character UPI UTR / Reference ID.');
        return;
      }
      if (!screenshot?.file) {
        setSubmitError('Please upload your compressed UPI payment screenshot.');
        return;
      }
    }

    setSubmitting(true);
    setSubmitError('');
    setUploadError('');

    const orderId = `ORD-${Date.now().toString().slice(-4)}`;
    const paymentId = `PAY-${Date.now().toString().slice(-6)}`;
    const now = new Date();
    const nowIso = now.toISOString();
    const formattedNow = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    let uploadedStorageRef = null;
    let paymentMeta = null;

    try {
      if (isUpi) {
        // Prevent duplicate UTR usage
        const dupSnap = await getDocs(
          query(collection(db, 'payments'), where('utr', '==', normalizedUtr))
        );
        if (!dupSnap.empty) {
          throw new Error(
            `UTR "${normalizedUtr}" has already been submitted for another order.`
          );
        }

        // Upload compressed screenshot to private Firebase Storage
        setUploadStatus('uploading');
        setUploadProgress(0);
        const ext = screenshot.mimeType === 'image/png'
          ? 'png'
          : screenshot.mimeType === 'image/jpeg'
          ? 'jpg'
          : 'webp';
        const uniqueFilename = `${paymentId}-${crypto.randomUUID?.() || Date.now()}.${ext}`;
        const screenshotPath = `payment-screenshots/${user.uid}/${orderId}/${uniqueFilename}`;
        uploadedStorageRef = ref(storage, screenshotPath);

        await new Promise((resolve, reject) => {
          const task = uploadBytesResumable(uploadedStorageRef, screenshot.file, {
            contentType: screenshot.mimeType,
            customMetadata: {
              orderId,
              paymentId,
              customerId: user.uid,
              utr: normalizedUtr,
            },
          });
          task.on(
            'state_changed',
            (snapshot) => {
              const pct = Math.round(
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100
              );
              setUploadProgress(pct);
            },
            (err) => reject(err),
            () => resolve()
          );
        });

        setUploadStatus('uploaded');

        paymentMeta = {
          paymentId,
          orderId,
          customerId: user.uid,
          customerName: customerName.trim(),
          email: email.trim().toLowerCase(),
          utr: normalizedUtr,
          amount: finalTotal,
          status: 'VERIFICATION_PENDING',
          screenshotPath,
          screenshotOriginalSize: screenshot.originalSize,
          screenshotCompressedSize: screenshot.compressedSize,
          screenshotMimeType: screenshot.mimeType,
          screenshotUploadedAt: nowIso,
          auditHistory: [
            {
              action: 'SUBMITTED',
              by: user.email || email.trim().toLowerCase(),
              at: nowIso,
              note: 'Customer submitted UPI payment screenshot',
            },
          ],
        };

        await setDoc(doc(db, 'payments', paymentId), paymentMeta);
      }

      const orderPayload = {
        id: orderId,
        userId: user?.uid || null,
        customerName: customerName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        shippingAddress: shippingAddress.trim(),
        orderDate: nowIso.slice(0, 10),
        paymentMethod,
        paymentStatus: isUpi ? 'VERIFICATION_PENDING' : 'Pending',
        orderStatus: 'Pending',
        ...(paymentMeta
          ? {
              paymentId: paymentMeta.paymentId,
              utr: paymentMeta.utr,
              screenshotPath: paymentMeta.screenshotPath,
              screenshotOriginalSize: paymentMeta.screenshotOriginalSize,
              screenshotCompressedSize: paymentMeta.screenshotCompressedSize,
              screenshotMimeType: paymentMeta.screenshotMimeType,
              screenshotUploadedAt: paymentMeta.screenshotUploadedAt,
            }
          : {}),
        items: cart.map((item) => ({
          productId: item.id,
          name: item.name,
          image: item.image,
          quantity: item.quantity,
          unitPrice: item.salePrice || item.price,
        })),
        discount: appliedDiscountAmount,
        shipping: shippingFee,
        timeline: [
          { step: 'Order Placed', date: formattedNow, completed: true },
          { step: 'Order Confirmed', date: 'Pending', completed: false },
          { step: 'Preparing Product', date: 'Pending', completed: false },
          { step: 'Shipped', date: 'Pending', completed: false },
          { step: 'Delivered', date: 'Pending', completed: false },
        ],
      };

      await setDoc(doc(db, 'orders', orderId), orderPayload);
      setConfirmedOrderId(orderId);
      clearCart();
      setAppliedCoupon(null);
      setCouponCode('');
      setCouponMsg('');
      setUtr('');
      setScreenshot(null);
      setUploadProgress(0);
      setUploadStatus('idle');
      setStep('confirmed');
    } catch (err) {
      // Clean up abandoned upload if Firestore persistence failed
      if (uploadedStorageRef) {
        deleteObject(uploadedStorageRef).catch(() => {});
      }
      setUploadStatus('error');
      const msg = err?.message || 'Failed to place order. Please try again.';
      setUploadError(msg);
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      if (step === 'confirmed') setStep('bag');
    }, 300);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F4F2EE] text-[#090909] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#090909]/15 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' ? (
                  <button
                    onClick={() => setStep('bag')}
                    aria-label="Back to bag"
                    className="p-1 rounded-full hover:bg-black/5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
                <span className="font-mono-meta text-xs tracking-[0.14em] uppercase font-bold">
                  {step === 'checkout'
                    ? 'CHECKOUT'
                    : step === 'confirmed'
                    ? 'ORDER CONFIRMED'
                    : `YOUR BAG (${totalItems})`}
                </span>
              </div>

              <button
                onClick={handleClose}
                aria-label="Close bag"
                className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              {step === 'confirmed' ? (
                <div className="my-auto py-10 flex flex-col items-center text-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#FF3193] text-white flex items-center justify-center">
                    <Check className="w-7 h-7" />
                  </div>
                  <span className="font-mono-meta text-[11px] tracking-[0.14em] uppercase text-[#2447E8] font-bold">
                    ORDER ID: {confirmedOrderId}
                  </span>
                  <h3 className="font-display text-3xl font-bold uppercase tracking-tight">
                    THANK YOU FOR YOUR ORDER.
                  </h3>
                  <p className="text-sm text-[#090909]/70 max-w-xs leading-relaxed">
                    Your handmade crochet order is now live with our studio team. Estimated delivery:{' '}
                    <span className="font-semibold text-[#090909]">{estimatedDelivery}</span>.
                  </p>
                  <div className="flex flex-col gap-2 w-full max-w-xs mt-2">
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        setStep('bag');
                        navigate(`/track-order?id=${confirmedOrderId}`);
                      }}
                      className="bg-[#FF3193] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase px-8 py-3.5 rounded-full cursor-pointer hover:bg-[#090909] transition-colors"
                    >
                      TRACK THIS ORDER →
                    </button>
                    <button
                      onClick={handleClose}
                      className="bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase px-8 py-3.5 rounded-full cursor-pointer hover:bg-[#2447E8] transition-colors"
                    >
                      CONTINUE SHOPPING
                    </button>
                  </div>
                </div>
              ) : step === 'checkout' ? (
                <form
                  id="checkout-form"
                  onSubmit={handlePlaceOrder}
                  className="flex flex-col gap-4"
                >
                  <div>
                    <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] mb-1.5">
                      CUSTOMER NAME
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] mb-1.5">
                        EMAIL
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] mb-1.5">
                        PHONE
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999]">
                        SHIPPING ADDRESS
                      </label>
                      <button
                        type="button"
                        onClick={handleGetLiveAddress}
                        disabled={locatingAddress}
                        className="inline-flex items-center gap-1.5 bg-[#090909] text-white font-mono-meta text-[9px] tracking-[0.1em] uppercase px-3 py-1 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-50"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>
                          {locatingAddress ? 'LOCATING...' : 'GET YOUR ADDRESS'}
                        </span>
                      </button>
                    </div>
                    <textarea
                      required
                      rows={3}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House / Flat No., Street, City, State, PIN"
                      className="w-full bg-white border border-[#090909]/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#090909]"
                    />
                    {locationError && (
                      <p className="mt-1.5 font-mono-meta text-[10px] text-[#FF3193]">
                        {locationError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] mb-1.5">
                      PAYMENT METHOD
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {PAYMENT_METHODS.filter(
                        (m) => m !== 'UPI (GPay)' || upiSettings.enabled !== false
                      ).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(method);
                            setSubmitError('');
                          }}
                          className={`text-left px-4 py-3 rounded-xl border font-mono-meta text-[11px] tracking-[0.08em] uppercase cursor-pointer transition-colors ${
                            paymentMethod === method
                              ? 'bg-[#090909] text-white border-[#090909]'
                              : 'bg-white text-[#090909] border-[#090909]/15 hover:border-[#090909]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'UPI (GPay)' && upiSettings.enabled !== false && (
                    <div className="bg-white/75 border border-[#090909]/15 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase font-bold text-[#090909]">
                          {upiSettings.merchantName || 'MANUAL UPI VERIFICATION'}
                        </span>
                        <span className="font-mono-meta text-[10px] text-[#2447E8] font-bold">
                          PAY {formatINR(finalTotal)}
                        </span>
                      </div>

                      {upiSettings.qrCodeUrl && (
                        <div className="bg-white rounded-xl p-3 border border-[#090909]/10 flex justify-center">
                          <img
                            src={upiSettings.qrCodeUrl}
                            alt="UPI QR Code"
                            className="w-36 h-36 object-contain"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#090909]/15">
                        <span className="font-mono-meta text-xs font-bold text-[#090909] truncate">
                          {upiSettings.upiId}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(upiSettings.upiId || '');
                            setCopiedUpi(true);
                            setTimeout(() => setCopiedUpi(false), 1800);
                          }}
                          className="inline-flex items-center gap-1 font-mono-meta text-[10px] uppercase text-[#2447E8] font-bold cursor-pointer shrink-0"
                        >
                          {copiedUpi ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedUpi ? 'COPIED' : 'COPY'}
                        </button>
                      </div>

                      <p className="text-[11px] text-[#666666] leading-relaxed">
                        {upiSettings.instructions ||
                          `Send ${formatINR(finalTotal)} to ${upiSettings.upiId}, then enter your UTR and upload the payment screenshot.`}
                      </p>

                      {!user && (
                        <button
                          type="button"
                          onClick={() => setIsAuthModalOpen(true)}
                          className="w-full bg-[#2447E8] text-white font-mono-meta text-[10px] tracking-[0.12em] uppercase py-2.5 rounded-full cursor-pointer hover:bg-[#090909] transition-colors"
                        >
                          SIGN IN TO UPLOAD SCREENSHOT
                        </button>
                      )}

                      <div>
                        <label className="block font-mono-meta text-[10px] tracking-[0.12em] uppercase text-[#999999] mb-1">
                          UPI UTR / TRANSACTION ID
                        </label>
                        <input
                          required
                          type="text"
                          value={utr}
                          onChange={(e) => setUtr(e.target.value.toUpperCase())}
                          placeholder="e.g. 435412890123"
                          className="w-full bg-white border border-[#090909]/15 rounded-xl px-3.5 py-2.5 text-sm font-mono-meta uppercase focus:outline-none focus:border-[#090909]"
                        />
                      </div>

                      <PaymentScreenshotUploader
                        value={screenshot}
                        onChange={(val) => {
                          setScreenshot(val);
                          setUploadStatus('idle');
                          setUploadError('');
                          setUploadProgress(0);
                        }}
                        uploadProgress={uploadProgress}
                        uploadStatus={uploadStatus}
                        uploadError={uploadError}
                        disabled={submitting}
                      />
                    </div>
                  )}

                  {submitError && (
                    <p className="font-mono-meta text-[11px] text-[#FF3193]">
                      {submitError}
                    </p>
                  )}
                </form>
              ) : cart.length === 0 ? (
                <div className="my-auto flex flex-col items-center text-center gap-3 py-12">
                  <div className="w-14 h-14 rounded-full bg-[#090909]/5 flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[#999999]" />
                  </div>
                  <p className="font-display text-xl font-bold uppercase">
                    YOUR BAG IS EMPTY.
                  </p>
                  <p className="text-sm text-[#999999] max-w-xs">
                    Explore our handmade crochet rail and add your favourite pieces.
                  </p>
                </div>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 pb-5 border-b border-[#090909]/10"
                    >
                      <div
                        className={`w-24 h-28 rounded-xl shrink-0 flex items-center justify-center p-2 ${
                          item.isDarkImage ? 'bg-[#090909]' : 'bg-white'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="max-h-24 object-contain"
                        />
                      </div>

                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-display text-sm font-bold uppercase leading-tight">
                              {item.name}
                            </h4>
                            <p className="font-mono-meta text-[10px] text-[#999999] uppercase mt-1">
                              {item.colour} · {item.size}
                            </p>
                          </div>
                          <button
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#999999] hover:text-[#FF3193] cursor-pointer p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-3 border border-[#090909]/20 rounded-full px-3 py-1">
                            <button
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="cursor-pointer hover:opacity-60"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono-meta text-[11px] font-bold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              className="cursor-pointer hover:opacity-60"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-display text-base font-bold">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Input */}
                  <form onSubmit={handleApplyCoupon} className="pt-1">
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center gap-2 bg-white border border-[#090909]/15 rounded-full px-4 py-2.5">
                        <Tag className="w-3.5 h-3.5 text-[#999999]" />
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Coupon code"
                          className="w-full bg-transparent font-mono-meta text-[11px] uppercase focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-[#090909] text-white font-mono-meta text-[10px] tracking-[0.12em] uppercase px-5 rounded-full cursor-pointer hover:bg-[#2447E8] transition-colors"
                      >
                        APPLY
                      </button>
                    </div>
                    {couponMsg && (
                      <p
                        className={`mt-2 font-mono-meta text-[10px] uppercase ${
                          appliedCoupon ? 'text-[#2447E8]' : 'text-[#FF3193]'
                        }`}
                      >
                        {couponMsg}
                      </p>
                    )}
                  </form>
                </>
              )}
            </div>

            {/* Footer */}
            {step !== 'confirmed' && (
              <div className="p-6 border-t border-[#090909]/15 bg-white">
                <div className="flex flex-col gap-1.5 mb-4 text-xs">
                  <div className="flex items-center justify-between text-[#999999] font-mono-meta text-[10px] uppercase">
                    <span>SUBTOTAL</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {appliedDiscountAmount > 0 && (
                    <div className="flex items-center justify-between text-[#2447E8] font-mono-meta text-[10px] uppercase">
                      <span>DISCOUNT ({appliedCoupon?.code})</span>
                      <span>-{formatINR(appliedDiscountAmount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#999999] font-mono-meta text-[10px] uppercase">
                    <span>SHIPPING ({estimatedDelivery})</span>
                    <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#090909]/10">
                    <span className="font-mono-meta text-[11px] tracking-[0.12em] uppercase font-bold">
                      TOTAL
                    </span>
                    <span className="font-display text-2xl font-bold">
                      {formatINR(finalTotal)}
                    </span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <div className="flex flex-col gap-2">
                    <button
                      disabled={cart.length === 0}
                      onClick={() => {
                        if (!user) {
                          setIsAuthModalOpen(true);
                          return;
                        }
                        setCustomerName(
                          (prev) => prev || userProfile?.name || user.displayName || ''
                        );
                        setEmail((prev) => prev || user.email || '');
                        setPhone((prev) => prev || userProfile?.phone || '');
                        setShippingAddress(
                          (prev) => prev || userProfile?.shippingAddress || ''
                        );
                        setStep('checkout');
                      }}
                      className="w-full bg-[#090909] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#FF3193] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {user ? 'PROCEED TO CHECKOUT' : 'SIGN IN TO CHECKOUT'}
                    </button>
                    <button
                      onClick={handleClose}
                      className="w-full border border-[#090909]/25 text-[#090909] font-mono-meta text-[10px] tracking-[0.14em] uppercase py-3 rounded-full cursor-pointer hover:border-[#090909] transition-colors"
                    >
                      CONTINUE SHOPPING
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting || cart.length === 0}
                    className="w-full bg-[#FF3193] text-white font-mono-meta text-[11px] tracking-[0.14em] uppercase py-4 rounded-full cursor-pointer hover:bg-[#090909] transition-colors disabled:opacity-50"
                  >
                    {submitting ? 'PLACING ORDER...' : `PLACE ORDER · ${formatINR(finalTotal)}`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
