import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import BannerBar from '../components/BannerBar';
import Navbar from '../components/Navbar';
import ProductDetailSection from '../components/ProductDetailSection';
import ProductReviews from '../components/ProductReviews';
import StackItLouder from '../components/StackItLouder';
import NewsletterAndFooter from '../components/NewsletterAndFooter';
import { useStore } from '../context/StoreContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products } = useStore();
  const currentProduct = products.find((p) => p.id === id) || products[0];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen w-full bg-[#FF3193] text-[#090909]"
    >
      <BannerBar />
      <Navbar variant="pink" />
      <ProductDetailSection key={id} initialProductId={id} isStandalonePage />
      <ProductReviews
        productId={currentProduct?.id || id}
        productName={currentProduct?.name || 'Crochet Piece'}
      />
      <StackItLouder />
      <NewsletterAndFooter />
    </motion.div>
  );
}
