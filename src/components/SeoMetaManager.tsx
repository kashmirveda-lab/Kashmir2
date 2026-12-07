import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import type { Category, Product, Review } from '../types';

const DEFAULT_SEO_KEYWORDS =
  'Mogra Saffron, Kashmiri Mongra Saffron, Premium Kashmiri Saffron, Kashmiri Lachha Saffron, Pure Kashmiri Saffron, Original Kashmiri Saffron, Pure Kashmiri Kesar, Original Kashmiri Kesar, Authentic Kashmiri Saffron, Best Kashmiri Saffron, Kashmir Saffron, Kashmir Kesar, Pure Saffron, Original Saffron, Premium Saffron, Best Saffron in India, Buy Kashmiri Saffron Online, Buy Pure Kashmiri Saffron, Buy Original Kashmiri Kesar Online, Buy Mongra Saffron Online, Buy Pure Saffron Online, Buy Premium Saffron Online, Kashmiri Saffron Online Shopping, Kesar Online Shopping, Order Kashmiri Saffron, Online Saffron Store India, Best Place to Buy Saffron, Buy Authentic Kashmiri Kesar, Buy Pampore Saffron Online, Pure Kesar Online India, Pure Mongra Saffron, Original Mongra Kesar, Premium Mongra Saffron, Mongra Kesar Online, Buy Mongra Kesar, Mongra Saffron Price, Mongra Kesar Price, Mongra Saffron 1 Gram, Kashmiri Mongra Kesar, Best Mongra Saffron, Authentic Mongra Saffron, Mongra Saffron India, Kashmiri Saffron Price, Saffron Price in India, Kesar Price in India, 1 Gram Saffron Price, 1 Gram Kashmiri Saffron Price, 2 Gram Saffron Price, 5 Gram Saffron Price, Pure Saffron Price Per Gram, Original Kesar Price, Mongra Kesar Price in India, Kashmir Saffron Rate, Saffron Cost Per Gram, Pampore Saffron, Pampore Kashmiri Saffron, Pampore Mongra Saffron, Pampore Kesar, Kashmir Valley Saffron, Organic Premium Kashmiri Saffron, Organic Mogra Kashmiri Saffron, Pure Red Fresh Saffron, Kashmiri GI Tag Saffron, Natural Kashmiri Saffron, Pure Kesari, Half Cut Saffron, Super Negin Saffron, Royal Reserve Mongra Saffron, Benefits of Kashmiri Saffron, Saffron Uses, How to Use Saffron, How to Identify Pure Saffron, How to Check Saffron Purity, Original vs Fake Saffron, Types of Kashmiri Saffron, Mongra vs Lacha Saffron, How to Store Saffron, Saffron for Cooking, Saffron in Milk, Kashmir Ayurveda, Kashmir Ayurveda Saffron, Kashmir Ayurveda 1g Saffron, Buy Kashmir Ayurveda Saffron, Kashmir Ayurveda Online Store, मोगरा सैफ्रन, प्रीमियम कश्मीरी सैफ्रन, कश्मीरी लच्छा सैफ्रन, असली कश्मीरी केसर, शुद्ध कश्मीरी केसर, कश्मीरी मोंगरा केसर, ऑर्गेनिक केसर, असली केसर ऑनलाइन खरीदें, केसर ऑनलाइन खरीदें, कश्मीरी केसर की कीमत, 1 ग्राम केसर की कीमत, शुद्ध केसर की कीमत, असली केसर की पहचान, कश्मीर का असली केसर, मोंगरा केसर ऑनलाइन, पंपोर का असली केसर, कश्मीरी केसर खरीदें, सबसे अच्छा कश्मीरी केसर, Pure Shilajit, Organic Essential Oils, Ladakh Sea Buckthorn Juice';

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

const MERCHANT_SHIPPING_DETAILS = {
  '@type': 'OfferShippingDetails',
  shippingRate: {
    '@type': 'MonetaryAmount',
    value: '0',
    currency: 'INR',
  },
  shippingDestination: {
    '@type': 'DefinedRegion',
    addressCountry: 'IN',
  },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: 0,
      maxValue: 1,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: 2,
      maxValue: 5,
      unitCode: 'DAY',
    },
  },
};

