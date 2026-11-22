import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sprout } from 'lucide-react';
import { useLanguage, type Language } from '../context/LanguageContext';
import { ChinarGlyph } from './KashmirMotifs';

interface ArtisanProfile {
  id: string;
  name: string;
  role: string;
  region: string;
  elevation: string;
  specialty: string;
  story: string;
  imageUrl: string;
  categoryLabel: string;
  categoryLink: string;
}

const ARTISANS_BY_LANG: Record<Language, ArtisanProfile[]> = {
  en: [
    {
      id: 'pampore-saffron',
      name: 'Ghulam Nabi Bhat',
      role: 'Third-Generation Karewa Grower',
      region: 'Gundbal, Pampore · Kashmir',
      elevation: '1,600m',
      specialty: 'Dawn Crocus Harvesting & Mongra Separation',
      story:
        'Every late October before sunrise, Ghulam Nabi and his family walk the misty alluvial terraces with handwoven willow baskets—picking blooms within hours of opening and shade-curing exclusively the crimson Grade-A1 stigma tips.',
      imageUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      categoryLabel: 'Shop Pampore Saffron',
      categoryLink: '/category/kashmiri-saffron',
    },
    {
      id: 'sulai-beekeeper',
      name: 'Abdul Rashid Lone',
      role: 'Highland Forest Apiarist',
      region: 'Pulwama Slopes · Kashmir',
      elevation: '2,100m',
      specialty: 'Cold-Extracted Raw White Sulai Honey',
      story:
        'Guided by alpine flowering cycles, Abdul Rashid tends wooden frames amid wild Plectranthus rugosus meadows—never feeding sugar syrup or applying heat, so every batch crystallizes naturally into velvety raw White Sulai nectar.',
      imageUrl: '/src/assets/images/artisan_sulai_beekeeper_1795110367518.jpg',
      categoryLabel: 'Shop Raw Forest Honey',
      categoryLink: '/category/natural-honey',
    },
    {
      id: 'ladakh-forager',
      name: 'Tsering Dorjey',
      role: 'Alpine Wildcrafter & Collector',
      region: 'Nubra Valley · Leh-Ladakh',
      elevation: '3,500m',
      specialty: 'Wild Sea Buckthorn & Mountain Roots',
      story:
        'Working along crisp glacier-fed riverbeds of Ladakh, Tsering harvests sun-ripened thorny Sea Buckthorn clusters sustainably after the first autumn frost, solar-drying whole berries at high altitude while preserving wild shrubbery.',
      imageUrl: '/src/assets/images/artisan_ladakh_forager_1795110367602.jpg',
      categoryLabel: 'Shop Ladakh Sea Buckthorn',
      categoryLink: '/category/sea-buckthorn',
    },
  ],
  hi: [
    {
      id: 'pampore-saffron',
      name: 'गुलाम नबी भट',
      role: 'तीसरी पीढ़ी के करेवा किसान',
      region: 'गुंदबल, पंपोर · कश्मीर',
      elevation: '1,600m',
      specialty: 'प्रातःकालीन केसर तुड़ाई और मोंगरा पृथक्करण',
      story:
        'हर वर्ष अक्टूबर के अंत में सूर्योदय से पहले गुलाम नबी और उनका परिवार हाथ से बनी विलो की टोकरियों के साथ करेवा खेतों में निकलते हैं—खिलने के कुछ ही घंटों में फूल तोड़कर केवल गहरे लाल ग्रेड-A1 वर्तिकाग्र को छाया में सुखाते हैं।',
      imageUrl: '/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg',
      categoryLabel: 'पंपोर केसर देखें',
      categoryLink: '/category/kashmiri-saffron',
    },
    {
      id: 'sulai-beekeeper',
      name: 'अब्दुल रशीद लोन',
      role: 'उच्च-पर्वतीय वन मधुमक्खी पालक',
      region: 'पुलवामा ढलान · कश्मीर',
      elevation: '2,100m',
      specialty: 'शीत-निष्कर्षित कच्चा सफेद सुलई शहद',
      story:
        'अल्पाइन पुष्पन चक्र के अनुसार अब्दुल रशीद जंगली प्लेक्ट्रैंथस रगोसस घास के मैदानों में लकड़ी के छत्तों की देखभाल करते हैं—बिना किसी चीनी या ताप के, जिससे हर बैच प्राकृतिक रूप से मखमली कच्चे सफेद सुलई शहद में ढलता है।',
      imageUrl: '/src/assets/images/artisan_sulai_beekeeper_1795110367518.jpg',
      categoryLabel: 'कच्चा वन शहद देखें',
      categoryLink: '/category/natural-honey',
    },
    {
      id: 'ladakh-forager',
      name: 'त्सेरिंग दोरजे',
      role: 'अल्पाइन वन-संग्रहकर्ता',
      region: 'नुब्रा घाटी · लेह-लद्दाख',
      elevation: '3,500m',
      specialty: 'जंगली सी बकथॉर्न और पर्वतीय जड़ें',
      story:
        'लद्दाख की हिमनद नदियों के किनारे कार्य करते हुए त्सेरिंग शरद ऋतु के पहले पाले के बाद धूप में पकी कांटेदार सी बकथॉर्न बेरी को सतत रूप से तोड़ते हैं और अधिक ऊंचाई की धूप में साबुत बेरी सुखाते हैं।',
      imageUrl: '/src/assets/images/artisan_ladakh_forager_1795110367602.jpg',
      categoryLabel: 'लद्दाख सी बकथॉर्न देखें',
      categoryLink: '/category/sea-buckthorn',
    },
  ],
};

