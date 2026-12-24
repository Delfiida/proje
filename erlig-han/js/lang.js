/**
 * lang.js — Türkçe / İngilizce dil desteği (arayüz; oyun kuralı tanımlamaz, harici kütüphane yok).
 *
 * - Türkçe varsayılandır ve oyunun kendi metinleri Türkçedir; Türkçe metinler burada tekrar yazılmaz.
 * - İngilizce: Türkçe metnin karşılığı. Mühür açıklamaları, canavar özellikleri ve Erlig Han'ın sözleri
 *   kimliğe (id) göre tutulur; diğer metinler Türkçe metnin kendisiyle eşlenir, sayılı metinler kalıpla.
 * - Ekran: dil İngilizceyken sayfadaki yazılar (metin ve aria-label/title/alt) bir gözlemciyle çevrilir;
 *   Türkçeye dönünce özgün yazı geri konur. Ölçülen yerler (kitap, diyalog) metni doğrudan tr() ile çevirir.
 * - Çevrilmeyen özel adlar: Erlig Han, canavarlar, takımlar, 10 kombinasyon, 73 mühür, "Kut", "akçe", kişi adları.
 * - Tercih localStorage'da (erligHan.lang.v1). Sayfa yenilenmez; <html lang> dille değişir.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});
  const STORAGE_KEY = "erligHan.lang.v1";
  const LANGS = ["tr", "en"];

  /* ------------------------------ Kimliğe göre metinler ------------------------------ */
  const SEALS_EN = {
    igac: "Strength drawn from the roots. +15 damage to your attack for each Igaç card.",
    yigin: "Every discarded card feeds the rage: +5% damage per card on your next attack. The rage fades once you strike.",
    temur: "Iron hardens under the hammer. +15 damage to your attack for each Temür card.",
    tavrak: "Your blade is always whetted. Every attack deals +15 damage.",
    yalnguz: "The lone wolf bites deeper. Yalın attacks deal +40 damage.",
    cerig: "When the host gathers, the earth shakes. Orda attacks deal +150 damage.",
    cifte_ikiz: "Two pairs, a double oath. Attacks containing Çifte İkiz deal +70 damage.",
    ikiz: "Blood brothers strike together. +30 damage for each pair in your attack.",
    ucleme: "Three arrows need one bow. Üçleme attacks deal +85 damage.",
    akin: "The riders flow in one colour. Akın attacks deal +100 damage.",
    ivmek: "The first blow is the hardest. The first attack of a battle deals +75 damage; the bonus drops by 15 with each attack after.",
    subasi: "Commanders lead the charge. Each Komut card in your attack deals +30 damage.",
    kek: "First blood is the sweetest. The first attack of each battle hits 30% harder.",
    oc: "Vengeance grows with waiting. Every attack deals +25 damage; the bonus grows by 5 after each battle you win.",
    erk: "Power is whole when only lords strike. Attacks made only of Komut cards hit 70% harder.",
    ofke: "A wounded wolf is the most dangerous. At half health or less, your attacks hit 30% harder.",
    es: "Same face, same oath. Attacks made only of cards of the same number hit 70% harder.",
    yalnguz_plus: "The lone wolf's fang sinks deep. Yalın attacks deal +100 damage.",
    ivmek_plus: "Your blade never dulls in this battle. Every attack deals +30 damage.",
    yigin_plus: "Every discarded card turns to embers: +10% damage per card on your next attack. The embers fade once you strike.",
    irteyis: "The omen shifts with every enemy attack. A randomly chosen combination hits 75% harder.",
    cerig_plus: "All the clans under one banner. Orda attacks deal +300 damage.",
    ikiz_plus: "The blood brothers' oath weighs heavy. +70 damage for each pair in your attack.",
    akin_plus: "The raid becomes a flood and takes all before it. Akın attacks deal +200 damage.",
    cifte_ikiz_plus: "The oath of two pairs is sealed in blood. Attacks containing Çifte İkiz deal +140 damage.",
    ucleme_plus: "Three arrows do not break. Üçleme attacks deal +170 damage.",
    saltlik: "One lone strike calls the storm behind it. Your attack after a Yalın hits 125% harder.",
    kek_plus: "The scent of first blood drives the pack mad. The first attack of each battle hits 60% harder.",
    surug: "There is strength in numbers. Attacks with at least 3 cards deal +125 damage.",
    subasi_plus: "Commanders charge to the death. Each Komut card in your attack deals +70 damage.",
    bilge: "The sage tries every path. Each different combination you use in this battle adds +20% damage to your attacks.",
    ariklatma: "A card of fate weakens the foe. If your attack holds a critical card, the enemy's next attack hits 50% softer.",
    korgan: "The shield takes the first blow. In each battle the enemy's first attack hits 50% softer.",
    otama: "The healer's herbs close the wound. Win a battle and regain 40% of the health you lost in it.",
    kuzet: "The watchman never sleeps. Every blow you take is reduced by 1; by 2 while you are below half health.",
    hanlik: "The Han's word holds everywhere. Komut cards you select score even outside the combination.",
    atim: "One more throw. You get 1 extra discard in every battle.",
    kut: "The sky blesses you. +5% critical strike chance.",
    terguci: "A wide table, a full hand. You hold 1 more card.",
    kuc: "Cards of fate fall heavier. Each critical card in your attack adds +25% damage.",
    atim_plus: "Two more throws. You get 2 extra discards in every battle.",
    tuzluk: "Tree and water are of one kin. Igaç and Suv cards count as the same suit.",
    birlik: "Iron and fire share one hearth. Temür and Od cards count as the same suit.",
    tortegu: "Four riders ride the raid too. Bişegü and Akın can be made with 4 cards.",
    casut: "Spies bring the lords. After discarding 2 or 3 cards, the first card you draw is a Komut card.",
    tinis: "A breath to steady yourself. The enemy's attack counter fills 1 turn later.",
    yaruk: "Light carries every colour. As cards count as every suit and turn critical when drawn.",
    tore: "Custom forgives small gaps. Bişegü can be made with at most 1 gap in the sequence.",
    tegsurme: "A saved throw turns to akçe. Win a battle and gain 2 akçe for each discard you did not use.",
    suv: "Water wears down stone with patience. +10% damage to your attack for each Suv card.",
    od: "Fire grows as it spreads. +10% damage to your attack for each Od card.",
    kiyim: "Blood calls for blood. Your attacks hit 70% harder, but you lose 3 health with each attack.",
    alplar: "The Alps love a great foe. You hit elites and bosses 30% harder.",
    tansik: "Only cards of fate make a miracle. Attacks made only of critical cards hit 200% harder.",
    bertik: "Every wound leaves an oath. After each enemy attack, your attacks permanently gain +7 damage.",
    yilki: "Even a stray herd tramples. In attacks with no combination (Yalın), each card deals +35 damage.",
    tokis: "Every card is a blow. +5% damage for each card in your attack.",
    kug: "A repeated tune grows stronger. Each time you use a combination, it gains +50 damage across battles.",
    yug_toreni: "Every mourned card leaves power behind. Your attacks deal +2 damage for each card no longer in the deck.",
    karindas: "Kindred clans fight side by side. Attacks made only of Igaç with Suv, or Od with Temür cards, hit 30% harder.",
    sevinc: "Joy raises your critical strike chance by 20%. This joy fades by 4% with each battle you win.",
    suk: "A rested heart recovers. Win a battle and regain 8% of your missing health.",
    uruk: "Fate passes from kin to kin. When you discard a critical card, its criticality moves to a random card in your hand.",
    yagi: "A lone strike calls on fate. After a Yalın attack, the first card you draw is a critical card.",
    kara_ant: "A black oath, paid in blood. You can discard even with no discards left; each extra card costs 5 health.",
    umuncsuz: "When hope is gone, the hand renews itself. After each enemy attack, 1 random card leaves your hand and a new one comes; no discard is spent.",
    cav: "Your name is known among merchants. Seals cost 1 akçe less, and the first Reroll in each shop is free.",
    tilenci: "Number cards fill the purse. Each attack with at least 3 number cards earns 1 akçe.",
    kagan: "The Kağan hands out 5 akçe at the end of battle. Each attack with a number card lowers this share by 1.",
    yanalama: "Every road is a coin. Win a battle and gain 1 akçe for each different combination you used, up to 3.",
    orum: "The omen grows the harvest. Twice the chance for elites to drop double akçe.",
    kozgu: "The mirror reflects the best. After each enemy attack, the lowest card in your hand becomes a copy of the highest.",
    yanut: "A full five-card answer renews the hand. Attack with 5 cards and 1 random card leaves your hand, a new one comes; no discard is spent."
  };

  const ENEMIES_EN = {
    azmic: "The first foe you meet. It has no special rule.",
    yuha: "Suv cards add no card value to damage.",
    dev: "Temür cards add no card value to damage.",
    karabasan: "Igaç cards add no card value to damage.",
    oksoko: "Od cards add no card value to damage.",
    hortlak: "Komut cards are drawn face down.",
    abasi: "After each enemy attack it restores 8% of its original health.",
    uor: "Your discards are reduced by 1.",
    kormos: "Your discards are reduced by 2.",
    mangus: "Cards of a random suit add no card value to damage.",
    abra: "Every fourth card is drawn face down.",
    semruk: "After each enemy attack it restores 12% of its original health.",
    evren: "You lose 2 health for each card you discard.",
    tepegoz: "After each of its attacks, its attack damage grows by 8.",
    uzut: "Takes 67% damage from attacks with 4 or more cards.",
    ayna: "Takes 50% damage from attacks with 5 cards.",
    yek: "Takes 33.3% damage from attacks with 3 or fewer cards.",
    ickek: "Takes 25% damage from attacks with 2 or fewer cards.",
    yelvici: "After each enemy attack, your hand size drops by 1.",
    gulyabani: "After each enemy attack, your hand size drops by 1.",
    karakoncolos: "Every second enemy attack deals 50% more damage.",
    kumayik: "Attacking with your most used attack type costs 1 akçe.",
    yelmoguz: "Takes 50% damage from attack types used before. The same type used a second time deals 0% damage.",
    kiat: "After each enemy attack, your hand size drops by 1.",
    jeztirnak: "Every second enemy attack deals 75% more damage.",
    ubir: "You lose 1 akçe after each of your attacks.",
    yelbegen: "Attacks of the same type in a row deal 0 damage. The last attack of the previous battle counts too.",
    carsamba_karisi: "An attack holding an even-numbered card deals 50% damage.",
    hirtik: "An attack holding an odd-numbered card deals 50% damage.",
    ala_geyik: "An attack holding a Komut card deals 50% damage.",
    su_anasi: "For each card you discard, its attack damage grows by 1 and its health by 15.",
    bicura: "For each number card you discard, its attack damage grows by 2 and its health by 30.",
    abzar_iyesi: "After an enemy attack, every critical card left in your hand is discarded.",
    peri: "If your attack holds a critical card, you lose 8 health.",
    sahmaran: "At the start of battle and after each of your attacks, a random card in your hand turns to stone and cannot be used.",
    tulpar: "Your first seal is disabled for the whole battle.",
    gokboru: "After each enemy attack, a random seal is disabled until the end of battle.",
    it_barak: "After an enemy attack, critical cards left in your hand are discarded. You lose 10 health for each.",
    albasti: "At the start of battle and after each of your attacks, a random card turns to stone.",
    arcura: "After each enemy attack, a random seal is disabled until the end of battle.",
    ker_balik: "After each of its attacks its curse changes: 1 fewer discard, 1 fewer card in hand, a random suit scores nothing, a random card turns to stone, or a random seal is sealed. A new curse lifts the old one."
  };

  const MAPS_EN = { 1: "Tepegöz's Land", 2: "Yelbegen's Land", 3: "Ker Balık's Land" };

  // Rehberde kombinasyonların yanında kısa karşılık: "İkiz (Pair)"
  const COMBO_GLOSS_EN = {
    yalin: "High Card", ikiz: "Pair", cifte_ikiz: "Two Pair", ucleme: "Three of a Kind", dortleme: "Straight",
    akin: "Flush", orda: "Full House", ulu_kurultay: "Four of a Kind", altin_orda: "Straight Flush", erligin_eli: "Erlig's Hand"
  };

  // Erlig Han'ın sözleri (Harita 1). Sayılar oyunun verisinden gelir (CONFIG).
  const C = () => ErligHan.CONFIG;
  const comboListEn = () => ErligHan.comboConfig.COMBO_CONFIG
    .map((combo) => `${combo.name}: ${combo.id === "yalin" ? "highest card's value" : combo.baseDamage}`).join(" · ");
  const HINTS_EN = {
    map: () => "The road walks itself, mortal. At a fork, choose one of the glowing marks: battle, elite, shop or tent. At the road's end, the lord of this land awaits.",
    combat: () => `You hold ${C().player.handSize} cards. Choose up to ${C().player.maxSelectedCards} and press Attack. What your cards form and how hard they strike is written left of the board.`,
    combos: () => `Cards are counted by their strongest formation. A strike is the formation's base power plus the value of the cards that form it; As counts 11, Komut 10. ${comboListEn()}.`,
    counter: () => "The coin beside the board is the beast's patience. It drops by one with each attack; at zero the beast strikes and the counter is set again. Your health carries from battle to battle.",
    discard: () => `Choose the cards you do not want and press Discard; new ones take their place. You may discard ${C().player.discardsPerCombat} times each battle, at most ${C().player.maxSelectedCards} cards at a time.`,
    critical: () => "As, 10 and Komut cards have golden edges: critical cards. Some beasts loathe them.",
    used: () => "The cards you play and discard are crossed out; the cross stays for this whole map. A crossed card still forms a formation but scores nothing; the formation's own damage still comes. Only Yalın has no damage of its own: if every card you chose is crossed, Yalın falls empty. When all fifty-two cards are crossed, the crosses are wiped. Touch the deck to see which are crossed.",
    enemyRule: () => "Every beast has its nature. Hover over or touch its board; learn its nature and choose your cards to match.",
    elite: () => "This is an elite. It is stronger and leaves more akçe; sometimes its akçe doubles.",
    shop: () => `${C().shop.offerCount} seals come onto the kilim. Hover over or touch one to see what it does; press the price beneath it to buy. Take as many as your akçe allows. Reroll costs ${C().shop.rerollCost} akçe; when you are done, Leave or Continue takes you back to the road. You carry at most 6 seals.`,
    rest: () => `In the tent I hand you ayran. Drink; ${Math.round(C().rest.healMissingRatio * 100)}% of the health you lost returns.`,
    boss: () => "The lord of this land stands before you. Defeat it and the next map opens; your seals, akçe and health come with you, and the crosses are wiped."
  };

  /* ------------------------------ Türkçe metin → İngilizce ------------------------------ */
  const TEXT_EN = {
    // Açılış, menü, harita seçimi
    "Erlig Han": "Erlig Han",
    "Başlangıç": "Opening",
    "Başla": "Start",
    "Ünvan kazandınız:": "You have earned the title:",
    "Yola devam": "Continue",
    "Geç": "Skip",
    "Videoyu geç": "Skip the video",
    "Erlig Han — yolculuğa devam et": "Erlig Han — continue the journey",
    "Erlig Han — oyuna başla": "Erlig Han — start the game",
    "Haritalar": "Maps",
    "Harita seçimi": "Choose a map",
    "Geri dön": "Go back",
    "Dil": "Language",
    "Dili değiştir: Türkçe / English": "Change language: Türkçe / English",
    "Bu harita henüz kilitli.": "This map is still locked.",
    "Hikâye": "Story", "Zor": "Hard", "Şeytan": "Devil",
    // Masa ve kilim
    "Kitabı aç": "Open the book",
    "Mühürlerin": "Your seals",
    "Taşıdığın mühürler": "The seals you carry",
    "Akçen": "Your akçe",
    "Dükkân: satılık mühürler": "Shop: seals for sale",
    "Vazgeç": "Leave",
    "Yenile · ücretsiz": "Reroll · free",
    "Rafın dolu": "Your rack is full",
    "Rafın dolu: bırakacağın mührü seç.": "Your rack is full: choose the seal to leave behind.",
    "Bırak": "Leave behind",
    "Harita: yolda yürü, ayrımda bir sembol seç": "Map: walk the road, choose a mark at each fork",
    "Bu sembol seçilemez.": "This mark cannot be chosen.",
    "Aktif yolculuk bulunamadı.": "No active journey found.",
    "Önce mevcut düğümü tamamlamalısın.": "Finish the current stop first.",
    "Harita noktası bulunamadı.": "Map point not found.",
    "Dükkân açık değil.": "The shop is not open.",
    "Bu mühür satıldı.": "This seal is sold.",
    "Mühür dükkânda bulunamadı.": "Seal not found in the shop.",
    // Harita sembolleri
    "Savaş": "Battle", "Elit savaş": "Elite battle", "Patron": "Boss", "Dükkân": "Shop", "Otağ": "Tent",
    // Savaş
    "Savaş Ekranı": "Battle",
    "Sıradan": "Common", "Elit": "Elite", "Final Boss": "Final Boss", "Nadir": "Rare",
    "Düşman saldırı sayacı": "Enemy attack counter",
    "hamle sonra saldırır, sayaç": "moves until it strikes, counter",
    "Düşman": "Enemy",
    "Kart seçilmedi": "No card selected",
    "Kombinasyon bulunamadı": "No combination",
    "Kapalı kart seçili": "Face-down card selected",
    "kart, hesap": "cards, count",
    ", mühürler": ", seals",
    ". Tur": ". Turn",
    "Savaş başladı.": "The battle has begun.",
    "Savaş Sonucu": "Battle result",
    "Desteyi incele": "Look at the deck",
    "Deste": "Deck",
    "Eli sırala": "Sort the hand",
    "Takıma göre sırala": "Sort by suit",
    "Sayıya göre sırala": "Sort by number",
    "Temizle": "Clear",
    "Eldeki kartlar (en fazla 5 kart seç)": "Cards in hand (choose up to 5)",
    "Saldır": "Attack",
    "At": "Discard",
    "Canın": "Your health",
    "Savaş sona erdiği için kart seçilemez.": "The battle is over; no card can be chosen.",
    "Kart elde bulunamadı.": "Card not found in hand.",
    "Savaş sona erdiği için kart atılamaz.": "The battle is over; no card can be discarded.",
    "Bu savaş için kart atma hakkın tükendi.": "No discards left for this battle.",
    "Atmak için en az 1 kart seçmelisin.": "Choose at least 1 card to discard.",
    "Saldırmak için en az 1 kart seçmelisin.": "Choose at least 1 card to attack.",
    "Taşlaşmış kartla saldırılamaz.": "You cannot attack with a stone card.",
    "kullanılmış: puanı hasara eklenmez": "crossed: its value adds no damage",
    "kritik kart": "critical card",
    "taşlaşmış: saldırıda kullanılamaz, atılabilir": "stone: cannot attack, can be discarded",
    "seçili": "selected",
    "Kapalı kart": "Face-down card",
    "Bütün çarpılar silindi.": "All crosses are wiped.",
    "KRİTİK": "CRITICAL",
    "Kritik": "Critical",
    // Otağ, son
    "Otağ ": "Tent ",
    "Ana Menü": "Main menu",
    "Yolculuk tamamlandı.": "Journey complete.",
    // Kitap
    "Kapat": "Close",
    "Kitap": "Book",
    "Kitabın bölümleri": "Sections of the book",
    "Oyun Rehberi": "Guide",
    "Mühürler": "Seals",
    "Ayarlar": "Settings",
    "Kitabı kapat": "Close the book",
    "Müzik": "Music",
    "Açık": "On",
    "Kapalı": "Off",
    "Ses": "Volume",
    "Müzik dosyası bulunamadı; oyun müziksiz devam ediyor.": "Music file not found; the game goes on without music.",
    "Animasyonlar": "Animations",
    "Azaltılmış": "Reduced",
    "Açık: bütün animasyonlar oynar.": "On: all animations play.",
    "Azaltılmış: animasyonlar kısa ve sade.": "Reduced: animations are short and plain.",
    "Emeği Geçenler": "Credits",
    "Çıkış": "Exit",
    "Ana menüye dön": "Back to main menu",
    "Yeni oyun": "New game",
    "Tüm ilerlemeyi sil": "Erase all progress",
    "Yolculuk biter ve Harita 1'den yeniden başlarsın. Mühür koleksiyonun ve açılan haritalar kalır.":
      "The journey ends and you start again from Map 1. Your seal collection and opened maps remain.",
    "Evet, yeni oyun": "Yes, new game",
    "Yolculuk, açılan haritalar ve mühür koleksiyonu silinir. Bu geri alınamaz.":
      "The journey, opened maps and seal collection are erased. This cannot be undone.",
    "Evet, hepsini sil": "Yes, erase it all",
    "Tasarım, hikâye ve yapım: Delfin Kara": "Design, story and making: Delfin Kara",
    "Müzik: Emir Ege Demir": "Music: Emir Ege Demir",
    "Ders notları ve rehberlik: Muhammet Emre Özkan": "Course notes and guidance: Muhammet Emre Özkan",
    "Emeği ve desteği için hocama, müziğiyle bu dünyaya ses veren Ege'ye ve oynayan herkese teşekkür ederim.":
      "Thanks to my teacher for his work and support, to Ege for giving this world a voice with his music, and to everyone who plays.",
    // Kitap: rehber
    "Kombinasyonlar": "Combinations",
    "Çarpılı kart": "Crossed cards",
    "Takımlar": "Suits",
    "Kart değerleri": "Card values",
    "Sayaç ve atma hakkı": "Counter and discards",
    "Harita sembolleri": "Map marks",
    "kart değeri": "card value",
    "Kombinasyon yoksa seçilenlerin en yüksek çarpısız kartı sayılır.": "With no combination, your highest uncrossed chosen card counts.",
    "Aynı değerde iki kart.": "Two cards of the same value.",
    "İki ayrı ikiz.": "Two separate pairs.",
    "Aynı değerde üç kart.": "Three cards of the same value.",
    "Ardışık beş kart, takım fark etmez.": "Five cards in sequence, any suit.",
    "Aynı takımdan beş kart.": "Five cards of one suit.",
    "Bir Üçleme ve bir İkiz.": "An Üçleme and an İkiz.",
    "Aynı değerde dört kart.": "Four cards of the same value.",
    "Aynı takımdan ardışık beş kart.": "Five cards in sequence, one suit.",
    "Aynı takımdan 10, üç Komut ve As.": "10, three Komut and As of one suit.",
    "Kullandığın ve attığın kartlar bu harita boyunca çarpılı kalır. Çarpılı kart kombinasyon kurar, +0 ekler; temel hasar yine gelir.":
      "Cards you play and discard stay crossed for this map. A crossed card still forms a combination and adds +0; the base damage still comes.",
    "İkisi çarpısız: 20 + 7 + 7": "Both uncrossed: 20 + 7 + 7",
    "Biri çarpılı: 20 + 7 + 0": "One crossed: 20 + 7 + 0",
    "İkisi çarpılı: yalnız temel 20": "Both crossed: only the base 20",
    "Altın kenarlı kartlar kritiktir: As, 10 ve Komut.": "Gold-edged cards are critical: As, 10 and Komut.",
    "Her saldırında sikke bir azalır; sıfırda canavar vurur ve sayaç yeniden dolar.":
      "The coin drops by one with each attack; at zero the beast strikes and the counter fills again.",
    "Sıradan bir canavar.": "A common beast.",
    "Haritanın efendisi; yenince sıradaki harita açılır.": "The lord of the map; defeat it and the next map opens.",
    // Mühür kategorileri
    "Hasar": "Damage", "Savunma": "Defence", "Yardımcı": "Utility", "Ekonomi": "Economy", "Diğer": "Other",
    "bu savaşta kapalı": "sealed in this battle",
    "Bırakılan mühür geri gelmez.": "A seal left behind does not return.",
    "gidilebilir": "reachable", "geçildi": "passed", "kapandı": "closed", "henüz uzak": "still far",
    "kritik": "critical", "kullanılmış": "crossed", "taşlaşmış": "stone",
    "Desteyi kapat": "Close the deck",
    "kilitli": "locked",
    "Haritaya Devam Et": "Back to the Map",
    "Sonraki Haritaya Geç": "On to the Next Map",
    "Yolculuğu Bitir": "End the Journey",
    "Müzik açık, kapatmak için bas": "Music on, press to turn off",
    "Müzik kapalı, açmak için bas": "Music off, press to turn on",
    "Atma hakkı 1 azaldı.": "Discards reduced by 1.",
    "El kapasitesi 1 azaldı.": "Hand size reduced by 1.",
    "Atma hakkın 1 azaldı.": "Your discards dropped by 1.",
    "El kapasiten 1 azaldı.": "Your hand size dropped by 1.",
    "Bir kart taşlaştı.": "A card turned to stone.",
    "Tulpar: kapatacak mühür yok.": "Tulpar: there is no seal to seal.",
    "Aktif ceza: yok (ilk saldırısından sonra gelir).": "Active curse: none (it comes after its first attack).",
    "Bu kat henüz açılmadı.": "This floor is not open yet.",
    "Bu nokta artık seçilemez.": "This point can no longer be chosen.",
    "Savaş zaten sona erdi.": "The battle is already over.",
    "Saldırı yapmak için en az 1 kart seçmelisin.": "Choose at least 1 card to attack.",
    "Taşlaşmış kart saldırıda kullanılamaz (atılabilir).": "A stone card cannot attack (it can be discarded).",
    "Çaşut: çekeceğin sonraki kart komut kartı olacak.": "Çaşut: the next card you draw will be a Komut card.",
    "(kritik ödül: 2 kat!)": "(critical reward: double!)",
    "kapalı bir kart": "a face-down card",
    "Başlangıçta açık": "Open from the start",
    "Deste bitti; kalan kartlar yeniden karıştırıldı.": "The deck ran out; the remaining cards were shuffled again.",
    "Canın tükendi.": "Your health is gone."
  };

  /* Sayılı ve adlı metinler: [kalıp, İngilizce]. $1, $2… yakalanan parçalardır (adlar ve sayılar aynen kalır). */
  const PATTERNS_EN = [
    [/^Yenile · (\d+) akçe$/, "Reroll · $1 akçe"],
    [/^(\d+) akçe$/, "$1 akçe"],
    [/^Boş yuva: (\d+)$/, "Free slots: $1"],
    [/^Akçen yetmiyor \((\d+) akçe gerekli\)\.$/, "Not enough akçe ($1 akçe needed)."],
    [/^En fazla (\d+) kart seçebilirsin\.$/, "You can choose at most $1 cards."],
    [/^Tek seferde en fazla (\d+) kart atabilirsin\.$/, "You can discard at most $1 cards at a time."],
    [/^Kart at, kalan atma hakkı (\d+)$/, "Discard cards, $1 discards left"],
    [/^Dükkân tekliflerini yenile, (ücretsiz|(\d+) akçe)( \(akçen yetmiyor\))?$/,
      (m) => `Reroll the shop's offers, ${m[1] === "ücretsiz" ? "free" : `${m[2]} akçe`}${m[3] ? " (not enough akçe)" : ""}`],
    [/^(.+) mührü( \(bu savaşta kapalı\))?$/, (m) => `${m[1]} seal${m[2] ? " (sealed in this battle)" : ""}`],
    [/^(.+) mührünü (\d+) akçeye satın al(?: \((.+)\))?$/, (m) => `Buy the ${m[1]} seal for ${m[2]} akçe${m[3] ? ` (${lookup(m[3]) || m[3]})` : ""}`],
    [/^(.+) mührünü almak için rafından bir mührü bırakmalısın\. Bıraktığın mühür geri gelmez\.$/,
      "To take the $1 seal you must leave one seal from your rack. A seal left behind does not return."],
    [/^(.+) mührünü bırak, (.+) mührünü al$/, "Leave the $1 seal, take the $2 seal"],
    [/^(\d+) \/ (\d+)$/, "$1 / $2"],
    [/^Canın (\d+) \/ (\d+)\.$/, "Your health $1 / $2."],
    [/^Canın: (\d+) \/ (\d+) · Akçe: (\d+)$/, "Health: $1 / $2 · Akçe: $3"],
    [/^Dinlendin: \+(\d+) can\. Canın (\d+) \/ (\d+)\.$/, "You rested: +$1 health. Your health $2 / $3."],
    [/^Canın zaten dolu: (\d+) \/ (\d+)\.$/, "Your health is already full: $1 / $2."],
    [/^Destede (\d+) · Atılan (\d+) · Kullanılmış (\d+) \/ (\d+)$/, "In deck $1 · Discarded $2 · Crossed $3 / $4"],
    [/^(\d+) kullanılmış kart puansız$/, "$1 crossed cards score nothing"],
    [/^düşman kuralı x(.+)$/, "enemy rule x$1"],
    [/^kritik vuruş şansı %(\d+) \(2 kat\)$/, "critical strike chance $1% (double)"],
    [/^Animasyonlar: (Azaltılmış|Açık)\. Değiştirmek için bas\.$/, (m) => `Animations: ${m[1] === "Açık" ? "On" : "Reduced"}. Press to change.`],
    [/^Elinde (\d+) kart olur\. En çok (\d+) kart seç, Saldır'a bas: vuruş, kombinasyonun temel hasarı ile onu kuran kartların puanıdır\.$/,
      "You hold $1 cards. Choose up to $2 and press Attack: the strike is the combination's base damage plus the value of the cards that form it."],
    [/^Her savaşta (\d+) atma hakkın var; bir atışta en çok (\d+) kart, yerine yenileri gelir\.$/,
      "You have $1 discards each battle; up to $2 cards at a time, and new ones take their place."],
    [/^Güçlü canavar; akçesi bazen (\d+) katı\.$/, "A strong beast; its akçe sometimes doubles (×$1)."],
    [/^Akçen yettikçe (\d+) mühürden istediğini al\.$/, "Buy any of the $1 seals your akçe allows."],
    [/^Kaybettiğin canın %(\d+)'ı geri gelir\.$/, "$1% of the health you lost returns."],
    [/^Bulduğun mühürler: (\d+) \/ (\d+) · Nadir: (\d+) \/ (\d+)\. Bulmadıkların gizli kalır\.$/,
      "Seals found: $1 / $2 · Rare: $3 / $4. Those you have not found stay hidden."],
    [/^(.+): (\d+) hasar verdin( \(kritik vuruş!\))?\.$/, (m) => `${m[1]}: you dealt ${m[2]} damage${m[3] ? " (critical strike!)" : ""}.`],
    [/^(.+) yenildi!$/, "$1 is defeated!"],
    [/^Kritik ×(\d+)$/, "Critical ×$1"],
    [/^(.+) KRİTİK$/, "$1 CRITICAL"],
    [/^Harita (\d+)$/, "Map $1"],
    [/^Sayfa (\d+)(–(\d+))? \/ (\d+)$/, (m) => `Page ${m[1]}${m[2] ? `–${m[3]}` : ""} / ${m[4]}`],
    [/^\? \? \? · (Sıradan|Nadir)$/, (m) => `? ? ? · ${m[1] === "Nadir" ? "Rare" : "Common"}`],
    [/^([+−-]?)%(\d+)$/, "$1$2%"],
    [/^\+(\d+) akçe( \(kritik ödül: 2 kat!\))?\.$/, (m) => `+${m[1]} akçe${m[2] ? " (critical reward: double!)" : ""}.`],
    [/^(.+): (\d+) can kaybettin\.$/, "$1: you lost $2 health."],
    [/^(.+): \+(\d+) akçe\.$/, "$1: +$2 akçe."],
    [/^(.+): \+(\d+) can\.$/, "$1: +$2 health."],
    [/^(.+): (.+) atıldı, yerine yeni kart çekildi\.$/, (m) => `${m[1]}: ${m[2] === "kapalı bir kart" ? "a face-down card" : m[2]} was discarded, a new card was drawn.`],
    [/^Közgü: (.+), (.+) kopyasına dönüştü\.$/, "Közgü: $1 became a copy of $2."],
    [/^(.+): bu savaşta (.+) saldırıları %(\d+) fazla hasar verir\.$/, "$1: in this battle $2 attacks deal $3% more damage."],
    [/^(.+): bonus \+(\d+) oldu\.$/, "$1: the bonus is now +$2."],
    [/^Uruk: kritik etki kapalı bir karta geçti\.$/, "Uruk: the critical mark passed to a face-down card."],
    [/^Uruk: kritik etki (.+) kartına geçti\.$/, "Uruk: the critical mark passed to $1."],
    [/^Kapalı bir kart taşlaştı\.$/, "A face-down card turned to stone."],
    [/^(.+) taşlaştı\.$/, "$1 turned to stone."],
    [/^(\d+)\. yuva$/, "slot $1"],
    [/^(.+) mührü savaş sonuna kadar devre dışı\.$/, "The $1 seal is disabled until the end of battle."],
    [/^(.+) takımı puan vermiyor\.$/, "The $1 suit scores nothing."],
    [/^(.+) mührü kapandı\.$/, "The $1 seal is sealed."],
    [/^Ker Balık'ın yeni cezası: (.+)$/, (m) => `Ker Balık's new curse: ${lookup(m[1]) || m[1]}`],
    [/^Mangus bu savaşta (.+) takımını seçti: bu kartlar puan eklemez\.$/, "In this battle Mangus chose the $1 suit: those cards add no points."],
    [/^(.+) (\d+) can yeniledi\.$/, "$1 restored $2 health."],
    [/^Atma hakkın (\d+) azaldı: (\d+) hak\.$/, "Your discards dropped by $1: $2 left."],
    [/^Evren: attığın (\d+) kart için (\d+) can kaybettin\.$/, "Evren: you lost $2 health for the $1 cards you discarded."],
    [/^(.+) öfkelendi: saldırı hasarı (\d+) oldu\.$/, "$1 is enraged: its attack damage is now $2."],
    [/^El kapasiten (\d+) karta düştü\.$/, "Your hand size fell to $1 cards."],
    [/^Kumayık: en çok kullandığın saldırı türü için (\d+) akçe kaybettin\.$/, "Kumayık: you lost $1 akçe for your most used attack type."],
    [/^Ubır: (\d+) akçe kaybettin\.$/, "Ubır: you lost $1 akçe."],
    [/^(.+) güçlendi: hasar (\d+), can (\d+)\.$/, "$1 grew stronger: damage $2, health $3."],
    [/^(\d+) kritik kart otomatik atıldı\.$/, "$1 critical cards were discarded."],
    [/^Her kritik kart için (\d+) can: toplam (\d+) can kaybettin\.$/, "$1 health for each critical card: you lost $2 health in all."],
    [/^Peri: saldırında kritik kart vardı, (\d+) can kaybettin\.$/, "Peri: your attack held a critical card, you lost $1 health."],
    [/^Tulpar: (.+) mührü bu savaş boyunca devre dışı\.$/, "Tulpar: the $1 seal is disabled for this battle."],
    [/^Aktif ceza: (.+)$/, (m) => `Active curse: ${lookup(m[1]) || m[1]}`],
    [/^Bu savaşta puan eklemeyen takım: (.+)\.$/, "Suit that scores nothing in this battle: $1."],
    [/^Kapalı mühür: (.+)\.$/, "Sealed seal: $1."],
    [/^Harita (\d+) · Kat (\d+)$/, "Map $1 · Floor $2"],
    [/^(.+) saldırdı: (\d+) hasar(?: \((.+) azalttı\))?\.$/, (m) => `${m[1]} struck: ${m[2]} damage${m[3] ? ` (reduced by ${m[3]})` : ""}.`],
    [/^En fazla (\d+) kartla saldırabilirsin\.$/, "You can attack with at most $1 cards."],
    [/^(\d+) kart atıldı\. Kara Ant: sınırın üzerinde attığın her kart için (\d+) can \(toplam (\d+)\)\.$/,
      "$1 cards discarded. Kara Ant: $2 health for each card beyond the limit ($3 in all)."],
    [/^(\d+) kart atıldı\. Kalan atma hakkı: (\d+)\.$/, "$1 cards discarded. Discards left: $2."],
    [/^Kat (\d+): (.+), (.+)$/, (m) => `Floor ${m[1]}: ${lookup(m[2]) || m[2]}, ${lookup(m[3]) || m[3]}`],
    [/^(\d+) puan$/, "$1 points"],
    [/^(Igaç|Od|Temür|Suv) ([^,\s]+(?: \(As\))?)$/, "$1 $2"],
    [/^([^:]+):$/, (m) => `${lookup(m[1]) || m[1]}:`]
  ];

  /* ------------------------------ Durum ------------------------------ */
  let current = "tr";
  const listeners = [];
  const missing = new Set();
  let exact = null;

  function readSaved() {
    try {
      const value = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      return LANGS.includes(value) ? value : "tr";
    } catch (error) {
      return "tr";
    }
  }

  /** Türkçe metin → İngilizce eşlemesi; veri metinleri (mühür, canavar, harita) kimlikten kurulur. */
  function buildExact() {
    const map = new Map(Object.entries(TEXT_EN));
    const { sealData, enemyData, mapSystem } = ErligHan;
    if (sealData) {
      sealData.SEALS.forEach((seal) => {
        if (SEALS_EN[seal.id]) {
          map.set(seal.description, SEALS_EN[seal.id]);
        }
      });
    }
    if (enemyData) {
      enemyData.ENEMIES.forEach((enemy) => {
        if (ENEMIES_EN[enemy.id]) {
          map.set(enemy.ruleText, ENEMIES_EN[enemy.id]);
        }
      });
    }
    if (mapSystem && mapSystem.MAP_LAYOUTS) {
      Object.keys(mapSystem.MAP_LAYOUTS).forEach((key) => {
        if (MAPS_EN[key]) {
          map.set(mapSystem.MAP_LAYOUTS[key].name, MAPS_EN[key]);
        }
      });
    }
    return map;
  }

  /** Çevrilmeyen özel adlar ve zaten İngilizce olan metinler olduğu gibi kalır. */
  function buildKeep() {
    const keep = new Set(["Erlig Han", "ERLİG HAN", "Kut", "akçe", "Igaç", "Od", "Temür", "Suv", "As", "Komut", "TR", "EN", "/"]);
    const { sealData, enemyData, comboConfig } = ErligHan;
    if (sealData) sealData.SEALS.forEach((seal) => keep.add(seal.name));
    if (enemyData) enemyData.ENEMIES.forEach((enemy) => keep.add(enemy.name));
    if (comboConfig) comboConfig.COMBO_CONFIG.forEach((combo) => {
      keep.add(combo.name);
      if (COMBO_GLOSS_EN[combo.id]) keep.add(`${combo.name} (${COMBO_GLOSS_EN[combo.id]})`);
    });
    Object.values(TEXT_EN).forEach((value) => keep.add(value));
    Object.values(SEALS_EN).forEach((value) => keep.add(value));
    Object.values(ENEMIES_EN).forEach((value) => keep.add(value));
    Object.values(MAPS_EN).forEach((value) => keep.add(value));
    return keep;
  }
  let keep = null;
  const producedEn = new Set(); // bu oturumda üretilen İngilizce metinler (yeniden çevrilmez)

  function lookup(rawText) {
    if (!exact) {
      exact = buildExact();
      keep = buildKeep();
    }
    const text = rawText.replace(/\s+/g, " ").trim();
    if (exact.has(text)) {
      return exact.get(text);
    }
    if (keep.has(text) || producedEn.has(text)) {
      return text;
    }
    // Birden çok cümle: her cümle ayrı çevrilir
    const sentences = text.split(/(?<=[.!?)])\s+(?=[A-ZÇĞİÖŞÜ+(0-9])/);
    if (sentences.length > 1) {
      const out = sentences.map((part) => lookup(part));
      if (out.every((part) => part !== null)) {
        return out.join(" ");
      }
    }
    for (const [pattern, replacement] of PATTERNS_EN) {
      const match = text.match(pattern);
      if (match) {
        return typeof replacement === "function" ? replacement(match) : text.replace(pattern, replacement);
      }
    }
    if (text.includes(", ") && !/[.!?]$/.test(text)) {
      const parts = text.split(", ");
      const out = parts.map((part) => lookup(part));
      if (out.every((part) => part !== null)) {
        return out.join(", ");
      }
    }
    if (text.includes(" · ")) {
      const parts = text.split(" · ");
      const out = parts.map((part) => lookup(part));
      if (out.every((part) => part !== null)) {
        return out.join(" · ");
      }
      return parts.map((part, i) => (out[i] === null ? part : out[i])).join(" · ");
    }
    return null;
  }

  /** Görünen metni seçili dile çevirir. Türkçede metnin kendisi döner. */
  function tr(text) {
    if (current === "tr" || typeof text !== "string") {
      return text;
    }
    const trimmed = text.trim();
    if (!trimmed || (!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(trimmed) && !/^[+−-]?%\d+$/.test(trimmed))) {
      return text;
    }
    const found = lookup(trimmed);
    if (found === null) {
      missing.add(trimmed);
      return text;
    }
    producedEn.add(found);
    if (found === trimmed) {
      return text;
    }
    const lead = text.slice(0, text.indexOf(trimmed));
    const tail = text.slice(text.indexOf(trimmed) + trimmed.length);
    return lead + found + tail;
  }

  /** Erlig Han'ın sözü (Harita 1 ipucu): kimliğe göre. */
  function hintText(hint) {
    if (!hint) {
      return "";
    }
    return current === "en" && HINTS_EN[hint.id] ? HINTS_EN[hint.id]() : hint.text;
  }

  /** Rehberdeki kısa karşılık ("Pair"); Türkçede boş. */
  function comboGloss(combo) {
    return current === "en" && COMBO_GLOSS_EN[combo.id] ? COMBO_GLOSS_EN[combo.id] : "";
  }

  /** Rehberdeki kısa karşılık: "İkiz (Pair)"; Türkçede yalnızca ad. */
  function comboLabel(combo) {
    return current === "en" && COMBO_GLOSS_EN[combo.id] ? `${combo.name} (${COMBO_GLOSS_EN[combo.id]})` : combo.name;
  }

  /* ------------------------------ Sayfadaki yazılar ------------------------------ */
  const ATTRS = ["aria-label", "title", "alt", "aria-valuetext"];
  const textRecords = new WeakMap();   // metin düğümü → { src, out }
  const attrRecords = new WeakMap();   // öğe → { ad: { src, out } }
  const tracked = new Set();           // Türkçeye dönerken geri yazılacak düğümler (WeakRef yoksa doğrudan)
  let observer = null;
  let applying = false;

  function skipped(node) {
    const element = node.nodeType === 1 ? node : node.parentElement;
    return !element || Boolean(element.closest("script, style, [data-i18n-skip]"));
  }

  function translateText(node) {
    if (skipped(node)) {
      return;
    }
    const record = textRecords.get(node);
    const value = node.nodeValue;
    if (record && value === record.out) {
      return;
    }
    const out = tr(value);
    if (out !== value) {
      textRecords.set(node, { src: value, out });
      tracked.add(node);
      node.nodeValue = out;
    } else if (record) {
      textRecords.delete(node);
    }
  }

  function translateAttrs(element) {
    if (element.nodeType !== 1 || skipped(element)) {
      return;
    }
    ATTRS.forEach((name) => {
      if (!element.hasAttribute(name)) {
        return;
      }
      const value = element.getAttribute(name);
      const records = attrRecords.get(element) || {};
      if (records[name] && records[name].out === value) {
        return;
      }
      const out = tr(value);
      if (out !== value) {
        records[name] = { src: value, out };
        attrRecords.set(element, records);
        tracked.add(element);
        element.setAttribute(name, out);
      }
    });
  }

  /** Bir alt ağacı hemen çevirir (kitap gibi ölçülen yerler için de kullanılır). */
  function translateTree(root) {
    if (current === "tr" || !root) {
      return root;
    }
    applying = true;
    if (root.nodeType === 3) {
      translateText(root);
    } else if (root.nodeType === 1 || root.nodeType === 11) {
      if (root.nodeType === 1) {
        translateAttrs(root);
      }
      const doc = root.ownerDocument || document;
      const walker = doc.createTreeWalker(root, 5 /* öğe + metin */);
      let node = walker.nextNode();
      while (node) {
        if (node.nodeType === 3) {
          translateText(node);
        } else {
          translateAttrs(node);
        }
        node = walker.nextNode();
      }
    }
    applying = false;
    return root;
  }

  /** Türkçeye dönüş: çevrilmiş yazılar özgün haline döner. */
  function restoreAll() {
    tracked.forEach((node) => {
      if (node.nodeType === 3) {
        const record = textRecords.get(node);
        if (record && node.nodeValue === record.out) {
          node.nodeValue = record.src;
        }
        textRecords.delete(node);
      } else {
        const records = attrRecords.get(node) || {};
        Object.keys(records).forEach((name) => {
          if (node.getAttribute(name) === records[name].out) {
            node.setAttribute(name, records[name].src);
          }
        });
        attrRecords.delete(node);
      }
    });
    tracked.clear();
  }

  function startObserver() {
    if (observer || typeof MutationObserver === "undefined" || typeof document === "undefined") {
      return;
    }
    observer = new MutationObserver((mutations) => {
      if (current === "tr" || applying) {
        return;
      }
      applying = true;
      mutations.forEach((mutation) => {
        if (mutation.type === "characterData") {
          translateText(mutation.target);
        } else if (mutation.type === "attributes") {
          translateAttrs(mutation.target);
        } else {
          mutation.addedNodes.forEach((node) => {
            applying = false;
            translateTree(node);
            applying = true;
          });
        }
      });
      applying = false;
    });
    observer.observe(document.documentElement, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS
    });
  }

  function applyDocumentLang() {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = current;
    }
  }

  /** Dili değiştirir: sayfa yenilenmez; yolculuk ve seçili kartlar olduğu gibi kalır. */
  function set(code) {
    const next = LANGS.includes(code) ? code : "tr";
    if (next === current) {
      return;
    }
    current = next;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, current);
      }
    } catch (error) {
      // Kayıt yazılamazsa dil yine değişir.
    }
    applyDocumentLang();
    if (current === "tr") {
      restoreAll();
    } else if (typeof document !== "undefined") {
      translateTree(document.body);
      if (document.head) {
        const title = document.querySelector("title");
        if (title) {
          translateTree(title);
        }
      }
    }
    listeners.forEach((fn) => {
      try {
        fn(current);
      } catch (error) {
        // Bir dinleyicinin hatası dili bozmaz.
      }
    });
  }

  function init() {
    current = readSaved();
    applyDocumentLang();
    startObserver();
    if (current === "en" && typeof document !== "undefined") {
      translateTree(document.body);
    }
  }

  ErligHan.lang = {
    LANGS,
    init,
    get: () => current,
    set,
    toggle: () => set(current === "tr" ? "en" : "tr"),
    tr,
    hintText,
    comboLabel,
    comboGloss,
    translateTree,
    onChange: (fn) => listeners.push(fn),
    missing,
    // Testler için: kimliğe göre metinler
    SEALS_EN, ENEMIES_EN, MAPS_EN, HINTS_EN, COMBO_GLOSS_EN, TEXT_EN, PATTERNS_EN,
    _setForTest: (code) => { current = code; exact = null; keep = null; }
  };
})(window);
