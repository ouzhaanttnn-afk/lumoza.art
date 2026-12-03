// Generates index.html (English) and tr/index.html (Turkish) from one page template.
// Run with `node scripts/pages.mjs`; `npm run build` runs it first.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const STORE = {
  mihenk: 'https://apps.apple.com/app/mihenk-jeweler-simulator/id6808742428',
  trade: 'https://apps.apple.com/app/tradeup-zero-to-home/id6811362281',
  son: 'https://apps.apple.com/app/hearthwalker/id6818167497',
  stove: 'https://apps.apple.com/app/little-stove-cozy-dungeon/id6831248272',
  sparkle: 'https://apps.apple.com/app/sparkle-fleet/id6831298282',
  ebru: 'https://apps.apple.com/app/ebru-atelier-color-puzzle/id6832235956',
  lamp: 'https://apps.apple.com/app/lamplighter-night-street/id6834639531',
  beat: 'https://apps.apple.com/app/randombeat/id6838036705'
};
const EMAIL = 'alpertosun@lumoza.art';

// Landscape games: theme art is shared, in-game screens follow the page language when the game has both.
const wide = (list, lang) => list.map(n => `/assets/screens/${n.replace('{lang}', lang)}.webp`);
const shots = (name, count) => Array.from({ length: count }, (_, i) => `/assets/screens/${name}-${i + 1}.webp`);

