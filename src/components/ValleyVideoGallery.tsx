import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Film, MapPin } from 'lucide-react';
import { VideoMediaPlayer } from './VideoMediaPlayer';
import { useLanguage, type Language } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { ChinarGlyph } from './KashmirMotifs';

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
}

const VALLEY_CAPTURES_BY_LANG: Record<Language, FieldCaptureItem[]> = {
  en: [
    {
      id: 'pampore-saffron-picking',
      type: 'video',
      title: 'Dawn Saffron Flower Picking in Pampore',
      region: 'Karewa Terraces, Pampore · Kashmir',
      caption:
        'Real field harvest footage showing hand-picking fresh purple Crocus sativus blossoms into willow baskets before morning warmth opens the crimson threads.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4',
      posterUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      productLabel: 'Shop Grade-A1 Mongra Saffron',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
    },
    {
      id: 'saffron-sieving-video',
      type: 'video',
      title: 'Crimson Mongra Stigma Sieving & Grading',
      region: 'Gundbal Processing Hub · Pampore',
      caption:
        'Hygienic gloved grading and traditional fine-mesh sieving of shade-cured Grade-A1 crimson saffron stigmas for batch purity.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4',
      posterUrl: '/src/assets/images/cat_saffron_1795009092482.jpg',
      productLabel: 'Shop Pure Saffron',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
    },
    {
      id: 'sea-buckthorn-juice-bottle',
      type: 'image',
      title: 'Kashmir Ayurveda Sea Buckthorn Juice (500 ML)',
      region: 'Wild Leh-Ladakh Cold Extraction',
      caption:
        '100% pure cold-extracted wild Ladakh Sea Buckthorn juice in our signature collector canister—no added sugar, no added color, no added flavor.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
      productLabel: 'Shop Sea Buckthorn Juice',
      productLink: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
    },
    {
      id: 'kashmiri-almond-orchard-video',
      type: 'video',
      title: 'Kashmiri Almonds Ripening on Orchard Trees',
      region: 'Pulwama Orchard Belt · Kashmir',
      caption:
        'Wild-grown heirloom Kashmiri almonds naturally splitting green outer hulls on rain-fed mountain orchard branches before autumn harvest.',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4',
      posterUrl: '/assets/aistudio/IMG20250512161041_ed5842ee.jpg',
      productLabel: 'Shop Mamra Almonds',
      productLink: '/product/kashmiri-heritage-mamra-almonds',
    },
    {
      id: 'dried-seabuckthorn-berries',
      type: 'image',
      title: 'Whole Sun-Dried Ladakh Sea Buckthorn Berries',
      region: 'Nubra & Indus Valley · Ladakh',
      caption:
        'Hand-sorted solar-dried orange-red Ladakh wild sea buckthorn berries rich in bioavailable Vitamin C and rare Omega-7.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg',
      productLabel: 'Shop Dried Berries',
      productLink: '/product/ladakh-sun-dried-wild-sea-buckthorn-berries',
    },
    {
      id: 'kashmir-lavender-sanctuary',
      type: 'image',
      title: 'Kashmir Valley Lavender & Botanical Sanctuary',
      region: 'Pampore & Pulwama · Kashmir',
      caption:
        'High-altitude lavender meadows and medicinal herbs cultivated alongside heritage fruit orchards in clean Himalayan mountain air.',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg',
      productLabel: 'Explore Essential Herbs',
      productLink: '/category/essential-herbs',
    },
  ],
  hi: [
    {
      id: 'pampore-saffron-picking',
      type: 'video',
      title: 'पंपोर में प्रातःकालीन केसर फूल तुड़ाई',
      region: 'करेवा खेत, पंपोर · कश्मीर',
      caption:
        'ताज़ा बैंगनी केसर फूलों को हाथ से टोकरियों में चुनने का वास्तविक खेत वीडियो—सुबह की धूप तेज़ होने से पहले शुद्ध मोंगरा संकलन।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4',
      posterUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      productLabel: 'मोंगरा केसर खरीदें',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
    },
    {
      id: 'saffron-sieving-video',
      type: 'video',
      title: 'शुद्ध मोंगरा केसर छंटाई व ग्रेडिंग',
      region: 'गुंदबल प्रोसेसिंग केंद्र · पंपोर',
      caption:
        'दस्तानों के साथ पारंपरिक बारीक छलनी से छाया-सुखाए ग्रेड-A1 गहरे लाल केसर धागों की स्वच्छ ग्रेडिंग।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4',
      posterUrl: '/src/assets/images/cat_saffron_1795009092482.jpg',
      productLabel: 'पंपोर केसर खरीदें',
      productLink: '/product/pampore-grade-a1-mongra-saffron',
    },
    {
      id: 'sea-buckthorn-juice-bottle',
      type: 'image',
      title: 'कश्मीर आयुर्वेद सी बकथॉर्न जूस (500 ML)',
      region: 'जंगली लेह-लद्दाख कोल्ड एक्सट्रैक्शन',
      caption:
        '100% शुद्ध कोल्ड-एक्सट्रैक्टेड जंगली लद्दाख सी बकथॉर्न जूस—शून्य अतिरिक्त चीनी, रंग या कृत्रिम स्वाद के साथ 500 ML पैक।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
      productLabel: 'सी बकथॉर्न जूस खरीदें',
      productLink: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
    },
    {
      id: 'kashmiri-almond-orchard-video',
      type: 'video',
      title: 'कश्मीरी बागान वृक्षों पर पकते देसी बादाम',
      region: 'पुलवामा बागान क्षेत्र · कश्मीर',
      caption:
        'पहाड़ी ढलानों पर वर्षा-पोषित बागानों में प्राकृतिक रूप से हरे छिलके खोलते कश्मीरी बादाम का लाइव वीडियो।',
      mediaUrl: '/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4',
      posterUrl: '/assets/aistudio/IMG20250512161041_ed5842ee.jpg',
      productLabel: 'मामरा बादाम खरीदें',
      productLink: '/product/kashmiri-heritage-mamra-almonds',
    },
    {
      id: 'dried-seabuckthorn-berries',
      type: 'image',
      title: 'लद्दाख के धूप में सुखाए साबुत सी बकथॉर्न बेरी',
      region: 'नुब्रा व सिंधु घाटी · लद्दाख',
      caption:
        'प्राकृतिक विटामिन C और दुर्लभ ओमेगा-7 से भरपूर हाथ से चुने सौर-शुष्क नारंगी-लाल लद्दाखी बेरी।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg',
      productLabel: 'सूखे बेरी खरीदें',
      productLink: '/product/ladakh-sun-dried-wild-sea-buckthorn-berries',
    },
    {
      id: 'kashmir-lavender-sanctuary',
      type: 'image',
      title: 'कश्मीर घाटी लैवेंडर और औषधीय खेत',
      region: 'पंपोर व पुलवामा · कश्मीर',
      caption:
        'निर्मल हिमालयी हवा में पारंपरिक फलों के बागानों के साथ खिलते कश्मीरी लैवेंडर और आयुर्वेदिक जड़ी-बूटियाँ।',
      mediaUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg',
      productLabel: 'औषधीय जड़ी-बूटियाँ देखें',
      productLink: '/category/essential-herbs',
    },
  ],
};

