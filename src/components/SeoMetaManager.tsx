import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Category, Product, Review } from '../types';

const DEFAULT_SEO_KEYWORDS =
  'Kashmiri Saffron, कश्मीरी केसर, Pampore Mongra Saffron, Ladakh Sea Buckthorn Juice, सीबकथॉर्न, Kashmiri Badam Oil, बादाम का तेल, Kashmiri Walnut Oil, अखरोट का तेल, Apricot Kernel Oil, खुबानी का तेल, Kashmir Lavender Oil, लैवेंडर का तेल, Lavender Buds, लैवेंडर बड्स, Himalayan Shilajit, Kashmiri Kahwa, White Sulai Honey, Kashmir Ayurveda';

function getOrigin(): string {
  if (typeof window === 'undefined') return 'https://kashmirayurveda.in';
  return window.location.origin;
}

function resolveAbsoluteUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const origin = getOrigin();
  if (!origin) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${normalized}`;
}

function formatMetaDescription(rawText: string, maxLength = 160): string {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  const slice = cleaned.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cutoff = lastSpace > 90 ? slice.slice(0, lastSpace) : slice;
  return `${cutoff.replace(/[.,;:\-]+$/, '')}…`;
}

function buildProductTitle(product: Product, brandName: string): string {
  const customTitle = product.seoTitle?.trim();
  if (customTitle) {
    return customTitle.toLowerCase().includes(brandName.toLowerCase())
      ? customTitle
      : `${customTitle} | ${brandName}`;
  }
  return `${product.name} | ${brandName}`;
}

function buildProductDescription(product: Product): string {
  const customDesc = product.seoDescription?.trim();
  if (customDesc) {
    return formatMetaDescription(customDesc, 160);
  }
  const base = (product.shortDescription || product.description || '').trim();
  const originLine = `Shop authentic ${product.categoryName || 'Kashmiri Ayurvedic wellness'} from Pampore, Kashmir.`;
  if (!base) {
    return formatMetaDescription(`${product.name}. ${originLine}`, 160);
  }
  if (base.length >= 115) {
    return formatMetaDescription(base, 160);
  }
  return formatMetaDescription(`${base.replace(/\.+$/, '')}. ${originLine}`, 160);
}

export function DefaultSeoMeta() {
  const { settings } = useStore();
  const location = useLocation();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const title =
    settings.seoTitle?.trim() ||
    `${brandName} | Pure Kashmiri Saffron, Sea Buckthorn & Cold-Pressed Oils`;
  const description = formatMetaDescription(
    settings.seoDescription?.trim() ||
      'Buy GI-tagged Kashmiri Mongra Saffron (कश्मीरी केसर), Ladakh Sea Buckthorn Juice (सीबकथॉर्न), Shilajit, Badam Oil, Walnut Oil, Apricot Oil & Lavender online.',
    160
  );
  const origin = getOrigin();
  const canonicalUrl = `${origin}${location.pathname === '/' ? '' : location.pathname || ''}`;
  const defaultOgImage = resolveAbsoluteUrl(settings.storyImageUrl);

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={DEFAULT_SEO_KEYWORDS} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <link rel="canonical" href={canonicalUrl || origin} />
      <link rel="alternate" hrefLang="en-IN" href={canonicalUrl || origin} />
      <link rel="alternate" hrefLang="hi-IN" href={canonicalUrl || origin} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl || origin} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={brandName} />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl || origin} />
      {defaultOgImage && <meta property="og:image" content={defaultOgImage} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {defaultOgImage && <meta name="twitter:image" content={defaultOgImage} />}
      {settings.googleSearchConsoleTag && (
        <meta name="google-site-verification" content={settings.googleSearchConsoleTag} />
      )}
    </Helmet>
  );
}

export function HomeSeoMeta({ products }: { products: Product[] }) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const origin = getOrigin();
  const title =
    settings.seoTitle?.trim() ||
    `${brandName} | Pure Kashmiri Saffron (केसर), Ladakh Sea Buckthorn & Oils`;
  const description = formatMetaDescription(
    settings.seoDescription?.trim() ||
      'Buy GI-tagged Kashmiri Mongra Saffron (कश्मीरी केसर), Ladakh Sea Buckthorn Juice (सीबकथॉर्न), Shilajit, Badam Oil, Walnut Oil, Apricot Oil & Lavender online.',
    160
  );
  const ogImage = resolveAbsoluteUrl(settings.storyImageUrl);

  const storeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: brandName,
    url: origin,
    description,
    image: ogImage,
    telephone: settings.phone || '+91 9055369177',
    email: settings.supportEmail || 'care@kashmirayurveda.in',
    priceRange: '₹369 - ₹3,250',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Gundbal, Pampore',
      addressLocality: 'Pulwama',
      addressRegion: 'Jammu & Kashmir',
      postalCode: '191103',
      addressCountry: 'IN',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brandName,
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const flagshipItems = products.filter((p) => p.isActive).slice(0, 14);
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Kashmir Ayurveda Flagship Botanicals',
    itemListElement: flagshipItems.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${origin}/product/${encodeURIComponent(p.slug)}`,
      name: p.name,
    })),
  };

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={DEFAULT_SEO_KEYWORDS} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <link rel="canonical" href={origin} />
      <link rel="alternate" hrefLang="en-IN" href={origin} />
      <link rel="alternate" hrefLang="hi-IN" href={origin} />
      <link rel="alternate" hrefLang="x-default" href={origin} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={origin} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <script type="application/ld+json">{JSON.stringify(storeSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      {flagshipItems.length > 0 && (
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
      )}
    </Helmet>
  );
}

