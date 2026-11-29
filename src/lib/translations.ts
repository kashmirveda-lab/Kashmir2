import type { BlogPost, Category, Product } from '../types';

export type Language = 'en' | 'hi';

export interface LocalizedProductContent {
  name: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  usageInstructions: string;
  benefits?: string[];
  weight?: string;
  specifications?: { key: string; value: string }[];
}

export const CATEGORY_HI: Record<string, { name: string; description: string }> = {
  cat_saffron: {
    name: 'कश्मीरी केसर',
    description: 'पाम्पोर की करेवा मिट्टी से हाथ से चुना गया GI-टैग प्राप्त ग्रेड-A1 मोंगरा केसर।',
  },
  cat_shilajit: {
    name: 'हिमालयी शिलाजीत',
    description: 'फुल्विक एसिड और सूक्ष्म खनिजों से भरपूर सूर्य-शुद्ध स्वर्ण-ग्रेड हिमालयी शिलाजीत रेज़िन।',
  },
  cat_honey: {
    name: 'प्राकृतिक शहद',
    description: 'कश्मीर की पहाड़ियों से कच्चा, बिना गर्म किया गया व्हाइट सुलई और जंगली फूलों का शहद।',
  },
  cat_dryfruits: {
    name: 'सूखे मेवे और नट्स',
    description: 'प्राकृतिक तेल से भरपूर कश्मीरी मामरा बादाम, हिम-श्वेत कागज़ी अखरोट और बाग़ी अंजीर।',
  },
  cat_seabuckthorn: {
    name: 'सी बकथॉर्न',
    description: 'लद्दाख के धूप में सुखाए गए जंगली बेरी और कोल्ड-प्रेस्ड ओमेगा-7 अमृत।',
  },
  cat_kahwa: {
    name: 'कश्मीरी कहवा',
    description: 'पाम्पोर केसर, हरी इलायची और दालचीनी से बना पारंपरिक कश्मीरी ग्रीन टी मिश्रण।',
  },
  cat_herbs: {
    name: 'जड़ी-बूटियाँ और वनस्पति',
    description: 'जंगली हिमालयी अश्वगंधा जड़ें और आयुर्वेदिक स्वास्थ्यवर्धक जड़ी-बूटियाँ।',
  },
  cat_oils: {
    name: 'प्राकृतिक तेल',
    description: 'लकड़ी के कोल्हू से निकाला गया कश्मीरी मीठा बादाम तेल, कुमकुमादि और देवदार का तेल।',
  },
};

