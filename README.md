# Erlig Han

English version is at the bottom of the page.

## Projenin adı

**Erlig Han**: Türk mitolojisinden esinlenen, tek oyunculu, sıra tabanlı kart savaş oyunu (Web dersi LAB dönem projesi).

## Link

- Oyun: https://delfiida.github.io/proje/erlig-han/
- GitHub deposu: https://github.com/Delfiida/proje

## Hazırlayan

Delfin Kara

## Fikir

Kart ve strateji oyunlarını çok seviyorum. Kendi oyunumu yapmaya karar verdiğimde aklıma hemen Türk mitolojisi geldi. Çünkü bizim mitlerimiz de en az diğer mitolojiler kadar zengin, ayrıntılı ve ilgi çekici, ama oyunlarda onlara çok daha az rastlıyoruz.

Bu geniş dünyanın tamamını anlatmak yerine tek bir köşesine odaklandım: yer altının hükümdarı Erlig Han'a. Oyuncu onun masasına oturuyor ve yolda karşısına çıkan varlıklarla kartlarıyla savaşıyor. Tepegöz, Yelbegen, Şahmaran ve Albastı gibi canavarlar Türk mitolojisinden ve halk anlatılarından geliyor. Görünüşlerini hazırlarken anlatılardaki tasvirlere olabildiğince sadık kalmaya çalıştım.

Oyuncu, bin yılı aşkın esaretten kurtulmuş bir savaşçı olarak Erlig Han'ın masasına eğilir ve üç yurt boyunca 41 mitolojik düşmanla kart savaşı yapar. Her yurdun sonunda bir patron bekler; son patron Ker Balık yenilince "Kutalmış" ünvanı kazanılır. Oyun; kart ve strateji oyunlarını, mitolojiyi sevenler için.

<p align="center">
  <img src="erlig-han/resimler/ekran-1.jpg" alt="Ana menü" width="32%">
  <img src="erlig-han/resimler/ekran-2.jpg" alt="Harita" width="32%">
  <img src="erlig-han/resimler/ekran-3.jpg" alt="Savaş" width="32%">
</p>

## İmza etkileşimi

- **Kartla saldırı ve vuruş sayımı:** 52 kartlık, dört takımlı (Igaç, Od, Temür, Suv) desteden 8 kart çekilir; en fazla 5 kartla 10 kombinasyondan biri kurulur. Hasar ekranda adım adım sayılır: temel hasar, kart puanları, mühürler.
- **Çarpılı kart:** Kullanılan ve atılan kartlar harita boyunca çarpılı kalır; kombinasyon kurar ama puan eklemez (iki 7 ile İkiz: 34 / 27 / 20).
- **Masadaki harita:** Masaya düşen bir kâğıt; ayrımda oyuncu savaş, elit, dükkân ya da otağ sembolünü seçer.
- **Mühürler:** 73 mühürden en fazla 6'sı kilimin üstünde taş gibi durur; etki eden taş parlar.
- **Dükkân:** Kamera kilime yaklaşır, satılık 3 mühür yuvarlanarak gelir.

## Görsel dil

- **Tarz:** Karanlık Türk mitolojisi. Arayüz bir web sayfası değil, masadaki nesneler gibi görünür: parşömen, yanık ahşap, demir, taş ve deri.
- **Renkler:** parşömen yazısı `#2a180a`, koyu zemin yazısı `#ece6d8`, bronz vurgu `#c49545`, kritik kart altını `#e0b74f`, çarpı / kan kırmızısı `#d23b3b`, oyuncu canı yeşili `#4b8f6d`, canavarın kalan canı `#e8321f`.
- **Yazı tipleri:** Başlıklarda Grenze Gotisch, metinde Grenze.
- **Görseller:** Oyundaki bütün resimleri ve videoları Google Flow ile, kendi yazdığım tariflerle ürettim.
  - Stil cümlem: *"hand-painted stylized 3D art style of Arcane and Fortiche, rich painterly brushstrokes, earthy golden and muted grey color palette, atmospheric depth"*
  - Örnek prompt (kısaltılmış): *"A cinematic, symmetrical medium shot in the hand-painted stylized 3D art style of Arcane and Fortiche, featuring Erlig Han. [...] He has pale-white skin, eyes as black as coal, and curved eyebrows. [...] his horns resemble tree roots. His whip is a living snake, and his shield is made of crocodile skin. [...] sitting centrally on a rough, jagged wooden throne made of dark splintered planks. [...] Moody, stoic atmosphere, rich painterly brushstrokes, earthy golden and muted grey color palette, atmospheric depth."*
  - Prompta Erlig Han'ın anlatılardaki tasvirini özellikle yazdım, çünkü görünüşünün mitolojiye uymasını istedim.

