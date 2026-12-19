import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import ProductDetailPage from './pages/ProductDetailPage';
import TrackOrderPage from './pages/TrackOrderPage';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import CustomOrderModal from './components/CustomOrderModal';
import AuthModal from './components/AuthModal';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/track-order" element={<TrackOrderPage />} />
        <Route path="/account" element={<TrackOrderPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AnimatedRoutes />
        <CartDrawer />
        <SearchOverlay />
        <CustomOrderModal />
        <AuthModal />
      </StoreProvider>
    </BrowserRouter>
  );
}