export const PRODUCT_HI: Record<string, LocalizedProductContent> = {
  prod_mongra_saffron: {
    name: 'पाम्पोर ग्रेड-A1 मोंगरा केसर',
    shortDescription: 'गुंदबल, पाम्पोर में सूर्योदय से पहले हाथ से चुने गए शुद्ध गहरे लाल GI-टैग केसर के रेशे।',
    description:
      'पाम्पोर की खनिज-संपन्न करेवा उपजाऊ मिट्टी में उगाए गए हमारे ग्रेड-A1 मोंगरा केसर में केवल गहरे लाल सिरे (स्टिग्मा) होते हैं, जिनमें पीला भाग नहीं मिला होता। प्रत्येक बैच उच्च क्रोसिन (>240 रंग शक्ति), पिक्रोक्रोसिन और सफ्रानल सुगंध के लिए ISO-3632 प्रमाणित है।',
    ingredients: '100% शुद्ध क्रोकस सैटिवस (ग्रेड-A1 कश्मीरी मोंगरा केसर रेशे)',
    usageInstructions: 'सेवन से पहले 3–4 रेशे गुनगुने दूध, पानी या कहवा में 10 मिनट के लिए भिगोएँ।',
    weight: '2 ग्राम कांच का जार',
    specifications: [
      { key: 'उत्पत्ति स्थान', value: 'गुंदबल, पाम्पोर, जम्मू और कश्मीर' },
      { key: 'प्रमाणन', value: 'GI टैग · ISO 3632 ग्रेड I' },
      { key: 'फसल', value: 'शरद ऋतु की ताज़ा उपज' },
      { key: 'शेल्फ लाइफ', value: '24 महीने' },
    ],
  },
  prod_himalayan_shilajit: {
    name: 'शुद्ध हिमालयी गोल्ड-ग्रेड शिलाजीत रेज़िन',
    shortDescription: 'त्रिफला क्वाथ से शुद्ध किया गया उच्च-पर्वतीय खनिज रेज़िन (>72% फुल्विक एसिड) और पीतल की चम्मच सहित।',
    description:
      'महान हिमालय में 16,000 फीट से अधिक की चट्टानी चोटियों से प्राप्त और पारंपरिक आयुर्वेदिक शोधन विधि (त्रिफला क्वाथ व पहाड़ी झरने के जल) से धीरे-धीरे शुद्ध किया गया। भारी धातुओं के लिए NABL लैब परीक्षित तथा 72% से अधिक फुल्विक एसिड और 84+ प्राकृतिक खनिजों से समृद्ध।',
    ingredients: '100% शुद्ध हिमालयी शिलाजीत खनिज रेज़िन (अस्फाल्टम पंजबियानम)',
    usageInstructions: 'साथ दी गई पीतल की चम्मच से मटर के दाने बराबर (250mg) मात्रा गुनगुने पानी या दूध में दिन में एक बार घोलकर पिएँ।',
    weight: '20 ग्राम स्मोक्ड कांच जार',
    specifications: [
      { key: 'ऊँचाई', value: '16,000+ फीट हिमालयी पर्वत श्रृंखला' },
      { key: 'फुल्विक एसिड', value: '> 72% (लैब प्रमाणित)' },
      { key: 'शोधन विधि', value: 'पारंपरिक अग्नितापी व त्रिफला शोधन' },
      { key: 'सुरक्षा परीक्षण', value: 'NABL भारी धातु परीक्षण प्रमाणित' },
    ],
  },
  prod_white_sulai_honey: {
    name: 'कश्मीरी व्हाइट सुलई कच्चा वन शहद',
    shortDescription: 'कश्मीर की वादियों में खिलने वाले जंगली सुलई फूलों से प्राप्त दुर्लभ मोनो-फ्लोरल कच्चा शहद।',
    description:
      'देर शरद ऋतु में हिमालय की तलहटी में जंगली सुलई (Plectranthus rugosus) फूलों के खिलने पर वर्ष में केवल एक बार निकाला जाता है। बिना गर्म किए और बिना फिल्टर किए, प्राकृतिक पराग एंजाइम, मलाईदार बनावट और ताज़गी भरी सुगंध से भरपूर।',
    ingredients: '100% शुद्ध, बिना गर्म किया गया कश्मीरी व्हाइट सुलई शहद',
    usageInstructions: 'सुबह खाली पेट 1 छोटा चम्मच लें या गुनगुने कश्मीरी कहवा में मिलाकर आनंद लें।',
    weight: '450 ग्राम कांच का जार',
    specifications: [
      { key: 'पुष्प स्रोत', value: 'जंगली सुलई (Plectranthus rugosus)' },
      { key: 'प्रसंस्करण', value: 'कोल्ड एक्सट्रैक्टेड · कच्चा व बिना गर्म किया हुआ' },
      { key: 'शुद्धता जांच', value: 'NMR एवं FSSAI प्रमाणित' },
    ],
  },
  prod_mamra_almonds: {
    name: 'कश्मीरी विरासत मामरा बादाम',
    shortDescription: 'पुलवामा के बाग़ों से प्राप्त बिना पॉलिश किए, उच्च प्राकृतिक तेल वाले देसी मामरा बादाम।',
    description:
      'व्यावसायिक कैलिफोर्निया बादाम के विपरीत, स्वदेशी कश्मीरी मामरा बादाम में लगभग 50% प्राकृतिक बादाम तेल होता है। यह लाजवाब कुरकुरापन, मीठी खुशबू और मस्तिष्क को पोषण देने वाले स्वस्थ वसा प्रदान करता है।',
    ingredients: '100% पारंपरिक कश्मीरी मामरा बादाम गिरी',
    usageInstructions: 'रात भर पानी में 5–7 बादाम भिगोएँ, सुबह छिलका उतारकर गुनगुने केसर दूध के साथ खाएँ।',
    weight: '500 ग्राम पैक',
    specifications: [
      { key: 'बाग़ान क्षेत्र', value: 'पुलवामा और शोपियाँ घाटी' },
      { key: 'प्राकृतिक तेल मात्रा', value: '48% – 52%' },
      { key: 'प्रक्रिया', value: 'बिना ब्लीच व बिना केमिकल पॉलिश' },
    ],
  },
  prod_royal_kahwa: {
    name: 'रॉयल पाम्पोर केसर कश्मीरी कहवा',
    shortDescription: 'मोंगरा केसर, हरी इलायची, दालचीनी और गुलाब की पंखुड़ियों से बनी पारंपरिक ग्रीन टी।',
    description:
      'हाथ से रोल की गई हिमालयी ग्रीन टी की पत्तियों, पाम्पोर के मोंगरा केसर, मालाबार हरी इलायची, सीलोन दालचीनी, कुटे हुए बादाम और धूप में सुखाई गई गुलाब की पंखुड़ियों से तैयार हमारी विशेष गर्माहट देने वाली हर्बल चाय।',
    ingredients: 'हिमालयी ग्रीन टी, पाम्पोर मोंगरा केसर, हरी इलायची, दालचीनी, लौंग, गुलाब की पंखुड़ियाँ, बादाम कतरन',
    usageInstructions: 'प्रति कप उबलते पानी में 1 छोटा चम्मच 3 मिनट उबालें, छानें और व्हाइट सुलई शहद से हल्का मीठा करें।',
    benefits: [
      'पाचन में सहायक: हरी इलायची, दालचीनी और लौंग भोजन के बाद भारीपन और गैस से राहत देते हैं।',
      'रोग-प्रतिरोधक क्षमता और मेटाबॉलिज़्म बढ़ाए: ग्रीन टी एंटीऑक्सीडेंट्स व पाम्पोर केसर शरीर की रक्षा शक्ति बढ़ाते हैं।',
      'सर्दी व थकान से प्राकृतिक गर्माहट: पारंपरिक कश्मीरी मसाले मौसमी जुकाम और ठंड में आराम देते हैं।',
      'तनाव कम करे व मन शांत रखे: प्राकृतिक L-theanine और केसरिया क्रोसिन मानसिक ताज़गी प्रदान करते हैं।',
      'त्वचा में प्राकृतिक निखार: पॉलीफेनॉल एंटीऑक्सीडेंट्स त्वचा को स्वस्थ और चमकदार बनाए रखते हैं।',
    ],
    weight: '100 ग्राम टिन पैक',
    specifications: [
      { key: 'मात्रा', value: 'प्रति 100 ग्राम 45–50 कप' },
      { key: 'कैफीन', value: 'हल्की प्राकृतिक ग्रीन टी' },
      { key: 'स्वाद', value: 'गर्म मसालेदार · केसरिया सुगंध' },
    ],
  },
  prod_kashmiri_kehwa_sugarfree: {
    name: 'कश्मीर आयुर्वेद कश्मीरी कहवा चाय — शुगर फ्री (100 ग्राम टिन)',
    shortDescription: 'पाम्पोर केसर, हरी इलायची, दालचीनी और हिमालयी ग्रीन टी से बना 100% शुगर-फ्री कश्मीरी कहवा कलेक्टर टिन।',
    description:
      'श्रीनगर और पाम्पोर की पारंपरिक समोवर विधि से निर्मित, कश्मीर आयुर्वेद कश्मीरी कहवा चाय (शुगर फ्री · शुद्ध भार 100 ग्राम) हाथ से चुनी हिमालयी ग्रीन टी की पत्तियों को GI-टैग मोंगरा केसर, हरी इलायची, सीलोन दालचीनी, बादाम, लौंग और गुलाब की पंखुड़ियों के साथ मिलाती है — बिना किसी अतिरिक्त चीनी के। सुगंध और ताज़गी बनाए रखने के लिए आकर्षक एयरटाइट कश्मीरी मेटल टिन में पैक।',
    ingredients: 'हिमालयी ग्रीन टी पत्तियाँ, पाम्पोर ग्रेड-A1 मोंगरा केसर, हरी इलायची, सीलोन दालचीनी, लौंग, बादाम कतरन व गुलाब की पंखुड़ियाँ (100% शुगर फ्री)',
    usageInstructions: '150ml गर्म पानी (85–90°C) में 1 छोटा चम्मच (2 ग्राम) कश्मीरी कहवा डालें। 2–3 मिनट उबालकर या भिगोकर छान लें और गरमागरम आनंद लें।',
    benefits: [
      '100% शुगर-फ्री व मधुमेह अनुकूल: बिना किसी चीनी या कृत्रिम मिठास के प्रामाणिक कश्मीरी कहवा का स्वाद।',
      'मेटाबॉलिज़्म व वजन प्रबंधन में सहायक: ग्रीन टी कैटेचिन, दालचीनी और केसर चयापचय व डिटॉक्स को बढ़ावा देते हैं।',
      'पाचन और पेट की सूजन से राहत: इलायची व लौंग भोजन के बाद की भारीपन और अपच को शांत करते हैं।',
      'प्रतिरक्षा और मौसमी गर्माहट: शुद्ध केसर व मसालों के एंटीऑक्सीडेंट्स सर्दी-जुकाम से बचाव में मदद करते हैं।',
      'तनाव व थकान दूर करे: केसर और ग्रीन टी मानसिक एकाग्रता व ताज़गी प्रदान करते हैं।',
      'त्वचा की चमक बढ़ाए: प्राकृतिक पॉलीफेनोल्स कोशिकाओं को ऑक्सीडेटिव तनाव से बचाकर निखार लाते हैं।',
    ],
    weight: '100 ग्राम कलेक्टर टिन',
    specifications: [
      { key: 'शुद्ध भार', value: '100 ग्राम एयरटाइट कलेक्टर मेटल टिन' },
      { key: 'फॉर्मूलेशन', value: '100% शुगर फ्री · बिना अतिरिक्त चीनी' },
      { key: 'मात्रा', value: 'प्रति टिन 45–50 सुगंधित कप' },
      { key: 'उत्पत्ति स्थान', value: 'गुंदबल, पाम्पोर, जम्मू और कश्मीर' },
      { key: 'शेल्फ लाइफ', value: '18 महीने' },
    ],
  },
  prod_kashmiri_kehwa_immunity_duo: {
    name: 'कश्मीरी कहवा चाय (शुगर फ्री) और कच्चा सुलई शहद वेलनेस कॉम्बो',
    shortDescription: '100 ग्राम शुगर-फ्री कश्मीरी कहवा कलेक्टर टिन के साथ 250 ग्राम कच्चा व्हाइट सुलई वन शहद।',
    description:
      'सुबह और शाम की संपूर्ण हिमालयी स्वास्थ्य दिनचर्या। हमारे 100 ग्राम शुगर-फ्री कश्मीरी कहवा टिन के साथ 250 ग्राम शुद्ध, बिना गर्म किया गया व्हाइट सुलई वन शहद प्राप्त करें ताकि आप चाहें तो बिना मीठे के या अपने स्वादानुसार प्राकृतिक शहद के साथ पी सकें।',
    ingredients: 'शुगर-फ्री कश्मीरी कहवा चाय (ग्रीन टी, मोंगरा केसर, इलायची, दालचीनी, गुलाब, बादाम) + 100% शुद्ध कश्मीरी व्हाइट सुलई शहद',
    usageInstructions: '150ml गर्म पानी में 1 छोटा चम्मच कहवा 3 मिनट भिगोएँ, छानें और हल्का गुनगुना होने पर स्वादानुसार आधा चम्मच सुलई शहद मिलाएँ।',
    benefits: [
      'स्वादानुसार प्राकृतिक मिठास: शुगर-फ्री कहवा को सादा पिएँ या कच्चे सुलई शहद के साथ हल्का मीठा करें।',
      'गले और श्वसन तंत्र को आराम: गर्म केसर-इलायची कहवा व कच्चा शहद गले की खराश में तुरंत राहत देते हैं।',
      'पाचन और आंतों का संतुलन: जीवित एंजाइम और मसाले एसिडिटी व भारीपन कम करते हैं।',
      'बिना थकान के संतुलित ऊर्जा: कॉफी जैसी बेचैनी के बिना दिनभर प्राकृतिक स्फूर्ति।',
      'उपहार के लिए उत्तम जोड़ी: प्रीमियम कलेक्टर टिन और कांच के जार का सुंदर सेट।',
    ],
    weight: '100g टिन + 250g शहद जार',
    specifications: [
      { key: 'कॉम्बो सामग्री', value: '100 ग्राम कहवा टिन + 250 ग्राम सुलई शहद जार' },
      { key: 'अतिरिक्त चीनी', value: 'शून्य रिफाइंड शुगर' },
      { key: 'उत्पत्ति स्थान', value: 'पाम्पोर व पुलवामा, जम्मू और कश्मीर' },
    ],
  },
  prod_sea_buckthorn_elixir: {
    name: 'लद्दाख जंगली सी बकथॉर्न पल्प अमृत',
    shortDescription: 'ओमेगा-3, 6, 7, 9 और विटामिन C से भरपूर कोल्ड-प्रेस्ड हिमालयी सुपरफ्रूट जूस।',
    description:
      'लद्दाख की नुब्रा और सुरू घाटियों में 11,000 फीट से ऊपर जंगली झाड़ियों से एकत्रित, यह 100% शुद्ध कोल्ड-प्रेस्ड पल्प त्वचा, पाचन और रोग-प्रतिरोधक क्षमता के लिए दुर्लभ प्लांट ओमेगा-7 फैटी एसिड व विटामिन C से भरपूर है।',
    ingredients: '99.8% कोल्ड-प्रेस्ड जंगली हिमालयी सी बकथॉर्न बेरी पल्प',
    usageInstructions: 'बोतल को अच्छी तरह हिलाएँ। रोज़ सुबह 15ml पल्प को 150ml सामान्य पानी में मिलाकर पिएँ।',
    weight: '300ml एम्बर कांच की बोतल',
    specifications: [
      { key: 'ओमेगा प्रोफ़ाइल', value: 'ओमेगा 3, 6, 7 और 9' },
      { key: 'चीनी', value: 'शून्य अतिरिक्त चीनी (Zero Added Sugar)' },
      { key: 'बोतल', value: 'UV-सुरक्षित एम्बर कांच बोतल' },
    ],
  },
  prod_sea_buckthorn_juice: {
    name: 'कश्मीर आयुर्वेद सी बकथॉर्न जूस (500 ML)',
    shortDescription: '100% शुद्ध कोल्ड-एक्सट्रैक्टेड जंगली लद्दाख सी बकथॉर्न जूस — बिना चीनी, रंग या कृत्रिम स्वाद।',
    description:
      'लेह-लद्दाख की जंगली सी बकथॉर्न बेरी से कोल्ड-एक्सट्रैक्टेड, कश्मीर आयुर्वेद 100% शुद्ध सी बकथॉर्न जूस (500 ML) आपको प्राकृतिक ओमेगा 3, 6, 7, 9 और विटामिन C प्रदान करता है। सुरक्षित कलेक्टर कैनिस्टर में पैक, शून्य अतिरिक्त चीनी, रंग या फ्लेवर के साथ दैनिक ऊर्जा व प्रतिरक्षा के लिए।',
    ingredients: '100% शुद्ध कोल्ड-एक्सट्रैक्टेड जंगली लद्दाख सी बकथॉर्न बेरी — बिना चीनी, रंग या फ्लेवर',
    usageInstructions: 'इस्तेमाल से पहले अच्छी तरह हिलाएँ। रोज़ सुबह खाली पेट एक गिलास पानी में 20–30ml मिलाकर पिएँ। खोलने के बाद फ्रिज में रखें।',
    weight: '500ml बोतल और कैनिस्टर',
    specifications: [
      { key: 'शुद्ध मात्रा', value: '500 ML बोतल + प्रोटेक्टिव कैनिस्टर' },
      { key: 'निर्माण', value: '100% शुद्ध कोल्ड-एक्सट्रैक्टेड जंगली लद्दाख जूस' },
      { key: 'मिलावट रहित', value: 'बिना चीनी · बिना रंग · बिना कृत्रिम स्वाद' },
      { key: 'पोषक तत्व', value: 'प्राकृतिक ओमेगा 3, 6, 7, 9 और विटामिन C' },
    ],
  },
  prod_ladakh_dried_seabuckthorn: {
    name: 'लद्दाख धूप में सुखाए गए जंगली सी बकथॉर्न बेरी',
    shortDescription: 'विटामिन C और ओमेगा-7 से समृद्ध लेह-लद्दाख के साबुत धूप-सुखाए सुनहरे बेरी।',
    description:
      'लेह-लद्दाख की नुब्रा और सिंधु नदी घाटियों में 11,500+ फीट की ऊँचाई पर काँटेदार पर्वतीय झाड़ियों से चुनकर उच्च पर्वतीय धूप में धीरे-धीरे सुखाए गए साबुत बेरी। हर्बल चाय, स्मूदी या कच्चे सुलई शहद के साथ भिगोकर सेवन के लिए उत्तम।',
    ingredients: '100% साबुत धूप में सुखाए गए लद्दाख सी बकथॉर्न बेरी',
    usageInstructions: 'ताज़गी भरी हर्बल चाय के लिए 1 बड़ा चम्मच 5–7 मिनट गर्म पानी में भिगोएँ या स्मूदी में मिलाएँ।',
    weight: '200 ग्राम एम्बर कांच जार',
    specifications: [
      { key: 'उत्पत्ति स्थान', value: 'नुब्रा व सिंधु घाटी, लद्दाख (11,500 फीट)' },
      { key: 'पोषक तत्व', value: 'विटामिन C · ओमेगा 3, 6, 7 व 9' },
      { key: 'प्रसंस्करण', value: 'साबुत सोलर-ड्राइड · बिना चीनी' },
    ],
  },
  prod_ashwagandha_root: {
    name: 'जंगली हिमालयी अश्वगंधा और कैमोमाइल शांत मिश्रण',
    shortDescription: 'धूप में सुखाई गई साबुत पहाड़ी अश्वगंधा जड़ और जंगली कैमोमाइल फूलों का शांत मिश्रण।',
    description:
      'गहरी नींद और शाम के मानसिक तनाव को शांत करने के लिए विशेष रूप से तैयार। विथेनोलाइड्स से भरपूर जंगली हिमालयी अश्वगंधा जड़ों और पहाड़ी कैमोमाइल के फूलों का प्राकृतिक संगम।',
    ingredients: '70% हिमालयी अश्वगंधा जड़, 30% साबुत सूखे कैमोमाइल फूल',
    usageInstructions: 'सोने से पहले 1 छोटा चम्मच गुनगुने दूध या पानी में 5 मिनट उबालकर छान लें।',
    weight: '150 ग्राम पैक',
    specifications: [
      { key: 'एडाप्टोजेन', value: 'पूर्ण-स्पेक्ट्रम साबुत जड़' },
      { key: 'शुद्धता जांच', value: 'कीटनाशक अवशेष से मुक्त' },
    ],
  },
  prod_almond_saffron_oil: {
    name: 'कश्मीरी मीठा बादाम और केसर फेशियल ऑयल',
    shortDescription: 'लकड़ी के कोल्हू से निकाले गए बादाम रोगन में पाम्पोर मोंगरा केसर के 40 रेशों का अर्क।',
    description:
      'पारंपरिक लकड़ी के कोल्हू में कश्मीरी मीठे बादाम को ठंडे दबाव से पीसकर पाम्पोर मोंगरा केसर, खस और चंदन के साथ 21 दिनों तक धूप में पकाया गया पौष्टिक रात्रि सौंदर्य तेल।',
    ingredients: 'कोल्ड-प्रेस्ड कश्मीरी मीठा बादाम तेल, मोंगरा केसर, चंदन, खस जड़, विटामिन E',
    usageInstructions: 'रात को सोने से पहले 3–4 बूँदें हथेलियों में गर्म करें और हल्की नम त्वचा पर लगाएँ।',
    weight: '50ml ड्रॉपर बोतल',
    specifications: [
      { key: 'निष्कर्षण विधि', value: 'लकड़ी का कोल्ड-प्रेस (< 35°C)' },
      { key: 'त्वचा प्रकार', value: 'सभी प्रकार की त्वचा के लिए उपयुक्त' },
      { key: 'शुद्धता', value: 'मिनरल ऑयल और पैराबेन से पूर्णतः मुक्त' },
    ],
  },
  prod_snow_walnuts: {
    name: 'हिम-श्वेत कश्मीरी कागज़ी अखरोट की गिरी',
    shortDescription: 'प्लांट ओमेगा-3 से भरपूर हाथ से तोड़ी गई साबुत सफेद कश्मीरी अखरोट गिरी।',
    description:
      'अनंतनाग और पुलवामा के सदियों पुराने कागज़ी अखरोट के पेड़ों से प्राप्त। कड़वेपन या किसी रासायनिक ब्लीचिंग के बिना साबुत सफेद बटरफ्लाई गिरी को हाथ से अलग किया गया।',
    ingredients: '100% प्राकृतिक कश्मीरी कागज़ी अखरोट गिरी (Juglans regia)',
    usageInstructions: 'मस्तिष्क और हृदय स्वास्थ्य के लिए प्रतिदिन 4–5 गिरी खाएँ या मामरा बादाम के साथ भिगोएँ।',
    weight: '500 ग्राम वैक्यूम पैक',
    specifications: [
      { key: 'ग्रेड', value: 'स्नो-व्हाइट एक्स्ट्रा लाइट गिरी' },
      { key: 'उत्पत्ति स्थान', value: 'अनंतनाग, कश्मीर' },
    ],
  },
  prod_acacia_honey: {
    name: 'कश्मीर घाटी कच्चा बबूल (Acacia) शहद',
    shortDescription: 'हिमालयी रोबिनिया फूलों से प्राप्त क्रिस्टल-साफ, धीमे जमने वाला हल्का पुष्प शहद।',
    description:
      'उच्च हिमालयी कश्मीर की वादियों से एकत्रित हल्का, रेशमी और कम ग्लाइसेमिक वाला प्राकृतिक शहद। सामान्य शहद की तुलना में अधिक समय तक तरल रहता है और हर्बल चाय के साथ बेहतरीन स्वाद देता है।',
    ingredients: '100% शुद्ध, बिना गर्म किया गया कश्मीरी बबूल (Acacia) शहद',
    usageInstructions: 'गुनगुनी हर्बल चाय, नींबू पानी या सुबह के नाश्ते में मिलाएँ।',
    weight: '450 ग्राम कांच का जार',
    specifications: [
      { key: 'उत्पत्ति स्थान', value: 'बडगाम और कुपवाड़ा की वादियाँ' },
      { key: 'नमी स्तर', value: '< 18.5% कच्चा शुद्ध ग्रेड' },
    ],
  },
  prod_kumkumadi_oil: {
    name: 'केसर और देवदार अभ्यंग बॉडी ऑयल',
    shortDescription: 'हिमालयी देवदार और केसर से युक्त पारंपरिक दैनिक मालिश (अभ्यंग) का आयुर्वेदिक तेल।',
    description:
      'दैनिक अभ्यंग मालिश के लिए निर्मित। ठंडे दबाव से निकाले गए तिल व मीठे बादाम के तेल में हिमालयी देवदार, अश्वगंधा जड़ और पाम्पोर केसर का संगम जो वात को शांत कर त्वचा को गहरी नमी देता है।',
    ingredients: 'तिल तेल, मीठा बादाम तेल, हिमालयी देवदार, अश्वगंधा, मोंगरा केसर',
    usageInstructions: 'बोतल को गुनगुने पानी में रखकर हल्का गर्म करें और स्नान से 20 मिनट पहले शरीर पर मालिश करें।',
    weight: '100ml कांच की बोतल',
    specifications: [
      { key: 'दोष संतुलन', value: 'वात-शामक' },
      { key: 'सुगंध', value: 'पहाड़ी देवदार और गर्म केसर' },
    ],
  },
  prod_saffron_ritual_box: {
    name: 'पाम्पोर हार्वेस्ट रिचुअल गिफ्ट बॉक्स',
    shortDescription: '2 ग्राम मोंगरा केसर, 100 ग्राम रॉयल कहवा और 250 ग्राम व्हाइट सुलई शहद का विशेष उपहार सेट।',
    description:
      'पाम्पोर की शरद ऋतु की फसल का उत्सव मनाता एक प्रीमियम उपहार बॉक्स। इसमें ग्रेड-A1 मोंगरा केसर (2g), रॉयल केसर कहवा (100g) और कश्मीरी व्हाइट सुलई कच्चा शहद (250g) आकर्षक लिनेन-फिनिश बॉक्स में शामिल हैं।',
    ingredients: 'मोंगरा केसर (2g), रॉयल केसर कहवा (100g), व्हाइट सुलई शहद (250g)',
    usageInstructions: '1 कप रॉयल कहवा उबालें, 2–3 केसर रेशे डालें और हल्का ठंडा होने पर आधा चम्मच सुलई शहद मिलाएँ।',
    weight: '3-पीस क्यूरेटेड गिफ्ट सेट',
    specifications: [
      { key: 'पैकेजिंग', value: 'प्रीमियम आर्टिसनल गिफ्ट बॉक्स' },
      { key: 'अवसर', value: 'त्योहार एवं कॉर्पोरेट उपहार' },
    ],
  },
};

