import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import ProductDetailSection from '../components/ProductDetailSection';
import StackItLouder from '../components/StackItLouder';
import NewsletterAndFooter from '../components/NewsletterAndFooter';

export default function ProductDetailPage() {
  const { id } = useParams();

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
      <Navbar variant="pink" />
      <ProductDetailSection key={id} initialProductId={id} isStandalonePage />
      <StackItLouder />
      <NewsletterAndFooter />
    </motion.div>
  );
}
