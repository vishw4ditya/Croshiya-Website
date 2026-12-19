import { useMemo } from 'react';
import { motion } from 'framer-motion';
import BannerBar from '../components/BannerBar';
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
import { useStore } from '../context/StoreContext';

const DEFAULT_SECTION_ORDER = [
  'hero',
  'collection',
  'spotlight',
  'bundle',
  'categories',
  'story',
  'bestSellers',
  'customOrder',
];

const FIRESTORE_SECTION_ALIAS = {
  'sec-1': 'collection',
  'sec-2': 'spotlight',
  'sec-3': 'bestSellers',
  'sec-4': 'categories',
  'sec-5': 'story',
  'sec-6': 'customOrder',
  'new arrivals': 'collection',
  'featured products': 'spotlight',
  'best sellers': 'bestSellers',
  categories: 'categories',
  'handmade story': 'story',
  'custom order banner': 'customOrder',
};

export default function HomePage() {
  const { websiteContent, products } = useStore();

  const orderedSections = useMemo(() => {
    const rawSections = websiteContent?.sections;
    if (!rawSections) return DEFAULT_SECTION_ORDER;

    let mapped = [];
    if (Array.isArray(rawSections)) {
      const visibleKeys = rawSections
        .filter((s) => s && s.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((s) => {
          if (DEFAULT_SECTION_ORDER.includes(s.id)) return s.id;
          return (
            FIRESTORE_SECTION_ALIAS[s.id] ||
            FIRESTORE_SECTION_ALIAS[String(s.name || '').toLowerCase()] ||
            null
          );
        })
        .filter(Boolean);

      // Always keep Hero at top & Bundle included unless explicitly hidden
      const unique = Array.from(new Set(['hero', ...visibleKeys, 'bundle']));
      mapped = unique;
    } else {
      mapped = DEFAULT_SECTION_ORDER.filter(
        (id) => rawSections[id]?.visible !== false
      ).sort(
        (a, b) => (rawSections[a]?.order ?? 99) - (rawSections[b]?.order ?? 99)
      );
    }

    return mapped.length > 0 ? mapped : DEFAULT_SECTION_ORDER;
  }, [websiteContent]);

  const firstProductId = products[0]?.id || 'ivory-cable-cardi';

  const sectionComponents = {
    hero: <HeroRail key="hero" />,
    collection: <CollectionShowcase key="collection" />,
    spotlight: (
      <ProductDetailSection key="spotlight" initialProductId={firstProductId} />
    ),
    bundle: <StackItLouder key="bundle" />,
    categories: <CategoryGrid key="categories" />,
    story: <HandmadeStory key="story" />,
    bestSellers: <BestSellersRail key="bestSellers" />,
    customOrder: <CustomOrderSection key="customOrder" />,
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen w-full bg-[#F4F2EE] text-[#090909]"
    >
      <BannerBar />
      <Navbar />
      <main>{orderedSections.map((id) => sectionComponents[id] || null)}</main>
      <NewsletterAndFooter />
    </motion.div>
  );
}