export const POLICY_TRANSLATIONS = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Information We Collect',
          body: 'Kashmir Ayurveda collects only the contact, shipping, and order details necessary to fulfill your Ayurvedic wellness purchases, generate GST tax invoices, and provide courier tracking updates.',
        },
        {
          heading: 'Payment Security',
          body: 'Online UPI, card, and net-banking transactions are processed through encrypted Razorpay endpoints with server-side signature verification. We never store raw card numbers or CVV codes.',
        },
        {
          heading: 'Data Protection',
          body: 'Customer account records, addresses, and wholesale enquiries are strictly protected and never sold to third-party data brokers.',
        },
      ],
    },
    hi: {
      title: 'गोपनीयता नीति (Privacy Policy)',
      sections: [
        {
          heading: 'हम कौन-सी जानकारी एकत्र करते हैं',
          body: 'कश्मीर आयुर्वेद केवल वही संपर्क, शिपिंग और ऑर्डर विवरण एकत्र करता है जो आपके आयुर्वेदिक उत्पाद पहुँचाने, GST टैक्स इनवॉइस बनाने और कूरियर ट्रैकिंग अपडेट देने के लिए आवश्यक हैं।',
        },
        {
          heading: 'भुगतान सुरक्षा (Payment Security)',
          body: 'ऑनलाइन UPI, कार्ड और नेट-बैंकिंग लेनदेन एन्क्रिप्टेड Razorpay गेटवे के माध्यम से सर्वर-साइड सत्यापन के साथ सुरक्षित रूप से पूरे किए जाते हैं। हम कभी भी कार्ड नंबर या CVV कोड सेव नहीं करते।',
        },
        {
          heading: 'डेटा सुरक्षा और गोपनीयता',
          body: 'ग्राहकों के खाता विवरण, पते और थोक (होलसेल) पूछताछ पूरी तरह सुरक्षित रखे जाते हैं और किसी भी तीसरे पक्ष को बेचे या साझा नहीं किए जाते।',
        },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms & Conditions',
      sections: [
        {
          heading: 'Authenticity & Usage',
          body: 'All saffron, Shilajit, honey, and herbal formulations are natural agricultural and mineral products harvested in Kashmir and the Himalayas. Traditional Ayurvedic usage instructions are provided for general wellness and do not replace medical advice.',
        },
        {
          heading: 'Pricing & GST',
          body: 'All storefront prices are listed in Indian Rupees (INR) inclusive of applicable GST. Valid coupon discounts apply automatically at checkout subject to minimum order thresholds.',
        },
      ],
    },
    hi: {
      title: 'नियम और शर्तें (Terms & Conditions)',
      sections: [
        {
          heading: 'प्रामाणिकता एवं उपयोग निर्देश',
          body: 'सभी केसर, शिलाजीत, शहद और हर्बल उत्पाद कश्मीर व लद्दाख-हिमालय से प्राप्त शुद्ध प्राकृतिक कृषि और खनिज उत्पाद हैं। पारंपरिक आयुर्वेदिक उपयोग विधि सामान्य स्वास्थ्य के लिए दी गई है और यह चिकित्सकीय परामर्श का विकल्प नहीं है।',
        },
        {
          heading: 'मूल्य निर्धारण एवं GST',
          body: 'स्टोर पर दिखाए गए सभी मूल्य भारतीय रुपये (INR) में हैं और इनमें लागू GST शामिल है। वैध कूपन कोड न्यूनतम ऑर्डर सीमा के अनुसार चेकआउट पर स्वतः लागू होते हैं।',
        },
      ],
    },
  },
  shipping: {
    en: {
      title: 'Shipping Policy',
      sections: [
        {
          heading: 'Dispatch from Pampore, Kashmir',
          body: 'Orders placed before 2:00 PM IST are packed in tamper-evident cushioning and dispatched within 24 business hours from Gundbal, Pampore (191103).',
        },
        {
          heading: 'Delivery Timelines & Free Shipping',
          body: 'Orders above ₹1,499 qualify for complimentary Pan-India express delivery. Standard transit takes 1–2 days in Jammu & Kashmir and 3–5 business days across Indian metro and Tier-2 cities.',
        },
      ],
    },
    hi: {
      title: 'शिपिंग नीति (Shipping Policy)',
      sections: [
        {
          heading: 'पाम्पोर, कश्मीर से डिस्पैच',
          body: 'दोपहर 2:00 बजे IST से पहले प्राप्त ऑर्डर सुरक्षित, टैम्पर-प्रूफ पैकेजिंग में गुंदबल, पाम्पोर (191103) से 24 कार्य घंटों के भीतर भेज दिए जाते हैं।',
        },
        {
          heading: 'डिलीवरी समय और मुफ़्त शिपिंग',
          body: '₹1,499 से अधिक के सभी ऑर्डर पर पूरे भारत में मुफ़्त एक्सप्रेस डिलीवरी उपलब्ध है। जम्मू और कश्मीर में डिलीवरी में 1–2 दिन तथा भारत के अन्य प्रमुख शहरों में 3–5 कार्य दिवस लगते हैं।',
        },
      ],
    },
  },
  returnPolicy: {
    en: {
      title: 'Return & Refund Policy',
      sections: [
        {
          heading: '7-Day Unopened & Purity Guarantee',
          body: 'If your parcel arrives damaged, tampered, or you are unsatisfied with batch quality, submit a return request via Track Order or My Account within 7 days of delivery.',
        },
        {
          heading: 'Refund Processing',
          body: 'Approved refunds for prepaid orders are credited to the original UPI/card account within 5–7 business days. COD refunds are processed via verified bank transfer or UPI.',
        },
      ],
    },
    hi: {
      title: 'वापसी और रिफंड नीति (Return & Refund Policy)',
      sections: [
        {
          heading: '7-दिवसीय शुद्धता और सुरक्षित डिलीवरी गारंटी',
          body: 'यदि आपका पार्सल क्षतिग्रस्त या खुली हुई अवस्था में पहुँचता है, या आप बैच की गुणवत्ता से संतुष्ट नहीं हैं, तो डिलीवरी के 7 दिनों के भीतर "ऑर्डर ट्रैक करें" या "मेरा खाता" के माध्यम से वापसी का अनुरोध दर्ज करें।',
        },
        {
          heading: 'रिफंड प्रक्रिया',
          body: 'प्रीपेड ऑर्डर के लिए स्वीकृत रिफंड 5–7 कार्य दिवसों के भीतर मूल UPI/कार्ड खाते में वापस कर दिए जाते हैं। कैश ऑन डिलीवरी (COD) ऑर्डर का रिफंड सत्यापित बैंक खाते या UPI के माध्यम से किया जाता है।',
        },
      ],
    },
  },
};

