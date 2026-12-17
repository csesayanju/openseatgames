// Write the Bengali and Hindi game pages for search: web/bn/<id>/, web/hi/<id>/ and a list page for each
// language, and link them to the English pages (hreflang) and the sitemap. Bengali rules come from each game's
// Bangla look (bangla.js); the rest of the text is below. Run: node tools/langpages.mjs (stamp.mjs runs it too).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const WEB = path.join(ROOT, 'web'), SITE = 'https://csesayanju.github.io/openseatgames/';
const IDS = ['tidemark', 'fogbound', 'emberdeep', 'kitefall', 'nightfeast', 'glasshouse', 'ironvale', 'steamreach', 'loomhall', 'footlight', 'glimpse'];

/* ---------- the words ---------- */
const BN = {
  tidemark: { desc: 'নদীর হাট: বন্ধুদের সঙ্গে বা বটের বিরুদ্ধে অনলাইনে খেলার বেচাকেনার খেলা। নৌকা থেকে মাল কেনো, দর বুঝে বেচো। ২–৪ জন, বিনা পয়সায়।', intro: 'ভোরের নদীর হাটে নৌকা ভিড়েছে চাল, আম, মাছ, চা আর রেশম নিয়ে। সস্তায় কেনো, দর চড়লে বেচো, আর ফরমাশ মিটিয়ে টাকা ঘরে তোলো। যে মাল তুমি বেচবে তার দর নামবে, তাই অন্যদের আগে বেচতে হবে।' },
  fogbound: { desc: 'সুন্দরবন: কুয়াশায় লুকিয়ে থাকা চোরাকারবারি বনাম পাহারাদার দল। অনলাইনে বন্ধুদের সঙ্গে বা বটের সঙ্গে খেলো, ২–৫ জন, বিনা পয়সায়।', intro: 'একজন চোরাকারবারি, কুয়াশার আড়ালে নৌকা বাইছে; বাকিরা পাহারাদারের নৌকায়। ভোরের আগে চারটে মাল খালাস করতে পারলে চোরাকারবারির জিত, আর তার আগে ধরে ফেলতে পারলে পাহারাদারদের।' },
  emberdeep: { desc: 'রানিগঞ্জ: খনিতে যত গভীরে, তত দামি রত্ন, কিন্তু চারটে ফাটলেই সুড়ঙ্গ ধসে পড়ে। ঝুঁকির খেলা, ২–৫ জন, অনলাইনে বিনা পয়সায়।', intro: 'কয়লাখনির অন্ধকারে একটা একটা করে তাস উল্টে রত্ন খোঁড়ো। ঠিক সময়ে গাড়ি নিয়ে উঠে এলে রত্ন তোমার, দেরি করলে ধসে সব যাবে। লণ্ঠন জ্বেলে পরের তাসটা উঁকি দিয়ে দেখে নিতে পারো।' },
  kitefall: { desc: 'ভোকাট্টা: ঘুড়ি উৎসবের তাসের খেলা। গোপনে ডাক দাও কটা দান জিতবে, তারপর ঠিক ততগুলোই জেতো। ২–৪ জন, অনলাইনে বিনা পয়সায়।', intro: 'বিশ্বকর্মা পুজোর আকাশে ঘুড়ির লড়াই, আর হাতে তাস। প্রতি দফায় গোপনে ডাক দাও কটা প্যাঁচ জিতবে; ঠিক ততগুলো জিতলে বেশি পয়েন্ট। হাওয়া যে রঙের দিকে, সেই রঙ সবার ওপরে।' },
  nightfeast: { desc: 'খাই খাই: রাতের খাবারের বাজারে থালা সাজানোর তাসের খেলা। এক রান্নার ভোজ না নানা স্বাদের থালা? ২–৫ জন, অনলাইনে বিনা পয়সায়।', intro: 'লণ্ঠনের আলোয় রাতের বাজার। হাতে খাবার তোলো, তারপর থালা সাজিয়ে পরিবেশন করো: হয় একই রান্নার পুরো ভোজ, নয়তো নানা পদের মিশেল। দেরি করলে খাবার ঠান্ডা হয়ে বাজার থেকে চলে যায়।' },
  glasshouse: { desc: 'বাগানবাড়ি: রোদ, বৃষ্টি, মাটি, হাওয়া আর জ্যোৎস্না জমিয়ে গাছ লাগাও, অতিথি ডাকো। ২–৪ জনের অনলাইন বোর্ড গেম, বিনা পয়সায়।', intro: 'নিজের কাচঘরে গাছ লাগাও। প্রতিটা গাছ পরেরটা সস্তা করে দেয়, তাই বাগান যত বাড়ে তত তাড়াতাড়ি আরও বাড়ে। অতিথিরা ঠিক গাছ দেখলে বেড়াতে আসেন আর পাপড়ি দিয়ে যান; ১৫ পাপড়িতে মরশুম শেষ।' },
  ironvale: { desc: 'চিমনির দেশ: নদী-উপত্যকায় কল, খনি আর কারখানা বসাও, খাল আর রেলে শহর জোড়ো। কৌশলের খেলা, ২–৪ জন, অনলাইনে বিনা পয়সায়।', intro: 'দুই যুগের গল্প: আগে খালের যুগ, পরে রেলের। কল আর খনি বসাও, কয়লা আর লোহা জোগাও, বন্দরে মাল বেচো। প্রতিটা যুগের শেষে পথ আর কারখানার হিসেবে নম্বর।' },
  steamreach: { desc: 'কু ঝিক ঝিক: পাহাড় পেরিয়ে রেললাইন পাতো, শহরে মাল পৌঁছে দাও, অন্যরা তোমার লাইনে চড়লেও আয়। ২–৪ জন, অনলাইনে বিনা পয়সায়।', intro: 'রেলকোম্পানির খেলা। লাইন পাতো, যে শহরে যে মাল দরকার সেখানে পৌঁছে দাও। যতবার কেউ তোমার লাইন দিয়ে মাল নেয়, তোমার আয় বাড়ে। টাকা কম পড়লে শেয়ার বেচো, তবে শেষে প্রতিটা শেয়ারে নম্বর কাটা যায়।',
    rules: ['প্রতি দফায় আগে <b>লাইন পাতো</b>: দুটো শহরের মাঝে রেলপথ, খরচ জমি বুঝে।', 'তারপর <b>মাল টানো</b>: কোনো শহরের মাল যে শহরে চাই সেখানে নিয়ে যাও। যত বেশি জোড়া পথ পেরোয়, তত বেশি আয়।', 'অন্যের লাইন দিয়ে মাল গেলে সেই লাইনের মালিকেরও আয় বাড়ে।', 'টাকা ফুরোলে <b>শেয়ার বেচো</b>; শেষে প্রতিটা শেয়ারে নম্বর কাটা যায়।', 'শেষ দফার পরে আয় আর পাতা লাইনের হিসেবে যার নম্বর সবচেয়ে বেশি, সে জেতে।'] },
  loomhall: { desc: 'তাঁতঘর: চরকা থেকে সুতোর টালি বেছে নিজের ৪×৪ কাপড় বোনো। নকশা মেলাও, রঙ সাজাও। ২–৪ জন, অনলাইনে বিনা পয়সায়।', intro: 'ঘুরন্ত চরকা থেকে সুতোর টালি বেছে নাও আর নিজের তাঁতে বসাও। এক রঙের সারি, চার নকশার সারি, আর রেশমের সুতো বাড়তি নম্বর দেয়। ঠিক টালিটা অন্য কেউ নিয়ে নেওয়ার আগে নিতে হবে।' },
  footlight: { desc: 'যাত্রাদল: শহরে শহরে যাত্রাপালা নিয়ে ঘোরো। অভিনেতা, বাজনদার আর নাচিয়ে জোগাড় করে ঠিক শহরে ঠিক পালা নামাও। ২–৪ জন, অনলাইনে বিনা পয়সায়।', intro: 'নিজের যাত্রাদল নিয়ে গ্রামে গ্রামে ঘোরো। হাতের তাস দিয়ে শিল্পী জোগাড় করো, দলে নতুন লোক নাও, আর যে শহরে যে পালা চাইছে সেখানে গিয়ে মঞ্চে তোলো। খ্যাতি ৩০ ছুঁলেই উৎসবের শেষ দফা।' },
  glimpse: { desc: 'নিলামঘর: তালা-দেওয়া তোরঙ্গের নিলাম, লুকোনো ডাক আর ধাপ্পার খেলা। প্রতি তোরঙ্গে সবাই আলাদা কোণে উঁকি দিয়েছে। ৩–৬ জন, অনলাইনে বিনা পয়সায়।', intro: 'রাসেল স্ট্রিটের রবিবারের নিলামে তালা-দেওয়া তোরঙ্গ ওঠে। প্রতিটা তোরঙ্গের একটা জিনিসে তুমি উঁকি দিয়েছ, বাকিরা দেখেছে অন্য জিনিস। সবাই একসঙ্গে লুকিয়ে ডাকে, আর প্রতিটা ডাকে ফাঁস হয় কে কী দেখেছে।',
    rules: ['সবাই শুরু করে 20 টাকা নিয়ে। শেষে পয়েন্ট = হাতে থাকা টাকা + কেনা জিনিসের দাম + সেটের বোনাস।', 'প্রতিটা তোরঙ্গে 4টে জিনিস; প্রতিটায় তুমি একটা জিনিসে উঁকি দিয়েছ, সেটা শুধু তুমিই দেখো।', '<b>প্রথম ডাক:</b> সবাই একসঙ্গে লুকিয়ে ডাকে, তারপর সবার ডাক একসঙ্গে দেখানো হয়।', '<b>শেষ ডাক:</b> আবার ডাকো, নিজের প্রথম ডাকের কম নয়। সবচেয়ে বড় শেষ ডাক তোরঙ্গ পায়।', '<b>দালালি:</b> একা সবচেয়ে বড় প্রথম ডাক যার, তোরঙ্গ অন্য কেউ কিনলে সে 1 টাকা পায়।', 'ঘড়ি, ঝাড়বাতি আর রেকর্ড জমালে সেটের বোনাস; অপয়া আয়নায় লোকসান।'] },
};
const HI = {
  tidemark: { desc: 'कोच्चि बाज़ार: दोस्तों या बॉट्स के साथ ऑनलाइन खरीद-बिक्री का खेल। नावों से माल ख़रीदो, भाव देखकर बेचो। 2–4 खिलाड़ी, मुफ़्त।', intro: 'सुबह-सुबह नदी के बाज़ार में नावें चावल, आम, मछली, चाय और रेशम लेकर आती हैं। सस्ते में ख़रीदो, भाव चढ़े तो बेचो, और ऑर्डर पूरे करके पैसे कमाओ। जो माल तुम बेचोगे उसका भाव गिरेगा, इसलिए दूसरों से पहले बेचना होगा।',
    rules: ['अपनी बारी में एक काम करो: नाव से माल <b>ख़रीदो</b>, माल <b>बेचो</b>, <b>ऑर्डर पूरा</b> करो, या घाट पर <b>मज़दूरी</b> करके सिक्के लो।', 'जो माल बेचते हो उसका भाव गिरता है, और बाकी माल का भाव चढ़ता है।', 'हर दौर की शुरुआत में बाज़ार की ख़बर कुछ भाव बदल देती है; अगली ख़बर सबको पहले से दिखती है।', 'खेल ख़त्म होने पर जिसके पास सबसे ज़्यादा सिक्के, वही जीतता है।'] },
  fogbound: { desc: 'अंडमान: कोहरे में छिपा एक तस्कर बनाम गश्ती दल। दोस्तों या बॉट्स के साथ ऑनलाइन खेलो, 2–5 खिलाड़ी, मुफ़्त।', intro: 'एक खिलाड़ी तस्कर है जो कोहरे में छिपकर नाव चलाता है; बाकी सब गश्ती नावों पर हैं। सुबह होने से पहले चार माल उतार दे तो तस्कर जीतता है, उससे पहले पकड़ लो तो गश्ती दल।',
    rules: ['तस्कर की जगह किसी को नहीं दिखती; सिर्फ़ कुछ सुराग़ मिलते हैं कि वह कहाँ हो सकता है।', 'गश्ती दल मिलकर चालें चलता है और रास्ते घेरता है।', 'तस्कर बंदरगाहों पर माल उतारता है; चार माल उतरते ही उसकी जीत।', 'गश्ती नाव तस्कर की जगह पर पहुँच जाए तो गश्ती दल जीतता है।'] },
  emberdeep: { desc: 'गोलकुंडा: खदान में जितना गहरा, उतने क़ीमती रत्न, पर चार दरारें और सुरंग धँस जाती है। जोखिम का खेल, 2–5 खिलाड़ी, ऑनलाइन मुफ़्त।', intro: 'अँधेरी खदान में एक-एक पत्ता पलटकर रत्न खोदो। सही समय पर गाड़ी लेकर बाहर आ गए तो रत्न तुम्हारे, देर की तो धँसाव में सब गया। लालटेन जलाकर अगला पत्ता झाँककर देख सकते हो।',
    rules: ['अपनी बारी में <b>खोदो</b> (एक पत्ता पलटो) या <b>बाहर निकलो</b> और गाड़ी के रत्न जमा करो।', 'जितना गहरा खोदोगे, रत्न उतने चमकीले होते हैं।', 'चौथी दरार आते ही सुरंग धँसती है और गाड़ी के रत्न चले जाते हैं।', 'सबसे पहले 60 जमा करने वाला जीतता है।'] },
  kitefall: { desc: 'पतंगबाज़ी: पतंग उत्सव का ताश का खेल। चुपके से बोली लगाओ कि कितने हाथ जीतोगे, फिर ठीक उतने ही जीतो। 2–4 खिलाड़ी, ऑनलाइन मुफ़्त।', intro: 'मकर संक्रांति का आसमान, पेंच लड़ाती पतंगें, और हाथ में ताश। हर दौर में चुपके से बताओ कि कितने हाथ (trick) जीतोगे; ठीक उतने जीते तो ज़्यादा अंक। हवा जिस रंग की ओर है, वह रंग सबसे ऊपर।',
    rules: ['हर दौर में पत्ते बँटते हैं और सब चुपके से अपनी बोली लगाते हैं।', 'हर हाथ में पहले खिलाड़ी का रंग मानना ज़रूरी है, अगर तुम्हारे पास हो।', 'हवा वाला रंग बाकी सब रंगों को काटता है।', 'बोली ठीक बैठी तो बोनस अंक; सारे दौर के बाद सबसे ज़्यादा अंक वाला जीतता है।'] },
  nightfeast: { desc: 'खाऊ गली: रात के खाने के बाज़ार में थालियाँ सजाने का ताश का खेल। एक ही खाने की दावत या कई स्वादों की थाली? 2–5 खिलाड़ी, मुफ़्त।', intro: 'लालटेनों की रोशनी में रात का बाज़ार। हाथ में खाना उठाओ, फिर थाली सजाकर परोसो: या तो एक ही रसोई की पूरी दावत, या कई पकवानों की मिली-जुली थाली। देर की तो खाना ठंडा होकर बाज़ार से चला जाता है।',
    rules: ['अपनी बारी में बाज़ार से पत्ते <b>उठाओ</b> या थाली <b>परोसो</b>।', 'एक ही रसोई के पकवान मिलाकर दावत, या अलग-अलग पकवानों की थाली परोसो।', 'बाज़ार में देर तक पड़ा खाना ठंडा होकर हट जाता है।', 'बाज़ार बंद होने पर सबसे ज़्यादा अंक वाला जीतता है।'] },
  glasshouse: { desc: 'लालबाग: धूप, बारिश, मिट्टी, हवा और चाँदनी जमा करके पौधे लगाओ, मेहमान बुलाओ। 2–4 खिलाड़ियों का ऑनलाइन बोर्ड गेम, मुफ़्त।', intro: 'अपने काँच-घर में पौधे लगाओ। हर पौधा अगले को सस्ता कर देता है, इसलिए बाग़ जितना बढ़ता है उतनी तेज़ी से और बढ़ता है। सही पौधे देखकर मेहमान आते हैं और फूल दे जाते हैं; 15 फूल पर मौसम ख़त्म।',
    rules: ['अपनी बारी में तत्व <b>लो</b> (तीन अलग या एक जैसे दो), पौधा <b>लगाओ</b>, या कलम <b>रखो</b> और एक शहद लो।', 'हर लगाया पौधा आगे के पौधों पर हमेशा की छूट देता है।', 'जिसके बाग़ में मेहमान की माँग के पौधे हों, मेहमान उसके यहाँ आता है (+3 फूल)।', 'किसी के 15 फूल होते ही वह दौर पूरा होता है; सबसे ज़्यादा फूल वाला जीतता है।'] },
  ironvale: { desc: 'कारख़ाना: नदी-घाटी में मिल, खदान और कारख़ाने लगाओ, नहर और रेल से शहर जोड़ो। रणनीति का खेल, 2–4 खिलाड़ी, ऑनलाइन मुफ़्त।', intro: 'दो युगों की कहानी: पहले नहरों का युग, फिर रेल का। मिल और खदानें लगाओ, कोयला और लोहा पहुँचाओ, बंदरगाह पर माल बेचो। हर युग के अंत में रास्तों और कारख़ानों के हिसाब से अंक।',
    rules: ['अपनी बारी में दो काम करो: कारख़ाना <b>बनाओ</b>, रास्ता <b>जोड़ो</b>, माल <b>बेचो</b> या <b>क़र्ज़</b> लो।', 'कारख़ाने कोयला और लोहा माँगते हैं; जुड़े रास्तों से वे पहुँचते हैं।', 'पहले युग में नहरें, दूसरे में रेल; युग बदलने पर नहरें हट जाती हैं।', 'दोनों युगों के बाद सबसे ज़्यादा अंक वाला जीतता है।'] },
  steamreach: { desc: 'रेलगाड़ी: पहाड़ों के पार रेल की पटरी बिछाओ, शहरों तक माल पहुँचाओ, दूसरे तुम्हारी पटरी चलें तो भी कमाई। 2–4 खिलाड़ी, मुफ़्त।', intro: 'रेल कंपनी का खेल। पटरी बिछाओ, जिस शहर को जो माल चाहिए वहाँ पहुँचाओ। जितनी बार कोई तुम्हारी पटरी से माल ले जाता है, तुम्हारी आमदनी बढ़ती है। पैसे कम पड़ें तो शेयर बेचो, पर अंत में हर शेयर पर अंक कटते हैं।',
    rules: ['हर दौर में पहले <b>पटरी बिछाओ</b>: दो शहरों के बीच, ज़मीन के हिसाब से ख़र्च।', 'फिर <b>माल ढोओ</b>: जहाँ जिस माल की माँग है वहाँ ले जाओ; जितने ज़्यादा जोड़, उतनी आमदनी।', 'दूसरे की पटरी से माल जाए तो उस पटरी के मालिक की भी आमदनी बढ़ती है।', 'आख़िरी दौर के बाद आमदनी और पटरी के हिसाब से सबसे ज़्यादा अंक वाला जीतता है।'] },
  loomhall: { desc: 'बनारसी: चरखे से धागे की टाइलें चुनकर अपना 4×4 कपड़ा बुनो। डिज़ाइन मिलाओ, रंग सजाओ। 2–4 खिलाड़ी, ऑनलाइन मुफ़्त।', intro: 'घूमते चरखे से धागे की टाइलें चुनो और अपने करघे पर लगाओ। एक रंग की कतारें, चार नमूनों की कतारें और रेशम के धागे अतिरिक्त अंक देते हैं। सही टाइल दूसरों से पहले उठानी होगी।',
    rules: ['अपनी बारी में चरखे के एक हिस्से से एक रंग की सारी टाइलें उठाओ।', 'उन्हें अपने 4×4 करघे की ख़ाली जगहों पर लगाओ।', 'एक रंग की पूरी कतार, चारों नमूनों वाली कतार और रेशम से अंक मिलते हैं।', 'सबका करघा भरने पर सबसे ज़्यादा अंक वाला जीतता है।'] },
  footlight: { desc: 'नाटक कंपनी: शहर-शहर नाटक मंडली लेकर घूमो। कलाकार, साज़िंदे और नर्तक जुटाकर सही शहर में सही नाटक करो। 2–4 खिलाड़ी, मुफ़्त।', intro: 'अपनी नाटक मंडली लेकर क़स्बों में घूमो। हाथ के पत्तों से कलाकार जुटाओ, मंडली में नए लोग लो, और जिस शहर में जिस नाटक की माँग है वहाँ जाकर मंच पर उतारो। 30 शोहरत होते ही उत्सव का आख़िरी दौर।',
    rules: ['अपनी बारी में हाथ के सारे पत्ते खेलो: उनसे सिक्के, हुनर और चालें मिलती हैं।', 'सिक्कों से बाज़ार से नए कलाकार ख़रीदो; वे आगे तुम्हारी गड्डी में आते हैं।', 'जिस शहर में जो नाटक लगा है, उसके हुनर जुटा लो तो नाटक मंच पर उतारो और शोहरत पाओ।', 'किसी की शोहरत 30 होते ही वह दौर पूरा होता है; सबसे ज़्यादा शोहरत वाला जीतता है।'] },
  glimpse: { desc: 'चोर बाज़ार: बंद पेटियों की नीलामी, छुपी बोली और ब्लफ़ का खेल। हर पेटी में सबने अलग कोना झाँककर देखा है। 3–6 खिलाड़ी, ऑनलाइन, मुफ़्त।', intro: 'चोर बाज़ार में बंद पेटियाँ बोली पर लगती हैं। हर पेटी की एक चीज़ की झलक तुमने देखी है, बाक़ियों ने कुछ और। सब एक साथ चुपके से बोली लगाते हैं, और हर बोली से पता चलता है कि किसने क्या देखा।',
    rules: ['सबको शुरू में 20 सिक्के मिलते हैं। आख़िर में स्कोर = बचे सिक्के + ख़रीदा माल + सेट का बोनस।', 'हर पेटी में 4 चीज़ें हैं; हर पेटी में तुमने एक चीज़ की झलक देखी है, जो सिर्फ़ तुम्हें दिखती है।', '<b>पहली बोली:</b> सब एक साथ चुपके से बोली लगाते हैं, फिर सारी बोलियाँ एक साथ खुलती हैं।', '<b>आख़िरी बोली:</b> फिर से बोली लगाओ, अपनी पहली बोली से कम नहीं। सबसे ऊँची आख़िरी बोली पेटी ले जाती है।', '<b>दलाली:</b> अकेली सबसे ऊँची पहली बोली को 1 सिक्का मिलता है, अगर पेटी कोई और ख़रीदे।', 'घड़ियाँ, लालटेन और रिकॉर्ड जमाओ तो सेट का बोनस; पनौती से नुक़सान।'] },
};
const UI = {
  bn: { lang: 'bn', locale: 'bn_IN', look: 'bangla', home: 'অনলাইন বোর্ড গেম, বন্ধুদের সঙ্গে', homeDesc: 'বন্ধুদের সঙ্গে বা বটের বিরুদ্ধে ব্রাউজারেই বোর্ড গেম খেলো। কোনো অ্যাকাউন্ট নেই, ডাউনলোড নেই, বিনা পয়সায়।', homeIntro: 'একটা টেবিল খোলো, চার অক্ষরের কোডটা বন্ধুদের পাঠাও, আর সবাই নিজের ফোন বা কম্পিউটার থেকে খেলো। একা থাকলে বট বসিয়ে নাও। খেলায় বাংলা চেহারা বেছে নিলে নাম, রঙ আর গান সব বাংলার।', players: (a, b) => `${a}–${b} জন`, time: t => t.replace('min', 'মিনিট'), bots: 'ফাঁকা আসনে বট', free: 'বিনা পয়সায়, সাইন-আপ নেই', start: 'টেবিল খোলো', bots2: 'বটের সঙ্গে খেলো', titleTail: 'অনলাইনে বন্ধুদের সঙ্গে খেলো, বিনা পয়সায়', how: 'কীভাবে খেলবে', online: 'অনলাইনে বন্ধুদের সঙ্গে', onlineText: 'সব খেলা ব্রাউজারেই চলে, কিছু ইনস্টল করতে হয় না। সার্ভার প্রতিটা দান যাচাই করে আর সবার হাতের তাস গোপন রাখে। সংযোগ কেটে গেলে পাতাটা আবার খোলো, তোমার আসন তোমারই থাকবে।', english: 'ইংরেজিতে পড়ো', more: 'আরও খেলা', all: 'সব খেলা', made: 'বানিয়েছেন' },
  hi: { lang: 'hi', locale: 'hi_IN', look: 'desi', home: 'दोस्तों के साथ ऑनलाइन बोर्ड गेम', homeDesc: 'दोस्तों के साथ या बॉट्स के ख़िलाफ़ ब्राउज़र में ही बोर्ड गेम खेलो। न अकाउंट, न डाउनलोड, बिल्कुल मुफ़्त।', homeIntro: 'टेबल खोलो, चार अक्षरों का कोड दोस्तों को भेजो, और सब अपने फ़ोन या कंप्यूटर से खेलें। अकेले हो तो बॉट बिठा लो। देसी तड़का वाला रूप चुनो तो नाम, रंग और संगीत सब देसी।', players: (a, b) => `${a}–${b} खिलाड़ी`, time: t => t.replace('min', 'मिनट'), bots: 'ख़ाली सीट पर बॉट', free: 'मुफ़्त, साइन-अप नहीं', start: 'टेबल खोलो', bots2: 'बॉट्स के साथ खेलो', titleTail: 'दोस्तों के साथ ऑनलाइन खेलें, मुफ़्त', how: 'कैसे खेलें', online: 'दोस्तों के साथ ऑनलाइन', onlineText: 'सारे खेल ब्राउज़र में ही चलते हैं, कुछ इंस्टॉल नहीं करना। सर्वर हर चाल जाँचता है और सबके पत्ते छिपाकर रखता है। कनेक्शन टूटे तो पेज फिर खोलो, तुम्हारी सीट तुम्हारी ही रहेगी।', english: 'अंग्रेज़ी में पढ़ें', more: 'और खेल', all: 'सारे खेल', made: 'बनाया' },
};

