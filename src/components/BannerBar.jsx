import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export default function BannerBar() {
  const { websiteContent } = useStore();
  const banners = Array.isArray(websiteContent?.banners)
    ? websiteContent.banners.filter((b) => b && b.visible === true)
    : [];

  if (banners.length === 0) return null;

  return (
    <div className="w-full">
      {banners.map((banner, idx) => {
        const bg = banner.backgroundColor || '#090909';
        const color = banner.textColor || '#FFFFFF';
        const text = banner.text || banner.title || '';
        if (!text) return null;

        return (
          <div
            key={banner.id || idx}
            style={{ backgroundColor: bg, color }}
            className="w-full px-4 py-2 text-center font-mono-meta text-[11px] tracking-[0.14em] uppercase flex items-center justify-center gap-3"
          >
            <span>{text}</span>
            {banner.link && (
              <Link
                to={banner.link}
                className="underline font-bold hover:opacity-75 transition-opacity"
              >
                SHOP NOW →
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