const MERCHANT_RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'IN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
};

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
    'Kashmir Ayurveda | Pure Kashmiri Mongra Saffron, Pampore Kesar, Shilajit & Oils';
  const description = formatMetaDescription(
    settings.seoDescription?.trim() ||
      'Buy original Kashmiri Mongra Saffron (असली कश्मीरी केसर) direct from Pampore, Kashmir. Check 1g/2g/5g saffron price in India, purity guide, Shilajit & organic oils.',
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
    'Kashmir Ayurveda | Pure Kashmiri Mongra Saffron, Pampore Kesar, Shilajit & Oils';
  const description = formatMetaDescription(
    settings.seoDescription?.trim() ||
      'Buy original Kashmiri Mongra Saffron (असली कश्मीरी केसर) direct from Pampore, Kashmir. Check 1g/2g/5g saffron price in India, purity guide, Shilajit & organic oils.',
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
    : `Buy Original Kashmiri Saffron Online | 1g, 2g & 5g Mongra Kesar Price | ${brandName}`;

  const description = formatMetaDescription(
    category
      ? category.seoDescription?.trim() || category.description
      : 'Shop authentic Pampore Kashmiri Mongra Saffron (शुद्ध कश्मीरी केसर) direct from Kashmir. Compare 1g, 2g, 5g saffron price per gram, Shilajit, Sea Buckthorn & oils.',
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
  article,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  faqs?: Array<{ q: string; a: string }>;
  article?: {
    headline: string;
    image?: string;
    datePublished?: string;
    author?: string;
  };
}) {
  const { settings } = useStore();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const origin = getOrigin();
  const fullTitle = title.toLowerCase().includes(brandName.toLowerCase())
    ? title
    : `${title} | ${brandName}`;
  const cleanDesc = formatMetaDescription(description, 160);
  const canonicalUrl = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  const ogImage = resolveAbsoluteUrl(article?.image || settings.storyImageUrl);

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

  const articleSchema = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.headline,
        description: cleanDesc,
        image: ogImage ? [ogImage] : [],
        datePublished: article.datePublished || new Date().toISOString(),
        dateModified: article.datePublished || new Date().toISOString(),
        mainEntityOfPage: canonicalUrl,
        author: {
          '@type': 'Person',
          name: article.author || 'Kashmir Ayurveda Editorial Desk',
        },
        publisher: {
          '@type': 'Organization',
          name: brandName,
        },
      }
    : null;

  const breadcrumbSchema = article
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: `${origin}/blog` },
          { '@type': 'ListItem', position: 3, name: article.headline, item: canonicalUrl },
        ],
      }
    : null;

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={cleanDesc} />
      <meta name="keywords" content={keywords || DEFAULT_SEO_KEYWORDS} />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en-IN" href={canonicalUrl} />
      <link rel="alternate" hrefLang="hi-IN" href={canonicalUrl} />
      <meta property="og:type" content={article ? 'article' : 'website'} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={cleanDesc} />
      <meta property="og:url" content={canonicalUrl} />
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={cleanDesc} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
      {articleSchema && <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>}
      {breadcrumbSchema && (
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      )}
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

  const isMongraFlagship =
    product.id === 'prod_mongra_saffron' || resolvedSlug === 'pampore-grade-a1-mongra-saffron';

  const structuredData: Record<string, unknown> = isMongraFlagship
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'kashmiri saffron',
        description:
          'Cultivated on the mineral-rich Karewa alluvial terraces of Gundbal, Pampore, Kashmir Ayurveda Premium Kashmiri Saffron — Organic Grade-A1 Pampore Mongra Kesar (प्रीमियम कश्मीरी केसर और ऑर्गेनिक मोंगरा केसर) contains strictly 100% deep crimson stigma tips with zero yellow style fillers—unlike Lacha saffron. Available across 0.5g trial vials (₹419), 1 gram saffron price (₹749), 2 gram saffron price (₹1,390 / ₹695 per g), 5 gram collector tins (₹3,250), and 10 gram family reserve tins (₹6,290), every jar delivers authentic GI-tagged ISO-3632 Grade-A1 quality (>240 crocin strength) direct from Kashmir Valley. Enjoy organic Kashmiri kesar in warm milk, biryani, Kahwa tea, or maternal nutrition.\n\nKey Ayurvedic & Wellness Benefits\n\nMood & Emotional Balance: Rich in natural crocin and safranal known to lift mood and reduce stress.\nRadiant Skin & Glow: Potent antioxidants support clear, luminous complexion from within.\nSupports Memory & Eye Health: Crocin carotenoids help protect cellular vitality and focus.\nRestorative Sleep & Vitality: A warm saffron-milk nightcap promotes calm restfulness.',
        image: 'https://kashmirayurveda.in/product/pampore-grade-a1-mongra-saffron',
        sku,
        brand: {
          '@type': 'Brand',
          name: 'kashmir ayurveda',
        },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          price: '419',
          priceCurrency: 'INR',
          priceValidUntil,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          shippingDetails: MERCHANT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
          seller: {
            '@type': 'Organization',
            name: brandName,
          },
        },
      }
    : {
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
          price: Number(price).toFixed(2),
          priceValidUntil,
          availability: stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          ...(mrp > price
            ? {
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: Number(mrp).toFixed(2),
                  priceCurrency: 'INR',
                  priceType: 'https://schema.org/StrikethroughPrice',
                },
              }
            : {}),
          shippingDetails: MERCHANT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
          seller: {
            '@type': 'Organization',
            name: brandName,
          },
        },
      };

  if (!isMongraFlagship && totalReviews > 0) {
    structuredData.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.ratingAvg.toFixed(1)),
      reviewCount: totalReviews,
    };
  }

  if (!isMongraFlagship && topReviews.length > 0) {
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

export function KashmiriSaffronSeoMeta() {
  const origin = getOrigin();
  const title = 'Buy Kashmiri Saffron(Kesar) Online at best price | Kashmir Ayurveda';
  const description =
    'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore. Free delivery · 7-day returns.';
  const keywords =
    'Buy Kashmiri Saffron(Kesar) Online at best price, Buy 100% original Kashmiri Saffron, 100% Pure Organic Superfood, Kashmiri saffron, Kashmiri kesar, Pampore saffron, pure saffron price, GI tagged Kashmiri saffron, कश्मीरी मोगरा केसर, ऑर्गेनिक केसर';
  const canonicalUrl = 'https://kashmirayurveda.in/kashmiri-saffron';
  const imageUrl = `${origin}/src/assets/images/cat_saffron_1795009090608.jpg`;
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Buy Kashmiri Saffron(Kesar) Online at best price',
    image: imageUrl,
    brand: { '@type': 'Brand', name: 'Kashmir Ayurveda' },
    description:
      'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Gundbal, Pampore. Free delivery · 7-day returns.',
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: '499.00',
      priceValidUntil,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '599.00',
        priceCurrency: 'INR',
        priceType: 'https://schema.org/StrikethroughPrice',
      },
      shippingDetails: MERCHANT_SHIPPING_DETAILS,
      hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      seller: {
        '@type': 'Organization',
        name: 'Kashmir Ayurveda',
      },
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is Kashmiri saffron?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Kashmiri saffron (kesar) is GI-tagged saffron grown in Gundbal, Pampore, Kashmir—a 100% Pure Organic Superfood known for deep red colour, strong aroma and high crocin strength.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the cost of 1 kg Kashmiri kesar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '1 kg Kashmiri saffron wholesale rates are Rs. 1,30,000/kg for Kashmiri Premium Kesar (Lacha), Rs. 3,50,000/kg for Kashmiri Mongra Kesar, and Rs. 3,60,000/kg for Certified Organic Kesar. Retail trial packs start from Rs. 499.00 (Regular price Rs. 599.00) and 1g at Rs. 749.',
        },
      },
      {
        '@type': 'Question',
        name: 'How to identify real Kashmiri saffron?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Real threads are deep red with a lighter tip and release golden colour slowly in warm water or milk while the thread stays red.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is Kashmiri saffron the best?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Kashmiri saffron from Pampore is widely valued as the finest for its deep colour, rich safranal aroma, and high crocin strength.',
        },
      },
      {
        '@type': 'Question',
        name: 'How much does 1 g of saffron cost?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our pure Grade-A1 Kashmiri saffron is Rs. 749 for 1 g, with 0.5 g Express Trial Vials starting from Rs. 499.00 (Regular price Rs. 599.00) with Free delivery and 7-day returns.',
        },
      },
      {
        '@type': 'Question',
        name: 'How to use saffron?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Soak 4 to 6 threads in 2 tablespoons of warm milk or water for 10 to 15 minutes, then add to warm milk, biryani, kheer, or Kahwa tea.',
        },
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
      <meta property="og:type" content="product" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
    </Helmet>
  );
}