const copy = {
  en: {
    lang: 'en', path: '/', other: { href: '/tr/', label: 'Türkçe', lang: 'tr', aria: 'Siteyi Türkçe görüntüle' },
    title: 'Lumoza Studio — Little games from Ankara',
    description: 'Lumoza Studio is a tiny game studio in Ankara, Türkiye. Eight of our games and apps are on the App Store, from Randombeat and Little Stove to Hearthwalker, TradeUp and Mihenk.',
    ogDescription: 'Little phone games from a tiny studio in Ankara, Türkiye.',
    ogAlt: 'Lumoza Studio — little games from Ankara.',
    locale: 'en_US', otherLocale: 'tr_TR',
    skip: 'Skip to content', homeAria: 'Lumoza, back to top', navAria: 'Main navigation',
    nav: { games: 'Games', studio: 'Studio', contact: 'Contact' },
    h1: 'Lumoza Studio',
    outTitle: 'Out now', motionOff: 'Pause motion', motionOn: 'Play motion', soonTitle: 'Coming soon',
    contactText: 'We read every email, and we love hearing what you played.', contactAction: 'Write to us',
    photoAlt: 'Ankara at dusk: lit windows and a lakeside pavilion in a city park',
    photoCredit: 'Photo of Ankara: “Ankara by night 2013” by OscarKosy, CC BY-SA 3.0, via Wikimedia Commons.',
    footerLine: 'Lumoza Studio, a tiny game studio in Ankara',
    lead: 'A tiny studio in Ankara. We make phone games you can sink into: a goldsmith’s counter, a secondhand market, a hearth that walks.',
    headline: [['Lumoza', ''], ['icon', 'mihenkaynak-icon'], ['makes', ''], ['little', 'rose'], ['icon', 'tradeup-icon'], ['worlds.', 'teal']],
    marquee: 'Our games',
    news: { tag: 'New', text: 'Randombeat is out' },
    seeGames: 'See the games', newTab: ' (opens in a new tab)',
    heroArt: 'The MİHENKAYNAK loading screen with the gold logo on a purple jeweller’s counter.',
    gamesTitle: 'Our games',
    games: {
      mihenk: {
        id: 'mihenk', storeName: 'Mihenk: Jeweler Simulator', name: 'Mihenk', tear: 'MİHENK', sub: 'Jeweler Simulator', tagline: 'Weigh the gold. Read the customer.',
        status: 'On the App Store since 14 September 2026.',
        text: 'Run a little goldsmith’s shop. Test and weigh the gold, haggle with every customer and make a name for yourself in a market where prices never sit still.',
        facts: 'iOS · Simulation · Turkish and English · Free, with optional upgrades', tags: ['Simulation', 'iOS', 'Android soon'],
        store: 'View on the App Store', shots: shots('mihenk', 7), href: STORE.mihenk,
        alts: ['A customer asks for 7.5 grams of gold at the counter', 'The shop dashboard with cash, risks and the day’s sales', 'The finance view with cash, profit and stock lines', 'A restock dialog listing gram gold and Turkish gold coins', 'The stock list with price, margin and sell-through for each piece', 'The workshop with repairs and custom engraving orders', 'The market view with premium packs']
      },
      trade: {
        id: 'trade', storeName: 'TradeUp: Zero to Home', name: 'TradeUp', tagline: 'Read the market. Trade your way up.',
        status: 'On the App Store since 14 October 2026.',
        text: 'Start with almost nothing in a busy secondhand market. Spot the good deals, haggle, fix things up, sell them on and climb all the way to a home of your own.',
        facts: 'iOS · Strategy, simulation · English, Turkish, German and Spanish · Free, with optional upgrades', tags: ['Strategy', 'Simulation', 'iOS'],
        store: 'View on the App Store', shots: shots('trade', 5), href: STORE.trade,
        alts: ['The live market with listings, prices and a filter bar', 'The portfolio with items prepared for sale', 'The path to a first home with savings and house options', 'An item story with a haggle slider and a seller offer', 'Choosing a character and a career style']
      },
      son: {
        id: 'son', storeName: 'Hearthwalker: Horde Survivor', name: 'Hearthwalker', sub: 'Horde Survivor', tagline: 'You don’t carry the fire. You are the fire.',
        status: 'On the App Store since 5 November 2026.',
        text: 'You are a living hearth, born in an Anatolian tile workshop. Walk to gather embers, stop to guard, then send a wave of fire through the ash. Twelve maps, 57 powers, ten hearths.',
        tags: ['Action', 'Survival', 'iOS'], facts: 'iOS · Action, strategy · English, Turkish and four more · First six maps free, no ads',
        store: 'View on the App Store', href: STORE.son, shots: shots('hearth', 6), video: { src: '/assets/screens/hearth-play.mp4', poster: '/assets/screens/hearth-play.webp', alt: 'A short clip of Hearthwalker being played' },
        alts: ['The hearth sending a wave of fire into a horde of ash creatures', 'A tile guardian blocking the road on one of the twelve maps', 'Choosing a power such as Ember Stove or Forked Ember', 'The map picker with twelve maps from Ash Forest to the Mother Hearth', 'The Son Ocak home screen with the hearth, its rank and the Endless Road', 'A late run with cracks of fire across the ground']
      },
      beat: {
        id: 'beat', storeName: 'Randombeat', name: 'Randombeat', tear: 'RANDOMBEAT', cut: 6, tagline: 'Type your laugh. Hear your beat.',
        status: 'On the App Store since 28 November 2026.',
        text: 'Turns the random keyboard laugh you type into a short beat. Twelve styles from trap to Turkish 9/8 and halay, darbuka for Turkish letters, and your friend can answer with their own laugh.',
        tags: ['Music', 'Social', 'iOS'], facts: 'iPhone · Music · Turkish interface · Free, no ads, no account',
        store: 'View on the App Store', href: STORE.beat, shots: shots('beat', 4),
        alts: ['Typing a laugh and watching the keys light up as a dance floor', 'A friend answering with their own laugh', 'A laugh played as halay, one of twelve styles', 'The collection of beat cards with rare sounds']
      },
      stove: {
        id: 'stove', storeName: 'Little Stove: Cozy Dungeon', name: 'Little Stove', sub: 'Cozy Dungeon', tagline: 'Keep the little stove burning.',
        status: 'On the App Store since 16 November 2026.',
        text: 'One ember is left deep underground, and you are its keeper. Gather coal in the dark, hurry back before the fire goes out and warm five giant bosses instead of beating them, across 25 floors.',
        tags: ['Roguelite', 'Cozy', 'iOS'], facts: 'iPhone · Roguelite, action · English and Turkish · First chapter free, no ads',
        store: 'View on the App Store', href: STORE.stove,
        wide: wide(['stove-1', 'stove-2', 'stove-3', 'stove-4', 'stove-5', 'stove-6'], 'en'),
        alts: ['The stove and its ring of light on a city floor, saying daylight is waiting', 'The road map from the Ash Cellar up through the caves to the city', 'Choosing one of three parts to add to the stove', 'A crystal floor where the stove’s light bends through the crystals', 'A floor of lava cracks on the long way to the surface', 'The camp with the workshop, quests, road map and collection']
      },
      lamp: {
        id: 'lamp', storeName: 'Lamplighter: Night Street', name: 'Lamplighter', sub: 'Night Street', tagline: 'Light the lamps. Bring the street back.',
        status: 'On the App Store since 16 November 2026.',
        text: 'The neighbourhood went dark and the zombies came out. Walk with one thumb, stand under a street lamp to light it and watch the street wake up again, across 12 streets with 8 neighbours to rescue.',
        tags: ['Action', 'Survival', 'iOS'], facts: 'iPhone · Action, roguelite · English and Turkish · Free, one thumb, portrait',
        store: 'View on the App Store', href: STORE.lamp, shots: shots('lamp', 6),
        alts: ['A lit street with fairy lights and zombies burning in the lamplight', 'The lamplighter lighting a lamp in a ring of light', 'A crowd of zombies coming down the street', 'Choosing a new card after a level up', 'The lamplighter meeting a neighbour under a lamp', 'Dawn breaks over the rescued street']
      },
      sparkle: {
        id: 'sparkle', storeName: 'Sparkle Fleet', name: 'Sparkle Fleet', tagline: 'Every old ship deserves to shine again.',
        status: 'On the App Store since 15 November 2026.',
        text: 'Start on a tiny city ferry with a hand scraper and end up making a giant cruise ship shine with your own robots and drones. Four ships, 24 levels, no timers. Strangely relaxing.',
        tags: ['Cleaning', 'Relaxing', 'iOS'], facts: 'iPhone · Cleaning simulation · English and Turkish · Paid once, works offline',
        store: 'View on the App Store', href: STORE.sparkle,
        wide: wide(['sparkle-1', 'sparkle-2', 'sparkle-3', 'sparkle-4', 'sparkle-5', 'sparkle-6'], 'en'),
        alts: ['Cleaning the bow deck of a small ferry, 21 percent done', 'The passenger saloon with rows of wooden benches', 'Pressure-washing the night ferry’s restaurant', 'The car deck with vans and a yellow floor machine', 'The pool deck of the cruise ship', 'The theatre with rows of red seats']
      },
      ebru: {
        id: 'ebru', storeName: 'Ebru Atelier: Color Puzzle', name: 'Ebru Atelier', sub: 'Color Puzzle', tagline: 'Sort the colors. Reveal the marbling.',
        status: 'On the App Store since 9 November 2026.',
        text: 'A color sort puzzle with a Turkish twist: mix two colors in the bowl to make a new one, and finish each chapter to reveal a real ebru marbling painting. 500 levels in 26 chapters, and a new marbling every day.',
        tags: ['Puzzle', 'Relaxing', 'iOS'], facts: 'iPhone · Puzzle · English and Turkish · Free, ads can be removed',
        store: 'View on the App Store', href: STORE.ebru, shots: shots('ebru', 7),
        alts: ['A finished level with three stars and a marbling painting', 'Mixing red and blue in the bowl to make purple', 'A chapter artwork revealed in the Ebru Gallery', 'The marbling collection, one painting per chapter', 'A harder level with hidden drops', 'The daily challenge with this week’s streak', 'The atelier shop with drop patterns']
      },
      cat: {
        id: 'cat', name: 'Cat Harbor', tear: 'CAT HARBOR', cut: 4, sub: 'Idle Tycoon', tagline: 'Hire the harbour cats. Bring Istanbul to life.',
        status: 'Coming soon to the App Store.',
        text: 'You are the hardest-working cat in Istanbul. Grab anchovies from the fishing boats, stock your stall, hire helper cats and bring five districts to life, from Karaköy to the Grand Bazaar.',
        tags: ['Idle', 'Cozy', 'iOS'], facts: 'iPhone · Idle tycoon · Eight languages including Turkish · Free, with ads and optional purchases',
        launch: 'Tell me at launch', launchSubject: 'Cat Harbor launch',
        shots: wide(['cat-1-{lang}', 'cat-2-{lang}', 'cat-3-{lang}', 'cat-4-{lang}', 'cat-5-{lang}', 'cat-6-{lang}'], 'en'),
        alts: ['Helper cats at the stalls on the snowy Karaköy quay', 'The Kadıköy market with simit and Turkish coffee', 'The colourful streets of Balat with pomegranate juice and flowers', 'The pier on the Princes’ Islands with roasted corn and ice cream', 'The Grand Bazaar with Turkish delight and mosaic lamps', 'The cat album with 22 cats and 20 outfits']
      },
      bim: {
        id: 'bim', name: 'BIMQUEST', tagline: 'Learn Revit by playing.',
        status: 'In development, in testing on TestFlight.',
        text: 'A mobile game that teaches Revit through play: seven chapters from BIM basics to views and documentation, with a live 2D plan and a 3D model to build.',
        facts: 'iOS · Educational · Turkish', shots: shots('bimquest', 4),
        alts: ['The mission dashboard with chapters and the first mission', 'The first mission with a 2D floor plan and a 3D model', 'A room-boundary mission with wall height and thickness fields', 'The mission guide with a Revit path and hints']
      }
    },
    heroStage: 'The Lumoza logo on a card that hangs from a cord like a lamp in a dark room.',
    webTitle: 'On the web',
    web: {
      id: 'alvera', name: 'Alvera', tagline: 'Value is timeless.',
      status: 'Online at alverakuyumculuk.com.',
      text: 'A website for a jewellery shop in Mamak, Ankara: the collection, today’s gold prices with a gram calculator, and a small panel where the shop updates its own catalogue.',
      facts: 'Website · Ankara, Mamak · Turkish', tags: ['Website', 'Catalogue panel', 'Gold prices'],
      store: 'Visit alverakuyumculuk.com', href: 'https://www.alverakuyumculuk.com/',
      pics: [
        { src: '/assets/screens/alvera-1.webp', alt: 'The Alvera Kuyumculuk home page with its gold logo and the line “Değer zamansızdır”', w: 1000, h: 625, cls: 'shot shot-wide' },
        { src: '/assets/screens/alvera-2.webp', alt: 'The same home page on a phone', w: 390, h: 844, cls: 'shot' }
      ]
    },
    next: 'Next screens', nextAria: 'Show the next screens',
    devTitle: 'Still in the oven',
    dev: [
      { id: 'bim', icon: 'bimquest-icon', name: 'BIMQUEST', pill: 'In TestFlight', genre: 'Educational game', text: 'Learn Revit by playing: seven chapters, a live 2D plan and a 3D model you build yourself.' },
      { id: 'street', icon: 'street-striker-icon', name: 'Street Striker: Zero to Legend', pill: 'Coming soon', genre: 'Arcade RPG', text: 'Street fights with RPG progression: gear up, train and pick roguelite skills between fights.' },
      { id: 'tray', icon: 'trayful-icon', name: 'Trayful Café', pill: 'In development', genre: 'Physics puzzle', text: 'One tray, one clamp, 24 café puzzles. Balance every order and get each delivery there in one piece.' }
    ],
    studioTitle: 'Hi, we’re Lumoza.',
    studioLead: 'A tiny studio in Ankara. We make the kind of small games we’d happily play on the bus home.',
    principles: [
      { h: 'Small worlds', p: 'A goldsmith’s counter, a dark street full of lamps, a ferry to scrub. Each game is one small place you can learn in a minute.' },
      { h: 'Easy to try', p: 'Most of our games are free to download, and you decide whether you want more.' },
      { h: 'Played a lot', p: 'We play every build on a real phone and keep fixing it until it feels right.' }
    ],
    founder: 'Oğuzhan Alper Tosun', founderRole: 'Founder, designs the games',
    wallLabel: 'Our games', wallOut: 'out now',
    contactTitle: 'Say hello.',
    city: 'Ankara, Türkiye', top: 'Back to top',
    footerPlaces: 'Write to us', footerGames: 'Games', footerSite: 'Site',
    footerLinks: { mihenk: 'MİHENKAYNAK on the App Store', trade: 'TradeUp on the App Store', son: 'Hearthwalker on the App Store' },
    legal: '© 2026 Lumoza Studio. Revit is a trademark of Autodesk, Inc. BIMQUEST is an independent project.'
  },
  tr: {
    lang: 'tr', path: '/tr/', other: { href: '/', label: 'English', lang: 'en', aria: 'View this site in English' },
    title: 'Lumoza Studio — Ankara’dan küçük oyunlar',
    description: 'Lumoza Studio, Ankara’da küçük bir oyun stüdyosu. Sekiz oyunumuz ve uygulamamız App Store’da: Randombeat ve Little Stove’dan Hearthwalker, TradeUp ve Mihenk’e.',
    ogDescription: 'Ankara’daki küçük bir stüdyodan telefon oyunları.',
    ogAlt: 'Lumoza Studio — Ankara’dan küçük oyunlar.',
    locale: 'tr_TR', otherLocale: 'en_US',
    skip: 'İçeriğe geç', homeAria: 'Lumoza, başa dön', navAria: 'Ana gezinme',
    nav: { games: 'Oyunlar', studio: 'Stüdyo', contact: 'İletişim' },
    h1: 'Lumoza Studio',
    outTitle: 'Yayında', motionOff: 'Hareketi durdur', motionOn: 'Hareketi başlat', soonTitle: 'Yakında',
    contactText: 'Her e-postayı okuyoruz; ne oynadığını duymak hoşumuza gider.', contactAction: 'Bize yaz',
    photoAlt: 'Akşamüstü Ankara: bir şehir parkında göl kenarında ışıklı pencereler ve bir köşk',
    photoCredit: 'Ankara fotoğrafı: “Ankara by night 2013”, OscarKosy, CC BY-SA 3.0, Wikimedia Commons.',
    footerLine: 'Lumoza Studio, Ankara’da küçük bir oyun stüdyosu',
    lead: 'Ankara’da küçük bir stüdyoyuz. İçinde kaybolacağın telefon oyunları yapıyoruz: bir kuyumcu tezgâhı, bir ikinci el pazarı, yürüyen bir ocak.',
    headline: [['Lumoza', ''], ['icon', 'mihenkaynak-icon'], ['küçük', 'rose'], ['icon', 'tradeup-icon'], ['dünyalar', 'teal'], ['kurar.', '']],
    marquee: 'Oyunlarımız',
    news: { tag: 'Yeni', text: 'Randombeat çıktı' },
    seeGames: 'Oyunlara bak', newTab: ' (yeni sekmede açılır)',
    heroArt: 'Mor bir kuyumcu tezgâhında altın logolu MİHENKAYNAK açılış ekranı.',
    gamesTitle: 'Oyunlarımız',
    games: {
      mihenk: {
        id: 'mihenk', storeName: 'Mihenk: Jeweler Simulator', name: 'Mihenk', tear: 'MİHENK', sub: 'Jeweler Simulator', tagline: 'Altını tart. Müşteriyi oku.',
        status: '14 Eylül 2026’dan beri App Store’da.',
        text: 'Küçük bir kuyumcu dükkânı işlet. Altını test et, tart, her müşteriyle pazarlık yap ve fiyatların hiç durmadığı bir piyasada adını duyur.',
        facts: 'iOS · Simülasyon · Türkçe ve İngilizce · Ücretsiz, isteğe bağlı paketlerle', tags: ['Simülasyon', 'iOS', 'Android yakında'],
        store: 'App Store’da görüntüle', shots: shots('mihenk', 7), href: STORE.mihenk,
        alts: ['Tezgâhta 7,5 gram altın isteyen bir müşteri', 'Nakit, riskler ve günün satışlarıyla dükkân paneli', 'Nakit, kâr ve stok satırlarıyla finans ekranı', 'Gram altın ve ziynet altınlarını listeleyen stok temin penceresi', 'Her parçanın fiyatı, marjı ve satış hızıyla stok listesi', 'Tamir ve özel gravür siparişleriyle atölye', 'Premium paketlerin göründüğü market ekranı']
      },
      trade: {
        id: 'trade', storeName: 'TradeUp: Zero to Home', name: 'TradeUp', tagline: 'Piyasayı oku. Basamak basamak yüksel.',
        status: '14 Ekim 2026’dan beri App Store’da.',
        text: 'Hareketli bir ikinci el pazarına neredeyse sıfırdan gir. İyi fırsatları yakala, pazarlık et, eşyaları toparlayıp yeniden sat ve kendi evine kadar yüksel.',
        facts: 'iOS · Strateji, simülasyon · Türkçe, İngilizce, Almanca ve İspanyolca · Ücretsiz, isteğe bağlı paketlerle', tags: ['Strateji', 'Simülasyon', 'iOS'],
        store: 'App Store’da görüntüle', shots: shots('trade', 5), href: STORE.trade,
        alts: ['İlanlar, fiyatlar ve filtre çubuğuyla canlı pazar', 'Satışa hazırlanan ürünlerle portföy', 'Birikim ve ev seçenekleriyle ilk eve giden yol', 'Pazarlık çubuğu ve satıcı teklifiyle bir ürünün hikâyesi', 'Karakter ve kariyer tarzı seçimi']
      },
      son: {
        id: 'son', storeName: 'Hearthwalker: Horde Survivor', name: 'Hearthwalker', sub: 'Son Ocak', subLang: 'tr', tagline: 'Ateşi taşımıyorsun. Ateş sensin.',
        status: '5 Kasım 2026’dan beri App Store’da.',
        text: 'Anadolu’da bir çini atölyesinde doğmuş canlı bir ocaksın. Yürüyüp köz topla, durup korun, sonra ateş dalgasını külün içine gönder. 12 harita, 57 güç, 10 ocak.',
        tags: ['Aksiyon', 'Hayatta kalma', 'iOS'], facts: 'iOS · Aksiyon, strateji · Türkçe, İngilizce ve dört dil daha · İlk altı harita ücretsiz, reklamsız',
        store: 'App Store’da görüntüle', href: STORE.son, shots: shots('hearth', 6), video: { src: '/assets/screens/hearth-play.mp4', poster: '/assets/screens/hearth-play.webp', alt: 'Hearthwalker’dan kısa bir oynanış videosu' },
        alts: ['Ocağın kül yaratıklarından oluşan sürüye ateş dalgası göndermesi', 'On iki haritadan birinde yolu kesen bir çini muhafızı', 'Köz Sobası veya Çatallı Köz gibi bir güç seçimi', 'Kül Ormanı’ndan Ana Ocak’a on iki haritalık harita seçimi', 'Ocak, rütbesi ve Sonsuz Yol ile Son Ocak ana ekranı', 'Yerde ateş çatlaklarıyla ilerlemiş bir oyun']
      },
      beat: {
        id: 'beat', storeName: 'Randombeat', name: 'Randombeat', tear: 'RANDOMBEAT', cut: 6, tagline: 'Gülüşünü yaz, ritmini dinle.',
        status: '28 Kasım 2026’dan beri App Store’da.',
        text: 'Klavyeye rastgele yazdığın gülüşü kısa bir ritme çevirir. Trap’ten 9/8’liğe ve halaya on iki tarz, Türkçe harflerde darbuka ve zil; arkadaşın da kendi gülüşüyle cevap verir.',
        tags: ['Müzik', 'Sosyal', 'iOS'], facts: 'iPhone · Müzik · Türkçe arayüz · Ücretsiz, reklamsız, hesap gerekmez',
        store: 'App Store’da görüntüle', href: STORE.beat, shots: shots('beat', 4),
        alts: ['Bir gülüş yazıp tuşların dans pisti gibi yanmasını izlemek', 'Arkadaşın kendi gülüşüyle cevap vermesi', 'On iki tarzdan biri olan halayla çalınan bir gülüş', 'Nadir seslerle ritim kartları koleksiyonu']
      },
      stove: {
        id: 'stove', storeName: 'Little Stove: Cozy Dungeon', name: 'Little Stove', sub: 'Cozy Dungeon', tagline: 'Küçük ocağı söndürme.',
        status: '16 Kasım 2026’dan beri App Store’da.',
        text: 'Yerin dibinde tek bir köz kaldı ve onun bekçisi sensin. Karanlıkta kömür topla, ateş sönmeden geri koş ve beş dev boss’u yenmek yerine ısıt: 25 kat boyunca.',
        tags: ['Roguelite', 'Sıcacık', 'iOS'], facts: 'iPhone · Roguelite, aksiyon · Türkçe ve İngilizce · İlk bölüm ücretsiz, reklamsız',
        store: 'App Store’da görüntüle', href: STORE.stove,
        wide: wide(['stove-1', 'stove-2', 'stove-3', 'stove-4', 'stove-5', 'stove-6'], 'tr'),
        alts: ['Bir şehir katında ocak ve ışık halkası: gün ışığı bekliyor diyor', 'Kül Mahzeni’nden mağaralardan geçip şehre çıkan yol haritası', 'Ocağa eklenecek üç parçadan birini seçmek', 'Ocağın ışığının kristallerden kırıldığı bir kristal kat', 'Yüzeye giden uzun yolda lav çatlaklarıyla bir kat', 'Atölye, görevler, yol haritası ve koleksiyonla kamp']
      },
      lamp: {
        id: 'lamp', storeName: 'Lamplighter: Night Street', name: 'Lamplighter', sub: 'Night Street', tagline: 'Lambaları yak, sokağı geri getir.',
        status: '16 Kasım 2026’dan beri App Store’da.',
        text: 'Mahallenin ışıkları söndü, zombiler sokağa döküldü. Tek parmakla yürü, bir sokak lambasının altında durup onu yak ve sokağın yeniden canlandığını izle: 12 sokak, kurtarılacak 8 komşu.',
        tags: ['Aksiyon', 'Hayatta kalma', 'iOS'], facts: 'iPhone · Aksiyon, roguelite · Türkçe ve İngilizce · Ücretsiz, tek parmak, dikey',
        store: 'App Store’da görüntüle', href: STORE.lamp, shots: shots('lamp', 6),
        alts: ['Süs ışıklarıyla aydınlanmış bir sokak, lamba ışığında yanan zombiler', 'Fenercinin ışık halkası içinde bir lambayı yakması', 'Sokaktan gelen bir zombi kalabalığı', 'Seviye atlayınca yeni bir kart seçmek', 'Fenercinin bir lambanın altında bir komşuyla buluşması', 'Kurtarılan sokağın üstünde şafak sökmesi']
      },
      sparkle: {
        id: 'sparkle', storeName: 'Sparkle Fleet', name: 'Sparkle Fleet', tagline: 'Her eski gemi yeniden parlamayı hak eder.',
        status: '15 Kasım 2026’dan beri App Store’da.',
        text: 'Küçük bir şehir vapurunda elinde bir kazıyıcıyla başla, sonunda kendi robot ve dronlarınla dev bir yolcu gemisini pırıl pırıl yap. 4 gemi, 24 seviye, acele yok. Tuhaf biçimde rahatlatıcı.',
        tags: ['Temizlik', 'Rahatlatıcı', 'iOS'], facts: 'iPhone · Temizlik simülasyonu · Türkçe ve İngilizce · Tek seferlik ücret, internetsiz oynanır',
        store: 'App Store’da görüntüle', href: STORE.sparkle,
        wide: wide(['sparkle-1', 'sparkle-2', 'sparkle-3', 'sparkle-4', 'sparkle-5', 'sparkle-6'], 'tr'),
        alts: ['Küçük bir vapurun baş güvertesini temizlemek, yüzde 21 bitti', 'Sıra sıra ahşap banklarıyla yolcu salonu', 'Gece vapurunun restoranını basınçlı suyla yıkamak', 'Minibüsler ve sarı zemin makinesiyle araba güvertesi', 'Yolcu gemisinin havuz güvertesi', 'Sıra sıra kırmızı koltuklarıyla tiyatro']
      },
      ebru: {
        id: 'ebru', storeName: 'Ebru Atelier: Color Puzzle', name: 'Ebru Atelier', sub: 'Color Puzzle', tagline: 'Renkleri ayır, ebruyu ortaya çıkar.',
        status: '9 Kasım 2026’dan beri App Store’da.',
        text: 'Türk ebru sanatıyla buluşan bir renk ayırma bulmacası: kasede iki rengi karıştırıp yenisini yap, her bölümün sonunda gerçek bir ebru tablosu ortaya çıksın. 26 bölümde 500 seviye ve her gün yeni bir ebru.',
        tags: ['Bulmaca', 'Rahatlatıcı', 'iOS'], facts: 'iPhone · Bulmaca · Türkçe ve İngilizce · Ücretsiz, reklamlar kaldırılabilir',
        store: 'App Store’da görüntüle', href: STORE.ebru, shots: shots('ebru', 7),
        alts: ['Üç yıldızla biten bir seviye ve bir ebru tablosu', 'Kasede kırmızıyla maviyi karıştırıp mor yapmak', 'Ebru Galerisi’nde ortaya çıkan bir bölüm tablosu', 'Her bölüme bir tablo düşen ebru koleksiyonu', 'Gizli damlalarla daha zor bir seviye', 'Bu haftanın serisiyle günlük meydan okuma', 'Damla desenleriyle atölye dükkânı']
      },
      cat: {
        id: 'cat', name: 'Kedi Limanı', tear: 'KEDİ LİMANI', cut: 5, sub: 'İstanbul', subLang: 'tr', tagline: 'Kedileri işe al, İstanbul’u canlandır.',
        status: 'Yakında App Store’da.',
        text: 'İstanbul’un en çalışkan kedisisin. Balıkçı teknelerinden hamsileri topla, tezgâhını doldur, yardımcı kedileri işe al ve Karaköy’den Kapalıçarşı’ya beş semti canlandır.',
        tags: ['Idle', 'Sıcacık', 'iOS'], facts: 'iPhone · Idle tycoon · Türkçe dahil sekiz dil · Ücretsiz, reklam ve isteğe bağlı satın almalarla',
        launch: 'Çıkınca haber ver', launchSubject: 'Kedi Limanı çıkış haberi',
        shots: wide(['cat-1-{lang}', 'cat-2-{lang}', 'cat-3-{lang}', 'cat-4-{lang}', 'cat-5-{lang}', 'cat-6-{lang}'], 'tr'),
        alts: ['Karlı Karaköy rıhtımında tezgâhlarda yardımcı kediler', 'Simit ve Türk kahvesiyle Kadıköy çarşısı', 'Nar suyu ve çiçeklerle Balat’ın renkli sokakları', 'Közde mısır ve dondurmayla Adalar iskelesi', 'Lokum ve mozaik lambalarla Kapalıçarşı', '22 kedi ve 20 kıyafetle kedi albümü']
      },
      bim: {
        id: 'bim', name: 'BIMQUEST', tagline: 'Revit’i oynayarak öğren.',
        status: 'Geliştirme aşamasında, TestFlight’ta test ediliyor.',
        text: 'Revit’i oyun oynayarak öğreten bir mobil oyun: BIM temellerinden görünüm ve dokümantasyona yedi bölüm; kurabileceğin canlı bir 2B plan ve 3B model.',
        facts: 'iOS · Eğitici · Türkçe', shots: shots('bimquest', 4),
        alts: ['Bölümler ve ilk görevle görev paneli', '2B kat planı ve 3B modelle ilk görev', 'Duvar yüksekliği ve kalınlığı alanlarıyla oda sınırı görevi', 'Revit yolu ve ipuçlarıyla görev rehberi']
      }
    },
    heroStage: 'Karanlık bir odada lamba gibi ipten sarkan, Lumoza logolu bir kart.',
    webTitle: 'Web’de',
    web: {
      id: 'alvera', name: 'Alvera', tagline: 'Değer zamansızdır.',
      status: 'alverakuyumculuk.com’da yayında.',
      text: 'Mamak’taki bir kuyumcu için web sitesi: koleksiyon, gram hesaplayıcılı güncel altın fiyatları ve dükkânın kendi kataloğunu güncellediği küçük bir panel.',
      facts: 'Web sitesi · Ankara, Mamak · Türkçe', tags: ['Web sitesi', 'Katalog paneli', 'Altın fiyatları'],
      store: 'alverakuyumculuk.com’u ziyaret et', href: 'https://www.alverakuyumculuk.com/',
      pics: [
        { src: '/assets/screens/alvera-1.webp', alt: 'Altın logolu ve “Değer zamansızdır” başlıklı Alvera Kuyumculuk ana sayfası', w: 1000, h: 625, cls: 'shot shot-wide' },
        { src: '/assets/screens/alvera-2.webp', alt: 'Aynı ana sayfa telefonda', w: 390, h: 844, cls: 'shot' }
      ]
    },
    next: 'Sonraki ekranlar', nextAria: 'Sonraki ekranları göster',
    devTitle: 'Fırında pişenler',
    dev: [
      { id: 'bim', icon: 'bimquest-icon', name: 'BIMQUEST', pill: 'TestFlight’ta', genre: 'Eğitici oyun', text: 'Revit’i oynayarak öğren: yedi bölüm, canlı bir 2B plan ve kendi kuracağın bir 3B model.' },
      { id: 'street', icon: 'street-striker-icon', name: 'Street Striker: Zero to Legend', pill: 'Yakında', genre: 'Arcade RPG', text: 'RPG ilerlemeli sokak dövüşleri: donan, antrenman yap, dövüşler arasında roguelite yetenekler seç.' },
      { id: 'tray', icon: 'trayful-icon', name: 'Trayful Café', pill: 'Geliştiriliyor', genre: 'Fizik bulmacası', text: 'Tek tepsi, tek kıskaç, 24 kafe bulmacası. Siparişi dengele, her teslimatı tek parça ulaştır.' }
    ],
    studioTitle: 'Merhaba, biz Lumoza.',
    studioLead: 'Ankara’da küçük bir stüdyoyuz. Eve dönerken otobüste seve seve oynayacağımız küçük oyunlar yapıyoruz.',
    principles: [
      { h: 'Küçük dünyalar', p: 'Bir kuyumcu tezgâhı, lambaları sönmüş bir sokak, temizlenecek bir vapur. Her oyun bir dakikada öğrenilen küçük bir yer.' },
      { h: 'Denemesi kolay', p: 'Oyunlarımızın çoğu ücretsiz; devamını isteyip istemediğine sen karar verirsin.' },
      { h: 'Bol bol oynandı', p: 'Her sürümü gerçek bir telefonda oynuyor, içimize sinene kadar düzeltiyoruz.' }
    ],
    founder: 'Oğuzhan Alper Tosun', founderRole: 'Kurucu, oyunları tasarlıyor',
    wallLabel: 'Oyunlarımız', wallOut: 'yayında',
    contactTitle: 'Merhaba de.',
    city: 'Ankara, Türkiye', top: 'Başa dön',
    footerPlaces: 'Bize yazın', footerGames: 'Oyunlar', footerSite: 'Site',
    footerLinks: { mihenk: 'MİHENKAYNAK, App Store’da', trade: 'TradeUp, App Store’da', son: 'Hearthwalker, App Store’da' },
    legal: '© 2026 Lumoza Studio. Revit, Autodesk, Inc.’in ticari markasıdır. BIMQUEST bağımsız bir projedir.'
  }
};

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href, text, t, cls = '', aria = '') =>
  `<a${cls ? ` class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener noreferrer"${aria ? ` aria-label="${esc(aria)}${esc(t.newTab)}"` : ''}>${text}${aria ? '' : `<span class="visually-hidden">${esc(t.newTab)}</span>`}</a>`;