export const BLOG_HI: Record<string, { title: string; excerpt: string; content: string; author: string }> = {
  blg_01: {
    title: 'पाम्पोर की करेवा मिट्टी से दुनिया का सर्वश्रेष्ठ केसर क्यों उत्पन्न होता है',
    excerpt: 'गुंदबल, पाम्पोर में शरद ऋतु की भोर में केसर की तुड़ाई की कहानी—जहाँ की खनिज-युक्त भूमि बेजोड़ क्रोसिन शक्ति प्रदान करती है।',
    content:
      'हर वर्ष अक्टूबर में जब पुल्वामा की हवा में हल्की ठंडक घुलती है, पाम्पोर के करेवा पठार बैंगनी क्रोकस सैटिवस फूलों से ढक जाते हैं। केसर के कोमल सफ्रानल तेल को बचाने के लिए सूर्योदय से पहले हाथ से फूल तोड़े जाते हैं और केवल तीन गहरे लाल सिरे (मोंगरा) अलग कर धीमी आंच पर सुखाए जाते हैं। कश्मीर आयुर्वेद में हर जार गुंदबल के हमारे किसान सहयोग से सीधे जुड़कर ISO 3632 मानकों पर परखा जाता है।',
    author: 'डॉ. फ़ारूक़ अहमद, वनस्पति प्रमुख',
  },
  blg_02: {
    title: 'घर पर शुद्ध हिमालयी शिलाजीत रेज़िन की पहचान कैसे करें',
    excerpt: 'लौ परीक्षण से लेकर गुनगुने पानी में घुलनशीलता तक—शुद्ध शिलाजीत परखने के चार पारंपरिक आयुर्वेदिक तरीके।',
    content:
      'असली हिमालयी शिलाजीत सदियों तक उच्च पर्वतीय वनस्पतियों के चट्टानों में संपीड़ित होने से बना खनिज तत्व है। शुद्ध रेज़िन हथेली की गर्माहट में हल्का नरम हो जाता है, गुनगुने पानी में बिना किसी रेत या कण के पूरी तरह सुनहरे-लाल रंग में घुल जाता है और आग के संपर्क में आने पर जलता नहीं है। हमेशा NABL भारी धातु लैब परीक्षण और त्रिफला शोधन प्रमाणित उत्पाद ही चुनें।',
    author: 'वैद्य सुनीता रैना',
  },
  blg_03: {
    title: 'सर्दियों में प्रामाणिक कश्मीरी कहवा बनाने की पारंपरिक विधि',
    excerpt: 'मोंगरा केसर, इलायची और कच्चे व्हाइट सुलई शहद के साथ समावर-शैली कश्मीरी कहवा तैयार करने की सरल विधि।',
    content:
      'कश्मीरी कहवा केवल एक पेय नहीं, बल्कि हिमालयी परंपरा की गर्माहट है। झरने के पानी में हरी इलायची और दालचीनी उबालने के बाद ग्रीन टी की पत्तियाँ मिलाएँ। अंत में प्रत्येक कप में कुटे हुए मामरा बादाम, पाम्पोर केसर के तीन रेशे और हल्का ठंडा (50°C से कम) होने पर कच्चा व्हाइट सुलई शहद मिलाएँ।',
    author: 'कश्मीर आयुर्वेद संपादकीय',
  },
};

