import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronLeft, ChevronRight, MapPin, Play, Plus, X } from 'lucide-react';
import { VideoMediaPlayer } from './VideoMediaPlayer';
import { useLanguage, type Language } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/api';

interface FieldCaptureItem {
  id: string;
  type: 'video' | 'image';
  title: string;
  region: string;
  caption: string;
  mediaUrl: string;
  posterUrl?: string;
  productLabel: string;
  productLink: string;
  productSlug: string;
  price?: number;
  mrp?: number;
}

const VALLEY_CAPTURES_BY_LANG: Record<Language, FieldCaptureItem[]> = {
  en: [
    {
      id: 'pampore-saffron-picking',
      type: 'video',
      title: 'Pampore Grade-A1 Mongra Kashmiri Saffron',
      region: 'Pampore · Kashmir',
      caption:
        'Real field harvest footage showing hand-picking fresh purple Crocus sativus blossoms before morning warmth opens the crimson threads.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4',
      posterUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      productLabel: 'Shop Saffron',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
      productSlug: 'pampore-grade-a1-mongra-saffron',
      price: 749,
      mrp: 999,
    },
    {
      id: 'saffron-sieving-video',
      type: 'video',
      title: 'Kashmiri Saffron Stigma Grading & Purity Reel',
      region: 'Gundbal Hub · Pampore',
      caption:
        'Hygienic gloved grading and traditional fine-mesh sieving of shade-cured Grade-A1 crimson saffron stigmas for batch purity.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4',
      posterUrl: '/src/assets/images/cat_saffron_1795009092482.jpg',
      productLabel: 'Shop Saffron',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
      productSlug: 'pampore-grade-a1-mongra-saffron',
      price: 1390,
      mrp: 1799,
    },
    {
      id: 'sea-buckthorn-juice-bottle',
      type: 'image',
      title: 'Leh-Ladakh Wild Sea Buckthorn Cold-Pressed Juice',
      region: 'Wild Leh-Ladakh',
      caption:
        '100% pure cold-extracted wild Ladakh Sea Buckthorn juice in our signature collector canister—no added sugar, no added color.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
      productLabel: 'Shop Juice',
      productLink: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
      productSlug: 'kashmir-ayurveda-sea-buckthorn-juice-500ml',
      price: 699,
      mrp: 999,
    },
    {
      id: 'kashmiri-almond-orchard-video',
      type: 'video',
      title: 'Kashmiri Heritage Rain-Fed Mamra Almonds',
      region: 'Pulwama · Kashmir',
      caption:
        'Wild-grown heirloom Kashmiri almonds naturally splitting green outer hulls on rain-fed mountain orchard branches before harvest.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4',
      posterUrl: '/assets/aistudio/IMG20250512161041_ed5842ee.jpg',
      productLabel: 'Shop Almonds',
      productLink: '/product/kashmiri-heritage-mamra-almonds',
      productSlug: 'kashmiri-heritage-mamra-almonds',
      price: 849,
      mrp: 1099,
    },
    {
      id: 'dried-seabuckthorn-berries',
      type: 'image',
      title: 'Nubra Valley Sun-Dried Sea Buckthorn Berries',
      region: 'Nubra Valley · Ladakh',
      caption:
        'Hand-sorted solar-dried orange-red Ladakh wild sea buckthorn berries rich in natural Vitamin C and rare Omega-7.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg',
      productLabel: 'Shop Berries',
      productLink: '/product/ladakh-sun-dried-wild-sea-buckthorn-berries',
      productSlug: 'ladakh-sun-dried-wild-sea-buckthorn-berries',
      price: 499,
      mrp: 699,
    },
    {
      id: 'kashmir-lavender-sanctuary',
      type: 'image',
      title: 'Pampore Mountain Lavender & Essential Oils',
      region: 'Pampore · Kashmir',
      caption:
        'High-altitude lavender meadows and medicinal herbs cultivated alongside heritage fruit orchards in clean Himalayan mountain air.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg',
      productLabel: 'Shop Oils',
      productLink: '/category/essential-herbs',
      productSlug: 'kashmiri-lavender-essential-oil',
      price: 549,
      mrp: 799,
    },
  ],
  hi: [
    {
      id: 'pampore-saffron-picking',
      type: 'video',
      title: 'पंपोर ग्रेड-A1 मोंगरा कश्मीरी केसर',
      region: 'करेवा खेत · पंपोर',
      caption:
        'ताज़ा बैंगनी केसर फूलों को हाथ से टोकरियों में चुनने का वास्तविक खेत वीडियो—सुबह की धूप तेज़ होने से पहले शुद्ध मोंगरा संकलन।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4',
      posterUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      productLabel: 'अभी खरीदें',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
      productSlug: 'pampore-grade-a1-mongra-saffron',
      price: 749,
      mrp: 999,
    },
    {
      id: 'saffron-sieving-video',
      type: 'video',
      title: 'मोंगरा केसर छंटाई व शुद्धता जाँच',
      region: 'गुंदबल केंद्र · पंपोर',
      caption:
        'दस्तानों के साथ पारंपरिक बारीक छलनी से छाया-सुखाए ग्रेड-A1 गहरे लाल केसर धागों की स्वच्छ ग्रेडिंग।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4',
      posterUrl: '/src/assets/images/cat_saffron_1795009092482.jpg',
      productLabel: 'अभी खरीदें',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
      productSlug: 'pampore-grade-a1-mongra-saffron',
      price: 1390,
      mrp: 1799,
    },
    {
      id: 'sea-buckthorn-juice-bottle',
      type: 'image',
      title: 'लेह-लद्दाख सी बकथॉर्न कोल्ड-प्रेस्ड जूस',
      region: 'लेह-लद्दाख कोल्ड प्रेस',
      caption:
        '100% शुद्ध कोल्ड-एक्सट्रैक्टेड जंगली लद्दाख सी बकथॉर्न जूस—शून्य अतिरिक्त चीनी, रंग या कृत्रिम स्वाद के साथ।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
      productLabel: 'अभी खरीदें',
      productLink: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
      productSlug: 'kashmir-ayurveda-sea-buckthorn-juice-500ml',
      price: 699,
      mrp: 999,
    },
    {
      id: 'kashmiri-almond-orchard-video',
      type: 'video',
      title: 'कश्मीरी बागान से शुद्ध मामरा बादाम',
      region: 'पुलवामा · कश्मीर',
      caption:
        'पहाड़ी ढलानों पर वर्षा-पोषित बागानों में प्राकृतिक रूप से हरे छिलके खोलते कश्मीरी बादाम का लाइव वीडियो।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4',
      posterUrl: '/assets/aistudio/IMG20250512161041_ed5842ee.jpg',
      productLabel: 'अभी खरीदें',
      productLink: '/product/kashmiri-heritage-mamra-almonds',
      productSlug: 'kashmiri-heritage-mamra-almonds',
      price: 849,
      mrp: 1099,
    },
    {
      id: 'dried-seabuckthorn-berries',
      type: 'image',
      title: 'नुब्रा घाटी सौर-शुष्क सी बकथॉर्न बेरी',
      region: 'नुब्रा घाटी · लद्दाख',
      caption:
        'प्राकृतिक विटामिन C और दुर्लभ ओमेगा-7 से भरपूर हाथ से चुने सौर-शुष्क नारंगी-लाल लद्दाखी बेरी।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg',
      productLabel: 'अभी खरीदें',
      productLink: '/product/ladakh-sun-dried-wild-sea-buckthorn-berries',
      productSlug: 'ladakh-sun-dried-wild-sea-buckthorn-berries',
      price: 499,
      mrp: 699,
    },
    {
      id: 'kashmir-lavender-sanctuary',
      type: 'image',
      title: 'कश्मीर लैवेंडर व आयुर्वेदिक तेल',
      region: 'पंपोर · कश्मीर',
      caption:
        'निर्मल हिमालयी हवा में पारंपरिक फलों के बागानों के साथ खिलते कश्मीरी लैवेंडर और आयुर्वेदिक जड़ी-बूटियाँ।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg',
      productLabel: 'अभी खरीदें',
      productLink: '/category/essential-herbs',
      productSlug: 'kashmiri-lavender-essential-oil',
      price: 549,
      mrp: 799,
    },
  ],
};

