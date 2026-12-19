import { createContext, useContext, useState, useMemo } from 'react';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState(false);

  const addItem = (product, options = {}) => {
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
    setCart((prev) => {
      const next = [...prev];
      items.forEach((product) => {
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
