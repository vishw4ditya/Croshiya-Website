import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  PRODUCTS as FALLBACK_PRODUCTS,
  CATEGORIES as FALLBACK_CATEGORIES,
} from '../data/products';
import { mapFirestoreCategory, mapFirestoreProduct } from '../lib/firestoreMappers';

const StoreContext = createContext(null);

const DEFAULT_STORE_SETTINGS = {
  storeName: 'KNOTÉ',
  storeDescription: 'Handmade Crochet Fashion & Objects',
  contactEmail: 'studio@knote.in',
  phone: '+91 98200 12345',
  address: '14 Chapel Road, Bandra West, Mumbai, Maharashtra 400050',
  shippingCharge: 99,
  freeShippingThreshold: 1999,
  estimatedDelivery: '4–7 Business Days',
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Auth & Profile state
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userOrders, setUserOrders] = useState([]);
  const [userCustomOrders, setUserCustomOrders] = useState([]);

  // Live Firestore storefront state
  const [liveProducts, setLiveProducts] = useState(null);
  const [liveCategories, setLiveCategories] = useState(null);
  const [websiteContent, setWebsiteContent] = useState(null);
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [discounts, setDiscounts] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Auth listener
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (!firebaseUser) {
        setUserProfile(null);
        setUserOrders([]);
        setUserCustomOrders([]);
      }
    });
    return () => unsubAuth();
  }, []);

  // User profile & user orders real-time listeners
  useEffect(() => {
    if (!user) return;

    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data());
        } else {
          let localFallback = {};
          try {
            localFallback = JSON.parse(
              localStorage.getItem(`knote_profile_${user.uid}`) || '{}'
            );
          } catch {
            localFallback = {};
          }
          setUserProfile({
            uid: user.uid,
            name: user.displayName || localFallback.name || '',
            email: user.email || '',
            phone: localFallback.phone || '',
            shippingAddress: localFallback.shippingAddress || '',
          });
        }
      },
      () => {
        let localFallback = {};
        try {
          localFallback = JSON.parse(
            localStorage.getItem(`knote_profile_${user.uid}`) || '{}'
          );
        } catch {
          localFallback = {};
        }
        setUserProfile({
          uid: user.uid,
          name: user.displayName || localFallback.name || '',
          email: user.email || '',
          phone: localFallback.phone || '',
          shippingAddress: localFallback.shippingAddress || '',
        });
      }
    );

    const ordersQuery = query(
      collection(db, 'orders'),
      where('email', '==', user.email || '')
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) =>
            String(b.orderDate || '').localeCompare(String(a.orderDate || ''))
          );
        setUserOrders(list);
      },
      (err) => console.warn('User orders listener:', err.message)
    );

    const customQuery = query(
      collection(db, 'customOrders'),
      where('email', '==', user.email || '')
    );
    const unsubCustom = onSnapshot(
      customQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) =>
            String(b.requestDate || '').localeCompare(String(a.requestDate || ''))
          );
        setUserCustomOrders(list);
      },
      (err) => console.warn('User customOrders listener:', err.message)
    );

    return () => {
      unsubProfile();
      unsubOrders();
      unsubCustom();
    };
  }, [user]);

  // Storefront Firestore listeners
  useEffect(() => {
    const productsQuery = query(
      collection(db, 'products'),
      where('status', 'in', ['Active', 'Out of Stock'])
    );
    const unsubProducts = onSnapshot(
      productsQuery,
      (snap) => {
        if (!snap.empty) {
          const mapped = snap.docs.map((d, idx) =>
            mapFirestoreProduct({ id: d.id, ...d.data() }, idx)
          );
          setLiveProducts(mapped);
        } else {
          setLiveProducts([]);
        }
      },
      (err) => {
        console.warn('Firestore products listener fallback:', err.message);
      }
    );

    const categoriesQuery = query(
      collection(db, 'categories'),
      where('status', '==', 'Active')
    );
    const unsubCategories = onSnapshot(
      categoriesQuery,
      (snap) => {
        if (!snap.empty) {
          const mapped = snap.docs.map((d, idx) =>
            mapFirestoreCategory({ id: d.id, ...d.data() }, idx)
          );
          setLiveCategories(mapped);
        } else {
          setLiveCategories([]);
        }
      },
      (err) => {
        console.warn('Firestore categories listener fallback:', err.message);
      }
    );

    const unsubContent = onSnapshot(
      doc(db, 'websiteContent', 'main'),
      (snap) => {
        if (snap.exists()) {
          setWebsiteContent(snap.data());
        }
      },
      (err) => {
        console.warn('Firestore websiteContent listener:', err.message);
      }
    );

    const discountsQuery = query(
      collection(db, 'discounts'),
      where('active', '==', true)
    );
    const unsubDiscounts = onSnapshot(
      discountsQuery,
      (snap) => {
        setDiscounts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.warn('Firestore discounts listener:', err.message);
      }
    );

    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('status', '==', 'Approved')
    );
    const unsubReviews = onSnapshot(
      reviewsQuery,
      (snap) => {
        setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => {
        console.warn('Firestore reviews listener:', err.message);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setStoreSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => {
        console.warn('Firestore settings/store listener:', err.message);
      }
    );

    return () => {
      unsubProducts();
      unsubCategories();
      unsubContent();
      unsubDiscounts();
      unsubReviews();
      unsubSettings();
    };
  }, []);

  // Keep document.title synced with live storeName
  useEffect(() => {
    const name = storeSettings.storeName || 'KNOTÉ';
    const desc = storeSettings.storeDescription || 'Handmade Crochet Fashion & Objects';
    document.title = `${name} — ${desc}`;
  }, [storeSettings.storeName, storeSettings.storeDescription]);

  // Auth actions
  const register = async ({ name, email, phone, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });

    const profileData = {
      uid: cred.user.uid,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'customer',
      shippingAddress: '',
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        `knote_profile_${cred.user.uid}`,
        JSON.stringify(profileData)
      );
    } catch {
      // Ignore storage quota errors
    }

    try {
      await setDoc(doc(db, 'users', cred.user.uid), profileData);
    } catch (err) {
      // Do not fail account creation if Firestore /users rule is restricted
      console.warn('Firestore user profile write skipped:', err?.message);
    }

    setUserProfile(profileData);
    return cred.user;
  };

  const login = async ({ email, password }) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserProfile = async (updates) => {
    if (!user) return;
    const merged = {
      uid: user.uid,
      email: user.email,
      role: userProfile?.role || 'customer',
      ...userProfile,
      ...updates,
    };

    try {
      localStorage.setItem(`knote_profile_${user.uid}`, JSON.stringify(merged));
    } catch {
      // Ignore storage quota errors
    }

    setUserProfile(merged);

    if (updates.name && updates.name !== user.displayName) {
      await updateProfile(user, { displayName: updates.name });
    }

    try {
      await setDoc(doc(db, 'users', user.uid), merged, { merge: true });
    } catch (err) {
      console.warn('Firestore user profile update skipped:', err?.message);
    }
  };

  const products = useMemo(() => {
    if (liveProducts && liveProducts.length > 0) return liveProducts;
    return FALLBACK_PRODUCTS;
  }, [liveProducts]);

  const categories = useMemo(() => {
    if (liveCategories && liveCategories.length > 0) return liveCategories;
    return FALLBACK_CATEGORIES;
  }, [liveCategories]);

  const addItem = (product, options = {}) => {
    if (product.isOutOfStock) return;
    const colour = options.colour || product.colours?.[0]?.name || 'Signature';
    const size = options.size || product.sizes?.[0] || 'One Size';
    const qty = options.quantity || 1;
    const key = `${product.id}__${colour}__${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          price: product.price,
          salePrice: product.salePrice || null,
          image: product.image,
          isDarkImage: product.isDarkImage,
          colour,
          size,
          quantity: qty,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const addManyItems = (items) => {
    const available = items.filter((p) => !p.isOutOfStock);
    if (available.length === 0) return;

    setCart((prev) => {
      const next = [...prev];
      available.forEach((product) => {
        const colour = product.colours?.[0]?.name || 'Signature';
        const size = product.sizes?.[0] || 'One Size';
        const key = `${product.id}__${colour}__${size}`;
        const existingIdx = next.findIndex((i) => i.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + 1,
          };
        } else {
          next.push({
            key,
            id: product.id,
            name: product.name,
            price: product.price,
            salePrice: product.salePrice || null,
            image: product.image,
            isDarkImage: product.isDarkImage,
            colour,
            size,
            quantity: 1,
          });
        }
      });
      return next;
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setCart([]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        userProfile,
        authLoading,
        userOrders,
        userCustomOrders,
        register,
        login,
        logout,
        updateUserProfile,
        isAuthModalOpen,
        setIsAuthModalOpen,
        products,
        categories,
        websiteContent,
        storeSettings,
        discounts,
        reviews,
        cart,
        totalItems,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        isCustomOrderOpen,
        setIsCustomOrderOpen,
        addItem,
        addManyItems,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