export const FAQS_I18N = {
  en: [
    {
      q: 'How do I verify the purity of Kashmir Ayurveda Mongra Saffron?',
      a: 'Every batch is harvested in Gundbal, Pampore and tested to ISO-3632 standards. Pure Mongra contains deep crimson stigma tips that release a golden hue slowly over 10–15 minutes in warm water without turning the strands white.',
    },
    {
      q: 'Is your Himalayan Shilajit lab-tested for heavy metals?',
      a: 'Yes. Each Shilajit batch undergoes traditional Triphala Shodhana purification followed by NABL-accredited ICP-MS testing confirming safe heavy-metal thresholds and >72% fulvic acid potency.',
    },
    {
      q: 'How long does shipping take across India?',
      a: 'Orders placed before 2 PM IST are dispatched the same day from Pampore. Delivery takes 1–2 days in Jammu & Kashmir, 2–3 days in Delhi NCR, and 3–5 business days across metro and Tier-2 Indian cities.',
    },
    {
      q: 'Do you offer Cash on Delivery and GST invoices?',
      a: 'Yes. Cash on Delivery is available on serviceable pincodes across India, and every order includes an itemized GST Tax Invoice downloadable from Order Confirmation or My Account.',
    },
  ],
  hi: [
    {
      q: 'मैं कश्मीर आयुर्वेद मोंगरा केसर की शुद्धता की जांच कैसे कर सकता हूँ?',
      a: 'प्रत्येक बैच गुंदबल, पाम्पोर से प्राप्त होकर ISO-3632 मानकों पर परखा जाता है। शुद्ध मोंगरा के रेशे गुनगुने पानी या दूध में 10–15 मिनट में धीरे-धीरे गहरा सुनहरा रंग छोड़ते हैं और रेशे स्वयं सफेद नहीं पड़ते।',
    },
    {
      q: 'क्या आपका हिमालयी शिलाजीत भारी धातुओं के लिए लैब-परीक्षित है?',
      a: 'हाँ। प्रत्येक शिलाजीत बैच का पारंपरिक त्रिफला शोधन के बाद NABL-मान्यता प्राप्त लैब में ICP-MS परीक्षण होता है, जो सुरक्षित स्तर और >72% फुल्विक एसिड की पुष्टि करता है।',
    },
    {
      q: 'भारत भर में डिलीवरी में कितना समय लगता है?',
      a: 'दोपहर 2 बजे IST से पहले दिए गए ऑर्डर उसी दिन पाम्पोर से भेज दिए जाते हैं। जम्मू और कश्मीर में 1–2 दिन, दिल्ली NCR में 2–3 दिन और देश के अन्य शहरों में 3–5 कार्य दिवस लगते हैं।',
    },
    {
      q: 'क्या आप कैश ऑन डिलीवरी (COD) और GST बिल देते हैं?',
      a: 'हाँ। पूरे भारत में सेवा योग्य पिनकोड पर कैश ऑन डिलीवरी उपलब्ध है, और प्रत्येक ऑर्डर के साथ एक विस्तृत GST टैक्स इनवॉइस मिलता है जिसे आप "ऑर्डर पुष्टि" या "मेरा खाता" से डाउनलोड कर सकते हैं।',
    },
  ],
};