function ArtisanPhoto({
  src,
  alt,
  name,
}: {
  src: string;
  alt: string;
  name: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EBF1F5] to-[#E4F0F4]">
        <Sprout className="w-6 h-6 text-[#0D3B49] mb-2" />
        <span className="font-display text-xl font-semibold text-[#0D3B49]">{name}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
}

export function Artisans({ showStoryLink = true }: { showStoryLink?: boolean }) {
  const { lang } = useLanguage();
  const artisans = ARTISANS_BY_LANG[lang];

  return (
    <section aria-labelledby="artisans-heading" className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
            <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
            <span>{lang === 'hi' ? 'फसल के पीछे के हाथ' : 'Hands Behind the Harvest'}</span>
          </p>
          <h2
            id="artisans-heading"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1"
          >
            {lang === 'hi'
              ? 'कश्मीर और लद्दाख के किसान व संग्रहकर्ता'
              : 'Farmers & Wildcrafters of Kashmir & Ladakh'}
          </h2>
          <p className="text-sm sm:text-base text-[#3E5360] mt-2 leading-relaxed">
            {lang === 'hi'
              ? 'हर जार की शुरुआत पुश्तैनी सीढ़ीदार बागानों और हिमालय की बर्फीली घाटियों से होती है—बिना किसी बिचौलिए के सीधे किसान सहयोगियों से प्राप्त।'
              : 'Every jar begins in ancestral terraced orchards and snow-fed Himalayan valleys—sourced directly from partner growers without auction middlemen.'}
          </p>
        </div>

        {showStoryLink && (
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3B49] hover:underline whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'हमारी आपूर्ति श्रृंखला कहानी' : 'Our Supply Chain Story'}{' '}
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {artisans.map((artisan) => (
          <article
            key={artisan.id}
            className="group bg-[#FFFFFF] border border-[#D2DEE6] rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C97A16]/75 hover:shadow-md"
          >
            <div>
              <div className="relative aspect-[4/3] bg-[#EBF1F5] overflow-hidden border-b border-[#D2DEE6]">
                <ArtisanPhoto
                  src={artisan.imageUrl}
                  alt={`${artisan.name} — ${artisan.role} in ${artisan.region}`}
                  name={artisan.name}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D3B49]/88 via-[#0D3B49]/35 to-transparent pointer-events-none"
                />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-xs text-white">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0" />
                    {artisan.region}
                  </span>
                  <span className="font-mono text-[11px] text-[#F6F9FB]/85 tabular-nums shrink-0">
                    {artisan.elevation}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A8253A]">
                    {artisan.role}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#0F1F28] mt-0.5">
                    {artisan.name}
                  </h3>
                  <p className="text-xs font-medium text-[#1E5263] mt-1">{artisan.specialty}</p>
                </div>

                <p className="text-sm text-[#3E5360] leading-relaxed">{artisan.story}</p>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#EBF1F5] border-t border-[#D2DEE6]">
              <Link
                to={artisan.categoryLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B49] hover:text-[#A8253A] transition-colors"
              >
                {artisan.categoryLabel}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Direct Supply Chain Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-5">
          <p className="font-mono text-xs font-semibold text-[#A8253A]">
            {lang === 'hi' ? '01 · प्रत्यक्ष खेत-द्वार' : '01 · DIRECT FARM-GATE'}
          </p>
          <h3 className="text-sm font-semibold text-[#0F1F28] mt-1">
            {lang === 'hi' ? 'थोक नीलामी बिचौलियों से मुक्त' : 'Zero Wholesale Auction Middlemen'}
          </h3>
          <p className="text-xs text-[#3E5360] mt-1 leading-relaxed">
            {lang === 'hi'
              ? 'किसानों और संग्रहकर्ताओं को सीधे हमारे गुंदबल, पंपोर केंद्र से उचित मौसमी मूल्य मिलता है।'
              : 'Growers and gatherers receive fair seasonal pricing directly from our Gundbal, Pampore hub.'}
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-5">
          <p className="font-mono text-xs font-semibold text-[#A8253A]">
            {lang === 'hi' ? '02 · एकल-मौसम बैच' : '02 · SINGLE-SEASON LOTS'}
          </p>
          <h3 className="text-sm font-semibold text-[#0F1F28] mt-1">
            {lang === 'hi' ? 'फसल-बैच पारदर्शिता' : 'Harvest-Batch Traceability'}
          </h3>
          <p className="text-xs text-[#3E5360] mt-1 leading-relaxed">
            {lang === 'hi'
              ? 'पैकिंग से पहले हर जार को सत्यापित कश्मीर घाटी बागान या लद्दाख संग्रह ऊंचाई से जोड़ा जाता है।'
              : 'Each jar is linked to a verified Kashmir valley orchard or Ladakh collection altitude before bottling.'}
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-5">
          <p className="font-mono text-xs font-semibold text-[#A8253A]">
            {lang === 'hi' ? '03 · पारंपरिक सुखाई' : '03 · TRADITIONAL CURING'}
          </p>
          <h3 className="text-sm font-semibold text-[#0F1F28] mt-1">
            {lang === 'hi' ? 'धीमी छाया व धूप शिल्प' : 'Slow Shade & Solar Craft'}
          </h3>
          <p className="text-xs text-[#3E5360] mt-1 leading-relaxed">
            {lang === 'hi'
              ? 'कोई औद्योगिक भट्ठी या रासायनिक ब्लीचिंग नहीं—कोमल क्रोसिन, पराग और ओमेगा-7 गुण सुरक्षित रहते हैं।'
              : 'No industrial kiln dehydration or chemical bleaching—preserving delicate crocin, pollen, and Omega-7 potency.'}
          </p>
        </div>
      </div>
    </section>
  );
}