export function ShopSeoMeta({
  category,
  products,
}: {
  category?: Category;
  products: Product[];
}) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const origin = getOrigin();

  const title = category
    ? category.seoTitle?.trim() || `${category.name} | ${brandName}`
    : `Shop All Kashmiri Saffron, Sea Buckthorn, Shilajit & Oils | ${brandName}`;

  const description = formatMetaDescription(
    category
      ? category.seoDescription?.trim() || category.description
      : 'Explore all pure Kashmiri formulations: Pampore Mongra Saffron (कश्मीरी केसर), Ladakh Sea Buckthorn Juice (सीबकथॉर्न), Himalayan Shilajit, Badam Oil, Walnut Oil, Apricot Oil & Lavender.',
    160
  );

  const canonicalUrl = category
    ? `${origin}/category/${encodeURIComponent(category.slug)}`
    : `${origin}/shop`;

  const ogImage = resolveAbsoluteUrl(category?.imageUrl || settings.storyImageUrl);
  const keywords = category
    ? `${category.name}, Kashmiri ${category.name}, ${DEFAULT_SEO_KEYWORDS}`
    : DEFAULT_SEO_KEYWORDS;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonicalUrl,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: products.slice(0, 20).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${origin}/product/${encodeURIComponent(p.slug)}`,
        name: p.name,
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      {
        '@type': 'ListItem',
        position: 2,
        name: category ? category.name : 'Shop',
        item: canonicalUrl,
      },
    ],
  };

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en-IN" href={canonicalUrl} />
      <link rel="alternate" hrefLang="hi-IN" href={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <script type="application/ld+json">{JSON.stringify(collectionSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
    </Helmet>
  );
}

export function ContentSeoMeta({
  title,
  description,
  path,
  keywords,
  faqs,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  faqs?: Array<{ q: string; a: string }>;
}) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const origin = getOrigin();
  const fullTitle = title.toLowerCase().includes(brandName.toLowerCase())
    ? title
    : `${title} | ${brandName}`;
  const cleanDesc = formatMetaDescription(description, 160);
  const canonicalUrl = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  const ogImage = resolveAbsoluteUrl(settings.storyImageUrl);

  const faqSchema =
    faqs && faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={cleanDesc} />
      <meta name="keywords" content={keywords || DEFAULT_SEO_KEYWORDS} />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={cleanDesc} />
      <meta property="og:url" content={canonicalUrl} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={cleanDesc} />
      {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
    </Helmet>
  );
}

export function NoIndexMeta({ title }: { title: string }) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  return (
    <Helmet prioritizeSeoTags>
      <title>{`${title} | ${brandName}`}</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
}

interface ProductMetaManagerProps {
  product: Product;
  slug?: string;
  selectedPrice?: number;
  selectedMrp?: number;
  selectedSku?: string;
  selectedStock?: number;
  reviewCount?: number;
  topReviews?: Review[];
}

export function ProductMetaManager({
  product,
  slug,
  selectedPrice,
  selectedMrp,
  selectedSku,
  selectedStock,
  reviewCount,
  topReviews = [],
}: ProductMetaManagerProps) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const origin = getOrigin();

  const resolvedSlug = product.slug || slug || product.id;
  const canonicalPath = `/product/${encodeURIComponent(resolvedSlug)}`;
  const canonicalUrl = `${origin}${canonicalPath}`;

  const title = buildProductTitle(product, brandName);
  const description = buildProductDescription(product);
  const price = selectedPrice ?? product.sellingPrice;
  const mrp = selectedMrp ?? product.mrp;
  const sku = selectedSku || product.sku;
  const stock = selectedStock ?? product.stockQuantity;
  const totalReviews = reviewCount ?? product.reviewCount;
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  const resolvedImages = (product.images || [])
    .map((img) => resolveAbsoluteUrl(img))
    .filter(Boolean);
  const primaryImage = resolvedImages[0] || resolveAbsoluteUrl(settings.storyImageUrl);
  const keywords = `${product.name}, ${product.categoryName || 'Kashmir Ayurveda'}, ${DEFAULT_SEO_KEYWORDS}`;

  const structuredData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    sku,
    mpn: sku,
    category: product.categoryName || 'Kashmiri Ayurveda',
    image: resolvedImages.length > 0 ? resolvedImages : primaryImage ? [primaryImage] : [],
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: String(price),
      priceValidUntil,
      availability: stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: brandName,
      },
    },
  };

  if (totalReviews > 0) {
    structuredData.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.ratingAvg.toFixed(1)),
      reviewCount: totalReviews,
    };
  }

  if (topReviews.length > 0) {
    structuredData.review = topReviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
      author: {
        '@type': 'Person',
        name: r.customerName,
      },
      headline: r.title,
      reviewBody: r.comment,
    }));
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      ...(product.categorySlug
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: product.categoryName || 'Shop',
              item: `${origin}/category/${encodeURIComponent(product.categorySlug)}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: product.categorySlug ? 3 : 2,
        name: product.name,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en-IN" href={canonicalUrl} />
      <link rel="alternate" hrefLang="hi-IN" href={canonicalUrl} />

      <meta property="og:type" content="product" />
      <meta property="og:site_name" content={brandName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      {primaryImage && <meta property="og:image" content={primaryImage} />}
      {primaryImage && <meta property="og:image:alt" content={product.name} />}
      <meta property="product:brand" content={brandName} />
      <meta property="product:availability" content={stock > 0 ? 'in stock' : 'out of stock'} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={String(price)} />
      <meta property="product:price:currency" content="INR" />
      {mrp > price && <meta property="product:original_price:amount" content={String(mrp)} />}
      {product.categoryName && (
        <meta property="product:category" content={product.categoryName} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {primaryImage && <meta name="twitter:image" content={primaryImage} />}
      {primaryImage && <meta name="twitter:image:alt" content={product.name} />}

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
    </Helmet>
  );
}

export function ProductNotFoundMeta({ slug }: { slug?: string }) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const title = `Formulation Not Found | ${brandName}`;
  const description =
    'This Kashmir Ayurveda formulation may have been archived or moved. Explore our pure Kashmiri saffron, Sea Buckthorn, Shilajit, and cold-pressed oils catalog.';
  const canonicalUrl = slug ? `${getOrigin()}/product/${encodeURIComponent(slug)}` : getOrigin();

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="noindex, follow" />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
}