// Hearthwalker's embers: fixed positions and timings so the page is the same on every build.
const EMBERS = Array.from({ length: 22 }, (_, i) => {
  const x = (i * 37 + 11) % 100, size = [5, 7, 9, 6, 11, 8][i % 6], dur = 6 + ((i * 7) % 6), delay = -((i * 1.37) % dur), drift = ((i * 23) % 80) - 40;
  return `<span style="--x:${x}%;--s:${size}px;--t:${dur}s;--d:${delay.toFixed(2)}s;--dx:${drift}px"></span>`;
}).join('');

// A small ambient layer for every world, taken from what the game is about:
// gold leaf falling in the goldsmith's shop, price ticks rising in TradeUp, stones catching the light for Alvera.
const particles = (n, seed) => Array.from({ length: n }, (_, i) => {
  const k = i * seed;
  const x = (k * 37 + 11) % 100, y = (k * 53 + 7) % 90, s = [6, 9, 12, 8, 14, 10][i % 6], t = 7 + ((k * 7) % 7), d = -((k * 1.37) % t), dx = ((k * 23) % 80) - 40, r = (k * 47) % 360;
  return `<span style="--x:${x}%;--y:${y}%;--s:${s}px;--t:${t}s;--d:${d.toFixed(2)}s;--dx:${dx}px;--r:${r}deg"></span>`;
}).join('');
const FX = { mihenk: particles(16, 1), trade: particles(14, 3), alvera: particles(16, 5), stove: particles(14, 7), sparkle: particles(14, 11), hero: particles(12, 13), beat: particles(14, 29), ebru: particles(10, 17), lamp: particles(16, 19), cat: particles(18, 23) };

