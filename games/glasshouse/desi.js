// Desi Tadka look for Glasshouse: "Lalbagh", the botanical garden of Bengaluru and its 1889 Glass House, home of
// India's best-loved flower shows. Same rules and numbers; ../reword.js rewords the English board into Hinglish
// (Roman script, Hindi sentence flow; see docs/WORDS.md). Every plant is a real plant grown somewhere in India,
// matched to the same element and tier; every visitor is a fictional guest from a different corner of the country.
// Every story is true. Words: baari = a turn, chaal = a move, saamaan = elements, bhandaar = the supply,
// pankhudi = bloom, cutting = a cutting, tokri = a tray, mehmaan = a naturalist, Ankur / Bahaar / Nageena = the tiers.
import { WIN, QUICK_WIN, HAND_LIMIT, MAX_CUTTINGS } from './engine.js?v=my93iful';
import { PROLOGUE, TIER_LORE, PLANT_LORE, NAT_LORE } from './lore.js?v=my93iful';

const EL = { Sun: 'Dhoop', Rain: 'Baarish', Soil: 'Mitti', Wind: 'Hawa', Moonlight: 'Chandni', Moon: 'Chandni', Honey: 'Shahad', honey: 'Shahad' };
const TIERS = { Seedling: 'Ankur', Shrub: 'Bahaar', 'Rare bloom': 'Nageena', Seedlings: 'Ankur', Shrubs: 'Bahaar', 'Rare blooms': 'Nageene',
  seedling: 'ankur', shrub: 'bahaar', 'rare bloom': 'nageena' };

