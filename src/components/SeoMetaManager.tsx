import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

function getOrigin(): string {
  if (typeof window === 'undefined') return '';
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
    settings.seoTitle?.trim() || `${brandName} | Pure Himalayan Saffron & Wellness`;
  const description = formatMetaDescription(
    settings.seoDescription?.trim() ||
      'Shop GI-tagged Kashmiri Mongra saffron, Himalayan Shilajit resin, raw Sulai honey, and wild botanical wellness sourced from Pampore, Kashmir.',
    160
  );
  const canonicalUrl = `${getOrigin()}${location.pathname || '/'}`;
  const defaultOgImage = resolveAbsoluteUrl(settings.storyImageUrl);

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={brandName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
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

interface ProductMetaManagerProps {
  product: Product;
  slug?: string;
  selectedPrice?: number;
  selectedMrp?: number;
  selectedSku?: string;
  selectedStock?: number;
  reviewCount?: number;
}

export function ProductMetaManager({
  product,
  slug,
  selectedPrice,
  selectedMrp,
  selectedSku,
  selectedStock,
  reviewCount,
}: ProductMetaManagerProps) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';

  const resolvedSlug = product.slug || slug || product.id;
  const canonicalPath = `/product/${encodeURIComponent(resolvedSlug)}`;
  const canonicalUrl = `${getOrigin()}${canonicalPath}`;

  const title = buildProductTitle(product, brandName);
  const description = buildProductDescription(product);
  const price = selectedPrice ?? product.sellingPrice;
  const mrp = selectedMrp ?? product.mrp;
  const sku = selectedSku || product.sku;
  const stock = selectedStock ?? product.stockQuantity;
  const totalReviews = reviewCount ?? product.reviewCount;

  const resolvedImages = (product.images || [])
    .map((img) => resolveAbsoluteUrl(img))
    .filter(Boolean);
  const primaryImage = resolvedImages[0] || resolveAbsoluteUrl(settings.storyImageUrl);

  const structuredData: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    sku,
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

  return (
    <Helmet prioritizeSeoTags>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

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
    </Helmet>
  );
}

export function ProductNotFoundMeta({ slug }: { slug?: string }) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const title = `Formulation Not Found | ${brandName}`;
  const description =
    'This Kashmir Ayurveda formulation may have been archived or moved. Explore our pure Kashmiri saffron, Shilajit, and Himalayan wellness catalog.';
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