export function ValleyVideoGallery() {
  const { lang } = useLanguage();
  const { videos, products, addToCart } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const [modalItem, setModalItem] = useState<FieldCaptureItem | null>(null);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const baseCaptures = VALLEY_CAPTURES_BY_LANG[lang];
  const uploadedCaptures: FieldCaptureItem[] = videos
    .filter((v) => v.isActive && v.videoUrl)
    .map((v) => ({
      id: v.id,
      type: 'video' as const,
      title: v.title,
      region: v.region || 'Pampore, Kashmir',
      caption: v.caption || '',
      mediaUrl: v.videoUrl,
      posterUrl: v.posterUrl || '/src/assets/images/story_pampore_valley_1795009090173.jpg',
      productLabel: v.productLabel || (lang === 'hi' ? 'अभी खरीदें' : 'Shop Now'),
      productLink: v.productLink || '/shop',
      productSlug: (v.productLink || '').replace('/product/', ''),
    }));

  const seenUrls = new Set(uploadedCaptures.map((u) => u.mediaUrl));
  const captures = [
    ...uploadedCaptures,
    ...baseCaptures.filter((b) => !seenUrls.has(b.mediaUrl)),
  ];

  const scrollTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir * Math.max(250, trackRef.current.clientWidth * 0.72),
      behavior: 'smooth',
    });
  };

  const handleReelAdd = (item: FieldCaptureItem) => {
    const matched =
      products.find((p) => p.slug === item.productSlug) ||
      products.find((p) => item.productLink.includes(p.slug)) ||
      products[0];
    if (matched) {
      addToCart(matched, matched.variants[0]?.label, 1, false);
      setAddedSlug(item.id);
      window.setTimeout(() => setAddedSlug(null), 1400);
    }
  };

  return (
    <section aria-labelledby="valley-video-heading" className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="valley-video-heading"
            className="text-2xl sm:text-3xl font-normal text-[#222222] leading-tight"
          >
            {lang === 'hi' ? '100k+ ग्राहकों द्वारा ' : 'Loved by over '}
            <strong className="font-bold text-[#222222]">
              {lang === 'hi' ? 'पसंद किया गया' : '100k+ customers'}
            </strong>
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Previous video reel"
            className="w-9 h-9 rounded-full bg-[#FCEEEF] text-[#B90E2E] hover:bg-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Next video reel"
            className="w-9 h-9 rounded-full bg-[#FCEEEF] text-[#B90E2E] hover:bg-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Reel Cards With Centered Overlapping White Product Thumbnail */}
      <div
        ref={trackRef}
        className="flex gap-3.5 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {captures.map((item) => {
          const matchedProduct =
            products.find((p) => p.slug === item.productSlug) ||
            products.find((p) => item.productLink.includes(p.slug));
          const thumbSrc = item.type === 'video' ? item.posterUrl || item.mediaUrl : item.mediaUrl;
          const productThumb = matchedProduct?.images[0] || thumbSrc;
          const price = matchedProduct?.sellingPrice || item.price || 749;
          const mrp = matchedProduct?.mrp || item.mrp || 999;
          const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
          const justAdded = addedSlug === item.id;

          return (
            <div
              key={item.id}
              className="group w-[62%] sm:w-[238px] lg:w-[252px] shrink-0 snap-start bg-[#F4F2EE] rounded-[22px] overflow-hidden border border-[#EFE9E0] shadow-[0_4px_20px_-6px_rgba(28,25,23,0.07)] flex flex-col justify-between"
            >
              <div>
                {/* Vertical Portrait Media Frame */}
                <button
                  type="button"
                  onClick={() => setModalItem(item)}
                  aria-label={`Watch ${item.title}`}
                  className="relative w-full aspect-[9/12] overflow-hidden bg-[#222222] cursor-pointer block"
                >
                  <img
                    src={thumbSrc}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-[#222222] text-[10px] font-semibold">
                    {item.region}
                  </span>
                  {item.type === 'video' && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-white/90 text-[#B90E2E] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                        <Play className="w-4.5 h-4.5 fill-[#B90E2E] ml-0.5" />
                      </span>
                    </span>
                  )}
                </button>

                {/* Overlapping Centered White Square Product Thumbnail */}
                <div className="-mt-8 relative z-10 flex justify-center">
                  <Link
                    to={item.productLink}
                    className="w-14 h-14 rounded-xl bg-white p-1 shadow-md border border-[#EFE9E0] overflow-hidden block"
                  >
                    <img
                      src={productThumb}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </Link>
                </div>

                {/* Title & Pricing */}
                <div className="pt-2.5 px-3 text-center space-y-1">
                  <Link
                    to={item.productLink}
                    className="text-xs sm:text-[13px] font-medium text-[#222222] leading-snug line-clamp-2 min-h-[2.4em] hover:text-[#B90E2E]"
                  >
                    {item.title}
                  </Link>

                  <div className="flex items-center justify-center gap-1.5 text-xs tabular-nums">
                    <span className="font-semibold text-[#222222]">{formatINR(price)}</span>
                    {mrp > price && (
                      <span className="text-[#8C837D] line-through text-[11px]">
                        {formatINR(mrp)}
                      </span>
                    )}
                    {discount > 0 && (
                      <span className="text-[10px] font-semibold text-[#1B8A4B]">
                        {discount}% off
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Charcoal Pill Add To Cart + Button */}
              <div className="p-3 pt-2.5">
                <button
                  type="button"
                  onClick={() => handleReelAdd(item)}
                  className="w-full py-2.5 px-3 rounded-full bg-[#3A3837] hover:bg-[#B90E2E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'hi' ? 'जोड़ा गया' : 'Added'}</span>
                    </>
                  ) : (
                    <>
                      <span>{lang === 'hi' ? 'कार्ट में जोड़ें' : 'Add To Cart'}</span>
                      <Plus className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Video / Capture Lightbox Modal */}
      {modalItem && (
        <div
          className="fixed inset-0 z-50 bg-[#222222]/75 backdrop-blur-[2px] flex items-center justify-center p-4 no-print"
          onClick={() => setModalItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={modalItem.title}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#EFE9E0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#FAF6F0] border-b border-[#EFE9E0] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B90E2E] inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {modalItem.region}
                </p>
                <h3 className="font-display text-lg font-semibold text-[#222222] truncate">
                  {modalItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                aria-label="Close video preview"
                className="w-8 h-8 rounded-full bg-white border border-[#EFE9E0] flex items-center justify-center text-[#222222] hover:border-[#B90E2E] hover:text-[#B90E2E] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/10] bg-[#181514]">
              {modalItem.type === 'video' ? (
                <VideoMediaPlayer
                  key={modalItem.id}
                  src={modalItem.mediaUrl}
                  poster={modalItem.posterUrl}
                  title={modalItem.title}
                />
              ) : (
                <img
                  src={modalItem.mediaUrl}
                  alt={modalItem.title}
                  className="w-full h-full object-contain bg-[#181514]"
                />
              )}
            </div>

            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EFE9E0]">
              <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                {modalItem.caption}
              </p>
              <Link
                to={modalItem.productLink}
                onClick={() => setModalItem(null)}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B90E2E] text-white text-xs font-semibold hover:bg-[#9A0A25] transition-colors whitespace-nowrap shrink-0"
              >
                {modalItem.productLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