/** Classic plant → [Desi name, where it grows, a true fact]. Same element and tier as the classic card. */
const PLANTS = {
  // Dhoop · Ankur
  Marigold: ['Kanakambaram', 'Tamil Nadu aur Karnataka ke bagichon mein.', 'Iske orange phool chameli ke saath baalon ke gajre mein gunthe jaate hain. Chameli ke ulat, yeh kai din fresh rehte hain.'],
  Zinnia: ['Jeera', 'Gujarat aur Rajasthan ke sookhe kheton mein.', 'Gujarat ka Unjha duniya ki sabse badi jeera mandiyon mein se hai. Aur jeere ke bina dal tadka? Sawaal hi nahi.'],
  Poppy: ['Bajra', 'Rajasthan ke retile kheton mein.', 'Duniya mein sabse zyada bajra India ugaata hai. Rajasthan ki sardi mein bajre ki roti ghee aur gur ke saath aati hai.'],
  Calendula: ['Til', 'Deccan aur Gujarat ke kheton mein.', 'Maharashtra mein Makar Sankranti pe log til-gul ke laddoo baante hain aur kehte hain: til-gul lo, meetha bolo.'],
  Cosmos: ['Guntur mirchi', 'Andhra Pradesh ke laal mirch ke kheton mein.', 'Guntur ka mirchi yard Asia ki sabse badi mirchi mandiyon mein se hai. Season mein poora shehar mirchi se mehekta hai.'],
  Lantana: ['Jowar', 'Maharashtra aur north Karnataka ke sookhe kheton mein.', 'Jowar ki bhakri gaon wale Maharashtra ki roz ki roti hai.'],
  Portulaca: ['Ragi', 'Karnataka ki laal mitti wale kheton mein.', 'Ragi mudde, yaani ragi ke gole, gaon ke Karnataka ka staple hain. Inhe chabaate nahi, saaru ke saath seedha nigalte hain.'],
  Gazania: ['Thechi', 'Kerala ke aangan aur mandir ke bagichon mein.', 'Yeh laal ixora Kerala mein mandir ki pooja ka favourite phool hai, aur Onam ke pookalam mein bhi khoob lagta hai.'],
  // Dhoop · Bahaar
  Sunflower: ['Amaltas', 'Poore India mein sadak kinare, April mein sunehra.', 'Kerala mein iska naam kanikonna hai, aur yeh wahan ka state flower hai. Iske latakte peele guchchhe Vishu kani mein sajte hain.'],
  Agave: ['Khejri', 'Rajasthan ke Thar registan mein.', '1730 mein Khejarli mein Amrita Devi Bishnoi aur 362 log raja ke aadmiyon se khejri ke ped bachaate hue shaheed ho gaye.'],
  'Bird of Paradise': ['Kachnar', 'Himalaya ki talhati aur Lucknow ke bagichon mein.', 'Himachal aur Awadh mein iski kaliyon ki sabzi aur achaar bante hain. Patte oont ke pair ke nishaan jaise dikhte hain.'],
  Hibiscus: ['Mehndi', 'Rajasthan ke kheton aur baadon mein.', 'Rajasthan ka Sojat itni mehndi ugaata hai ki Sojat mehndi ka apna GI tag hai. Aur mehndi ke bina shaadi? Ho hi nahi sakti.'],
  Bougainvillea: ['Kagaz phool', 'Har shehar ki deewaron aur traffic circle pe.', 'Jo rangeen "pankhudiyan" dikhti hain, woh asal mein kaagzi patte hain. Asli phool chhote aur safed hain, andar chhupe hue.'],
  'King Protea': ['Buransh', 'Uttarakhand ke pahaadi jungle mein, basant mein laal.', 'Buransh Uttarakhand ka state tree hai. Iski pankhudiyon se meetha laal sharbat banta hai.'],
  // Dhoop · Nageena
  Saguaro: ['Talipot palm', 'Kerala aur Karnataka ke coast pe.', 'Dashakon baad sirf ek baar phool deta hai, duniya ke sabse bade phool-guchchhon mein se ek, aur phir mar jaata hai. Iske patton pe kabhi pothiyan likhi jaati thi.'],
  Welwitschia: ['Rohida', 'Thar registan mein.', 'Rajasthan ka state flower. Basant mein iske orange phool registan ko roshan kar dete hain, aur iski sakht lakdi ko Marwar teak kehte hain.'],
  'Dragon Blood Tree': ['Thimmamma banyan', 'Anantapur, Andhra Pradesh.', 'Thimmamma Marrimanu, ek akela bargad, 1989 mein duniya ki sabse chaudi chhatri wale ped ke liye Guinness Book mein aaya.'],
  Baobab: ['Khorasani imli', 'Mandu, Madhya Pradesh, toote mahalon ke beech.', 'Kehte hain yeh African baobab sadiyon pehle vyapaariyon ke saath Mandu aaye. Inka khatta phal sadak kinare bikta hai.'],
  // Baarish · Ankur
  'Maidenhair Fern': ['Lingru', 'Himachal ke naalon ke kinare.', 'Is fern ki ghumaavdaar konpalein monsoon mein todi jaati hain, aur unse banta hai lingru ka achaar.'],
  Watercress: ['Brahmi', 'Poore India ki geeli zameen pe.', 'Ayurveda sadiyon se yaaddasht ke liye brahmi ki tareef karta aaya hai. Aaj bhi har jadi-booti ki dukaan pe milti hai.'],
  Spearmint: ['Pudina', 'Har ghar ki kyaari mein.', 'Hari mirch aur nimbu ke saath pisi pudina chutney: India ke har samose ki jodidaar.'],
  'Blue Flag Iris': ['Kashmiri iris', 'Kashmir valley.', 'Kashmir mein iris kabron pe lagaaye jaate hain, aur basant mein purane kabristaan baingni ho jaate hain.'],
  Horsetail: ['Singhara', 'UP, Bihar aur Kashmir ke taalaabon mein.', 'Singhare ka aata banta hai, jo kai Hindu parivaar Navratri ke vrat mein khaate hain.'],
  Duckweed: ['Azolla', 'Poore India ke dhaan ke kheton mein.', 'Yeh chhota sa tairta fern hawa se nitrogen kheench leta hai, isliye kisaan ise khet mein free khaad ki tarah ugaate hain.'],
  Sedge: ['Korai', 'Tamil Nadu ke nadi kinare.', 'Isse Pattamadai ki itni mehin chataiyan bunti hain ki silk jaisi lagti hain. Pattamadai pai ka GI tag hai.'],
  'Marsh Violet': ['Ponnanganni', 'South India ke geele kheton ke kinare.', 'Tamil rasoi ka favourite keerai, yaani hara saag. Daadi-naani kehti hain aankhon ke liye achha hai.'],
  // Baarish · Bahaar
  'Water Lily': ['Ambal', 'Mandir ke kund aur gaon ke taalaab.', 'Yeh kumudini Bangladesh aur Sri Lanka, dono ka national flower hai.'],
  'Sacred Lotus': ['Nadru', 'Dal lake, Srinagar.', 'Kamal kakdi, yaani nadru, Kashmiri favourite hai: yakhni mein, ya talke nadru monje. Kamal khud India ka national flower hai.'],
  Papyrus: ['Assam cane', 'Assam aur Tripura ke geele jungle.', 'Northeast ka cane aur bamboo furniture bina ek bhi keel ke buna jaata hai.'],
  'Pitcher Plant': ['Khasi pitcher plant', 'Meghalaya ki geeli pahaadiyan.', 'India ka iklauta desi pitcher plant. Jo keeda iske ghade mein phisla, woh pach gaya.'],
  'Tree Fern': ['Rudraksha', 'Himalaya ki talhati aur Northeast ke baarishi ilaake.', 'Iske neele phal ke andar woh jhurriyon wala beej chhupa hota hai jisse rudraksha ki maala banti hai.'],
  Taro: ['Arbi', 'Har jagah ke geele kheton mein.', 'Gujarat mein iske bade patton pe besan lapet ke patra banta hai. Maharashtra mein wahi dish alu vadi hai.'],
  // Baarish · Nageena
  'Giant Water Lily': ['Kopou orchid', 'Assam ke jungle.', 'Foxtail orchid Assam ka state flower hai. Bihu dancers iske gulaabi guchchhe baalon mein lagaati hain.'],
  Rafflesia: ['Sapria', 'Arunachal Pradesh ke rainforest.', 'Ek rare laal parasite phool, Rafflesia ka cousin. Ek bhi patta nahi, ek bel ki jadon pe palta hai.'],
  'Red Mangrove': ['Kandal', 'Kerala ke backwaters aur Odisha ka Bhitarkanika.', 'Kannur ke Kallen Pokkudan ne Kerala ki nadiyon ke kinare hazaaron mangrove lagaaye, lagbhag akele.'],
  'Corpse Flower': ['Siroi lily', 'Manipur ki Siroi pahaadiyan, aur kahin nahi.', 'Manipur ka state flower monsoon mein halka gulaabi khilta hai. Ise kahin aur ugaane ki har koshish fail hui hai.'],
  // Mitti · Ankur
  Radish: ['Gajar', 'Punjab aur Delhi ke sardi ke khet.', 'North India ki laal sardi wali gajar kaddukas hoke doodh mein dheere dheere pakti hai. Result? Gajar ka halwa.'],
  'Wild Garlic': ['Hing', 'Lahaul aur Spiti, Himachal.', 'Duniya ki hing ka bada hissa India khaata hai, par 2020 tak yahan ek bhi paudha nahi ugta tha. Phir Lahaul mein pehle hing ke paudhe lage.'],
  Beetroot: ['Shakarkand', 'Maidaani ilaakon ke retile khet.', 'North India ki sardi mein shakarkand koylon pe bhunti hai aur sadak kinare nimbu aur chaat masale ke saath bikti hai.'],
  Turnip: ['Shalgam', 'Punjab aur Kashmir ke sardi ke khet.', 'Punjab mein shalgam ka rai wala achaar padta hai, aur Kashmir ise mutton ke saath pakaata hai.'],
  Crocus: ['Rajma', 'Jammu aur Himachal ke pahaadi khet.', 'Rajma America se aaya tha, par ab rajma chawal poore North India ka Sunday lunch hai.'],
  Tulip: ['Chana', 'MP aur Rajasthan ke sookhe khet.', 'Duniya ka zyaadatar chana India ugaata hai: bhuna hua, besan banke, ya chhole ki shakal mein.'],
  Shallot: ['Sambar onion', 'Tamil Nadu ke khet.', 'Yeh chhote pyaaz, chinna vengayam, hi sambar ko uski mithaas dete hain.'],
  'Red Clover': ['Urad', 'Deccan ke khet.', 'Idli-dosa ka ghol hai chawal aur urad dal: bhigo do, pees lo, raat bhar khameer uthne do.'],
  // Mitti · Bahaar
  Ginseng: ['Elaichi', 'Cardamom Hills, Idukki, Kerala.', 'Masalon ki rani. Hari elaichi Western Ghats mein jungle ke pedon ki chhaaon mein ugti hai.'],
  'Saffron Crocus': ['Kesar', 'Pampore, Kashmir ke karewa khet.', 'Har phool se sirf teen laal dhaage, woh bhi haath se tode hue. Kashmiri kesar ka GI tag hai.'],
  Wasabi: ['Bhut jolokia', 'Nagaland aur Assam ke bagiche.', 'Ghost pepper ko 2007 mein duniya ki sabse teekhi mirchi ka title mila tha.'],
  Ginger: ['Adrak', 'Kerala aur Northeast ke pahaadi khet.', 'India duniya ke sabse bade adrak ugaane walon mein hai, aur adrak wali chai har zukaam ka ilaaj.'],
  Turmeric: ['Lakadong haldi', 'Jaintia hills, Meghalaya.', 'Is haldi mein curcumin bahut zyada hai, isliye iska rang gehra sunehra peela hai.'],
  'Tree Peony': ['Kali mirch', 'Malabar coast ke masala bagiche.', 'Kabhi kali mirch ko kaala sona kehte the. 1498 mein Vasco da Gama ko Calicut tak yahi masale kheench laaye.'],
  // Mitti · Nageena
  'Truffle Oak': ['Gucchi', 'Himachal aur Kashmir ke jungle, barf pighalne ke baad.', 'Yeh jungli morel mushroom farm mein ugaana bahut mushkil hai, isliye jungle mein haath se chune jaate hain. India ke sabse mehenge khaano mein ginte hain.'],
  'Ancient Ginkgo': ['Agar', 'Assam ke jungle.', 'Agarwood pe ek khaas fungus lagti hai toh usmein kaali raal banti hai. Distill karo toh oud ban jaata hai, aur Assam ka Hojai iske liye famous hai.'],
  'Wollemi Pine': ['Beddome\'s cycad', 'Seshachalam hills, Andhra Pradesh, aur kahin nahi.', 'Cycad dinosaurs se bhi purane hain. Yeh wala sirf Eastern Ghats ke ek chhote se patch mein jungli ugta hai.'],
  Mandrake: ['Sanjeevani booti', 'Central aur South India ki pathreeli pahaadiyan.', 'Kuch botanists kehte hain Ramayan ki Sanjeevani ek resurrection plant thi, Selaginella bryopteris: sookhke bhoora gola ban jaata hai, paani milte hi phir hara.'],
  // Hawa · Ankur
  Dandelion: ['Gehun', 'Punjab aur Haryana ke khet.', 'Gehun ka pollen hawa udaati hai. April mein Baisakhi pe gehun ki fasal ka jashn khet mein bhangra ke saath hota hai.'],
  Thistle: ['Saunf', 'Unjha, Gujarat ke aas-paas ke khet.', 'India mein restaurant ke har khaane ke baad saunf aati hai, aksar mishri ke saath.'],
  Foxtail: ['Kangni', 'Andhra aur Karnataka ki sookhi pahaadiyan.', 'Foxtail millet, Telugu mein korra, India mein ugaaye gaye sabse purane anaajon mein se hai.'],
  Milkweed: ['Aak', 'Banjar zameen aur sadak kinare, har jagah.', 'Yeh asli milkweed hai. Iske phool Shiv ji ko chadhte hain aur patte Hanuman ji ko.'],
  Lavender: ['Bhaderwah lavender', 'Bhaderwah ki pahaadiyan, Jammu.', 'Pichhle kuch saalon mein yahan ke kisaanon ne makka chhodke lavender lagaaya. Ise India ki purple revolution kehte hain.'],
  Yarrow: ['Sarson', 'Punjab ke sardi ke khet.', 'Sardi mein peeli sarson poore Punjab pe chadar bichha deti hai. Aur season ki dish? Sarson da saag, makki di roti.'],
  'Blue Fescue': ['Munj', 'Ganga ke maidaan ke nadi kinare.', 'Isse charpai ki rassi aur janeu bante hain. Munj ki tokriyan UP ki khaas kaarigari hain.'],
  Clematis: ['Giloy', 'Baadon aur neem ke pedon pe chadhi hui.', 'Dil jaise patton wali yeh bel Ayurveda ki famous dawa hai, aksar neem pe chadhake ugaayi jaati hai.'],
  // Hawa · Bahaar
  'Giant Bamboo': ['Mautam bamboo', 'Mizoram ki pahaadiyan.', 'Yeh bamboo lagbhag har pachaas saal mein ek saath phool deta hai. Beej khaake choohon ki fauj pal jaati hai, aur 1959 ke mautam ne Mizoram mein akaal la diya tha.'],
  'Pampas Grass': ['Sarkanda', 'Punjab aur Haryana ke nadi kinare.', 'Iske lambe dandon se moodhe bunte hain, woh gol stool jo har Indian verandah mein milte hain.'],
  'Sugar Maple': ['Mahua', 'Central India ke jungle.', 'Iske meethe phool raat ko girte hain aur subah Adivasi parivaar inhe chunte hain, khaane ke liye ya mahua banaane ke liye.'],
  Wisteria: ['Neeli gulmohar', 'Bengaluru ki sadkein, basant mein baingni.', 'Jacaranda har March-April Bengaluru ki sadkon ko baingni kar deta hai.'],
  Cotton: ['Kapas', 'Gujarat aur Maharashtra ki kaali mitti.', 'Mohenjo-daro mein bhi soot ka kapda mila hai. Matlab India chaar hazaar saal se kapas kaat raha hai.'],
  Olive: ['Supari', 'Malnad, Karnataka ke areca bagiche.', 'Karnataka sabse zyada supari ugaata hai. Har paan ko thodi supari toh chahiye.'],
  // Hawa · Nageena
  'Giant Sequoia': ['Chilgoza', 'Kinnaur, Himachal ke oonche jungle.', 'Yeh pine nuts Himalaya mein oonche pedon ke cones se nikaale jaate hain, aur India ke sabse mehenge dry fruits mein hain.'],
  'Bristlecone Pine': ['Shukpa', 'Ladakh ki oonchi ghaatiyan.', 'Himalayan juniper Ladakh mein pavitra hai. Iske patte monastery aur gharon mein dhoop ki tarah jalaaye jaate hain.'],
  'Kapok Tree': ['Semal', 'Poore India ke jungle aur sadak kinare.', 'Basant mein nangi daalon pe laal phool, phir resham jaisi rui wali phaliyan, jo hawa mein udti hain aur takiye-razai bharti hain.'],
  'Cedar of Lebanon': ['Deodar', 'Himachal, Uttarakhand aur Kashmir ki pahaadiyan.', 'Naam ka matlab hai devtaon ki lakdi, aur Himalaya ke purane mandir isi se bane hain.'],
  // Chandni · Ankur
  'Evening Primrose': ['Madurai malli', 'Madurai ke aas-paas chameli ke khet.', 'Shaam ko, khilne se theek pehle tode jaate hain aur mandi mein tolke bikte hain. Madurai malli ka GI tag hai.'],
  "Four O'Clock": ['Gulabbas', 'Har gaon ka aangan.', 'Dopahar dhalte khulta hai, aur ek hi paudhe pe kai rang ke phool aa sakte hain.'],
  Nicotiana: ['Tambaku', 'Guntur aur Prakasam, Andhra Pradesh ke khet.', 'Iske phool shaam ko khulte hain aur tabhi sabse meethe mehekte hain. India ka zyaadatar Virginia tobacco Andhra ugaata hai.'],
  Moonwort: ['Kewda', 'Ganjam, Odisha ka coast.', 'Biryani aur mithaiyon mein jo kewda jal padta hai, uska zyaadatar Ganjam ke kewde ke phoolon se banta hai.'],
  'Night Phlox': ['Juhi', 'UP ke bagiche.', 'Chhoti safed chameli, jiski khushboo shaam dhalte hi jaagti hai, aur jiska tel Kannauj ke attar mein jaata hai.'],
  'Night Stock': ['Chameli', 'Har Indian bagicha.', 'Spanish jasmine, gajron mein gunthi hui, har railway station aur mandir ke gate pe bikti hai.'],
  "Dame's Rocket": ['Lajwanti', 'Banjar zameen aur lawn.', 'Chhui-mui: chhoo lo toh patte band, aur raat hote hi bhi band.'],
  'Silver Sage': ['Tulsi', 'Har Hindu aangan ke tulsi chaura mein.', 'Kartik ke mahine mein parivaar Tulsi Vivah karte hain: tulsi ke paudhe ki shaadi.'],
  // Chandni · Bahaar
  Moonflower: ['Raat ki rani', 'North India ke bagiche.', 'Andhera hote hi itni tez khushboo ki kuch log ise khidki ke paas lagaate hi nahi.'],
  'Night Jasmine': ['Harsingar', 'Har jagah ke bagiche aur mandir ke aangan.', 'Raat ko khilta hai aur subah se pehle safed-orange phool gira deta hai. Orange dandi se kabhi kapda rangte the.'],
  Datura: ['Dhatura', 'Sadak kinare aur mandir ke aangan.', 'Zehreela hai, phir bhi iske phool aur phal Mahashivratri pe Shiv ji ko chadhte hain.'],
  Tuberose: ['Rajnigandha', 'Karnataka aur West Bengal ke phool farm.', 'Naam ka matlab hai raat ki khushboo. 1974 ki ek Hindi film ka naam bhi yahi tha.'],
  "Angel's Trumpet": ['Champa', 'Poore India ke mandir, church aur kabristaan.', 'Frangipani raat ko sabse zyada mehekta hai, jab woh un moths ko bulaata hai jo ise pollinate karte hain.'],
  'Night Gladiolus': ['Maulsari', 'Purani sadkein aur mandir ke bagiche.', 'Iske chhote taaron jaise phool sookhke bhi mehekte rehte hain, isliye inki maala banake sambhaal ke rakhte the.'],
  // Chandni · Nageena
  'Ghost Orchid': ['Nobile orchid', 'Sikkim ke jungle.', 'Sikkim ka state flower. Akele Sikkim mein sainkdon tarah ke orchid hain.'],
  'Night-blooming Cereus': ['Nishagandhi', 'Kerala ke verandah ke gamle.', 'Yeh cactus ka phool bas ek raat khilta hai. Poora parivaar aadhi raat tak jaagke ise khulte dekhta hai.'],
  Kadupul: ['Neelakurinji', 'Nilgiris aur Munnar ki pahaadiyan.', 'Baarah saal mein ek baar khilta hai aur poori pahaadi neeli kar deta hai. Kehte hain Nilgiri ka naam isi se pada.'],
  'Black Bat Flower': ['Ghost pipe', 'Himalaya aur Nilgiris ke ghane, chhaaon wale jungle.', 'Mom jaisa safed paudha, hara rang zara bhi nahi. Mitti ki fungus se khaana leta hai, isliye lagbhag andhere mein bhi ug jaata hai.'],
};