// The games hang around the Lumoza card like smaller lamps, each on its own cord; each one leads to its window.
const HANG = [
  { id: 'mihenk', icon: 'mihenkaynak-icon', x: 5, c: 0.4, s: 0.36, t: 5.2, d: -1.1, keep: true },
  { id: 'trade', icon: 'tradeup-icon', x: 13, c: 0.8, s: 0.4, t: 6.4, d: -3.0 },
  { id: 'son', icon: 'son-ocak-icon', x: 21, c: 0.18, s: 0.38, t: 4.6, d: -2.2 },
  { id: 'cat', icon: 'cat-harbor-icon', x: 29, c: 0.62, s: 0.4, t: 5.4, d: -4.1 },
  { id: 'ebru', icon: 'ebru-atelier-icon', x: 37, c: 0.3, s: 0.36, t: 5.7, d: -0.9 },
  { id: 'beat', icon: 'randombeat-icon', x: 63, c: 0.5, s: 0.38, t: 5.1, d: -2.4 },
  { id: 'stove', icon: 'little-stove-icon', x: 71, c: 0.16, s: 0.4, t: 5.8, d: -0.4 },
  { id: 'lamp', icon: 'lamplighter-icon', x: 79, c: 0.7, s: 0.38, t: 6.1, d: -2.7 },
  { id: 'street', icon: 'street-striker-icon', x: 87, c: 0.34, s: 0.34, t: 4.9, d: -3.6, href: '#dev-title', name: 'Street Striker: Zero to Legend' },
  { id: 'sparkle', icon: 'sparkle-fleet-icon', x: 95, c: 0.84, s: 0.38, t: 6.9, d: -1.8, keep: true }
];
const hangers = (t) => `<ul class="hangers" aria-label="${esc(t.nav.games)}">
          ${HANG.map(h => `<li class="hang${h.keep ? ' is-keep' : ''}" style="--x:${h.x}%;--c:${h.c};--s:${h.s};--t:${h.t}s;--d:${h.d}s"><a href="${h.href || `#g-${h.id}`}" aria-label="${esc(h.name || t.games[h.id].name)}"><span class="hang-cord"></span><img src="/assets/games/${h.icon}.webp" alt="" width="256" height="256" decoding="async"></a></li>`).join('\n          ')}
        </ul>`;