export function ValleyVideoGallery() {
  const { lang } = useLanguage();
  const { videos } = useStore();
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
      productLabel: v.productLabel || 'Shop Formulation',
      productLink: v.productLink || '/shop',
    }));

  const seenUrls = new Set(uploadedCaptures.map((u) => u.mediaUrl));
  const captures = [
    ...uploadedCaptures,
    ...baseCaptures.filter((b) => !seenUrls.has(b.mediaUrl)),
  ];
  const [selectedId, setSelectedId] = useState<string>(captures[0].id);
  const activeItem = captures.find((item) => item.id === selectedId) || captures[0];

  return (
    <section aria-labelledby="valley-video-heading" className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
            <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
            <span>{lang === 'hi' ? 'घाटी से लाइव प्रेषण' : 'Live Valley Dispatches'}</span>
          </p>
          <h2
            id="valley-video-heading"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#14221D] mt-1"
          >
            {lang === 'hi'
              ? 'फसल वीडियो, सी बकथॉर्न जूस और बागान दृश्य'
              : 'Harvest Videos, Sea Buckthorn Juice & Valley Captures'}
          </h2>
          <p className="text-sm sm:text-base text-[#4B5D56] mt-2 leading-relaxed">
            {lang === 'hi'
              ? 'पंपोर में केसर तुड़ाई, मोंगरा ग्रेडिंग, कश्मीरी बादाम बागान के लाइव वीडियो और हमारे शुद्ध लद्दाख सी बकथॉर्न जूस की झलक देखें।'
              : 'Watch live Pampore saffron harvest & sieving videos, Kashmiri almond orchard clips, and inspect our pure Ladakh Sea Buckthorn Juice & dried berries.'}
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174136] hover:underline whitespace-nowrap shrink-0"
        >
          {lang === 'hi' ? 'सभी उत्पाद देखें' : 'Browse All Formulations'}{' '}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Main Video / Media Stage */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E1E8E3] rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] bg-[#174136] relative overflow-hidden">
            {activeItem.type === 'video' ? (
              <VideoMediaPlayer
                key={activeItem.id}
                src={activeItem.mediaUrl}
                poster={activeItem.posterUrl}
                title={activeItem.title}
              />
            ) : (
              <img
                src={activeItem.mediaUrl}
                alt={activeItem.title}
                className="w-full h-full object-contain bg-[#07242C]"
              />
            )}
          </div>

          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EBF1F5]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#1E5263] font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#A8253A] shrink-0" />
                <span>{activeItem.region}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeItem.type === 'video'
                    ? lang === 'hi'
                      ? 'फ़ील्ड वीडियो'
                      : 'Field Video'
                    : lang === 'hi'
                      ? 'फ़ील्ड फ़ोटो'
                      : 'Field Photo'}
                </span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#14221D]">
                {activeItem.title}
              </h3>
              <p className="text-sm text-[#4B5D56] leading-relaxed max-w-xl">
                {activeItem.caption}
              </p>
            </div>

            <Link
              to={activeItem.productLink}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#174136] text-[#F7F9F7] text-xs font-semibold hover:bg-[#155464] transition-colors whitespace-nowrap shrink-0"
            >
              {activeItem.productLabel} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Interactive Clip & Field Capture Selector */}
        <div className="lg:col-span-5 flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1">
          {captures.map((item) => {
            const isSelected = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#EBF1F5] border-[#174136] shadow-sm'
                    : 'bg-[#FFFFFF] border-[#E1E8E3] hover:border-[#C97A16]'
                }`}
              >
                <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-[#07242C] shrink-0 border border-[#E1E8E3]">
                  {item.type === 'video' ? (
                    <>
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="w-full h-full object-cover opacity-85"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#07242C]/35 text-[#F7F9F7]">
                        <Film className="w-4 h-4" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C97A16]">
                    {item.type === 'video' ? (
                      <>
                        <Film className="w-3 h-3" />
                        <span>{lang === 'hi' ? 'फसल वीडियो' : 'Harvest Video'}</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-3 h-3 text-[#1E5263]" />
                        <span className="text-[#1E5263]">
                          {lang === 'hi' ? 'फ़ील्ड चित्र' : 'Field Capture'}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="font-display text-lg font-semibold text-[#14221D] truncate mt-0.5">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#4B5D56] truncate">{item.region}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