## Teknolojiler ve kütüphaneler

- HTML5, CSS3 ve Vanilla JavaScript (GitHub Pages).
- Web Animations API ve CSS 3D: animasyonlar ve savaş masası.
- Canvas: canavar tahtasının küle dönüşmesi.
- `localStorage`: kayıt ve ayarlar.
- Node testleri: kurallar, dil ve 1000 oyunluk denge simülasyonu.
- **Harici kütüphane kullanılmadı;** sunucu ve veritabanı yok.

## Yapay zekâ ile nasıl çalıştım

- **Araçlar:** Görseller için Google Flow, kodlama için Gemini (Google Antigravity) ve Claude Code, komutlarımı hazırlamak için Claude. Neyin yapılacağına ben karar verdim.
- **Gemini'den Claude Code'a:** Projeye Google Antigravity'de Gemini ile başladım ve ilk iki aşamayı onunla yaptım. Ortaya çıkan sonuç istediğim gibi olmadığı için kodlamaya Claude Code ile devam ettim. Bu deneyim bana araç seçiminin de projenin bir parçası olduğunu ve çıkan sonucu beğenmediğimde yön değiştirmekten çekinmemem gerektiğini öğretti.
- **En işe yarayan üç prompt:**
  1. *"DÜŞMAN CAN, HASAR VE SAYAÇ (formülle belirle, tahmin etme) … 1000 otomatik oyun oynayan bir denge simülasyonu ekle."* 41 düşmanın değeri elle yazılmadı, denge ölçülebilir oldu.
  2. *"Ben aksini söylemedikçe bütün düğme, yazı, kart ve göstergeler yalnızca masanın üstünde dursun."* Kural sonraki bütün ekranlarda uygulandı.
  3. *"Mühürsüz iki 7 ile İkiz: ikisi çarpısız 34, biri çarpılı 27, ikisi çarpılı 0. Bunları teste ekle."* Somut örnek yanlış anlaşılmadı ve teste dönüştü. Oyunu denedikten sonra bu kuralı değiştirdim: ikisi de çarpılıysa artık 0 değil, kombinasyonun temel hasarı olan 20 vuruyor.
- **Ajanın yanlış yapıp düzelttirdiğim şey:** Savaştaki düğme ve göstergeler Erlig Han'ın kalkanının ve gövdesinin üstüne yerleşmişti; yukarıdaki kuralla düzelttirdim.
- **En önemli tasarım değişikliği:** Kutulu, panelli web sayfası görünümünü bırakıp her şeyi masadaki nesnelere çevirdim (kâğıt harita, taş mühürler, kitapta kurallar). Nedeni: arayüzün hazır şablon ya da yapay zekâ yapımı gibi görünmesini istemedim.
- **Kabul etmediğim öneri:** Otağa "Dinlen" düğmesinin geri gelmesini istemedim; can, video oynarken kendiliğinden doluyor.

## Zorluklar ve öğrendiklerim

Beni en çok zorlayan şey, projenin zamana yayılmasıydı. Yaklaşık iki hafta sürdü ve her gün aynı özenle devam etmek ciddi bir disiplin istedi. Bir yeri düzeltince başka bir yerin bozulabildiğini, bu yüzden her değişiklikten sonra oyunu yeniden denemek gerektiğini gördüm.

En önemli dersim ise yapay zekâ ile çalışmanın "ipini salıp ne yaparsa yapsın" demek olmadığıydı. Ne istediğimi açıkça anlatmam, sonucu kontrol etmem ve gerektiğinde "hayır, böyle değil" demem gerekti. Yapay zekâ işi hızlandırıyor, ama projenin nasıl bir şey olacağına karar vermek hâlâ insana düşüyor.

## Kaynaklar ve lisanslar

