import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import HeroRail from '../components/HeroRail';
import CollectionShowcase from '../components/CollectionShowcase';
import ProductDetailSection from '../components/ProductDetailSection';
import StackItLouder from '../components/StackItLouder';
import CategoryGrid from '../components/CategoryGrid';
import HandmadeStory from '../components/HandmadeStory';
import BestSellersRail from '../components/BestSellersRail';
import CustomOrderSection from '../components/CustomOrderSection';
import NewsletterAndFooter from '../components/NewsletterAndFooter';

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen w-full bg-[#F4F2EE] text-[#090909]"
    >
      <Navbar />
      <main>
        <HeroRail />
        <CollectionShowcase />
        <ProductDetailSection initialProductId="ivory-cable-cardi" />
        <StackItLouder />
        <CategoryGrid />
        <HandmadeStory />
        <BestSellersRail />
        <CustomOrderSection />
      </main>
      <NewsletterAndFooter />
    </motion.div>
  );
}