/** Visitors, in the engine's order (n0…n9): classic [name, role] → Desi name, role, story. Each likes the same elements. */
const NATS = [
  ['Amara Osei', 'fern hunter', 'Gurpreet Kaur', 'desi beej wali', 'Gurpreet Ludhiana ke bahar das acre pe kheti karti hai, aur purane desi gehun aur dal ke beej steel ke dabbon mein sambhaal ke rakhti hai. Uske hisaab se achha garden woh hai jismein se kuch khaaya ja sake.'],
  ['Lucien Thorne', 'seed collector', 'Joseph Mathew', 'monsoon ka diwana', 'Bachpan se Joseph har saal note karta aaya hai ki monsoon Kochi kis din pahuncha. Garden dekhne aata hai yeh jaanne ki baarish ne is baar kya kamaal kiya.'],
  ['Mira Halvorsen', 'alpine botanist', 'Lalrinpuii', 'bamboo kaarigar', 'Lalrinpuii Aizawl mein tokriyan aur chataiyan bunti hai aur church choir mein gaati hai. Achhe bamboo ke liye door tak paidal chal leti hai.'],
  ['Tomás Iturbe', 'orchid smuggler', 'Rukhsana Begum', 'Unani hakim', 'Rukhsana Hyderabad ke purane shehar mein apne dada ka Unani dawakhana chalaati hai. Wahan ki har jad aur patti ko sirf soonghke pehchaan leti hai.'],
  ['Yuki Asahara', 'moss cartographer', 'Meenakshi Sundaram', 'malli ki kisaan', 'Meenakshi Madurai ke bahar malli ugaati hai aur subah hone se pehle phool mandi pahunch jaati hai. Uska garden matlab bas khushboo aur mitti.'],
  ['Petra Vlk', 'root physician', 'Tenzing Dorje', 'amchi', 'Tenzing Leh mein Sowa-Rigpa ke amchi hain, apne pita ki tarah. Oonche darron pe jadi-bootiyan chunte hain, aur neeche ugne wali har cheez ke baare mein jaanna chahte hain.'],
  ['Hamid Sadeghi', 'saffron trader', 'Bhanwar Lal Bishnoi', 'Thar ke ped-rakhwale', 'Jodhpur ke paas Bhanwar Lal ke gaon mein kisi ko yaad nahi ki kabhi koi hara ped kata ho. Woh aise paudhe dhoondhte hain jo Thar jhel sakein.'],
  ['Odile Marchetti', 'herbarium keeper', 'Purabi Gogoi', 'Bihu singer', 'Purabi Jorhat ke paas apne gaon mein har Bihu pe gaati hai. Rongali Bihu mein khilne wale har phool ka ek gaana use yaad hai.'],
  ['Rafael Quispe', 'cloud-forest guide', 'Lydia D\'Souza', 'gajra wali', 'Lydia Mangaluru mein shaadi, church aur mandir, sabke liye chameli ki maala gunthti hai. Phool wahi leti hai jin pe abhi os ho.'],
  ['Agnes Llewelyn', 'night gardener', 'Imran Qureshi', 'attar-saaz', 'Imran Kannauj mein taambe ki degon mein attar banaate hain, jaise unka khaandaan peedhiyon se karta aaya hai. Unka favourite hai mitti attar: pehli baarish ki khushboo, pakki mitti se bana.'],
];