export function WholesaleSeoMeta() {
  const origin = getOrigin();
  const title =
    'Wholesale Kashmiri Saffron Supplier India | MOQ 20g & 20 Bottles | Kashmir Ayurveda';
  const description =
    'Buy B2B wholesale Mogra Saffron, Premium Kashmiri Saffron & Kashmiri Lachha Saffron directly from Pampore. MOQ 20g bulk packs or 20 bottles. Call +91 9055369177.';
  const keywords =
    'wholesale Kashmiri saffron, Mogra Saffron wholesale, Premium Kashmiri Saffron wholesale, Kashmiri Lachha Saffron wholesale, buy bulk Kashmiri kesar, saffron supplier Pampore, 1 kg Kashmiri saffron price, saffron MOQ 20g, private label saffron India, Kashmir Ayurveda wholesale';
  const canonicalUrl = `${origin}/wholesale`;
  const imageUrl = `${origin}/src/assets/images/hero_kashmir_saffron_1795009089993.jpg`;

  const wholesalePriceValidUntil = `${new Date().getFullYear() + 1}-12-31`;
  const offerCatalogSchema = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Kashmir Ayurveda B2B Wholesale Saffron & Botanicals Catalog',
    url: canonicalUrl,
    itemListElement: [
      {
        '@type': 'Offer',
        name: 'Mogra Saffron — A-Grade Export (MOQ 20g / 20 Bottles)',
        url: canonicalUrl,
        priceCurrency: 'INR',
        price: '6850',
        priceValidUntil: wholesalePriceValidUntil,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 20, unitText: 'grams / bottles' },
        shippingDetails: MERCHANT_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      },
      {
        '@type': 'Offer',
        name: 'Premium Kashmiri Saffron — Certified GI Pampore (MOQ 20g / 20 Bottles)',
        url: canonicalUrl,
        priceCurrency: 'INR',
        price: '7100',
        priceValidUntil: wholesalePriceValidUntil,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 20, unitText: 'grams / bottles' },
        shippingDetails: MERCHANT_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      },
      {
        '@type': 'Offer',
        name: 'Kashmiri Lachha Saffron — Whole Pampore Filaments (MOQ 20g / 20 Bottles)',
        url: canonicalUrl,
        priceCurrency: 'INR',
        price: '2550',
        priceValidUntil: wholesalePriceValidUntil,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 20, unitText: 'grams / bottles' },
        shippingDetails: MERCHANT_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is the Minimum Order Quantity (MOQ) for wholesale Kashmiri saffron?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our wholesale Minimum Order Quantity (MOQ) is flexible: order either a 20g bulk pouch or a 20-bottle retail case across Mogra Saffron, Premium Kashmiri Saffron, and Kashmiri Lachha Saffron.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which saffron categories can I source wholesale from Kashmir Ayurveda?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can source Mogra Saffron (₹3,50,000/kg), Premium Kashmiri Saffron (₹3,60,000/kg), and Kashmiri Lachha Saffron (₹1,30,000/kg), alongside Shilajit, Raw Honey, and cold-pressed oils.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do wholesale shipments include ISO-3632 lab certificates and GST invoices?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, every wholesale order ships with batch-wise ISO-3632 saffron potency reports, FSSAI registration, and compliant B2B GST tax invoices.',
        },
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
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <script type="application/ld+json">{JSON.stringify(offerCatalogSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
    </Helmet>
  );
}