// Each game is a lit window in the dark room: its own colour, its own light, its real screens.
const FLIP = new Set(['stove', 'sparkle', 'son', 'mihenk']);
function exhibit(t, key, first = false) {
  // The first window peeks above the fold, so its screens load at once; the rest load as they come near.
  const load = first ? 'eager' : 'lazy';
  const g = key === 'alvera' ? t.web : t.games[key];
  const screens = g.shots || g.wide;
  const phone = (src, i) => `<img class="frame" data-shot src="${src}" alt="${esc(g.alts[i])}" width="540" height="1169" loading="${load}" decoding="async">`;
  const land = (src, i, cls = '') => `<img class="frame-land${cls}" data-shot src="${src}" alt="${esc(g.alts[i])}" width="960" height="444" loading="${load}" decoding="async">`;
  let media;
  if (key === 'alvera') {
    media = `<div class="media media-web"><img class="frame-web" src="${g.pics[0].src}" alt="${esc(g.pics[0].alt)}" width="1000" height="625" loading="lazy" decoding="async"><img class="frame" src="${g.pics[1].src}" alt="${esc(g.pics[1].alt)}" width="390" height="844" loading="lazy" decoding="async"></div>`;
  } else if (g.wide) {
    media = `<div class="media media-land">${land(g.wide[0], 0, ' is-big')}${land(g.wide[1], 1)}${land(g.wide[2], 2)}</div>`;
  } else if (g.video) {
    media = `<div class="media media-phone">${phone(g.shots[0], 0)}<video class="frame" src="${g.video.src}" poster="${g.video.poster}" width="540" height="960" muted loop playsinline data-autoplay preload="none" aria-label="${esc(g.video.alt)}"></video>${phone(g.shots[1], 1)}</div>`;
  } else {
    media = `<div class="media media-phone">${phone(g.shots[0], 0)}${phone(g.shots[1], 1)}${phone(g.shots[2], 2)}</div>`;
  }
  const slots = key === 'alvera' ? 0 : g.wide ? 3 : g.video ? 2 : 3;
  const data = slots && screens.length > slots ? ` data-screens='${JSON.stringify(screens.map((src, i) => ({ src, alt: g.alts[i] })))}'` : '';
  const actions = [];
  if (g.href) actions.push(ext(g.href, esc(g.store), t, 'button'));
  if (g.launch) actions.push(`<a class="button" href="mailto:${EMAIL}?subject=${encodeURIComponent(g.launchSubject)}">${esc(g.launch)}</a>`);
  if (data) actions.push(`<button class="next" type="button" data-next aria-label="${esc(t.nextAria)}">${esc(t.next)}</button>`);
  const word = Array.from(g.tear || g.name.toUpperCase());
  const cut = g.cut ?? { mihenk: 3, trade: 4, son: 6, stove: 7, sparkle: 8, ebru: 5, lamp: 4, alvera: 3 }[key];
  // A space at the seam would collapse; keep it as a no-break space so two-word names stay apart.
  const half = [word.slice(0, cut).join(''), word.slice(cut).join('')].map(h => esc(h.replace(/ /g, ' ')));
  const fx = key === 'son' ? `<div class="embers" aria-hidden="true">${EMBERS}</div>` : FX[key] ? `<div class="fx fx-${key}" aria-hidden="true">${FX[key]}</div>` : '';
  return `
        <article class="exhibit world-${key}${FLIP.has(key) ? ' is-flip' : ''}${g.wide ? ' is-land' : ''}" aria-labelledby="g-${key}"${data}>
          <h3 class="tear" id="g-${key}" aria-label="${esc(g.name)}"><span class="tear-a" aria-hidden="true">${half[0]}</span><span class="tear-b" aria-hidden="true">${half[1]}</span></h3>
          <div class="window">
            ${fx}
            ${media}
            <div class="info">
              ${g.sub ? `<p class="sub"${g.subLang ? ` lang="${g.subLang}"` : ''}>${esc(g.sub)}</p>` : ''}
              ${g.tags ? `<ul class="tags">${g.tags.map((tag, i) => `<li class="tag tag-${i % 3}">${esc(tag)}</li>`).join('')}</ul>` : ''}
              <p class="tagline">${esc(g.tagline)}</p>
              <p class="text">${esc(g.text)}</p>
              <p class="facts glass">${esc(g.status)} ${esc(g.facts)}</p>
              <div class="actions">${actions.join('')}</div>
            </div>
          </div>
        </article>`;
}

