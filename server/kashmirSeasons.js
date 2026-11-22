// Shared 12-month Kashmir weather/season schedule & Pan-India festival auto-coupon engine.
// Used identically by Express (server.js) and React Vite frontend (src/).

export const KASHMIR_MONTHLY_SEASONS = [
  {
    monthIndex: 0,
    shortLabel: 'Jan',
    shortLabelHi: 'जन',
    monthName: 'January',
    monthNameHi: 'जनवरी',
    seasonName: 'Chillai Kalan · Peak Snowfall',
    seasonNameHi: 'चिल्लई कलां · भारी बर्फबारी',
    weatherBadge: 'Heavy Snowfall & Freezing Frost',
    weatherBadgeHi: 'भारी बर्फबारी और कड़ाके की ठंड',
    weatherType: 'snow',
    temperatureC: '-5°C to 4°C',
    precipitationNote: 'Fresh snow blankets Pampore terraces, Gulmarg & Pahalgam',
    precipitationNoteHi: 'पाम्पोर की पहाड़ियों, गुलमर्ग और पहलगाम में ताज़ा बर्फबारी',
    whatHappensInKashmir:
      'Deep winter snow insulates dormant saffron corms beneath the Karewa soil. Families gather around traditional Kangri braziers sipping steaming Mongra saffron Kahwa, spiced with Mamra almonds and raw White Sulai honey for internal warmth and joint comfort.',
    whatHappensInKashmirHi:
      'गहरी बर्फ की चादर पाम्पोर की करेवा मिट्टी के नीचे केसर के बीजों को सुरक्षित रखती है। कश्मीर में इस समय कांगड़ी की गर्माहट के साथ मोंगरा केसर कहवा, मामरा बादाम और कच्चे व्हाइट सुलई शहद का सेवन शरीर को भीतर से गर्म रखने के लिए किया जाता है।',
    ayurvedicRitualTip:
      'Morning Shilajit resin in warm milk + evening saffron Kahwa supports winter immunity & vitality.',
    ayurvedicRitualTipHi:
      'सुबह गुनगुने दूध में शिलाजीत और शाम को केसर कहवा सर्दियों की प्रतिरोधक क्षमता बढ़ाता है।',
    recommendedCategories: ['himalayan-shilajit', 'kashmiri-saffron', 'kashmiri-kahwa', 'natural-honey'],
    recommendedKeywords: ['shilajit', 'kahwa', 'saffron', 'honey'],
  },
  {
    monthIndex: 1,
    shortLabel: 'Feb',
    shortLabelHi: 'फर',
    monthName: 'February',
    monthNameHi: 'फ़रवरी',
    seasonName: 'Chillai Khurd · Crisp Snow Melt',
    seasonNameHi: 'चिल्लई खुर्द · हल्की बर्फ और सर्दी',
    weatherBadge: 'Late Snowfall & Cold Valley Mist',
    weatherBadgeHi: 'बर्फबारी और सर्द घाटी की धुंध',
    weatherType: 'snow',
    temperatureC: '-1°C to 8°C',
    precipitationNote: 'Intermittent wet snow & cold mountain winds across South Kashmir',
    precipitationNoteHi: 'दक्षिण कश्मीर में रुक-रुक कर बर्फबारी और ठंडी हवाएँ',
    whatHappensInKashmir:
      'As Chillai Kalan transitions into Chillai Khurd, crisp glacial melt feeds alpine streams. Beekeepers tend high-altitude apiaries while dry-fruit growers grade thin-shell Kagzi walnuts and high-oil Mamra almonds harvested before the frost.',
    whatHappensInKashmirHi:
      'चिल्लई खुर्द में हल्की बर्फबारी और सर्द हवाओं के बीच मेवा उत्पादक कश्मीरी कागज़ी अखरोट और तेल से भरपूर मामरा बादाम की ग्रेडिंग करते हैं। ठंड से त्वचा व जोड़ों की रक्षा के लिए बादाम तेल की मालिश की जाती है।',
    ayurvedicRitualTip:
      'Cold-pressed Badam Rogan & sun-dried Ladakh Sea Buckthorn help shield skin and lungs from dry chill.',
    ayurvedicRitualTipHi:
      'कोल्ड-प्रेस्ड बादाम रोगन और लद्दाख सी बकथॉर्न शुष्क ठंड से त्वचा और श्वसन तंत्र की रक्षा करते हैं।',
    recommendedCategories: ['dry-fruits-nuts', 'natural-oils', 'sea-buckthorn', 'himalayan-shilajit'],
    recommendedKeywords: ['almonds', 'walnut', 'oil', 'buckthorn', 'shilajit'],
  },
  {
    monthIndex: 2,
    shortLabel: 'Mar',
    shortLabelHi: 'मार्च',
    monthName: 'March',
    monthNameHi: 'मार्च',
    seasonName: 'Sonth · Badamwari Almond Bloom',
    seasonNameHi: 'सोंथ (बसंत) · बादामवारी फूलों का खिलना',
    weatherBadge: 'Cool Spring Breeze & Orchard Blossom',
    weatherBadgeHi: 'सुहावनी ठंडी हवा और बादाम के फूल',
    weatherType: 'blossom',
    temperatureC: '4°C to 15°C',
    precipitationNote: 'Light spring showers awaken pink almond blossoms in Srinagar & Pulwama',
    precipitationNoteHi: 'श्रीनगर और पुलवामा में हल्की फुहारों से बादाम के गुलाबी फूल खिलते हैं',
    whatHappensInKashmir:
      'Badamwari orchards burst into pink and white almond blossoms, marking the arrival of Kashmir’s spring (Sonth). Growers prune saffron beds and begin pressing aromatic sweet Mamra almond oil in traditional wooden Kolhus.',
    whatHappensInKashmirHi:
      'बादामवारी बाग़ों में गुलाबी और सफ़ेद फूल खिलने के साथ कश्मीर में बसंत (सोंथ) की शुरुआत होती है। किसान केसर की क्यारियों की निराई करते हैं और लकड़ी के कोल्हू में ताज़ा मामरा बादाम तेल निकाला जाता है।',
    ayurvedicRitualTip:
      'Balance seasonal Kapha transition with light wildflower honey, saffron Kahwa & raw greens.',
    ayurvedicRitualTipHi:
      'मौसम बदलाव (कफ संतुलन) के लिए सुबह हल्का गुनगुना सुलई शहद और केसर कहवा लें।',
    recommendedCategories: ['natural-oils', 'dry-fruits-nuts', 'natural-honey', 'kashmiri-kahwa'],
    recommendedKeywords: ['almond', 'oil', 'honey', 'kahwa'],
  },
  {
    monthIndex: 3,
    shortLabel: 'Apr',
    shortLabelHi: 'अप्रै',
    monthName: 'April',
    monthNameHi: 'अप्रैल',
    seasonName: 'Bahaar · Tulip & Forest Nectar',
    seasonNameHi: 'बहार · ट्यूलिप और जंगली फूलों का मौसम',
    weatherBadge: 'Pleasant Sunshine & Spring Showers',
    weatherBadgeHi: 'खुशनुमा धूप और बसंत की फुहारें',
    weatherType: 'blossom',
    temperatureC: '8°C to 20°C',
    precipitationNote: 'Wildflowers cover Zabarwan foothills; bees forage across lush meadows',
    precipitationNoteHi: 'ज़बरवान की पहाड़ियों में जंगली फूल और मधुमक्खियों का पराग संग्रहण',
    whatHappensInKashmir:
      'With Zabarwan tulips in peak bloom, valley bees gather nectar across wild alpine clover and medicinal blossoms. Ladakh’s thawed rivers nurture young Sea Buckthorn buds while Pampore farmers aerate soil for healthy saffron mother corms.',
    whatHappensInKashmirHi:
      'पूरी घाटी ट्यूलिप और जंगली फूलों से महक उठती है। मधुमक्खियाँ हिमालयी फूलों से पराग जुटाती हैं और पाम्पोर के किसान केसर के कंदों को पोषण देने के लिए मिट्टी की देखभाल करते हैं।',
    ayurvedicRitualTip:
      'Refreshing Sea Buckthorn Omega-7 juice & raw acacia honey keep seasonal energy high.',
    ayurvedicRitualTipHi:
      'लद्दाख सी बकथॉर्न जूस और कच्चा शहद बसंत की ताज़गी व दिनभर की ऊर्जा बनाए रखते हैं।',
    recommendedCategories: ['sea-buckthorn', 'natural-honey', 'herbs-botanicals', 'kashmiri-saffron'],
    recommendedKeywords: ['buckthorn', 'honey', 'saffron', 'herb'],
  },
  {
    monthIndex: 4,
    shortLabel: 'May',
    shortLabelHi: 'मई',
    monthName: 'May',
    monthNameHi: 'मई',
    seasonName: 'Early Summer · High-Pass Thaw',
    seasonNameHi: 'ग्रीष्म शुरुआत · ऊँचे दर्रों का खुलना',
    weatherBadge: 'Crisp Mountain Sun & Mild Breezes',
    weatherBadgeHi: 'साफ़ धूप और ठंडी पहाड़ी हवा',
    weatherType: 'meadow',
    temperatureC: '12°C to 24°C',
    precipitationNote: 'Zojila & Leh mountain passes open as high-altitude snow retreats',
    precipitationNoteHi: 'ज़ोजिला और लेह मार्ग खुलने से उच्च पर्वतीय जड़ी-बूटियों का संग्रह शुरू',
    whatHappensInKashmir:
      'Zojila Pass opens to Leh-Ladakh, allowing our wildcrafters to reach 16,000 ft rock faces where raw mineral Shilajit exudes gently under warm May sunlight. First-flush Himalayan green tea leaves are rolled for Kashmiri Kahwa.',
    whatHappensInKashmirHi:
      'ज़ोजिला दर्रा खुलने के साथ हमारे संग्राहक लद्दाख की 16,000 फीट ऊँची चट्टानों से शुद्ध शिलाजीत एकत्र करते हैं और ताज़ी ग्रीन टी की पत्तियों से कश्मीरी कहवा तैयार होता है।',
    ayurvedicRitualTip:
      'Hydrate naturally with Sea Buckthorn pulp & cool saffron water through rising summer warmth.',
    ayurvedicRitualTipHi:
      'बढ़ती गर्मी में ठंडे केसर जल और सी बकथॉर्न अमृत से शरीर को हाइड्रेटेड रखें।',
    recommendedCategories: ['sea-buckthorn', 'himalayan-shilajit', 'kashmiri-saffron', 'herbs-botanicals'],
    recommendedKeywords: ['shilajit', 'buckthorn', 'saffron', 'ashwagandha'],
  },
  {
    monthIndex: 5,
    shortLabel: 'Jun',
    shortLabelHi: 'जून',
    monthName: 'June',
    monthNameHi: 'जून',
    seasonName: 'Retkol · Alpine Pasture Summer',
    seasonNameHi: 'रेतकोल · खुशनुमा ग्रीष्म ऋतु',
    weatherBadge: 'Warm Sunny Days & Cool Nights',
    weatherBadgeHi: 'गर्म धूप वाले दिन और ठंडी रातें',
    weatherType: 'meadow',
    temperatureC: '15°C to 29°C',
    precipitationNote: 'Clear blue skies across Srinagar, Dal Lake & Nubra Valley',
    precipitationNoteHi: 'श्रीनगर, डल झील और नुब्रा घाटी में साफ नीला आसमान',
    whatHappensInKashmir:
      'Saffron corms are carefully lifted, sorted, and rested during warm summer weeks while Triphala decoction purifies high-altitude Shilajit under traditional Agnitapi sunlight ovens. Fresh rose petals are sun-dried for Kahwa blends.',
    whatHappensInKashmirHi:
      'जून की तेज पहाड़ी धूप में त्रिफला क्वाथ से स्वर्ण-ग्रेड शिलाजीत का सूर्य-शोधन किया जाता है, केसर के कंदों की छंटाई होती है और कहवा के लिए गुलाब की पंखुड़ियाँ सुखाई जाती हैं।',
    ayurvedicRitualTip:
      'Small dose of saffron + soaked Mamra almonds cools Pitta and keeps skin radiant.',
    ayurvedicRitualTipHi:
      'भिगोए हुए मामरा बादाम और 2 रेशे केसर गर्मियों में पित्त शांत रखते हैं और त्वचा निखारते हैं।',
    recommendedCategories: ['himalayan-shilajit', 'kashmiri-saffron', 'dry-fruits-nuts', 'sea-buckthorn'],
    recommendedKeywords: ['shilajit', 'almond', 'saffron', 'buckthorn'],
  },
  {
    monthIndex: 6,
    shortLabel: 'Jul',
    shortLabelHi: 'जुला',
    monthName: 'July',
    monthNameHi: 'जुलाई',
    seasonName: 'Wahrat · Highland Vitality',
    seasonNameHi: 'वहरत · हिमालयी जड़ी-बूटी मौसम',
    weatherBadge: 'Summer Mist & Alpine Showers',
    weatherBadgeHi: 'पहाड़ी धुंध और हल्की बरसात',
    weatherType: 'monsoon',
    temperatureC: '18°C to 30°C',
    precipitationNote: 'Warm valley showers nourish wild Ashwagandha roots & meadow herbs',
    precipitationNoteHi: 'घाटी की हल्की बारिश से जंगली अश्वगंधा व औषधीय पौधे लहलहाते हैं',
    whatHappensInKashmir:
      'Kashmir remains far gentler than the Indian plains’ heavy monsoon. Warm valley rains nourish wild medicinal roots, walnut orchards swell on trees, and raw forest bees build comb honey across higher pine ridges.',
    whatHappensInKashmirHi:
      'मैदानी इलाकों की भारी बारिश के विपरीत कश्मीर में सुहावनी फुहारें जंगली जड़ी-बूटियों व अखरोट के बागानों को पोषण देती हैं। ऊँचे चीड़ के जंगलों में शहद का निर्माण होता है।',
    ayurvedicRitualTip:
      'Boost monsoon gut & respiratory defence with raw Sulai honey, ginger-spiced Kahwa & Ashwagandha.',
    ayurvedicRitualTipHi:
      'मानसून में पाचन व रोग प्रतिरोधक क्षमता के लिए कच्चा सुलई शहद और मसालेदार कहवा लें।',
    recommendedCategories: ['natural-honey', 'herbs-botanicals', 'kashmiri-kahwa', 'sea-buckthorn'],
    recommendedKeywords: ['honey', 'ashwagandha', 'kahwa', 'buckthorn'],
  },
  {
    monthIndex: 7,
    shortLabel: 'Aug',
    shortLabelHi: 'अग',
    monthName: 'August',
    monthNameHi: 'अगस्त',
    seasonName: 'Late Wahrat · Orchard Ripening',
    seasonNameHi: 'अखरोट, बादाम और बेरी पकने का समय',
    weatherBadge: 'Balmy Mornings & Breezy Evenings',
    weatherBadgeHi: 'सुहावनी सुबह और शीतल शाम',
    weatherType: 'monsoon',
    temperatureC: '17°C to 29°C',
    precipitationNote: 'Highland berries ripen in Ladakh; saffron soil preparation begins',
    precipitationNoteHi: 'लद्दाख में सी बकथॉर्न बेरी पकती हैं और पाम्पोर में बुवाई की तैयारी',
    whatHappensInKashmir:
      'Pampore’s farmers turn sun-baked Karewa terraces ahead of late-August saffron planting, while Leh-Ladakh’s thorny Sea Buckthorn shrubs glow bright orange with vitamin-rich berries ready for late-summer picking.',
    whatHappensInKashmirHi:
      'पाम्पोर में केसर की बुवाई के लिए करेवा खेत तैयार किए जाते हैं और लेह-लद्दाख की पहाड़ियों पर सुनहरी सी बकथॉर्न बेरी पककर तैयार हो जाती हैं।',
    ayurvedicRitualTip:
      'Antioxidant-rich Sea Buckthorn juice & pure Shilajit replenish micronutrients after humid rains.',
    ayurvedicRitualTipHi:
      'बरसात के बाद शरीर की ऊर्जा व खनिज पूर्ति के लिए सी बकथॉर्न जूस और शिलाजीत उत्तम हैं।',
    recommendedCategories: ['sea-buckthorn', 'kashmiri-saffron', 'himalayan-shilajit', 'herbs-botanicals'],
    recommendedKeywords: ['buckthorn', 'shilajit', 'saffron', 'herb'],
  },
  {
    monthIndex: 8,
    shortLabel: 'Sep',
    shortLabelHi: 'सित',
    monthName: 'September',
    monthNameHi: 'सितंबर',
    seasonName: 'Harud Early · Sulai Nectar & Walnut Harvest',
    seasonNameHi: 'हरद शुरुआत · व्हाइट सुलई फूल व अखरोट फसल',
    weatherBadge: 'Crisp Golden Autumn Days',
    weatherBadgeHi: 'सुनहरी धूप और खुशनुमा शरद हवा',
    weatherType: 'harvest',
    temperatureC: '12°C to 26°C',
    precipitationNote: 'Wild White Sulai (Plectranthus) blooms; Kagzi walnuts are harvested',
    precipitationNoteHi: 'पहाड़ों पर सफेद सुलई फूल खिलते हैं और कागज़ी अखरोट की तुड़ाई होती है',
    whatHappensInKashmir:
      'As autumn (Harud) arrives, rare wild White Sulai bushes bloom briefly across Himalayan slopes—giving Kashmir its famous pearl-white raw honey. Pulwama orchards harvest fresh Kagzi walnuts and Mamra almonds, while saffron bulbs sprout underground.',
    whatHappensInKashmirHi:
      'शरद ऋतु (हरद) के आगमन पर पहाड़ियों में दुर्लभ सफेद सुलई फूल खिलते हैं जिनसे प्रसिद्ध व्हाइट सुलई शहद बनता है। पुलवामा में ताज़ा अखरोट व बादाम उतारे जाते हैं और केसर अंकुरित होता है।',
    ayurvedicRitualTip:
      'Fresh-season White Sulai honey + Kumkumadi or almond oil keeps skin supple as humidity drops.',
    ayurvedicRitualTipHi:
      'शरद की शुष्कता से बचने के लिए ताज़ा व्हाइट सुलई शहद और बादाम/कुमकुमादि तेल अपनाएँ।',
    recommendedCategories: ['natural-honey', 'dry-fruits-nuts', 'natural-oils', 'kashmiri-saffron'],
    recommendedKeywords: ['honey', 'walnut', 'almond', 'oil'],
  },
  {
    monthIndex: 9,
    shortLabel: 'Oct',
    shortLabelHi: 'अक्टू',
    monthName: 'October',
    monthNameHi: 'अक्टूबर',
    seasonName: 'Harud · Pampore Saffron Bloom',
    seasonNameHi: 'हरद · पाम्पोर केसर की शाही फसल',
    weatherBadge: 'Clear Autumn Gold & Chilly Mornings',
    weatherBadgeHi: 'सुनहरी शरद धूप और गुलाबी ठंड',
    weatherType: 'harvest',
    temperatureC: '7°C to 22°C',
    precipitationNote: 'Violet saffron crocus fields carpet Pampore in late October',
    precipitationNoteHi: 'अक्टूबर के अंत में पाम्पोर में बैंगनी केसर फूलों की चादर बिछ जाती है',
    whatHappensInKashmir:
      'Pampore turns violet as Crocus sativus flowers open overnight! Harvesters hand-pick blossoms before dawn to preserve peak crocin and aroma before the sun rises, while Chinar trees glow fiery crimson across the valley.',
    whatHappensInKashmirHi:
      'रात के समय केसर के बैंगनी फूल खिलते हैं और सूरज उगने से पहले किसान हाथ से लाल रेशे चुनते हैं ताकि शुद्ध सुगंध और क्रोसिन सुरक्षित रहे। पूरी घाटी चिनार के लाल पत्तों से सज जाती है।',
    ayurvedicRitualTip:
      'Celebrate fresh autumn harvest with freshly cured Grade-A1 Mongra Saffron & spiced Kahwa.',
    ayurvedicRitualTipHi:
      'ताज़ी फसल के ग्रेड-A1 मोंगरा केसर और मसालेदार कश्मीरी कहवा से बदलते मौसम का स्वागत करें।',
    recommendedCategories: ['kashmiri-saffron', 'kashmiri-kahwa', 'natural-honey', 'dry-fruits-nuts'],
    recommendedKeywords: ['saffron', 'kahwa', 'honey', 'almonds'],
  },
  {
    monthIndex: 10,
    shortLabel: 'Nov',
    shortLabelHi: 'नव',
    monthName: 'November',
    monthNameHi: 'नवंबर',
    seasonName: 'Late Harud · First Peak Snow & Saffron Curing',
    seasonNameHi: 'नवंबर · ऊँची चोटियों पर पहली बर्फ व केसर सुखाना',
    weatherBadge: 'Early Mountain Snow & Brisk Valley Chill',
    weatherBadgeHi: 'पहाड़ों पर बर्फबारी और ठंडी कश्मीरी हवा',
    weatherType: 'snow',
    temperatureC: '2°C to 15°C',
    precipitationNote: 'First snow dusts Gulmarg & Sonamarg peaks; Mongra stigmas are cured',
    precipitationNoteHi: 'गुलमर्ग-सोनमर्ग की चोटियों पर बर्फबारी; ताज़ा मोंगरा केसर तैयार होता है',
    whatHappensInKashmir:
      'Early snowfall dusts Gulmarg and the Pir Panjal peaks while Pampore families gently shade-dry fresh crimson Mongra saffron strands indoors. Honey houses jar freshly spun White Sulai comb honey ahead of deep winter.',
    whatHappensInKashmirHi:
      'गुलमर्ग व पीर पंजाल की चोटियों पर मौसम की पहली बर्फबारी होती है और पाम्पोर में ताज़ा कश्मीरी मोंगरा केसर छांव में सुखाकर कांच के जार में सील किया जाता है। ठंड बढ़ने के साथ व्हाइट सुलई शहद और शिलाजीत की मांग चरम पर होती है।',
    ayurvedicRitualTip:
      'Build deep winter Ojas now: daily gold-grade Shilajit, Mongra saffron milk & Royal Kahwa.',
    ayurvedicRitualTipHi:
      'सर्दियों के लिए शरीर की ऊर्जा (ओजस) बढ़ाएँ: गोल्ड-ग्रेड शिलाजीत, केसर दूध और रॉयल कहवा पिएँ।',
    recommendedCategories: ['kashmiri-saffron', 'himalayan-shilajit', 'kashmiri-kahwa', 'natural-honey'],
    recommendedKeywords: ['saffron', 'shilajit', 'kahwa', 'honey'],
  },
  {
    monthIndex: 11,
    shortLabel: 'Dec',
    shortLabelHi: 'दिस',
    monthName: 'December',
    monthNameHi: 'दिसंबर',
    seasonName: 'Chillai Kalan · Winter Snowfall',
    seasonNameHi: 'चिल्लई कलां · कड़ाके की बर्फबारी',
    weatherBadge: 'Snowfall & Sub-Zero Himalayan Frost',
    weatherBadgeHi: 'बर्फबारी और शून्य से नीचे कश्मीरी ठंड',
    weatherType: 'snow',
    temperatureC: '-4°C to 6°C',
    precipitationNote: 'Chillai Kalan begins Dec 21 with white snow across Kashmir valley',
    precipitationNoteHi: '21 दिसंबर से चिल्लई कलां की शुरुआत और पूरे कश्मीर में सफेद बर्फबारी',
    whatHappensInKashmir:
      'On Dec 21, Kashmir enters Chillai Kalan—its 40-day white winter heart. Snow blankets Pampore’s saffron fields, while warming dry fruits, Mongra saffron, Shilajit resin, and wood-pressed oils nourish households against freezing mountain air.',
    whatHappensInKashmirHi:
      '21 दिसंबर से कश्मीर में 40 दिनों का प्रमुख बर्फीला मौसम (चिल्लई कलां) शुरू होता है। पूरी घाटी बर्फ से ढक जाती है और ठंड से बचाव के लिए मोंगरा केसर, शिलाजीत, बादाम-अखरोट व कहवा का भरपूर उपयोग होता है।',
    ayurvedicRitualTip:
      'Peak winter defence: Warm saffron Kahwa with Mamra almonds & evening Badam oil Abhyanga.',
    ayurvedicRitualTipHi:
      'कड़ाके की ठंड से रक्षा: गर्म केसर कहवा, मामरा बादाम और शाम को बादाम तेल की मालिश।',
    recommendedCategories: ['himalayan-shilajit', 'kashmiri-saffron', 'dry-fruits-nuts', 'natural-oils'],
    recommendedKeywords: ['shilajit', 'saffron', 'almond', 'oil', 'kahwa'],
  },
];