/* ---------- building blocks ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const outer = s => s.replace(/\s*\(.*\)$/, ''), inner = s => (s.match(/\(([^)]*)\)$/) || [])[1] || '';
// Bangla names are written "বাংলা (Roman)", Desi ones "Roman (देवनागरी)": the page leads with the script
const native = (s, look) => (look === 'desi' ? inner(s) || outer(s) : outer(s)), roman = (s, look) => (look === 'desi' ? outer(s) : inner(s));
const alt = (id = '') => ['en', 'bn', 'hi'].map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${l === 'en' ? '' : l + '/'}${id ? id + '/' : ''}">`).join('\n')
  + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${id ? id + '/' : ''}">`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Instrument+Sans:wght@400;500;600;700&family=Hind+Siliguri:wght@500;600;700&family=Tiro+Bangla&family=Tiro+Devanagari+Hindi&display=swap';
function page({ u, path: p, title, desc, h1, image, imageAlt, body, depth }) {
  const up = '../'.repeat(depth);
  return `<!doctype html>
<html lang="${u.lang}" data-look="${u.look}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${p}">
${alt(p.split('/')[1] || '')}
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Open Seat Games">
<meta property="og:locale" content="${u.locale}">
<meta property="og:title" content="${esc(h1)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${p}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#3B47B8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0F131B" media="(prefers-color-scheme: dark)">
<link rel="manifest" href="${up}manifest.webmanifest">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${up}platform.css?v=0">
</head>
<body>
<header class="pf-top"><div class="pf-top-in"><a class="pf-brand" href="${up}">Open Seat Games</a></div></header>
<main class="pf-main">
  <article class="pf-article">
${body}
  </article>
</main>
<footer class="pf-foot">
  <div class="pf-foot-in">
    <nav aria-label="${esc(u.more)}"><b>${esc(u.more)}:</b> ${IDS.map(id => `<a href="${up}${u.lang}/${id}/">${esc(native(LOOK_NAMES[u.look][id], u.look))}</a>`).join(' · ')} · <a href="${up}${u.lang}/">${esc(u.all)}</a></nav>
    <p class="pf-made">${esc(u.made)}: <a href="https://github.com/csesayanju">csesayanju</a> · <a href="${up}">English</a> · <a href="${up}${u.lang === 'bn' ? 'hi' : 'bn'}/">${u.lang === 'bn' ? 'हिन्दी' : 'বাংলা'}</a></p>
  </div>
</footer>
<script src="${up}config.js?v=0" defer></script>
<script type="module">import { trackVisit } from '${up}stats.js?v=0'; trackVisit('/${p}');</script>
</body>
</html>
`;
}

/* ---------- read what the site already has ---------- */
const core = fs.readFileSync(path.join(WEB, 'core.js'), 'utf8');
const LOOKS = eval('(' + core.match(/export const LOOKS = (\{[\s\S]*?\n\});/)[1] + ')');
const LOOK_NAMES = { bangla: LOOKS.bangla.games, desi: LOOKS.desi.games };