export const UI_STRINGS = {
  en: {
    brandKicker: 'Kashmir & Ladakh',
    nav: {
      shopAll: 'Shop All',
      bestSellers: 'Best Sellers',
      ourStory: 'Our Story',
      wholesale: 'Wholesale',
      trackOrder: 'Track Order',
      bag: 'Bag',
      searchPlaceholder: 'Search Kashmiri saffron, Shilajit, raw honey, Mamra almonds...',
      searchBtn: 'Search',
      shopAllMobile: 'Shop All Products',
      ourStoryMobile: 'Our Kashmir Story',
      wholesaleMobile: 'B2B Wholesale',
      adminMobile: 'Admin Dashboard',
    },
    footer: {
      collectionsHeading: 'Collections',
      customerHeading: 'Customer & Trade',
      dispatchHeading: 'Kashmir & Ladakh Dispatch',
      dispatchNote:
        'Receive seasonal Pampore saffron & Leh-Ladakh harvest alerts and Ayurvedic ritual guides.',
      aboutUs: 'About Us',
      journal: 'Ayurveda Journal',
      wholesaleLabel: 'Wholesale & Private Label',
      trackOrder: 'Track Your Order',
      faqs: 'FAQs',
      contactUs: 'Contact Us',
      privacy: 'Privacy Policy',
      terms: 'Terms',
      shipping: 'Shipping Policy',
      returns: 'Returns & Refunds',
      adminConsole: 'Admin Console',
      copyrightNote: 'Sourced in Pampore, Kashmir & Leh-Ladakh.',
      paymentsNote: 'Payments secured via UPI · Cards · NetBanking · Cash on Delivery',
      whatsappConcierge: 'WhatsApp Concierge',
    },
    newsletter: {
      placeholder: 'Enter your email',
      join: 'Join',
      joining: 'Joining...',
      emptyErr: 'Please enter your email address.',
      invalidErr: 'Please enter a valid email address (e.g. name@example.com).',
      successTitle: 'You are on the Pampore Dispatch',
      confirmFor: 'Confirmation registered for',
      anotherEmail: 'Subscribe another email',
    },
    home: {
      heroRating: '4.9/5 Average Rating',
      heroLabTested: 'NABL Heavy-Metal Tested',
      heroFreeShipping: 'Complimentary Shipping ₹1,499+',
      heroOriginKicker: 'Kashmir & Ladakh Origin',
      heroOriginTitle: 'Pampore Karewa Terraces & Leh-Ladakh High Passes',
      shopBestSellers: 'Shop Best Sellers',
      pillars: [
        {
          title: 'ISO-3632 & NABL Lab Tested',
          desc: 'Every batch verified for crocin potency & heavy-metal safety.',
        },
        {
          title: '100% Pure & Unadulterated',
          desc: 'Zero artificial dyes, fillers, refined sugar, or mineral oils.',
        },
        {
          title: 'Kashmir & Ladakh Provenance',
          desc: 'Direct from Pampore crocus farms & 11,500+ ft Ladakh valleys.',
        },
        {
          title: 'Pan-India Express & COD',
          desc: 'Insured dispatch with Cash on Delivery & UPI checkout.',
        },
      ],
      discoveryKicker: 'Kashmir & Ladakh Rituals',
      byConcernHeading: 'Shop by Wellness Concern',
      byCategoryHeading: 'Shop by Category',
      byConcernBtn: 'By Concern',
      allCategoriesBtn: 'All Categories',
      viewAll: 'View All',
      exploreApothecary: 'Explore the Himalayan Apothecary',
      expandAll: 'Expand All Categories',
      formulationsUnit: 'formulations',
      harvestKicker: 'Small-Batch Formulations',
      harvestHeading: 'Curated Harvest Selection',
      shelfBest: 'Best Sellers',
      shelfFeatured: 'Featured',
      shelfNew: 'New Arrivals',
      shelfOffer: 'Combos & Offers',
      exploreComplete: 'Explore Complete Apothecary',
      offerKicker: 'Limited Autumn Harvest Offer',
      offerGiftWrap: 'Gift-Ready Linen Packaging',
      provenanceKicker: 'Kashmir & Ladakh Provenance',
      pamporeLabel: 'Pampore, Kashmir',
      pamporeTitle: 'Karewa Saffron Terraces',
      ladakhLabel: 'Nubra & Leh, Ladakh',
      ladakhTitle: '11,500+ ft Alpine Valleys',
      patronsKicker: 'Verified Patrons',
      patronsHeading: 'Trusted Across Indian Homes',
      patronsRatingPrefix: 'Rated',
      patronsRatingSuffix: 'across verified Himalayan orders',
      dailyRituals: 'Daily Rituals',
      readJournal: 'Read Ayurveda Journal',
      concerns: [
        {
          id: 'vitality',
          concern: 'Strength & Stamina',
          title: 'Daily Vitality & Endurance',
          subtitle: 'Sun-purified Himalayan Shilajit resin (>72% fulvic acid) & wild roots.',
          ctaLabel: 'Shop Shilajit',
        },
        {
          id: 'radiance',
          concern: 'Skin & Glow Rituals',
          title: 'Saffron Radiance & Oils',
          subtitle: 'GI-tagged Mongra saffron & wood-pressed Badam Rogan facial elixirs.',
          ctaLabel: 'Explore Oils & Saffron',
        },
        {
          id: 'immunity',
          concern: 'Immunity & Leh-Ladakh',
          title: 'Ladakh Sea Buckthorn Berries',
          subtitle: 'Wild sun-dried Leh berries & cold-pressed Omega-7 elixirs.',
          ctaLabel: 'Shop Sea Buckthorn',
        },
        {
          id: 'calm',
          concern: 'Calm Mind & Digestion',
          title: 'Evening Kahwa & Herbs',
          subtitle: 'Spiced Pampore saffron green tea, chamomile & restorative adaptogens.',
          ctaLabel: 'Browse Infusions',
        },
      ],
    },
    shop: {
      kicker: 'Kashmir & Ladakh Apothecary',
      titleAll: 'Shop All Formulations',
      subtitleAll:
        'Authentic small-batch Pampore Kashmiri saffron, raw White Sulai honey, 16,000 ft Ladakh Shilajit resin, and wild Leh Sea Buckthorn berries.',
      filterPlaceholder: 'Filter by name or ingredient...',
      allCategories: 'All Categories',
      allCollections: 'All Collections',
      bestSellers: 'Best Sellers',
      featured: 'Featured',
      newArrivals: 'New Arrivals',
      specialOffers: 'Special Offers',
      upTo: 'Up to',
      sortFeatured: 'Sort: Recommended',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortRating: 'Highest Rated',
      sortNewest: 'Newest Harvest',
      noResults: 'No matching formulations found',
      noResultsHint: 'Try clearing your search query or adjusting the price range.',
      resetFilters: 'Reset Filters',
    },
    product: {
      outOfStock: 'Out of Stock',
      bestseller: 'Bestseller',
      newHarvest: 'New Harvest',
      videoBtn: 'Video',
      savePct: 'Save',
      addToBag: 'Add to Bag',
      added: 'Added',
      soldOut: 'Sold Out',
      home: 'Home',
      photos: 'Photos',
      harvestVideo: 'Harvest Video',
      reviews: 'reviews',
      inclusiveTaxes: 'Inclusive of all taxes',
      selectPack: 'Select Pack Size',
      lowStockLeft: 'units remaining in current batch',
      onlyPrefix: 'Only',
      inStockDispatch: 'In Stock · Dispatched within 24 hours from Pampore',
      currentlyOut: 'Currently Out of Stock',
      buyNow: 'Buy Now',
      checkDelivery: 'Check Delivery & Cash on Delivery Availability',
      pincodePlaceholder: 'Enter 6-digit pincode (e.g. 110003)',
      checkBtn: 'Check',
      deliverableTo: 'Deliverable to',
      inDays: 'in',
      unserviceable: 'Currently unserviceable at this pincode.',
      codAvailable: 'Cash on Delivery available',
      prepaidOnly: 'Prepaid only',
      shipping: 'Shipping',
      freeAbove: 'Free above ₹1,499',
      tabDetails: 'Details & Specs',
      tabBenefits: 'Wellness Benefits',
      tabIngredients: 'Ingredients',
      tabUsage: 'Usage Ritual',
      keyBenefitsTitle: 'Key Ayurvedic & Wellness Benefits',
      labTestedPurity: 'Lab Tested Purity',
      originTag: 'Kashmir & Ladakh Origin',
      pairHeading: 'Pair With Your Ritual',
      notFoundTitle: 'Formulation Not Found',
      notFoundBody: 'This product may have been archived or moved.',
      returnShop: 'Return to Shop',
    },
    reviews: {
      kicker: 'Patron Testimonials',
      heading: 'Customer Reviews',
      all: 'All',
      basedOn: 'Based on',
      verifiedReviewSingle: 'verified review',
      verifiedReviewPlural: 'verified reviews',
      beFirst: 'Be the first patron to review',
      noMatchFilter: 'No reviews match this star filter',
      signInHint: 'Sign in to share your experience with aroma, potency, and daily ritual results.',
      selectAllHint: 'Select "All" above to read all customer testimonials.',
      writeReview: 'Write a Review',
      shareExperience: 'Share your wellness experience',
      yourRating: 'Your Rating',
      displayName: 'Display Name',
      headline: 'Review Headline',
      experience: 'Your Experience',
      publishBtn: 'Publish Review',
      publishingBtn: 'Publishing...',
      signInToReview: 'Sign in to submit a verified customer review.',
      signInBtn: 'Sign In to Account',
      verifiedPatron: 'Verified Patron',
    },
    content: {
      aboutKicker: 'Kashmir & Ladakh Heritage',
      contactKicker: 'Get in Touch',
      contactTitle: 'Contact Us',
      contactSubtitle:
        'Have questions about saffron dosage, Shilajit lab reports, or an active order? Reach our team directly in Pampore.',
      harvestCenter: 'Harvest & Dispatch Center',
      phoneLabel: 'Telephone & WhatsApp',
      supportLabel: 'Customer Support',
      fullName: 'Full Name *',
      email: 'Email *',
      phone: 'Phone',
      subject: 'Subject *',
      message: 'Message *',
      sendBtn: 'Send Message',
      sendingBtn: 'Sending...',
      blogKicker: 'Kashmir & Ladakh Journal',
      blogTitle: 'Ayurveda & Harvest Notes',
      backArticles: 'Back to All Articles',
      faqTitle: 'Frequently Asked Questions',
      legalLabel: 'Legal & Compliance',
    },
  },
  hi: {
    brandKicker: 'कश्मीर और लद्दाख',
    nav: {
      shopAll: 'सभी उत्पाद',
      bestSellers: 'सर्वाधिक लोकप्रिय',
      ourStory: 'हमारी कहानी',
      wholesale: 'थोक व्यापार',
      trackOrder: 'ऑर्डर ट्रैक करें',
      bag: 'बैग',
      searchPlaceholder: 'कश्मीरी केसर, शिलाजीत, कच्चा शहद, मामरा बादाम खोजें...',
      searchBtn: 'खोजें',
      shopAllMobile: 'सभी उत्पाद देखें',
      ourStoryMobile: 'हमारी कश्मीर कहानी',
      wholesaleMobile: 'B2B थोक व्यापार',
      adminMobile: 'एडमिन डैशबोर्ड',
    },
    footer: {
      collectionsHeading: 'संग्रह (Collections)',
      customerHeading: 'ग्राहक सेवा एवं व्यापार',
      dispatchHeading: 'कश्मीर एवं लद्दाख सूचना',
      dispatchNote:
        'पाम्पोर केसर व लेह-लद्दाख की नई फसल की जानकारी और आयुर्वेदिक स्वास्थ्य सुझाव प्राप्त करें।',
      aboutUs: 'हमारे बारे में',
      journal: 'आयुर्वेद पत्रिका',
      wholesaleLabel: 'थोक और प्राइवेट लेबल',
      trackOrder: 'ऑर्डर ट्रैक करें',
      faqs: 'सामान्य प्रश्न (FAQs)',
      contactUs: 'संपर्क करें',
      privacy: 'गोपनीयता नीति',
      terms: 'नियम व शर्तें',
      shipping: 'शिपिंग नीति',
      returns: 'वापसी और रिफंड',
      adminConsole: 'एडमिन कंसोल',
      copyrightNote: 'पाम्पोर, कश्मीर और लेह-लद्दाख से सीधे प्राप्त।',
      paymentsNote: 'UPI · कार्ड · नेटबैंकिंग · कैश ऑन डिलीवरी द्वारा सुरक्षित भुगतान',
      whatsappConcierge: 'व्हाट्सएप सहायता',
    },
    newsletter: {
      placeholder: 'अपना ईमेल दर्ज करें',
      join: 'जुड़ें',
      joining: 'जुड़ रहे हैं...',
      emptyErr: 'कृपया अपना ईमेल पता दर्ज करें।',
      invalidErr: 'कृपया सही ईमेल पता दर्ज करें (जैसे name@example.com)।',
      successTitle: 'आप पाम्पोर सूचना सूची से जुड़ गए हैं',
      confirmFor: 'पुष्टिकरण दर्ज:',
      anotherEmail: 'दूसरा ईमेल जोड़ें',
    },
    home: {
      heroRating: '4.9/5 औसत रेटिंग',
      heroLabTested: 'NABL भारी-धातु परीक्षित',
      heroFreeShipping: '₹1,499+ पर मुफ़्त शिपिंग',
      heroOriginKicker: 'कश्मीर और लद्दाख मूल',
      heroOriginTitle: 'पाम्पोर की करेवा पहाड़ियाँ और लेह-लद्दाख के दर्रे',
      shopBestSellers: 'लोकप्रिय उत्पाद देखें',
      pillars: [
        {
          title: 'ISO-3632 व NABL लैब परीक्षित',
          desc: 'क्रोसिन शक्ति और भारी-धातु सुरक्षा के लिए प्रत्येक बैच प्रमाणित।',
        },
        {
          title: '100% शुद्ध एवं मिलावट-रहित',
          desc: 'बिना किसी कृत्रिम रंग, फिलर, रिफाइंड चीनी या मिनरल ऑयल के।',
        },
        {
          title: 'कश्मीर व लद्दाख प्रामाणिकता',
          desc: 'सीधे पाम्पोर केसर खेतों और 11,500+ फीट लद्दाख घाटियों से।',
        },
        {
          title: 'पूरे भारत में एक्सप्रेस व COD',
          desc: 'सुरक्षित डिस्पैच के साथ कैश ऑन डिलीवरी और UPI सुविधा।',
        },
      ],
      discoveryKicker: 'कश्मीर एवं लद्दाख स्वास्थ्य परंपरा',
      byConcernHeading: 'स्वास्थ्य आवश्यकता के अनुसार चुनें',
      byCategoryHeading: 'श्रेणी के अनुसार चुनें',
      byConcernBtn: 'स्वास्थ्य अनुसार',
      allCategoriesBtn: 'सभी श्रेणियाँ',
      viewAll: 'सभी देखें',
      exploreApothecary: 'हिमालयी औषधालय देखें',
      expandAll: 'सभी श्रेणियाँ खोलें',
      formulationsUnit: 'उत्पाद',
      harvestKicker: 'छोटे बैच की शुद्ध उपज',
      harvestHeading: 'चुनिंदा ताज़ा संग्रह',
      shelfBest: 'लोकप्रिय',
      shelfFeatured: 'विशेष',
      shelfNew: 'नया आगमन',
      shelfOffer: 'कॉम्बो और ऑफ़र',
      exploreComplete: 'संपूर्ण संग्रह देखें',
      offerKicker: 'सीमित शरद फसल विशेष ऑफ़र',
      offerGiftWrap: 'उपहार-तैयार लिनेन पैकेजिंग',
      provenanceKicker: 'कश्मीर और लद्दाख की विरासत',
      pamporeLabel: 'पाम्पोर, कश्मीर',
      pamporeTitle: 'करेवा केसर बाग़ान',
      ladakhLabel: 'नुब्रा और लेह, लद्दाख',
      ladakhTitle: '11,500+ फीट अल्पाइन घाटियाँ',
      patronsKicker: 'सत्यापित ग्राहक अनुभव',
      patronsHeading: 'भारतीय परिवारों का भरोसा',
      patronsRatingPrefix: 'सत्यापित हिमालयी ऑर्डर पर रेटिंग:',
      patronsRatingSuffix: '',
      dailyRituals: 'दैनिक स्वास्थ्य दिनचर्या',
      readJournal: 'आयुर्वेद पत्रिका पढ़ें',
      concerns: [
        {
          id: 'vitality',
          concern: 'शक्ति और सहनशक्ति',
          title: 'दैनिक ऊर्जा एवं स्फूर्ति',
          subtitle: 'सूर्य-शुद्ध हिमालयी शिलाजीत रेज़िन (>72% फुल्विक एसिड) और पहाड़ी जड़ें।',
          ctaLabel: 'शिलाजीत देखें',
        },
        {
          id: 'radiance',
          concern: 'त्वचा और निखार',
          title: 'केसर चमक और प्राकृतिक तेल',
          subtitle: 'GI-टैग मोंगरा केसर और लकड़ी के कोल्हू का बादाम रोगन।',
          ctaLabel: 'तेल और केसर देखें',
        },
        {
          id: 'immunity',
          concern: 'प्रतिरक्षा व लेह-लद्दाख',
          title: 'लद्दाख सी बकथॉर्न बेरी',
          subtitle: 'धूप में सुखाए गए जंगली लेह बेरी और कोल्ड-प्रेस्ड ओमेगा-7 अमृत।',
          ctaLabel: 'सी बकथॉर्न देखें',
        },
        {
          id: 'calm',
          concern: 'शांत मन और पाचन',
          title: 'संध्या कहवा व जड़ी-बूटियाँ',
          subtitle: 'पाम्पोर केसर ग्रीन टी, कैमोमाइल और तनाव-निवारक जड़ी-बूटियाँ।',
          ctaLabel: 'कहवा और चाय देखें',
        },
      ],
    },
    shop: {
      kicker: 'कश्मीर एवं लद्दाख औषधालय',
      titleAll: 'सभी आयुर्वेदिक उत्पाद',
      subtitleAll:
        'पाम्पोर का GI-टैग कश्मीरी केसर, कच्चा व्हाइट सुलई शहद, 16,000 फीट ऊँचाई का लद्दाख शिलाजीत और जंगली लेह सी बकथॉर्न बेरी।',
      filterPlaceholder: 'नाम या सामग्री से खोजें...',
      allCategories: 'सभी श्रेणियाँ',
      allCollections: 'सभी संग्रह',
      bestSellers: 'सर्वाधिक लोकप्रिय',
      featured: 'विशेष उत्पाद',
      newArrivals: 'नया आगमन',
      specialOffers: 'विशेष ऑफ़र',
      upTo: 'अधिकतम मूल्य',
      sortFeatured: 'क्रम: अनुशंसित',
      sortPriceAsc: 'मूल्य: कम से अधिक',
      sortPriceDesc: 'मूल्य: अधिक से कम',
      sortRating: 'सर्वोच्च रेटिंग',
      sortNewest: 'नवीनतम उपज',
      noResults: 'कोई मेल खाने वाला उत्पाद नहीं मिला',
      noResultsHint: 'कृपया खोज शब्द साफ करें या मूल्य सीमा बदलकर देखें।',
      resetFilters: 'फ़िल्टर रीसेट करें',
    },
    product: {
      outOfStock: 'स्टॉक समाप्त',
      bestseller: 'लोकप्रिय',
      newHarvest: 'नई उपज',
      videoBtn: 'वीडियो',
      savePct: 'बचत',
      addToBag: 'बैग में जोड़ें',
      added: 'जुड़ गया',
      soldOut: 'स्टॉक नहीं',
      home: 'मुख्य पृष्ठ',
      photos: 'तस्वीरें',
      harvestVideo: 'फ़सल वीडियो',
      reviews: 'समीक्षाएँ',
      inclusiveTaxes: 'सभी करों सहित मूल्य',
      selectPack: 'पैक आकार चुनें',
      lowStockLeft: 'यूनिट वर्तमान बैच में शेष',
      onlyPrefix: 'केवल',
      inStockDispatch: 'स्टॉक में उपलब्ध · पाम्पोर से 24 घंटे में डिस्पैच',
      currentlyOut: 'वर्तमान में स्टॉक उपलब्ध नहीं',
      buyNow: 'अभी खरीदें',
      checkDelivery: 'डिलीवरी और कैश ऑन डिलीवरी उपलब्धता जांचें',
      pincodePlaceholder: '6-अंकों का पिनकोड दर्ज करें (जैसे 110003)',
      checkBtn: 'जांचें',
      deliverableTo: 'डिलीवरी उपलब्ध:',
      inDays: 'लगभग',
      unserviceable: 'फिलहाल इस पिनकोड पर सेवा उपलब्ध नहीं है।',
      codAvailable: 'कैश ऑन डिलीवरी उपलब्ध',
      prepaidOnly: 'केवल प्रीपेड भुगतान',
      shipping: 'शिपिंग शुल्क',
      freeAbove: '₹1,499 से अधिक पर मुफ़्त',
      tabDetails: 'विवरण एवं मानक',
      tabBenefits: 'स्वास्थ्य लाभ',
      tabIngredients: 'मुख्य सामग्री',
      tabUsage: 'सेवन व उपयोग विधि',
      keyBenefitsTitle: 'प्रमुख आयुर्वेदिक एवं स्वास्थ्य लाभ',
      labTestedPurity: 'लैब परीक्षित शुद्धता',
      originTag: 'कश्मीर व लद्दाख उत्पत्ति',
      pairHeading: 'अपनी दिनचर्या के साथ इन्हें आज़माएँ',
      notFoundTitle: 'उत्पाद नहीं मिला',
      notFoundBody: 'संभव है यह उत्पाद हटाया गया हो या स्थानांतरित कर दिया गया हो।',
      returnShop: 'दुकान पर वापस जाएँ',
    },
    reviews: {
      kicker: 'ग्राहक अनुभव',
      heading: 'ग्राहक समीक्षाएँ',
      all: 'सभी',
      basedOn: 'आधारित:',
      verifiedReviewSingle: 'सत्यापित समीक्षा',
      verifiedReviewPlural: 'सत्यापित समीक्षाएँ',
      beFirst: 'इस उत्पाद की समीक्षा करने वाले पहले ग्राहक बनें:',
      noMatchFilter: 'इस स्टार फ़िल्टर से कोई समीक्षा मेल नहीं खाती',
      signInHint: 'सुगंध, शुद्धता और परिणामों का अपना अनुभव साझा करने के लिए लॉगिन करें।',
      selectAllHint: 'सभी ग्राहक समीक्षाएँ देखने के लिए ऊपर "सभी" चुनें।',
      writeReview: 'समीक्षा लिखें',
      shareExperience: 'अपना अनुभव साझा करें',
      yourRating: 'आपकी रेटिंग',
      displayName: 'आपका नाम',
      headline: 'समीक्षा शीर्षक',
      experience: 'आपका अनुभव',
      publishBtn: 'समीक्षा प्रकाशित करें',
      publishingBtn: 'प्रकाशित हो रहा है...',
      signInToReview: 'सत्यापित ग्राहक समीक्षा लिखने के लिए अपने खाते में लॉगिन करें।',
      signInBtn: 'खाते में लॉगिन करें',
      verifiedPatron: 'सत्यापित ग्राहक',
    },
    content: {
      aboutKicker: 'कश्मीर एवं लद्दाख विरासत',
      contactKicker: 'संपर्क करें',
      contactTitle: 'हमसे संपर्क करें',
      contactSubtitle:
        'केसर की मात्रा, शिलाजीत लैब रिपोर्ट या अपने सक्रिय ऑर्डर से जुड़े प्रश्नों के लिए पाम्पोर स्थित हमारी टीम से सीधे संपर्क करें।',
      harvestCenter: 'फसल एवं डिस्पैच केंद्र',
      phoneLabel: 'फोन एवं व्हाट्सएप',
      supportLabel: 'ग्राहक सहायता ईमेल',
      fullName: 'पूरा नाम *',
      email: 'ईमेल *',
      phone: 'फोन नंबर',
      subject: 'विषय *',
      message: 'संदेश *',
      sendBtn: 'संदेश भेजें',
      sendingBtn: 'भेजा जा रहा है...',
      blogKicker: 'कश्मीर एवं लद्दाख पत्रिका',
      blogTitle: 'आयुर्वेद एवं फसल नोट्स',
      backArticles: 'सभी लेखों पर वापस जाएँ',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
      legalLabel: 'कानूनी एवं नीतिगत अनुपालन',
    },
  },
} as const;