// The board splits some long names with soft hyphens (view.js `shy`); the same split names must be reworded too.
const SHY = { Bougainvillea: 'Bougain|villea', Welwitschia: 'Welwit|schia', Moonflower: 'Moon|flower', Watercress: 'Water|cress', Spearmint: 'Spear|mint', Horsetail: 'Horse|tail',
  Portulaca: 'Portu|laca', Calendula: 'Calen|dula', Nicotiana: 'Nicoti|ana', Primrose: 'Prim|rose', Maidenhair: 'Maiden|hair', Gladiolus: 'Gladi|olus', Bristlecone: 'Bristle|cone',
  Duckweed: 'Duck|weed', Milkweed: 'Milk|weed', Beetroot: 'Beet|root', Tuberose: 'Tube|rose', Lavender: 'Laven|der', Sequoia: 'Se|quoia', Mangrove: 'Man|grove', Turmeric: 'Tur|meric',
  Marigold: 'Mari|gold', Sunflower: 'Sun|flower', Dandelion: 'Dande|lion', Moonwort: 'Moon|wort', Rafflesia: 'Raffle|sia', Ginseng: 'Gin|seng', Clematis: 'Clema|tis',
  Paradise: 'Para|dise', Hibiscus: 'Hibis|cus', Saguaro: 'Sagu|aro', Foxtail: 'Fox|tail', Gazania: 'Gaza|nia', Lantana: 'Lan|tana', Papyrus: 'Papy|rus', Ginkgo: 'Gink|go',
  Wollemi: 'Wolle|mi', Wisteria: 'Wiste|ria', Trumpet: 'Trum|pet', Jasmine: 'Jas|mine', Kadupul: 'Kadu|pul' };