export async function writeLangPages() {
  const { META } = await import(pathToFileURL(path.join(WEB, 'games', 'meta.js')).href + '?t=' + Date.now());
  const urls = [];
  for (const L of ['bn', 'hi']) {
    const u = UI[L], names = LOOK_NAMES[u.look];
    for (const id of IDS) {
      const m = META[id], words = (L === 'bn' ? BN : HI)[id], name = native(names[id], u.look), en = m.name;
      const english = fs.readFileSync(path.join(WEB, id, 'index.html'), 'utf8');
      const bannerStyle = (english.match(/<div class="pf-banner" style="([^"]*)"/) || [])[1] || '';
      let rules = words.rules ? `<ul>${words.rules.map(r => `<li>${r}</li>`).join('')}</ul>` : '';
      if (!rules && L === 'bn') { // the Bangla look's own rules
        const B = (await import(pathToFileURL(path.join(WEB, 'games', id, 'bangla.js')).href)).BANGLA;
        rules = (B.rules || '').replace(/<details[^>]*>\s*<summary>[\s\S]*?<\/summary>/, '').replace(/<\/details>\s*$/, '').trim();
      }
      const body = `    <div class="pf-banner" style="${bannerStyle}">
      <h1>${esc(name)}</h1>
      <p>${esc(words.intro)}</p>
    </div>
    <div class="pf-facts"><span>${esc(u.players(m.minPlayers, m.maxPlayers))}</span><span>${esc(u.time(m.time))}</span><span>${esc(u.bots)}</span><span>${esc(u.free)}</span></div>
    <div class="pf-ctarow"><a class="pf-btn primary pf-cta" href="../../?create=${id}&amp;look=${u.look}">${esc(u.start)}</a><a class="pf-btn pf-cta-bots" href="../../?bots=${id}&amp;look=${u.look}">${esc(u.bots2)}</a></div>
    <h2>${esc(u.how)}</h2>
    ${rules}
    <h2>${esc(u.online)}</h2>
    <p>${esc(u.onlineText)}</p>
    <p><a href="../../${id}/">${esc(u.english)}: ${esc(en)}</a></p>`;
      const p = `${L}/${id}/`;
      fs.mkdirSync(path.join(WEB, L, id), { recursive: true });
      fs.writeFileSync(path.join(WEB, L, id, 'index.html'), page({ u, path: p, title: `${name} (${roman(names[id], u.look)}): ${u.titleTail} | Open Seat Games`,
        desc: words.desc, h1: `${name} · Open Seat Games`, image: `${SITE}${id}/og-${id}.png`, imageAlt: `${name} (${en})`, body, depth: 2 }));
      urls.push(p);
    }
    // the list page for the language
    const list = IDS.map(id => { const m = META[id], w = (L === 'bn' ? BN : HI)[id];
      return `      <li><a href="${id}/"><b>${esc(native(names[id], u.look))}</b></a> · ${esc(u.players(m.minPlayers, m.maxPlayers))} · ${esc(u.time(m.time))}<br>${esc(w.desc.split(':').slice(1).join(':').trim())}</li>`; }).join('\n');
    fs.writeFileSync(path.join(WEB, L, 'index.html'), page({ u, path: `${L}/`, title: `${u.home} | Open Seat Games`, desc: u.homeDesc, h1: u.home,
      image: `${SITE}og-image.png`, imageAlt: 'Open Seat Games', depth: 1, body: `    <h1>${esc(u.home)}</h1>
    <p>${esc(u.homeIntro)}</p>
    <ul class="pf-langlist">
${list}
    </ul>
    <p><a href="../">English</a></p>` }).replace(/href="\.\.\/\.\.\//g, 'href="../'));
    urls.push(`${L}/`);
  }
  // English pages point at their Bengali and Hindi versions
  for (const f of ['index.html', ...IDS.map(id => `${id}/index.html`)]) {
    const fp = path.join(WEB, f); let s = fs.readFileSync(fp, 'utf8');
    if (s.includes('hreflang="bn"')) continue;
    const id = f.includes('/') ? f.split('/')[0] : '', nl = s.includes('\r\n') ? '\r\n' : '\n';
    s = s.replace(/(<link rel="canonical"[^>]*>)/, `$1${nl}${alt(id).replace(/\n/g, nl)}`);
    fs.writeFileSync(fp, s);
  }
  // sitemap
  const sm = path.join(WEB, 'sitemap.xml'); let x = fs.readFileSync(sm, 'utf8');
  const add = urls.filter(p => !x.includes(`${SITE}${p}<`)).map(p => `  <url><loc>${SITE}${p}</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>`).join('\n');
  if (add) { x = x.replace('</urlset>', add + '\n</urlset>'); fs.writeFileSync(sm, x); }
  return urls.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  console.log('wrote', await writeLangPages(), 'Bengali and Hindi pages');
}