export function translateProduct(product: Product, lang: Language): Product {
  if (lang === 'en') return product;
  const hi = PRODUCT_HI[product.id];
  const catHi = product.categoryId ? CATEGORY_HI[product.categoryId] : undefined;
  if (!hi && !catHi) return product;
  return {
    ...product,
    name: hi?.name || product.name,
    shortDescription: hi?.shortDescription || product.shortDescription,
    description: hi?.description || product.description,
    ingredients: hi?.ingredients || product.ingredients,
    usageInstructions: hi?.usageInstructions || product.usageInstructions,
    benefits: hi?.benefits || product.benefits,
    weight: hi?.weight || product.weight,
    categoryName: catHi?.name || product.categoryName,
    specifications: hi?.specifications || product.specifications,
  };
}

export function translateCategory(category: Category, lang: Language): Category {
  if (lang === 'en') return category;
  const hi = CATEGORY_HI[category.id];
  if (!hi) return category;
  return {
    ...category,
    name: hi.name,
    description: hi.description,
  };
}

export function translateBlog(blog: BlogPost, lang: Language): BlogPost {
  if (lang === 'en') return blog;
  const hi = BLOG_HI[blog.id];
  if (!hi) return blog;
  return {
    ...blog,
    title: hi.title,
    excerpt: hi.excerpt,
    content: hi.content,
    author: hi.author,
  };
}