const shy = n => n.split(' ').map(w => (SHY[w] ? SHY[w].replace('|', '­') : w)).join(' ');

const TIER_RE = 'Seedling|Shrub|Rare bloom', tier_re = 'seedling|shrub|rare bloom', ELS = 'Sun|Rain|Soil|Wind|Moonlight|Honey';

const BOARD = [ // whole text nodes
  ['Visiting naturalists · 3 bloom each', 'Mehmaan · har ek 3 pankhudi'], ['· tap one to meet them', '· dabao, milo'],
  ['left · tap for a blind cutting', 'bache · dabao, surprise cutting'], ['left · tap to read', 'bache · dabao, padho'],
  ['Nursery', 'Nursery'], ['· tap a plant for its story', '· paudha dabao, kahaani padho'], ['Growers', 'Maali'], ['Garden journal', 'Garden diary'],
  ['The glasshouses on Lantern Hill open for the season.', 'Lalbagh Glass House ke darwaaze khul gaye!'], ['goes first.', 'ki baari pehle.'],
  ['returned elements to keep 10.', 'ne extra saamaan lauta diya, ab haath mein 10.'], ['The season is over.', 'Flower show khatam!'],
  ['had no move and passed.', 'ke paas koi chaal nahi thi, baari skip.'],
  ['Every naturalist has found a host this season.', 'Saare mehmaan kisi na kisi ke garden pahunch gaye.'],
  ['You win the season', 'Flower show tumhara!'],
  ['Start a rematch with the same players, or close the table.', 'Wahi players, ek aur baazi? Ya table band karo.'],
  ['Waiting for the host to start a rematch.', 'Host ke rematch shuru karne ka intezaar.'],
  ['Sending your move…', 'Tumhari chaal ja rahi hai…'], ['One moment.', 'Bas ek second.'], ['Your turn', 'Tumhari baari'],
  ['You can hold 10. Tap your elements in your grower panel to put them back.', 'Haath mein 10 se zyada saamaan nahi chalega. Apne panel mein saamaan dabao aur lautao.'],
  ['Tap elements to collect, or tap a plant to grow or reserve it. Outlined plants are affordable.', 'Saamaan dabao aur uthao, ya paudha dabao: lagao ya cutting rakho. Border wale paudhe abhi lag sakte hain.'],
  ['Final round.', 'Last round!'], ['You are watching this game.', 'Tum yeh game dekh rahe ho.'],
  ['They seem to be offline. The game waits for them to come back.', 'Lagta hai unka net chala gaya. Wapas aane tak game ruka hai.'],
  ['Their move appears as soon as they make it.', 'Unki chaal aate hi yahan dikhegi.'],
  ['No elements left to take, and no plant you can afford. All you can do is pass.', 'Bhandaar khaali hai, aur koi paudha abhi lag nahi sakta. Is baar bas baari chhodo.'], ['Pass', 'Baari chhodo'],
  ['Collect', 'Uthao'], ['Clear', 'Hatao'], ['See results', 'Result dekho'], ['Rematch', 'Ek aur baazi'],
  ['You', 'Tum'], ['Bot', 'Bot'], ['Offline', 'Offline'], ['Plants', 'Paudhe'], ['Elements', 'Saamaan'],
  ['Grows wild:', 'Kahaan milta hai:'], ['You can cultivate this now.', 'Yeh abhi lag sakta hai.'], ['Cultivate', 'Lagao'],
  ['Take a cutting (+1 honey)', 'Cutting rakho (+1 Shahad)'], ['Take a cutting', 'Cutting rakho'], ['Take cutting', 'Cutting lo'],
  ['Cancel', 'Rehne do'], ['Close', 'Band karo'],
  ['Will stay with the first grower who has', 'Jiske garden mein pehle honge'],
  ['plants of these colours, and brings them 3 bloom.', 'itne paudhe in rangon ke, wahin rukenge. Saath mein 3 pankhudi.'],
  // engine error messages
  ['The game is over.', 'Game khatam ho chuka hai.'], ["It isn't your turn.", 'Abhi tumhari baari nahi hai.'], ['Unknown move.', 'Yeh chaal nahi chalegi.'],
  ['Return elements until you hold 10.', 'Pehle extra saamaan lautao, haath mein 10 rehne do.'], ["You don't have that element.", 'Yeh saamaan tumhare paas nahi hai.'],
  ['Take 3 different elements, or 2 of one when the supply has at least 4.', '3 alag cheezein lo, ya ek hi cheez 2, agar bhandaar mein kam se kam 4 hon.'],
  ['You can still make a move.', 'Abhi tumhare paas chaal baaki hai.'],
  ['That plant is not available.', 'Yeh paudha abhi nahi mil sakta.'], ["You can't afford that plant yet.", 'Is paudhe ke liye saamaan abhi kam hai.'],
  ['You already hold 3 cuttings.', 'Tumhare paas pehle se 3 cuttings hain.'], ['Unknown tray.', 'Aisi koi tokri nahi.'], ['That tray is empty.', 'Tokri khaali hai.'],
];

