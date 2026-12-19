const COLOR_HEX_MAP = {
  pink: '#FF3193',
  'hot pink': '#FF3193',
  blush: '#F8C9DC',
  'soft pink': '#F8C9DC',
  cobalt: '#2447E8',
  blue: '#2447E8',
  chalk: '#F4F2EE',
  ivory: '#F4F2EE',
  cream: '#F4F2EE',
  white: '#FFFFFF',
  black: '#090909',
  obsidian: '#090909',
  charcoal: '#2A2A2A',
  grey: '#999999',
  sage: '#8FA893',
  yellow: '#F5C542',
};

function resolveColorHex(name = '') {
  const lower = name.toLowerCase().trim();
  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (lower.includes(key)) return hex;
  }
  return '#FF3193';
}

const CARD_THEMES = ['pink', 'blue', 'softpink', 'black'];

export function mapFirestoreProduct(docData, index = 0) {
  const id = docData.id || `prod-${index + 1}`;
  const stock = typeof docData.stock === 'number' ? docData.stock : 10;
  const status = docData.status || 'Active';
  const isOutOfStock = stock === 0 || status === 'Out of Stock';

  const price = Number(docData.price) || 0;
  const salePrice = docData.salePrice ? Number(docData.salePrice) : null;
  const effectivePrice = salePrice && salePrice > 0 && salePrice < price ? salePrice : price;

  let badge = 'HANDMADE';
  if (isOutOfStock) badge = 'OUT OF STOCK';
  else if (docData.newArrival) badge = 'NEW';
  else if (docData.bestSeller) badge = 'BEST SELLER';
  else if (docData.featured) badge = 'LIMITED';

  // Parse colour field into [{ name, hex }]
  let colours = [];
  if (Array.isArray(docData.colour)) {
    colours = docData.colour.map((c) =>
      typeof c === 'string' ? { name: c.trim(), hex: resolveColorHex(c) } : c
    );
  } else if (typeof docData.colour === 'string' && docData.colour.trim()) {
    colours = docData.colour
      .split(/[,/]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ name, hex: resolveColorHex(name) }));
  }
  if (colours.length === 0) {
    colours = [{ name: 'Signature', hex: '#FF3193' }];
  }

  // Parse size field into string[]
  let sizes = [];
  if (Array.isArray(docData.size)) {
    sizes = docData.size.filter(Boolean);
  } else if (typeof docData.size === 'string' && docData.size.trim()) {
    sizes = docData.size
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (sizes.length === 0) {
    sizes = ['One Size'];
  }

  const sizeLabel =
    typeof docData.size === 'string' && docData.size.trim()
      ? docData.size
      : sizes.length > 1
      ? `${sizes[0]} – ${sizes[sizes.length - 1]}`
      : sizes[0];

  const cardTheme =
    docData.cardTheme || CARD_THEMES[index % CARD_THEMES.length];

  return {
    id,
    sku: docData.sku || '',
    number: String(index + 1).padStart(2, '0'),
    name: (docData.name || 'HANDMADE CROCHET PIECE').toUpperCase(),
    shortName: (docData.name || 'CROCHET PIECE').toUpperCase(),
    category: docData.category || 'Crochet Bags',
    subcategory: docData.subcategory || '',
    badge,
    price: effectivePrice,
    originalPrice: salePrice && salePrice < price ? price : null,
    salePrice,
    stock,
    status,
    isOutOfStock,
    material: docData.material || 'Handmade Crochet',
    weight: docData.weight || '',
    handmadeTime: docData.handmadeTime || '',
    colours,
    sizes,
    sizeLabel,
    description:
      docData.shortDescription ||
      docData.description ||
      'Handcrafted stitch by stitch in small studio batches.',
    fullDescription: docData.description || docData.shortDescription || '',
    image: docData.image || '/images/cobalt-tote.jpg',
    gallery: Array.isArray(docData.gallery) ? docData.gallery : [],
    cardTheme,
    isDarkImage: cardTheme === 'black' || Boolean(docData.isDarkImage),
    isBestSeller: Boolean(docData.bestSeller),
    isNewIn: Boolean(docData.newArrival),
    featured: Boolean(docData.featured),
  };
}

export function mapFirestoreCategory(docData, index = 0) {
  const bgs = ['#FF3193', '#2447E8', '#F8C9DC', '#090909', '#F8C9DC', '#FF3193'];
  return {
    id: docData.id || `cat-${index}`,
    title: docData.name || 'Crochet Craft',
    description: docData.description || '',
    count: docData.countLabel || 'HANDMADE',
    image: docData.image || '/images/cobalt-tote.jpg',
    bg: docData.bg || bgs[index % bgs.length],
    filter: docData.name || 'ALL',
  };
}

export function validateCoupon(coupon, subtotal) {
  if (!coupon || !coupon.active) {
    return { valid: false, reason: 'Coupon is inactive or invalid.' };
  }
  const now = new Date().toISOString().slice(0, 10);
  if (coupon.startDate && now < coupon.startDate) {
    return { valid: false, reason: `Coupon starts on ${coupon.startDate}.` };
  }
  if (coupon.expiryDate && now > coupon.expiryDate) {
    return { valid: false, reason: 'This coupon has expired.' };
  }
  const minOrder = Number(coupon.minOrder || 0);
  if (subtotal < minOrder) {
    return {
      valid: false,
      reason: `Minimum order of ₹${minOrder.toLocaleString('en-IN')} required.`,
    };
  }

  const rawType = (coupon.type || coupon.discountType || 'percentage').toLowerCase();
  const value = Number(coupon.value ?? coupon.discountValue ?? coupon.percentage ?? 0);
  const discountAmount =
    rawType.includes('percent') || rawType === '%'
      ? Math.round((subtotal * value) / 100)
      : Math.min(subtotal, Math.round(value));

  return {
    valid: true,
    discountAmount,
    code: coupon.code,
    label:
      rawType.includes('percent') || rawType === '%'
        ? `${value}% OFF`
        : `₹${value} OFF`,
  };
}