- Müzik: Emir Ege Demir, izniyle kullanıldı (`erlig-han/sesler/muzik.mp3`).
- Yazı tipleri: Grenze Gotisch ve Grenze (Omnibus-Type, SIL Open Font License 1.1). Dosyalar ve lisans metinleri `erlig-han/fonts/` klasöründedir.
- Görseller ve videolar: bana ait özgün dosyalar (`erlig-han/resimler/`, `erlig-han/videolar/`). İnternetten görsel, stok fotoğraf ya da başka oyunlara ait görsel kullanılmadı.
- Görsellerin boyama tarzı Arcane dizisinden (Fortiche) esinlenmiştir. Diziden görsel kullanılmamıştır.
- Mühür kategorisi işaretleri: Unicode geometrik işaretler (▲ ■ ● ◆ ✦).
- Kart ve kombinasyon sistemi Balatro'dan ve League of Legends'taki The Demon's Hand mini oyunundan esinlenmiştir. Mühür fikirleri için League of Legends Wiki'den (https://wiki.leagueoflegends.com/en-us/The_Demon%27s_Hand) yararlanılmıştır. Bu proje bu oyunlarla ve yapımcılarıyla bağlantılı değildir.

---

<details>
<summary>English version</summary>

## Project name

**Erlig Han**: a single-player, turn-based card battle game inspired by Turkic mythology (web course LAB term project).

## Link

- Game: https://delfiida.github.io/proje/erlig-han/
- GitHub repository: https://github.com/Delfiida/proje

## Made by

Delfin Kara

## Idea

I love card and strategy games. When I decided to make my own game, Turkic mythology came to mind straight away, because our myths are just as rich, detailed and fascinating as any other mythology, yet we see them far less often in games.

Instead of trying to tell the whole of this vast world, I focused on one corner of it: Erlig Han, the ruler of the underworld. The player sits at his table and fights, with cards, the beings met along the way. Monsters such as Tepegöz, Yelbegen, Şahmaran and Albastı come from Turkic mythology and folk tales. While preparing their looks I tried to stay as close as possible to how the tales describe them.

The player is a warrior freed after more than a thousand years of captivity who leans over Erlig Han's table and fights 41 mythological enemies across three lands. A boss waits at the end of each land; defeating the last boss, Ker Balık, earns the title "Kutalmış". The game is for people who love card and strategy games and mythology.

<p align="center">
  <img src="erlig-han/resimler/ekran-1.jpg" alt="Main menu" width="32%">
  <img src="erlig-han/resimler/ekran-2.jpg" alt="Map" width="32%">
  <img src="erlig-han/resimler/ekran-3.jpg" alt="Battle" width="32%">
</p>

## Signature interaction

- **Card attacks and the hit tally:** 8 cards are drawn from a 52-card deck with four suits (Igaç, Od, Temür, Suv); with up to 5 cards you build one of 10 combinations. The damage is counted step by step on screen: base damage, card points, seals.
- **Crossed cards:** Cards that were played or discarded stay crossed for the whole map; they still build combinations but add no points (İkiz (Pair) with two 7s: 34 / 27 / 20).
- **The map on the table:** A sheet of paper dropped on the table; at a fork the player picks a battle, elite, shop or tent symbol.
- **Seals:** Of the 73 seals, up to 6 sit as stones on the kilim (rug); the stone whose effect fires lights up.
- **The shop:** The camera moves in on the kilim and 3 seals for sale roll in, priced in akçe (coins).

## Visual language

- **Style:** Dark Turkic mythology. The interface looks like objects on the table, not a web page: parchment, burnt wood, iron, stone and leather.
- **Colours:** parchment text `#2a180a`, text on dark `#ece6d8`, bronze accent `#c49545`, critical card gold `#e0b74f`, cross / blood red `#d23b3b`, player health green `#4b8f6d`, enemy health left `#e8321f`.
- **Fonts:** Grenze Gotisch for headings, Grenze for text.
- **Images:** I made every image and video in the game with Google Flow, from prompts I wrote myself.
  - My style phrase: *"hand-painted stylized 3D art style of Arcane and Fortiche, rich painterly brushstrokes, earthy golden and muted grey color palette, atmospheric depth"*
  - Sample prompt (shortened): *"A cinematic, symmetrical medium shot in the hand-painted stylized 3D art style of Arcane and Fortiche, featuring Erlig Han. [...] He has pale-white skin, eyes as black as coal, and curved eyebrows. [...] his horns resemble tree roots. His whip is a living snake, and his shield is made of crocodile skin. [...] sitting centrally on a rough, jagged wooden throne made of dark splintered planks. [...] Moody, stoic atmosphere, rich painterly brushstrokes, earthy golden and muted grey color palette, atmospheric depth."*
  - I deliberately wrote Erlig Han's description from the tales into the prompt, because I wanted his look to match the mythology.

## Technologies and libraries

- HTML5, CSS3 and Vanilla JavaScript (GitHub Pages).
- Web Animations API and CSS 3D: animations and the battle table.
- Canvas: the enemy board crumbling to ash.
- `localStorage`: save and settings.
- Node tests: rules, language and a 1000-game balance simulation.
- **No external libraries were used;** no server or database.

## How I worked with AI

- **Tools:** Google Flow for images, Gemini (Google Antigravity) and Claude Code for coding, Claude for preparing my prompts. I decided what would be done.
- **From Gemini to Claude Code:** I started the project with Gemini in Google Antigravity and did the first two stages with it. The result was not what I wanted, so I continued coding with Claude Code. This taught me that choosing the tool is part of the project too, and that I should not hesitate to change direction when I don't like the result.
- **The three most useful prompts:**
  1. *"DÜŞMAN CAN, HASAR VE SAYAÇ (formülle belirle, tahmin etme) … 1000 otomatik oyun oynayan bir denge simülasyonu ekle."* ("Enemy health, damage and counter: set them with a formula, don't guess … add a balance simulation that plays 1000 automatic games.") The 41 enemies' values were not written by hand and the balance became measurable.
  2. *"Ben aksini söylemedikçe bütün düğme, yazı, kart ve göstergeler yalnızca masanın üstünde dursun."* ("Unless I say otherwise, every button, text, card and indicator stays on the table only.") The rule was applied to every later screen.
  3. *"Mühürsüz iki 7 ile İkiz: ikisi çarpısız 34, biri çarpılı 27, ikisi çarpılı 0. Bunları teste ekle."* ("Pair with two 7s and no seals: neither crossed 34, one crossed 27, both crossed 0. Add these to the tests.") The concrete example wasn't misunderstood and became a test. After playing, I changed this rule: when both are crossed it now hits for 20, the combination's base damage, instead of 0.
- **Something the agent got wrong and I had fixed:** In battle, buttons and indicators sat on top of Erlig Han's shield and body; I had them fixed with the rule above.
- **The most important design change:** I dropped the boxed, panelled web-page look and turned everything into objects on the table (a paper map, stone seals, rules in a book). The reason: I didn't want the interface to look like a ready-made template or something made by AI.
- **A suggestion I rejected:** I didn't want a "Rest" button back at the tent; health fills up by itself while the video plays.

## Challenges and what I learned

What challenged me most was that the project stretched over time. It took about two weeks, and keeping the same care every day took real discipline. I saw that fixing one place can break another, so the game has to be tested again after every change.

My most important lesson was that working with AI does not mean "let go of the reins and let it do whatever it does". I had to explain clearly what I wanted, check the result, and say "no, not like this" when needed. AI speeds the work up, but deciding what the project will be is still up to a person.

## Sources and licences

- Music: Emir Ege Demir, used with permission (`erlig-han/sesler/muzik.mp3`).
- Fonts: Grenze Gotisch and Grenze (Omnibus-Type, SIL Open Font License 1.1). The files and licence texts are in `erlig-han/fonts/`.
- Images and videos: my own original files (`erlig-han/resimler/`, `erlig-han/videolar/`). No images from the internet, stock photos or images from other games were used.
- The painting style of the images is inspired by the Arcane series (Fortiche). No images from the series were used.
- Seal category marks: Unicode geometric shapes (▲ ■ ● ◆ ✦).
- The card and combination system is inspired by Balatro and by The Demon's Hand mini-game in League of Legends. The League of Legends Wiki (https://wiki.leagueoflegends.com/en-us/The_Demon%27s_Hand) was used for seal ideas. This project is not affiliated with these games or their makers.

</details>