// Multi-year pan-India festival calendar (YYYY-MM-DD in IST calendar dates)
export const INDIA_FESTIVAL_DEFINITIONS = [
  {
    id: 'new_year',
    nameEn: 'New Year Wellness Day',
    nameHi: 'नववर्ष शुभ पर्व',
    codePrefix: 'NEWYEAR',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Begin the year with pure Himalayan vitality from Pampore, Kashmir.',
    greetingHi: 'नए साल की शुरुआत पाम्पोर, कश्मीर के शुद्ध आयुर्वेदिक स्वास्थ्य के साथ करें।',
    datesByYear: { 2025: '2025-01-01', 2026: '2026-01-01', 2027: '2027-01-01', 2028: '2028-01-01' },
  },
  {
    id: 'lohri',
    nameEn: 'Lohri',
    nameHi: 'लोहड़ी',
    codePrefix: 'LOHRI',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Warm Lohri wishes with Kashmiri Mamra almonds, walnuts & saffron Kahwa.',
    greetingHi: 'लोहड़ी की हार्दिक शुभकामनाएँ — कश्मीरी बादाम, अखरोट और केसर कहवा के साथ।',
    datesByYear: { 2025: '2025-01-13', 2026: '2026-01-13', 2027: '2027-01-13', 2028: '2028-01-13' },
  },
  {
    id: 'makar_sankranti',
    nameEn: 'Makar Sankranti & Pongal',
    nameHi: 'मकर संक्रांति और पोंगल',
    codePrefix: 'SANKRANTI',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Makar Sankranti & Pongal! Celebrate winter harvest purity nationwide.',
    greetingHi: 'मकर संक्रांति और पोंगल की शुभकामनाएँ! शुद्ध फसल उत्सव का आनंद लें।',
    datesByYear: { 2025: '2025-01-14', 2026: '2026-01-14', 2027: '2027-01-14', 2028: '2028-01-15' },
  },
  {
    id: 'republic_day',
    nameEn: 'Republic Day of India',
    nameHi: 'गणतंत्र दिवस',
    codePrefix: 'REPUBLIC',
    discountPercent: 15,
    maxDiscount: 550,
    minOrderAmount: 799,
    greetingEn: 'Celebrating India’s heritage botanicals crafted in Pampore, Jammu & Kashmir.',
    greetingHi: 'गणतंत्र दिवस विशेष — भारत के कश्मीरी हिमालयी आयुर्वेद पर खास छूट।',
    datesByYear: { 2025: '2025-01-26', 2026: '2026-01-26', 2027: '2027-01-26', 2028: '2028-01-26' },
  },
  {
    id: 'maha_shivratri',
    nameEn: 'Maha Shivratri & Herath',
    nameHi: 'महाशिवरात्रि और हेरथ',
    codePrefix: 'SHIVRATRI',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Maha Shivratri & Kashmiri Herath! Auspicious dry fruits & saffron rituals.',
    greetingHi: 'महाशिवरात्रि व कश्मीरी हेरथ की शुभकामनाएँ! शुद्ध मेवे और केसर पर विशेष ऑफर।',
    datesByYear: { 2025: '2025-02-26', 2026: '2026-02-15', 2027: '2027-03-06', 2028: '2028-02-23' },
  },
  {
    id: 'holi',
    nameEn: 'Holi Festival of Colours',
    nameHi: 'होली महोत्सव',
    codePrefix: 'HOLI',
    discountPercent: 20,
    maxDiscount: 650,
    minOrderAmount: 799,
    greetingEn: 'Happy Holi! Enjoy royal Pampore saffron Thandai & cold-pressed skin care.',
    greetingHi: 'होली की हार्दिक शुभकामनाएँ! पाम्पोर केसर ठंडाई और बादाम तेल पर 20% तक छूट।',
    datesByYear: { 2025: '2025-03-14', 2026: '2026-03-04', 2027: '2027-03-22', 2028: '2028-03-11' },
  },
  {
    id: 'eid_ul_fitr',
    nameEn: 'Eid-ul-Fitr',
    nameHi: 'ईद-उल-फ़ित्र',
    codePrefix: 'EIDFITR',
    discountPercent: 18,
    maxDiscount: 600,
    minOrderAmount: 799,
    greetingEn: 'Eid Mubarak! Craft festive sheer khurma & royal hospitality with Grade-A1 Saffron.',
    greetingHi: 'ईद मुबारक! ग्रेड-A1 मोंगरा केसर, मामरा बादाम और सुलई शहद पर ईद विशेष छूट।',
    datesByYear: { 2025: '2025-03-31', 2026: '2026-03-20', 2027: '2027-03-10', 2028: '2028-02-27' },
  },
  {
    id: 'ram_navami',
    nameEn: 'Ram Navami',
    nameHi: 'राम नवमी',
    codePrefix: 'RAMNAVAMI',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Warm Ram Navami blessings with pure Himalayan herbs, honey & saffron.',
    greetingHi: 'राम नवमी की पावन शुभकामनाएँ — शुद्ध शहद व केसर संग्रह पर विशेष छूट।',
    datesByYear: { 2025: '2025-04-06', 2026: '2026-03-26', 2027: '2027-04-15', 2028: '2028-04-03' },
  },
  {
    id: 'baisakhi',
    nameEn: 'Baisakhi & Vishu Harvest',
    nameHi: 'बैसाखी और विशु पर्व',
    codePrefix: 'BAISAKHI',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Baisakhi & Vishu! Celebrating India’s spring harvest abundance.',
    greetingHi: 'बैसाखी व विशु की शुभकामनाएँ! ताज़ा हिमालयी उपज पर त्यौहार छूट।',
    datesByYear: { 2025: '2025-04-14', 2026: '2026-04-14', 2027: '2027-04-14', 2028: '2028-04-14' },
  },
  {
    id: 'eid_ul_adha',
    nameEn: 'Eid-ul-Adha',
    nameHi: 'ईद-उल-अज़हा',
    codePrefix: 'EIDADHA',
    discountPercent: 18,
    maxDiscount: 600,
    minOrderAmount: 799,
    greetingEn: 'Eid-ul-Adha Mubarak! Elevate festive feasts with GI-tagged Kashmiri saffron.',
    greetingHi: 'ईद-उल-अज़हा मुबारक! शाही दावत व उपहारों के लिए शुद्ध कश्मीरी केसर और मेवे।',
    datesByYear: { 2025: '2025-06-07', 2026: '2026-05-27', 2027: '2027-05-17', 2028: '2028-05-05' },
  },
  {
    id: 'independence_day',
    nameEn: 'Independence Day',
    nameHi: 'स्वतंत्रता दिवस',
    codePrefix: 'FREEDOM',
    discountPercent: 15,
    maxDiscount: 550,
    minOrderAmount: 799,
    greetingEn: 'Happy Independence Day! Proudly grown & lab-tested in Pampore, India.',
    greetingHi: 'स्वतंत्रता दिवस की शुभकामनाएँ! पाम्पोर, भारत में उत्पादित शुद्ध आयुर्वेदिक उपज।',
    datesByYear: { 2025: '2025-08-15', 2026: '2026-08-15', 2027: '2027-08-15', 2028: '2028-08-15' },
  },
  {
    id: 'onam',
    nameEn: 'Onam Thiruvonam',
    nameHi: 'ओणम महोत्सव',
    codePrefix: 'ONAM',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Onam! Pure Pampore saffron & honey for festive payasam and gifting.',
    greetingHi: 'ओणम की हार्दिक शुभकामनाएँ! पारंपरिक उत्सव व उपहार के लिए शुद्ध केसर।',
    datesByYear: { 2025: '2025-09-05', 2026: '2026-08-26', 2027: '2027-09-12', 2028: '2028-09-01' },
  },
  {
    id: 'raksha_bandhan',
    nameEn: 'Raksha Bandhan',
    nameHi: 'रक्षा बंधन',
    codePrefix: 'RAKHI',
    discountPercent: 15,
    maxDiscount: 550,
    minOrderAmount: 799,
    greetingEn: 'Gift wellness this Raksha Bandhan with Kashmiri Saffron & Dry Fruit hampers.',
    greetingHi: 'रक्षा बंधन की शुभकामनाएँ! अपनों को कश्मीरी केसर और मेवों का शुद्ध उपहार दें।',
    datesByYear: { 2025: '2025-08-09', 2026: '2026-08-28', 2027: '2027-08-17', 2028: '2028-08-05' },
  },
  {
    id: 'janmashtami',
    nameEn: 'Krishna Janmashtami',
    nameHi: 'श्री कृष्ण जन्माष्टमी',
    codePrefix: 'KRISHNA',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Janmashtami! Pure raw White Sulai honey, saffron & dry fruit prasad.',
    greetingHi: 'जन्माष्टमी की शुभकामनाएँ! कच्चे व्हाइट सुलई शहद व केसर पर उत्सव छूट।',
    datesByYear: { 2025: '2025-08-16', 2026: '2026-09-04', 2027: '2027-08-25', 2028: '2028-08-13' },
  },
  {
    id: 'ganesh_chaturthi',
    nameEn: 'Ganesh Chaturthi',
    nameHi: 'गणेश चतुर्थी',
    codePrefix: 'GANESHA',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Ganpati Bappa Morya! Aromatic Mongra saffron & Mamra almonds for festive modaks.',
    greetingHi: 'गणेश चतुर्थी की शुभकामनाएँ! मोदक और पूजा हेतु शुद्ध मोंगरा केसर व बादाम।',
    datesByYear: { 2025: '2025-08-27', 2026: '2026-09-14', 2027: '2027-09-04', 2028: '2028-08-23' },
  },
  {
    id: 'navratri',
    nameEn: 'Sharad Navratri',
    nameHi: 'शारदीय नवरात्रि',
    codePrefix: 'NAVRATRI',
    discountPercent: 15,
    maxDiscount: 550,
    minOrderAmount: 799,
    greetingEn: 'Shubh Navratri! Sattvic Mamra almonds, walnuts, raw honey & pure saffron.',
    greetingHi: 'शुभ नवरात्रि! व्रत व सात्विक ऊर्जा के लिए कश्मीरी मेवे, शहद और केसर।',
    datesByYear: { 2025: '2025-09-22', 2026: '2026-10-11', 2027: '2027-09-30', 2028: '2028-09-19' },
  },
  {
    id: 'dussehra',
    nameEn: 'Dussehra (Vijayadashami)',
    nameHi: 'दशहरा (विजयादशमी)',
    codePrefix: 'DUSSEHRA',
    discountPercent: 18,
    maxDiscount: 600,
    minOrderAmount: 799,
    greetingEn: 'Happy Dussehra! Auspicious Himalayan purity delivered across every state in India.',
    greetingHi: 'विजयादशमी की शुभकामनाएँ! शुद्ध कश्मीरी आयुर्वेद उत्पादों पर उत्सव छूट।',
    datesByYear: { 2025: '2025-10-02', 2026: '2026-10-20', 2027: '2027-10-10', 2028: '2028-09-28' },
  },
  {
    id: 'dhanteras',
    nameEn: 'Dhanteras',
    nameHi: 'धनतेरस',
    codePrefix: 'DHANTERAS',
    discountPercent: 18,
    maxDiscount: 650,
    minOrderAmount: 799,
    greetingEn: 'Shubh Dhanteras! Embrace the wealth of health with Gold-Grade Shilajit & Saffron.',
    greetingHi: 'शुभ धनतेरस! स्वर्ण-ग्रेड शिलाजीत और मोंगरा केसर से उत्तम स्वास्थ्य का स्वागत करें।',
    datesByYear: { 2025: '2025-10-18', 2026: '2026-11-06', 2027: '2027-10-26', 2028: '2028-10-15' },
  },
  {
    id: 'diwali',
    nameEn: 'Diwali (Deepavali)',
    nameHi: 'दीपावली महापर्व',
    codePrefix: 'DIWALI',
    discountPercent: 20,
    maxDiscount: 750,
    minOrderAmount: 799,
    greetingEn: 'Happy Diwali! Light up homes with royal Pampore Saffron & Heritage Gift Boxes.',
    greetingHi: 'शुभ दीपावली! पाम्पोर केसर, शुद्ध शहद व शाही उपहार बॉक्स पर 20% की विशेष छूट।',
    datesByYear: { 2025: '2025-10-20', 2026: '2026-11-08', 2027: '2027-10-29', 2028: '2028-10-17' },
  },
  {
    id: 'chhath_puja',
    nameEn: 'Chhath Puja',
    nameHi: 'छठ महापर्व',
    codePrefix: 'CHHATH',
    discountPercent: 15,
    maxDiscount: 500,
    minOrderAmount: 699,
    greetingEn: 'Happy Chhath Puja! Pure farm-sourced organic botanicals & dry fruits.',
    greetingHi: 'छठ महापर्व की शुभकामनाएँ! शुद्ध प्राकृतिक शहद, मेवे और केसर।',
    datesByYear: { 2025: '2025-10-28', 2026: '2026-11-15', 2027: '2027-11-05', 2028: '2028-10-24' },
  },
  {
    id: 'guru_nanak_jayanti',
    nameEn: 'Guru Nanak Jayanti (Gurpurab)',
    nameHi: 'गुरु नानक जयंती (गुरपुरब)',
    codePrefix: 'GURUPURAB',
    discountPercent: 15,
    maxDiscount: 550,
    minOrderAmount: 699,
    greetingEn: 'Gurpurab celebrations nationwide! Enjoy 15% off pure Kashmiri saffron & Kahwa.',
    greetingHi: 'गुरु नानक जयंती की लख-लख बधाइयाँ! शुद्ध केसर, कहवा व बादाम पर 15% छूट।',
    datesByYear: { 2025: '2025-11-05', 2026: '2026-11-24', 2027: '2027-11-14', 2028: '2028-11-02' },
  },
  {
    id: 'christmas',
    nameEn: 'Christmas Celebration',
    nameHi: 'क्रिसमस उत्सव',
    codePrefix: 'XMAS',
    discountPercent: 15,
    maxDiscount: 600,
    minOrderAmount: 699,
    greetingEn: 'Merry Christmas! Warm winter gifting with Himalayan Shilajit, Kahwa & Saffron.',
    greetingHi: 'क्रिसमस की शुभकामनाएँ! सर्दियों के खास उपहार—शिलाजीत, कहवा और मोंगरा केसर।',
    datesByYear: { 2025: '2025-12-25', 2026: '2026-12-25', 2027: '2027-12-25', 2028: '2028-12-25' },
  },
];

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function toLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}-${m}-${d}`;
}

function parseYmdToUtcDay(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function getKashmirSeasonForMonth(monthIndex) {
  const safe = ((Number(monthIndex) % 12) + 12) % 12;
  return KASHMIR_MONTHLY_SEASONS[safe];
}

export function getCurrentKashmirSeason(date = new Date()) {
  return getKashmirSeasonForMonth(date.getMonth());
}

export function buildFestivalInstance(def, year, ymd) {
  const yy = String(year).slice(-2);
  const code = `${def.codePrefix}${yy}`;
  return {
    id: def.id,
    year,
    date: ymd,
    nameEn: def.nameEn,
    nameHi: def.nameHi,
    code,
    discountPercent: def.discountPercent,
    maxDiscount: def.maxDiscount,
    minOrderAmount: def.minOrderAmount,
    greetingEn: def.greetingEn,
    greetingHi: def.greetingHi,
  };
}

export function getAllFestivalsForYear(year) {
  const list = [];
  for (const def of INDIA_FESTIVAL_DEFINITIONS) {
    const ymd = def.datesByYear[year];
    if (ymd) {
      list.push(buildFestivalInstance(def, year, ymd));
    }
  }
  return list.sort((a, b) => a.date.localeCompare(b.date));
}

export function getActiveFestivalCampaign(date = new Date()) {
  const year = date.getFullYear();
  const todayYmd = toLocalDateString(date);
  const todayDay = parseYmdToUtcDay(todayYmd);

  const candidates = [
    ...getAllFestivalsForYear(year - 1),
    ...getAllFestivalsForYear(year),
    ...getAllFestivalsForYear(year + 1),
  ].map((fest) => {
    const festDay = parseYmdToUtcDay(fest.date);
    // positive diff => fest is diff days in the future; negative => in the past
    const daysUntil = festDay - todayDay;
    return { ...fest, daysUntil };
  });

  // 1. Exact festival today
  const exactToday = candidates.find((c) => c.daysUntil === 0);
  if (exactToday) {
    return {
      status: 'today',
      isExactToday: true,
      festival: exactToday,
    };
  }

  // 2. Festival in active pre/post celebratory window: 7 days before through 1 day after
  const inWindow = candidates
    .filter((c) => c.daysUntil >= -1 && c.daysUntil <= 7)
    .sort((a, b) => Math.abs(a.daysUntil) - Math.abs(b.daysUntil));

  if (inWindow.length > 0) {
    return {
      status: inWindow[0].daysUntil < 0 ? 'ongoing' : 'upcoming',
      isExactToday: false,
      festival: inWindow[0],
    };
  }

  // 3. Fallback: nearest upcoming festival in India + seasonal Kashmir code
  const nextUpcoming = candidates
    .filter((c) => c.daysUntil > 0)
    .sort((a, b) => a.daysUntil - b.daysUntil)[0];

  if (nextUpcoming) {
    return {
      status: 'preview',
      isExactToday: false,
      festival: nextUpcoming,
    };
  }

  return null;
}

/**
 * Validates any auto-generated Pan-India festival code (or PAMPORE10 fallback)
 * Returns null if not a recognized festival code, or a structured validation result.
 */
export function resolveAutoFestivalCoupon(rawCode, subtotal = 0, date = new Date()) {
  const clean = String(rawCode || '').trim().toUpperCase();
  if (!clean) return null;

  const year = date.getFullYear();
  const todayYmd = toLocalDateString(date);
  const todayDay = parseYmdToUtcDay(todayYmd);

  const all = [
    ...getAllFestivalsForYear(year - 1),
    ...getAllFestivalsForYear(year),
    ...getAllFestivalsForYear(year + 1),
  ];

  // Match either generated festival code (e.g. DIWALI26, GURUPURAB26, HOLI26)
  const matchedFestival = all.find((f) => f.code === clean);
  if (matchedFestival) {
    const daysUntil = parseYmdToUtcDay(matchedFestival.date) - todayDay;
    // Active window: exact festival week (-2 to +14 days) or active campaign code
    const active = getActiveFestivalCampaign(date);
    const isActiveCampaign = active?.festival?.code === clean || (daysUntil >= -3 && daysUntil <= 14);

    if (!isActiveCampaign) {
      return {
        found: true,
        valid: false,
        error: `Festival code ${clean} (${matchedFestival.nameEn}) is only active around ${matchedFestival.date}.`,
      };
    }

    const orderSubtotal = Number(subtotal || 0);
    if (orderSubtotal < matchedFestival.minOrderAmount) {
      return {
        found: true,
        valid: false,
        error: `Minimum order value of ₹${matchedFestival.minOrderAmount.toLocaleString('en-IN')} required for ${clean}.`,
      };
    }

    let discountAmount = Math.round((orderSubtotal * matchedFestival.discountPercent) / 100);
    if (matchedFestival.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, matchedFestival.maxDiscount);
    }
    discountAmount = Math.min(discountAmount, orderSubtotal);

    return {
      found: true,
      valid: true,
      discountAmount,
      festival: matchedFestival,
      coupon: {
        id: `fest_${matchedFestival.id}_${matchedFestival.year}`,
        code: matchedFestival.code,
        discountType: 'percent',
        discountValue: matchedFestival.discountPercent,
        minOrderAmount: matchedFestival.minOrderAmount,
        maxDiscount: matchedFestival.maxDiscount,
        usageLimit: 99999,
        usedCount: 0,
        expiresAt: `${matchedFestival.year}-12-31T23:59:59.000Z`,
        isActive: true,
      },
    };
  }

  // Fallback support for core PAMPORE10 heritage code when Express SQLite DB is offline
  if (clean === 'PAMPORE10') {
    const orderSubtotal = Number(subtotal || 0);
    if (orderSubtotal < 499) {
      return {
        found: true,
        valid: false,
        error: 'Minimum order value of ₹499 required for PAMPORE10.',
      };
    }
    const discountAmount = Math.min(orderSubtotal, Math.min(500, Math.round((orderSubtotal * 10) / 100)));
    return {
      found: true,
      valid: true,
      discountAmount,
      festival: null,
      coupon: {
        id: 'cpn_pampore10',
        code: 'PAMPORE10',
        discountType: 'percent',
        discountValue: 10,
        minOrderAmount: 499,
        maxDiscount: 500,
        usageLimit: 10000,
        usedCount: 0,
        expiresAt: '2030-12-31T23:59:59.000Z',
        isActive: true,
      },
    };
  }

  return null;
}

export function getSeasonalContextSnapshot(date = new Date()) {
  const kashmirSeason = getCurrentKashmirSeason(date);
  const festivalCampaign = getActiveFestivalCampaign(date);
  const year = date.getFullYear();
  return {
    dateYmd: toLocalDateString(date),
    monthIndex: date.getMonth(),
    kashmirSeason,
    allMonths: KASHMIR_MONTHLY_SEASONS,
    festivalCampaign,
    yearFestivals: getAllFestivalsForYear(year),
  };
}