function render(t) {
  const url = `https://lumoza.art${t.path}`;
  const sameAs = t.lang === 'en' ? 'https://lumoza.art/' : 'https://lumoza.art/tr/';
  // Structured data: the studio, and each released game as an iPhone app, so search engines can tell what is here.
  const org = { '@type': 'Organization', '@id': 'https://lumoza.art/#studio', name: 'Lumoza Studio', alternateName: 'Lumoza', url: sameAs,
    logo: 'https://lumoza.art/assets/brand/lumoza-app-icon.png', email: EMAIL,
    description: t.lang === 'en' ? 'A tiny independent game studio in Ankara, Türkiye.' : 'Ankara’da küçük, bağımsız bir oyun stüdyosu.',
    address: { '@type': 'PostalAddress', addressLocality: 'Ankara', addressCountry: 'TR' },
    founder: { '@type': 'Person', name: 'Oğuzhan Alper Tosun' },
    sameAs: ['https://apps.apple.com/developer/id6808742430'] };
  const apps = Object.values(t.games).filter(g => g.href).map(g => ({
    '@type': 'MobileApplication', name: g.storeName || g.name, url: g.href, operatingSystem: 'iOS',
    applicationCategory: g.id === 'beat' ? 'MultimediaApplication' : 'GameApplication', description: g.text, inLanguage: t.lang,
    image: `https://lumoza.art/assets/games/${ICON[g.id]}.webp`, author: { '@id': 'https://lumoza.art/#studio' },
    offers: { '@type': 'Offer', price: g.id === 'sparkle' ? '3.99' : '0', priceCurrency: 'USD' }
  }));
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, ...apps] });
  return `<!doctype html>
<html lang="${t.lang}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark">
    <meta name="theme-color" content="#2f2826">
    <meta name="apple-itunes-app" content="app-id=${NEWEST_APP}">
    <title>${esc(t.title)}</title>
    <meta name="description" content="${esc(t.description)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Lumoza Studio">
    <meta property="og:locale" content="${t.locale}">
    <meta property="og:locale:alternate" content="${t.otherLocale}">
    <meta property="og:title" content="${esc(t.title)}">
    <meta property="og:description" content="${esc(t.ogDescription)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="https://lumoza.art/assets/og.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(t.ogAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="en" href="https://lumoza.art/">
    <link rel="alternate" hreflang="tr" href="https://lumoza.art/tr/">
    <link rel="alternate" hreflang="x-default" href="https://lumoza.art/">
    <link rel="icon" type="image/svg+xml" href="/assets/brand/lumoza-mark.svg">
    <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png">
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
    <link rel="preload" href="/assets/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preconnect" href="https://api.fontshare.com" crossorigin>
    <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
    <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=clash-display@600&display=swap" media="print" onload="this.media='all'">
    <noscript><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=clash-display@600&display=swap"></noscript>
    <link rel="stylesheet" href="/styles.css">
${t.lang === 'en' ? `    <script>try{var l=localStorage.getItem('lumoza-lang');if(l==='tr'||(!l&&/^tr/i.test(navigator.language))){location.replace('/tr/'+location.hash)}}catch(e){}</script>\n` : ''}    <script>try{if(localStorage.getItem('lumoza-still'))document.documentElement.dataset.still='1'}catch(e){}</script>
    <script type="application/ld+json">${jsonld}</script>
    <script defer src="https://cloud.umami.is/script.js" data-website-id="${UMAMI_ID}" data-domains="lumoza.art,www.lumoza.art"></script>
  </head>
  <body id="top">
    <a class="skip-link" href="#main">${esc(t.skip)}</a>

    <header class="bar">
      <nav class="bar-nav glass" aria-label="${esc(t.navAria)}">
        <a class="bar-mark" href="#top" aria-label="${esc(t.homeAria)}"><img src="/assets/brand/lumoza-icon-96.webp" alt="" width="36" height="36"></a>
        <a href="#games">${esc(t.nav.games)}</a>
        <a href="#studio">${esc(t.nav.studio)}</a>
        <a href="#contact">${esc(t.nav.contact)}</a>
        <a class="bar-lang" href="${t.other.href}" hreflang="${t.other.lang}" lang="${t.other.lang}" aria-label="${esc(t.other.aria)}">${esc(t.other.label)}</a>
      </nav>
    </header>

    <main id="main">
      <section class="hero" aria-labelledby="hero-title">
        <div class="fx fx-stove fx-hero" aria-hidden="true">${FX.hero}</div>
        ${hangers(t)}
        <div class="hero-stage" role="img" aria-label="${esc(t.heroStage)}">
          <div class="badge"><span class="cord"></span><span class="clip"></span><span class="card"><span class="card-slot"></span><svg class="card-logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="256" height="256" rx="115" fill="#B87076"/><path d="M170 116 V334 Q170 374 210 374 H356" fill="none" stroke="#f4ece0" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/><path class="card-spark" d="M330 136 C335 200 346 211 410 216 C346 221 335 232 330 296 C325 232 314 221 250 216 C314 211 325 200 330 136 Z" fill="#70B8A9"/></svg><span class="card-name">Lumoza</span><span class="card-line">Ankara · 2026</span><span class="card-games">${['randombeat-icon', 'little-stove-icon', 'lamplighter-icon', 'sparkle-fleet-icon', 'ebru-atelier-icon'].map(i => `<img src="/assets/games/${i}.webp" alt="" width="256" height="256" decoding="async">`).join('')}</span></span></div>
        </div>
        <div class="rail">
          <h1 id="hero-title">${esc(t.h1)}</h1>
          <div class="rail-actions">
            <a class="news" href="#games"><img src="/assets/games/randombeat-icon.webp" alt="" width="28" height="28" decoding="async"><span><strong>${esc(t.news.tag)}:</strong> ${esc(t.news.text)}</span></a>
            <a class="button" href="#games">${esc(t.seeGames)}</a>
          </div>
        </div>
      </section>

      <section class="room" id="games" aria-labelledby="out-title">
        <h2 class="room-title" id="out-title">${esc(t.outTitle)}</h2>
        <div class="exhibit-grid">
${['beat', 'stove', 'lamp', 'sparkle', 'ebru', 'son', 'trade', 'mihenk'].map((k, i) => exhibit(t, k, i < 2)).join('\n')}
        </div>
      </section>

      <div class="pair">
        <section class="room" aria-labelledby="soon-title">
          <h2 class="room-title" id="soon-title">${esc(t.soonTitle)}</h2>
${exhibit(t, 'cat')}
        </section>
        <section class="room" aria-labelledby="web-title">
          <h2 class="room-title" id="web-title">${esc(t.webTitle)}</h2>
${exhibit(t, 'alvera')}
        </section>
      </div>

      <section class="room oven" aria-labelledby="dev-title">
        <h2 class="room-title" id="dev-title">${esc(t.devTitle)}</h2>
        <ul class="oven-list">
          ${t.dev.map(d => `<li class="oven-row">
            <img src="/assets/games/${d.icon}.webp" alt="" width="${d.id === 'tray' ? 192 : 256}" height="${d.id === 'tray' ? 192 : 256}" loading="lazy" decoding="async">
            <div class="oven-name"><h3>${esc(d.name)}</h3><p>${esc(d.text)}</p></div>
            <p class="oven-genre">${esc(d.genre)}</p>
            <p class="oven-status">${esc(d.pill)}</p>
          </li>`).join('\n          ')}
        </ul>
      </section>

      <section class="studio" id="studio" aria-labelledby="studio-title">
        <div class="studio-copy">
          <h2 id="studio-title">${esc(t.studioTitle)}</h2>
          <p class="statement">${esc(t.studioLead)}</p>
          <ul class="principles">
            ${t.principles.map(p => `<li><h3>${esc(p.h)}</h3><p>${esc(p.p)}</p></li>`).join('\n            ')}
          </ul>
          <p class="founder"><strong>${esc(t.founder)}</strong><span>${esc(t.founderRole)}</span></p>
        </div>
        <ul class="studio-wall" aria-label="${esc(t.wallLabel)}">
          ${[['mihenkaynak-icon', 'Mihenk'], ['tradeup-icon', 'TradeUp'], 'count', ['son-ocak-icon', 'Hearthwalker'], ['ebru-atelier-icon', 'Ebru Atelier'], 'logo', ['little-stove-icon', 'Little Stove'], ['sparkle-fleet-icon', 'Sparkle Fleet'], ['lamplighter-icon', 'Lamplighter'], ['randombeat-icon', 'Randombeat'], ['cat-harbor-icon', 'Cat Harbor'], ['street-striker-icon', 'Street Striker']].map(w => w === 'count'
            ? `<li class="wall-count"><strong>8</strong><span>${esc(t.wallOut)}</span></li>`
            : w === 'logo' ? `<li class="wall-logo"><img src="/assets/brand/lumoza-app-icon-720.webp" alt="Lumoza" width="720" height="720" loading="lazy" decoding="async"></li>`
            : `<li><img src="/assets/games/${w[0]}.webp" alt="${esc(w[1])}" width="256" height="256" loading="lazy" decoding="async"></li>`).join('\n          ')}
        </ul>
      </section>

      <section class="contact" id="contact" aria-labelledby="contact-title">
        <img class="contact-photo" src="/assets/screens/ankara-dusk.webp" alt="${esc(t.photoAlt)}" width="1600" height="1041" loading="lazy" decoding="async">
        <div class="visit-card">
          <h2 id="contact-title">${esc(t.contactTitle)}</h2>
          <p>${esc(t.contactText)}</p>
          <a class="visit-email" href="mailto:${EMAIL}">${EMAIL}</a>
          <p class="visit-city">${esc(t.city)}</p>
          <a class="button visit-button" href="mailto:${EMAIL}">${esc(t.contactAction)}</a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <p class="footer-what">${esc(t.footerLine)}</p>
      <nav class="footer-links" aria-label="${esc(t.footerSite)}">
        <a href="#games">${esc(t.nav.games)}</a>
        <a href="#studio">${esc(t.nav.studio)}</a>
        <a href="#contact">${esc(t.nav.contact)}</a>
        <a href="${t.other.href}" hreflang="${t.other.lang}" lang="${t.other.lang}">${esc(t.other.label)}</a>
        <a href="#top">${esc(t.top)}</a>
        <button class="motion-toggle" type="button" data-motion aria-pressed="false" data-on="${esc(t.motionOn)}" data-off="${esc(t.motionOff)}">${esc(t.motionOff)}</button>
      </nav>
      <p class="footer-legal">${esc(t.legal)}</p>
      <p class="footer-credit">${esc(t.photoCredit)}</p>
    </footer>
    <script type="module" src="/main.js"></script>
  </body>
</html>
`;
}