export const DESI = {
  title: 'Lalbagh',
  wordmark: 'लालबाग',
  rules: `<details class="rules" data-keep><summary>Lalbagh kaise khelte hain</summary><ul>
  <li><b>Goal:</b> ${WIN} pankhudi, quick game mein ${QUICK_WIN}. Kisi ne utni chhoo li toh woh round poora hota hai, phir jiski pankhudi sabse zyada, jeet uski.</li>
  <li>Apni baari mein ek hi kaam: <b>saamaan uthao</b>, <b>paudha lagao</b>, ya <b>cutting rakho</b>.</li>
  <li><b>Saamaan uthao:</b> 3 alag cheezein, ya ek hi cheez 2 (agar bhandaar mein kam se kam 4 hon). Ek hi cheez do baar dabao toh 2 milengi.</li>
  <li><b>Paudha lagao:</b> paudhe ka daam saamaan se chukao. Uske baad har paudha poore game apne rang ka 1 saamaan free deta hai.</li>
  <li><b>Cutting rakho:</b> koi paudha baad ke liye rakh lo (ya tokri se surprise wala), aur pao 1 Shahad. Shahad kisi bhi saamaan ki jagah chalta hai. Max ${MAX_CUTTINGS} cuttings.</li>
  <li>Har mehmaan kuch rangon ke paudhe dekhna chahta hai. Tumhare paudhe match hue toh woh khud aa jaata hai, saath mein 3 pankhudi.</li>
  <li>Karne ko kuch bhi nahi bacha? Baari chhodo. Sabne ek ke baad ek baari chhodi toh flower show wahin khatam.</li>
  <li>Haath mein max ${HAND_LIMIT} saamaan; zyada ho toh baari ke end mein lautao. Aakhir mein pankhudi barabar? Jisne kam paudhe lagaaye, jeet uski.</li></ul></details>`,
  exact: [
    [PROLOGUE, 'Hyder Ali ne 1760 mein Bengaluru mein Lalbagh banwaya, aur Tipu Sultan ne ise duniya bhar ke paudhon se bhar diya. 1889 mein beech mein London ke Crystal Palace jaisa ek Glass House khada hua. Ab har Republic Day aur Independence Day pe yahan India ka sabse bada flower show lagta hai. Har state ke maali jagah ke liye bhidte hain, aur Ladakh se Kanyakumari tak ke plant lovers dekhne aate hain ki sabse badhiya kisne ugaaya.'],
    [TIER_LORE[0], 'Ankur har khet aur ghar ki kyaari ke paudhe hain: bajra, mirchi, pudina, genda. Saste hain, koi showpiece nahi, par har ankur agla paudha sasta kar deta hai.'],
    [TIER_LORE[1], 'Bahaar masala bagichon, mandir ke kund aur purani haveliyon ki shaan hai: kesar, kamal, mehndi, mahua. Mehenge hain, par pankhudi laate hain aur mehmaanon ki nazar khinchte hain.'],
    [TIER_LORE[2], 'Nageene legend hain: saltanaton se purane ped, baarah saal mein ek baar khilne wale phool, aise orchid jo gine-chune logon ne dekhe. Sirf sabse ustaad maali hi ek uga paata hai.'],
    ...Object.entries(PLANTS).flatMap(([en, [, where, fact]]) => (PLANT_LORE[en] ? [[PLANT_LORE[en][0], where], [PLANT_LORE[en][1], fact]] : [])),
    ...NAT_LORE.map((t, i) => [t, NATS[i][4]]),
    ...BOARD,
  ],
  patterns: [
    // engine: suggested moves (describe)
    ['^Collect 2 (\\w+)$', '2 $1 uthao'],
    ['^Cultivate (.+) from your cuttings \\((\\d+) bloom, gives (\\w+)\\)$', 'Cutting se $1 lagao ($2 pankhudi, deta hai $3)'],
    ['^Cultivate (.+) \\((\\d+) bloom, gives (\\w+)\\)$', '$1 lagao ($2 pankhudi, deta hai $3)'],
    [`^Take a blind (${tier_re}) cutting$`, 'Tokri se surprise $1 cutting lo'],
    ['^Take a cutting of (.+)$', '$1 ki cutting rakho'],
    // status, buttons and labels
    ['^Collect (\\d+)$', '$1 uthao'],
    ['^Collect (.+)$', '$1 uthao'],
    ['^Return (\\d+) elements?$', '$1 saamaan lautao'],
    ['^Return one (\\w+)$', 'Ek $1 lautao'],
    ['^Return 1 (\\w+)$', '1 $1 lautao'],
    ['^(.+) wins the season$', '$1 ne flower show jeet liya!'],
    ['^(.+) is tending the beds…$', '$1 kyaari mein busy hai…'],
    ["^(.+)'s turn$", '$1 ki baari'],
    ['^Supply · final round$', 'Bhandaar · last round'],
    ['^Supply · round (\\d+)$', 'Bhandaar · round $1'],
    ['^Taking 2 (\\w+)\\.$', '2 $1 le rahe ho.'],
    ['^Selected: (.+?)\\.', 'Chuna: $1.'],
    [' Tap it again to take 2 of the same\\.', ' Dobara dabao toh 2 milenge.'],
    // screen-reader labels and tooltips
    [`^(.+), (${TIER_RE}), (\\d+) bloom, gives (\\w+)$`, '$1, $2, $3 pankhudi, deta hai $4'],
    ['^Gives (\\w+)$', 'Deta hai $1'],
    ['^(.+): read their story$', '$1: kahaani padho'],
    [`^(${TIER_RE}): read about them, or take a blind cutting$`, '$1: inke baare mein padho, ya surprise cutting lo'],
    [`^(${TIER_RE}): read about them$`, '$1: inke baare mein padho'],
    [`^(\\d+) (${ELS}) plants$`, '$1 $2 paudhe'],
    ['^(\\w+), (\\d+) left, (\\d+) selected$', '$1, $2 bache, $3 chune'],
    ['^(\\w+), (\\d+) left$', '$1, $2 bache'],
    ['^(\\d+) bloom$', '$1 pankhudi'],
    // grower panels
    [`^Blind (${tier_re})$`, 'Surprise $1'],
    [' \\(blind\\)$', ' (surprise)'],
    ['^1 plants?$', '1 paudha'],
    ['^(\\d+) plants?$', '$1 paudhe'],
    ['^(\\d+)/(\\d+) cuttings$', 'Cutting $1/$2'],
    ['^(\\d+)/(\\d+) elements$', 'Saamaan $1/$2'],
    ['^Hosted (.+)$', 'Mehmaan: $1'],
    // sheets
    [`^(${TIER_RE}) · (\\d+) bloom · counts as 1 (\\w+) forever$`, '$1 · $2 pankhudi · poore game 1 $3 free'],
    ['^Short (.+); you have (\\d+) honey\\.$', '$1 kam hai; tumhare paas $2 Shahad hai.'],
    ['^Short (.+)\\.$', '$1 kam hai.'],
    ['^(\\d+) left in the tray\\.$', 'Tokri mein $1 bache.'],
    [`^Blind (${tier_re}) cutting$`, 'Surprise $1 cutting'],
    [`^Take the top (${tier_re}) from the tray without seeing it, and gain 1 honey\\. Only you will see which plant it is\\.$`, 'Tokri ka sabse upar wala $1 bina dekhe utha lo, saath mein 1 Shahad. Kaunsa paudha hai, sirf tumhe dikhega.'],
    [`^Take the top (${tier_re}) from the tray without seeing it\\. Only you will see which plant it is\\.$`, 'Tokri ka sabse upar wala $1 bina dekhe utha lo. Kaunsa paudha hai, sirf tumhe dikhega.'],
    // results
    ['^(.+) wins$', '$1 ki jeet'],
    ['^Final bloom after (\\d+) rounds\\.$', '$1 round ke baad kiski kitni pankhudi.'],
    ['^(\\d+) bloom · (\\d+) plants$', '$1 pankhudi · $2 paudhe'],
    // journal (the part after the bold name)
    ['^collected (\\w+), \\1\\.$', 'ne 2 $1 uthaye.'],
    ['^collected (.+), (\\w+)\\.$', 'ne $1 aur $2 uthaye.'],
    ['^collected (.+)\\.$', 'ne $1 uthaya.'],
    ['^cultivated (.+) \\(\\+(\\d+) bloom\\)\\.$', 'ne $1 laga diya (+$2 pankhudi).'],
    ['^cultivated (.+)\\.$', 'ne $1 laga diya.'],
    ['^took a cutting of (.+) and 1 honey\\.$', 'ne $1 ki cutting rakh li, saath mein 1 Shahad.'],
    ['^took a cutting of (.+)\\.$', 'ne $1 ki cutting rakh li.'],
    [`^took a blind (${tier_re}) cutting and 1 honey\\.$`, 'ne tokri se surprise $1 cutting utha li, saath mein 1 Shahad.'],
    [`^took a blind (${tier_re}) cutting\\.$`, 'ne tokri se surprise $1 cutting utha li.'],
    ['^, (.+), visited$', ', $1, ab'],
    ["^'s glasshouse \\(\\+3 bloom\\)\\.$", ' ke garden mein mehmaan (+3 pankhudi).'],
    ['^reached (\\d+) bloom\\. The round plays out, then the season ends\\.$', 'ne $1 pankhudi chhoo li! Yeh round poora hote hi flower show khatam.'],
  ],
  words: [
    ['Glasshouse', 'Lalbagh'], ['glasshouse', 'garden'], ['glasshouses', 'gardens'],
    ['naturalist', 'mehmaan'], ['Naturalist', 'Mehmaan'],
    ...Object.entries(EL), ...Object.entries(TIERS),
    ...Object.entries(PLANTS).flatMap(([en, [d]]) => (shy(en) === en ? [[en, d]] : [[en, d], [shy(en), d]])),
    ...NATS.flatMap(([n, ep, dn, dep]) => [[n, dn], [ep, dep]]),
    ['bloom', 'pankhudi'],
  ],
};

/** How to play slides in Hinglish, same order as `slides` in howto.js. */
export const SLIDES_DESI = [
  {
    title: `${WIN} pankhudi ki race`,
    text: `Sabka apna garden. Paudhe lagao, mehmaan bulao, <b>pankhudi</b> jodo. Kisi ne <b>${WIN} pankhudi</b> (quick game mein ${QUICK_WIN}) chhoo li toh woh round poora hota hai, aur jiski pankhudi sabse zyada, jeet uski.`,
  },
  {
    title: 'Saamaan uthao',
    text: 'Apni baari mein <b>ek</b> hi kaam. Sabse aasaan: <b>3 alag</b> cheezein uthao. Ya <b>ek hi cheez 2</b>, agar bhandaar mein kam se kam 4 hon.',
  },
  {
    title: 'Paudha lagao',
    text: 'Saamaan se daam chukao, paudha tumhara. Paudhe pe likha number uski pankhudi hai. Nursery mein paudha dabao aur laga do.',
  },
  {
    title: 'Paudhe se paudha sasta',
    text: 'Tumhara har paudha poore game <b>apne rang ka 1 saamaan free</b> deta hai. Ek rang ke kuch paudhe jama karo, aur bade paudhe saste ho jaate hain.',
  },
  {
    title: 'Cutting rakho',
    text: `Koi paudha baad ke liye rakh lo, ya tokri se surprise wala, aur pao <b>1 Shahad</b>. Shahad kisi bhi saamaan ki jagah chalta hai. Max ${MAX_CUTTINGS} cuttings.`,
  },
  {
    title: 'Mehmaan aate hain',
    text: 'Har mehmaan kuch rangon ke paudhe dekhna chahta hai. Match hote hi woh khud tumhare garden aa jaata hai, saath mein <b>3 pankhudi</b>.',
  },
  {
    title: 'Do chhote rules',
    text: `Haath mein max <b>${HAND_LIMIT} saamaan</b>; zyada ho toh baari ke end mein lautao. Aakhir mein pankhudi barabar? Jisne <b>kam paudhe</b> lagaaye, jeet uski.`,
  },
];

/** Captions and plant names in the slide pictures. */
export const CAPS_DESI = {
  [`${WIN} bloom wins`]: `${WIN} pankhudi = jeet`,
  '3 different': '3 alag',
  '2 the same (4+ left)': '2 ek jaise (4+ hon)',
  'or': 'ya',
  'Pay the cost': 'Daam chukao',
  'Yours, 1 bloom': 'Tumhara, 1 pankhudi',
  'You own 2 sun plants': 'Tumhare 2 Dhoop paudhe',
  'Costs 3 sun, 2 rain': 'Daam: 3 Dhoop, 2 Baarish',
  'You pay only': 'Tum doge bas',
  'Saved for later': 'Baad ke liye',
  'Honey: any element': 'Shahad: kuch bhi',
  'Wants 4 rain + 4 moon plants': 'Chahiye 4 Baarish + 4 Chandni paudhe',
  'Visits the first to match': 'Jo pehle match kare, uske garden',
  [`Max ${HAND_LIMIT} elements`]: `Max ${HAND_LIMIT} saamaan`,
  ...Object.fromEntries(['Watercress', 'Foxtail', 'Moonflower', 'Marigold', 'Dandelion', 'Sunflower', 'Moonwort'].map(n => [n, PLANTS[n][0]])),
};