// The newest game: iPhone Safari shows Apple's own App Store banner for it, and the hero carries a small "New" link.
// When the next game ships, change NEWEST_APP, the news copy and the link above.
const ICON = { mihenk: 'mihenkaynak-icon', trade: 'tradeup-icon', son: 'son-ocak-icon', stove: 'little-stove-icon', sparkle: 'sparkle-fleet-icon', ebru: 'ebru-atelier-icon', lamp: 'lamplighter-icon', beat: 'randombeat-icon' };
const NEWEST_APP = '6838036705';

// Umami (cookie-free visitor statistics). Only counts on the live domain, so local previews stay out of the numbers.
const UMAMI_ID = '3e47b2d9-33f6-4f79-bcc1-4573aa4d9d38';

// Name the clicks worth counting: which game's store page, project sites, launch news, email, language.
const GAME_OF = { id6808742428: 'mihenk', id6811362281: 'tradeup', id6818167497: 'hearthwalker', id6831248272: 'little-stove', id6831298282: 'sparkle-fleet', id6832235956: 'ebru-atelier', id6834639531: 'lamplighter', id6835577811: 'cat-harbor', id6838036705: 'randombeat' };
function track(html, lang) {
  return html.replace(/<(a|button)\b([^>]*)>/g, (tag, name, attrs) => {
    if (attrs.includes('data-umami-event')) return tag;
    const href = (attrs.match(/href="([^"]+)"/) || [])[1] || '';
    let event = '', extra = '';
    const store = href.match(/apps\.apple\.com\/[^"]*(id\d+)/);
    if (store) { event = 'app-store'; extra = ` data-umami-event-game="${GAME_OF[store[1]] || store[1]}"`; }
    else if (href.startsWith('mailto:') && href.includes('subject=')) event = 'launch-news';
    else if (href.startsWith('mailto:')) event = 'email';
    else if (/alverakuyumculuk/.test(href)) { event = 'project-site'; extra = ` data-umami-event-site="${new URL(href).hostname}"`; }
    else if (attrs.includes('hreflang=')) event = 'language';
    else if (attrs.includes('data-next')) event = 'next-screens';
    if (!event) return tag;
    return `<${name}${attrs} data-umami-event="${event}"${extra} data-umami-event-lang="${lang}">`;
  });
}

export async function writePages(root) {
  await mkdir(resolve(root, 'tr'), { recursive: true });
  await writeFile(resolve(root, 'index.html'), track(render(copy.en), 'en'));
  await writeFile(resolve(root, 'tr/index.html'), track(render(copy.tr), 'tr'));
  // The sitemap carries the build date, so search engines see when the page last changed.
  const day = new Date().toISOString().slice(0, 10);
  const alt = `<xhtml:link rel="alternate" hreflang="en" href="https://lumoza.art/"/><xhtml:link rel="alternate" hreflang="tr" href="https://lumoza.art/tr/"/>`;
  await writeFile(resolve(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>https://lumoza.art/</loc><lastmod>${day}</lastmod>${alt}</url>
<url><loc>https://lumoza.art/tr/</loc><lastmod>${day}</lastmod>${alt}</url>
</urlset>
`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await writePages(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
  console.log('Wrote index.html and tr/index.html.');
}
