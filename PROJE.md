# ERLİG HAN — Proje Tasarım ve Mimari Belgesi

## 1. Projenin Tanımı ve Oyun Fikri

**Erlig Han**, Türk mitolojisinden esinlenen, karanlık atmosferli, sıra tabanlı ve stratejik bir tek oyunculu kart savaş oyunudur.

Oyuncu, bin yılı aşkın esaretten kurtulmuş korkusuz bir savaşçının yolculuğunu yönetir. Yeraltı dünyasının karanlık varlıklarıyla savaşır, mühürler keşfeder, gücünü geliştirir ve üç farklı haritada ilerleyerek nihayetinde Ker Balık ile yüzleşir.

Oyunun temel sistemi; kart değerleri, kart takımları, saldırı kombinasyonları, düşmanlara özgü savaş kuralları ve mühürlerin sağladığı etkiler üzerine kuruludur.

Oyun, her yeni yolculukta farklı stratejiler geliştirmeyi ve sınırlı kaynakları doğru kullanmayı gerektiren roguelike ilerleyiş yapısına sahiptir.

## 2. Hedef Kitle

- Sıra tabanlı kart ve deste strateji oyunlarını seven oyuncular.
- Kart kombinasyonları ve kaynak yönetimi üzerine kurulu oyunları tercih edenler.
- Düğüm tabanlı harita ilerleyişi ve roguelike yapıları seven oyuncular.
- Türk mitolojisi temalı özgün yerli dijital oyun deneyimi arayan kullanıcılar.

## 3. Temel Oyun Döngüsü

Oyunun temel ilerleyişi şu sırayla gerçekleşir:

`Ana Menü → Harita Seçimi (yalnızca birden fazla harita açıksa) → Harita → Savaş → Savaş Ödülü → Dükkân veya Dinlenme → Sonraki Karşılaşma → Harita Patronu → Sonraki Harita → Final Boss → Oyun Sonu`

Oyuncu savaşları kazanarak akçe ve ilerleme ödülleri kazanır. Dükkândan mühür satın alabilir, dinlenme noktalarında sağlığını yenileyebilir ve yeni haritalara ilerleyebilir.

Üçüncü haritanın final boss'u Ker Balık yenildiğinde yolculuk tamamlanır.

## 4. Temel Oyun Mekanikleri
### 4.1. Kart Destesi

Oyunda standart iskambil destesinin yapısını temel alan, toplam 52 karttan oluşan sabit bir deste bulunur.

**Kart takımları**

Dört klasik iskambil takımı yerine aşağıdaki Türkçe takım isimleri kullanılır:

- Igaç
- Od
- Temür
- Suv

Her takımda 13 kart bulunur. Böylece dört takımın toplamı 52 kartı oluşturur.

**Kart türleri ve kimlikleri**

Her takımda şu kart türleri yer alır:

- **Sayı kartları:** 2, 3, 4, 5, 6, 7, 8, 9 ve 10.
- **As:** Kart kimliği 0 olarak tanımlanır. Puan değeri 11'dir.
- **Komut-1:** Kraliyet ailesi kartlarından biridir.
- **Komut-2:** Kraliyet ailesi kartlarından biridir.
- **Komut-3:** Kraliyet ailesi kartlarından biridir.

Komut kartları, standart iskambil destesindeki vale, kız ve papaz gibi üç farklı kraliyet ailesi kartının oyun içindeki karşılığıdır. Kartların ekrandaki isimleri Komut-1, Komut-2 ve Komut-3 olarak kullanılır.

**Kart puanları**

- 2–10 arasındaki sayı kartları kendi üzerlerinde yazan değer kadar puan taşır.
- As kartının kimliği 0, puan değeri 11'dir.
- Komut-1, Komut-2 ve Komut-3 kartlarının her biri 10 puandır.

**Kart kimliği ve puan ayrımı**

Kartın kimliği ile saldırı hesaplamalarında kullanılan puan değeri birbirinden ayrı tutulmalıdır. Özellikle As kartı 0 kimliğini korumalı, puan hesabında 11 olarak değerlendirilmelidir. Komut kartlarının 10 puan taşıması, kart kimliklerinin 10 olduğu anlamına gelmez.

**Kart özellikleri**

Kartlar, temel takım ve değer bilgilerinin yanında oyun sırasında kullanılabilecek özel özellikler de taşıyabilir:

- **Kullanılmış:** Daha önce saldırıda veya kart atma işleminde kullanılmış olması. Deste yeniden karıştırıldığında tekrar çekilebilir; ancak kullanılmış kartların özel hasar kuralları korunur.

- **Kritik kart:** As (0), 10, Komut-1, Komut-2 ve Komut-3 kartları kritik kart sayılır. Her takımda 5 kritik kart, destede toplam 20 kritik kart bulunur. Kritik olma durumu kartın kimliğinden gelir; takımını, kimliğini veya puan değerini değiştirmez. Abzar İyesi, Peri ve İt-Barak gibi düşmanların kuralları bu kartlara uygulanır.

Kullanılmış kart özelliği, kartın takımını veya temel kimliğini değiştirmez. Kartın kullanılmış olma durumu ayrı bir özellik olarak saklanmalıdır. Bu bilgi oynanan harita boyunca hiç silinmez; oyuncu yeni bir haritaya geçtiğinde bütün kartlar varsayılana (kullanılmamış) döner.

**Deste kuralları**

- Deste toplam 52 karttan oluşur ve oyun boyunca sabit kalır.
- Her takımdan 13 kart bulunur.
- Kartların takım ve kimlik dağılımı standart 52 kartlık deste yapısına uygun olmalıdır.
- Kartlar rastgele veya varsayımsal biçimde oluşturulmamalıdır.
- Komut kartları saldırı kombinasyonlarında kullanılabilir.
- Kart kimliği, takım bilgisi, puan değeri ve özel durumları kod içerisinde ayrı alanlarda tutulmalıdır.

Kartların özel özelliklerinin hangi koşullarda kazanılacağı ve kaybedileceği, ilgili savaş ve mühür kuralları doğrultusunda uygulanmalıdır.

**Kart değerleriyle ilgili kesinleşen bilgiler:**

- Komut-1, Komut-2 ve Komut-3 kartlarının her biri 10 puandır.
- 0 (As) kartının puan değeri 11'dir.
- Diğer sayı kartları kendi üzerlerinde yazan sayısal değerleri taşır.
- Kartın kimliği ile hesaplamalarda kullanılan puan değeri birbirinden ayrı tutulmalıdır.

Kart dağılımı ve değerleri çözüldü (24.12.2026): her takımda 13 kart (As, 2–10, Komut-1, Komut-2, Komut-3), toplam 52; değerler `js/cardData.js` içindedir.

### 4.2. Savaş Başlangıcı ve El Yönetimi

- Her savaşın başlangıcında oyuncuya 8 kart çekilir.
- Oyuncu elindeki kartlardan en fazla 5 tanesini kullanarak saldırı oluşturabilir.
- Oyuncu kart atarak elini yenileyebilir.
- Oyuncunun her savaşta sabit 3 atma hakkı vardır; bu sayı düşmanın canına bağlı değildir.
- Her atma işleminde en fazla 5 kart atılabilir.
- Düşmanların özel kuralları (ör. Üör, Körmös) bu 3 hakkı azaltabilir.

### 4.3. Deste Döngüsü ve Kullanılmış Kartlar

- Saldırıda kullanılan ve atılan kartlar, deste bitene kadar yeniden çekilmez.
- Deste sıfırlandığında elde bulunan kartlar korunur; kalan kartlar yeniden karıştırılır.
- Oyuncu desteye tıkladığında kullanılan ve atılan kartlar üzeri çarpı işaretiyle gösterilir.
- **Çarpılı kart kuralı (24.12.2026, öncekinin yerine geçer):** Üzeri çarpı işaretli kartlar tekrar çekildiğinde:
  - Kombinasyon kurabilir (kart sayısı ve kombinasyon tespiti bakımından hesaba katılır).
  - Puanı sayılmaz: hasar = kombinasyonun temel hasarı + kombinasyonu kuran çarpısız kartların kendi puanları; mühür bonusları bunun üstüne eklenir.
  - **24.12.2026 gece (proje sahibinin kararı, önceki "hepsi çarpılıysa vuruş 0" kuralının yerine):** çarpılı kart +0 ekler, kombinasyonun temel hasarını silmez; mühür bonusları her zamanki gibi eklenir. Bütün kombinasyonlar için geçerlidir. Örnek (mühürsüz, iki 7 ile İkiz): ikisi çarpısız 34, biri çarpılı 27, ikisi çarpılı 20. Beş kartı da çarpılı Bişegü 100.
  - Yalın'ın temel hasarı yoktur: seçilenler arasındaki en yüksek çarpısız kart sayılır; seçilenlerin hepsi çarpılıysa Yalın 0 vurur ve mühür bonusu eklenmez.
- Kartın takım ve kimlik bilgileri korunur.
- Çarpılar harita boyunca kalır (savaştan savaşa taşınır); yeni haritaya geçilince silinir. 52 kartın hepsi çarpılı olursa bütün çarpılar silinir ve eldeki kartların üzerinde kısa bir animasyonla gösterilir.

### 4.4. Saldırı ve Sayaç Sistemi

Oyunda 10 kesin saldırı kombinasyonu bulunur:

| No. | Kombinasyon  | Temel Hasar | Oluşma Koşulu                                              |
| --: | ------------ | ----------: | ---------------------------------------------------------- |
|   1 | Yalın        |  Kart değeri | Kombo yok. Sadece seçilenlerin en yüksek çarpısız kartı puan kazandırır. |
|   2 | İkiz         |          20 | Aynı değere sahip iki kart.                                |
|   3 | Çifte İkiz   |          40 | İki çift ikili ilişki.                                     |
|   4 | Üçleme       |          80 | Üç kart, aynı değerde.                                     |
|   5 | Bişegü       |         100 | Beş kart, ardışık sıralama ve herhangi bir takım.          |
|   6 | Akın         |         125 | Aynı takımdan beş kart.                                    |
|   7 | Orda         |         175 | İkili ve üçlü bir yapının birleşimi.                       |
|   8 | Ulu Kurultay |         400 | Dört kart, aynı değerde.                                   |
|   9 | Altın Orda   |         600 | Beş kart, ardışık değerde ve aynı takım.                   |
|  10 | Erlig’in Eli |        2000 | Aynı takımdan 10, Komut-1, Komut-2, Komut-3 ve As (0).     |
Yani bir diğer anlatım ile ;

Oyunda toplam 10 farklı saldırı kombinasyonu bulunur. Oyuncu elindeki kartlardan en fazla 5 tanesini seçerek saldırı gerçekleştirir. Seçilen kartların takım ve değer bilgileri incelenerek oluşabilecek saldırı kombinasyonu belirlenir.

Her saldırı kombinasyonunun kendine ait sabit bir temel hasar değeri vardır. Bu temel hasar, mühür bonusları ve diğer hasar değiştiricileri uygulanmadan önce belirlenir.

Kartların takım isimleri Igaç, Od, Temür ve Suv şeklindedir. Aynı takım ifadesi, seçilen kartların tamamının bu dört takımdan aynı birine ait olması anlamına gelir.

Kart kimliği ile kartın puan değeri birbirinden farklı kavramlardır. Özellikle As kartının kimliği 0, puan değeri 11'dir. Komut-1, Komut-2 ve Komut-3 kartlarının her biri 10 puan taşır. Ancak 10 puan taşımaları, kimliklerinin 10 olduğu anlamına gelmez.

**1. Yalın — en yüksek kartın değeri kadar hasar**

Herhangi bir saldırı kombinasyonu oluşturulamayan durumlarda Yalın saldırısı gerçekleştirilir.

- Seçilen kartlar arasında İkiz, Çifte İkiz, Üçleme veya başka bir kombinasyon bulunmamalıdır.
- Bu saldırıda yalnızca seçilen kartlar arasındaki en yüksek dereceli kartın puanı hasar hesabına katkı sağlar.
- Diğer seçilmiş kartların puanları temel hasara eklenmez.
- Yalın saldırısının sabit bir temel hasarı yoktur; hasarı yalnızca seçilen kartlar arasındaki en yüksek dereceli çarpısız kartın değeridir.(0 = 11, 2 = 2, 3 = 3, ..........., komut1 ve komut2 ve komut3 kartları = 10)
- Seçilen kartlar arasında kullanılmış (çarpılı) kart varsa, puan kazandıran kart **kullanılmamış** kartlar arasındaki en yüksek dereceli karttır.
- Seçilen kartların hepsi kullanılmışsa Yalın saldırısının hasarı 0'dır.

**2. İkiz — 20 temel hasar**

Aynı değere sahip en az iki kart seçildiğinde İkiz kombinasyonu oluşur.

- İki kartın değerleri aynı olmalıdır.
- Kartların takımları aynı olmak zorunda değildir.
- Örneğin Igaç takımından 5 değerindeki bir kart ile Suv takımından 5 değerindeki bir kart İkiz oluşturabilir.
- İkiz kombinasyonunun temel hasarı 20'dir.
- Birden fazla ikili oluşabilecek durumlarda daha yüksek temel hasara sahip başka bir kombinasyon bulunup bulunmadığı da kontrol edilmelidir.

**3. Çifte İkiz — 40 temel hasar**

Seçilen kartlar arasında birbirinden farklı iki ayrı ikili bulunduğunda Çifte İkiz kombinasyonu oluşur.

- Toplamda en az dört kart gerekir.
- İlk iki kart kendi aralarında aynı değerde olmalıdır.
- Diğer iki kart da kendi aralarında aynı değerde olmalıdır.
- İki ikilinin değerleri birbirinden farklı olmalıdır.
- Kartların takımları aynı olmak zorunda değildir.
- Örneğin iki adet 4 ve iki adet 8 kartı Çifte İkiz oluşturabilir.
- Çifte İkiz kombinasyonunun temel hasarı 40'tır.

**4. Üçleme — 80 temel hasar**

Aynı değere sahip üç kart seçildiğinde Üçleme kombinasyonu oluşur.

- En az üç kart aynı değerde olmalıdır.
- Kartların takımları aynı olmak zorunda değildir.
- Örneğin Igaç takımından 7, Od takımından 7 ve Temür takımından 7 kartı Üçleme oluşturabilir.
- Üçleme kombinasyonunun temel hasarı 80'dir.
- Dört veya daha fazla aynı değerli kart bulunması durumunda Ulu Kurultay gibi daha yüksek öncelikli kombinasyonlar da kontrol edilmelidir.

**5. Bişegü — 100 temel hasar**

Ardışık beş kart seçildiğinde Bişegü kombinasyonu oluşur.

- Tam olarak beş kart kullanılmalıdır.
- Beş kartın değerleri kesintisiz bir sıralama oluşturmalıdır.
- Kartların aynı takımda olması gerekmez.
- Herhangi bir takım kombinasyonu kabul edilir.
- Örneğin 4, 5, 6, 7 ve 8 değerlerine sahip kartlar, takımları farklı olsa bile Bişegü oluşturabilir.
- Kartların sıralaması elde seçildikleri sıraya bağlı değildir. Sistem kart değerlerini küçükten büyüğe sıralayarak ardışıklığı kontrol etmelidir.
- Bişegü kombinasyonunun temel hasarı 100'dür.

**6. Akın — 125 temel hasar**

Aynı takımdan beş kart seçildiğinde Akın kombinasyonu oluşur.

- Tam olarak beş kart kullanılmalıdır.
- Seçilen beş kartın tamamı aynı takıma ait olmalıdır.
- Takım Igaç, Od, Temür veya Suv ' dan herhangi biri olabilir.
- Kartların değerlerinin birbirine eşit veya ardışık olması gerekmez.
- Örneğin Igaç takımından 2, 5, komut2, 8 ve 10 değerli beş kart Akın oluşturabilir.
- Akın kombinasyonunun temel hasarı 125'tir.

**7. Orda — 175 temel hasar**

Seçilen kartlar arasında bir ikili ve bir üçlü aynı anda bulunduğunda Orda kombinasyonu oluşur.

- Toplam beş kart kullanılmalıdır.
- Kartların üç tanesi kendi aralarında aynı değerde olmalıdır.
- Kalan iki kart da kendi aralarında aynı değerde olmalıdır.
- Üçlü grubun değeri ile ikili grubun değeri birbirinden farklı olmalıdır.
- Kartların takımları aynı olmak zorunda değildir.
- Örneğin üç adet 6 ve iki adet 9 kartı Orda oluşturabilir. (1 adet üçleme ve 1 adet ikiz; Orda eder. )
- Orda kombinasyonunun temel hasarı 175'tir.

**8. Ulu Kurultay — 400 temel hasar**

Aynı değere sahip dört kart seçildiğinde Ulu Kurultay kombinasyonu oluşur.

- Dört kartın tamamı aynı değerde olmalıdır.
- Kartların takımları farklı olabilir.
- Örneğin Igaç, Od, Temür ve Suv takımlarının her birinden 8 değerli birer kart seçilmesi Ulu Kurultay oluşturur.
- Ulu Kurultay kombinasyonunun temel hasarı 400'dür.
- Beşinci bir kart da seçilmişse kombinasyon değerlendirmesinde dört aynı değerli kartın varlığı kontrol edilmelidir. Daha yüksek öncelikli başka bir kombinasyon oluşuyorsa en yüksek temel hasarlı kombinasyon seçilmelidir.

**9. Altın Orda — 600 temel hasar**

Aynı takımdan beş ardışık kart seçildiğinde Altın Orda kombinasyonu oluşur.

- Tam olarak beş kart kullanılmalıdır.
- Beş kartın tamamı aynı takıma ait olmalıdır.
- Kartların değerleri kesintisiz ve ardışık olmalıdır.
- Örneğin Od takımından 4, 5, 6, 7 ve 8 değerli kartlar Altın Orda oluşturur.
- Farklı takımlardan gelen ardışık kartlar Altın Orda oluşturmaz.
- Altın Orda kombinasyonunun temel hasarı 600'dür.

**10. Erlig’in Eli — 2000 temel hasar**

Aynı takımdan belirli beş kart seçildiğinde Erlig’in Eli kombinasyonu oluşur.

- Tam olarak beş kart kullanılmalıdır.
- Kartların tamamı aynı takıma ait olmalıdır.
- Gerekli kart kimlikleri 10, Komut-1, Komut-2, Komut-3 ve As (0)'dır.
- Bu beş kartın her biri aynı takımda bulunmalıdır.
- Kartların seçilme sırası önemli değildir.
- Örneğin Igaç takımından 10, Komut-1, Komut-2, Komut-3 ve As (0) kartlarının birlikte seçilmesi Erlig’in Eli oluşturur.
- As kartının kimliği 0 olarak kontrol edilmelidir. As'ın puan değeri olan 11, bu kombinasyonda 0 kimliğinin yerine kullanılamaz.
- Komut kartları 10 puan taşısa da kimlikleri 10 değildir. Bu nedenle yalnızca puanları 10 olduğu için Erlig’in Eli içindeki 10 kimlikli kartın yerine geçemezler.
- Erlig’in Eli kombinasyonunun temel hasarı 2000'dir.

### Kombinasyon Seçme Önceliği

Oyuncunun seçtiği kartlar birden fazla saldırı kombinasyonunun koşullarını karşılayabilir. Böyle bir durumda sistem, geçerli kombinasyonların temel hasar değerlerini karşılaştırmalıdır.

- Yalnızca kartların oluşturduğu geçerli kombinasyonlar değerlendirilir.
- Geçerli kombinasyonlar arasından temel hasarı en yüksek olan seçilir.
- Mühür bonusları, kritik hasar veya diğer hasar artırıcı etkiler bu karşılaştırmaya dahil edilmez.
- Kombinasyon seçimi tamamlandıktan sonra seçilen kombinasyonun temel hasarına ilgili mühür ve diğer savaş etkileri uygulanır.
- Daha düşük temel hasarlı bir kombinasyon, mühür bonusları nedeniyle daha yüksek hasara ulaşabilecek olsa bile yüksek temel hasarlı geçerli kombinasyonun yerine seçilmez.

Temel hasar sıralaması şöyledir:

Yalın: kartın değeri (en düşük öncelik)
İkiz: 20
Çifte İkiz: 40
Üçleme: 80
Bişegü: 100
Akın: 125
Orda: 175
Ulu Kurultay: 400
Altın Orda: 600
Erlig’in Eli: 2000

### Kartların Kombinasyon Hesabına Katılması

- Komut-1, Komut-2 ve Komut-3 kartları kombinasyon tespitinde kullanılabilir.
- Komut kartları kendi kimliklerini korur; yalnızca puan değerleri 10'dur.
- As kartı kombinasyon tespitinde 0 kimliğiyle değerlendirilir.(1 yoktur, 0 dan sonra 2 gelir, oyun kuralı böyle.)
- Kartın puan değeri ile kombinasyon oluşturmak için kullanılan kimliği birbirine karıştırılmamalıdır.
- Daha önce kullanılmış veya atılmış olduğu için üzerinde çarpı bulunan kartlar tekrar çekildiğinde de kombinasyon tespitinde kart olarak sayılır.
- Çarpılı kartların takım ve kimlik bilgileri korunur.
- Çarpılı kartların puan değeri hasar hesabına katkı sağlamaz. Ancak kombinasyon oluşturma bakımından kart sayısına ve gerekli kart kimliklerine dahil edilir.

**Önemli uygulama notu:** Kombinasyon tespiti, kart kimlikleri ve takım bilgileri üzerinden yapılmalıdır. Kart puanları yalnızca puana bağlı hasar hesabında kullanılmalıdır. Bu iki hesaplama birbirinden bağımsız tutulmalıdır.

**Kombinasyon uygulama kuralları:**

- Temel hasar değerleri sabittir.
- Mühür bonusları temel kombinasyon hasarından ayrı hesaplanır.
- Aynı kart grubuyla birden fazla kombinasyon oluşabiliyorsa temel hasarı en yüksek kombinasyon seçilir.
- Öncelik karşılaştırması mühür bonusları eklenmeden önce yapılır.
- Aynı takım, Igaç, Od, Temür veya Suv takımlarından birinin aynı olması anlamına gelir.
- Komut kartları kombinasyonlarda kullanılabilir.
- 0 (As) kartının kimliği 0, puan değeri 11'dir.
- Kombinasyon tespiti ile kart puanından gelen hasar katkısı ayrı hesaplanır.

Her oyuncu saldırısı saldırı sayacını azaltır. Sayaç sıfıra ulaştığında düşman saldırır ve sayaç yeniden başlatılır.

### Hasar Formülü

```text
hasar = yuvarla( (kombinasyon temel hasarı + skora giren kartların puanı + sabit mühür bonusları)
                 x (1 + yüzde mühür bonuslarının toplamı)
                 x düşman kuralı çarpanı )
kritik vuruşta: hasar x 2
```

- **Skora giren kartlar:** Kombinasyonu oluşturan çarpısız kartlar (Yalın'da seçilenlerin en yüksek dereceli çarpısız kartı). Çarpılı kartların ve düşman kuralının etkisiz kıldığı kartların (ör. Yuha'da Suv) puanı eklenmez. Çarpılı kart +0 ekler, temel hasar kalır; yalnızca seçilenlerin hepsi çarpılı Yalın 0 vurur (4.3).
- **Sabit mühür bonusları:** "+15 hasar", "+40 hasar" gibi mühür bonusları; parantezin içinde, temel hasara eklenir.
- **Yüzde mühür bonusları:** "%30 fazla hasar" gibi bonusların toplamı (iki %30 = x1,6). Devre dışı mühürler sayılmaz.
- **Düşman kuralı çarpanı:** Üzüt, Ayna, Yek, İçkek, Yelmoğuz, Yelbegen, Çarşamba Karısı, Hırtık ve Ala Geyik gibi kurallardan gelir (yoksa 1).
- Sonuç en yakın tam sayıya yuvarlanır.
- **Kritik vuruş:** Temel şans %0'dır; yalnızca mühürlerle artar (Kut +%5, Sevinç +%20). Kritik vuruş hasarı 2 katına çıkarır. Değerler `CONFIG.crit` içindedir. Kritik vuruş, kritik kartlardan (As, 10, Komut) farklı bir kavramdır.

- **Vuruş sayımı (24.12.2026 akşam; yalnızca gösterim, hasar kuralı değişmez):** Kart seçiliyken ekranda yalnızca kombinasyonun adı ve temel hasarı yazar (İkiz 20). Saldır'a basınca oyun durumu önce değişip kaydedilir, sonra kartlar uçmadan önce sayım oynar: kombinasyonu kuran kartlar soldan sağa, her biri yarım saniyede sayılır; sırası gelen kart hafifçe kalkar, üstünde değeri çıkar (+7, As için +11; çarpılı ya da düşman kuralı yüzünden puan vermeyen kart +0) ve sayı kombinasyon sayısına uçup toslar, sayı kısa sarsılıp artar. Kombinasyona girmeyen kart sayılmaz. Sonucu değiştiren mühür bonusu (sabit, yüzde), düşman kuralı ve kritik vuruş kartlardan sonra kısa ek adımlarla gelir. Adımlar savaş motorunun kendi hesabından gelir: `executeAttack` aynı değerlendirmeyle `result.tally` döndürür, arayüz ayrıca hesaplamaz (24.12.2026 gece). Düşman çarpanı varken yüzde adımının ara değeri yuvarlanmadan (ör. 60,75) gösterilir; böylece her adım bir öncekinden doğru çıkar ve son sayı verilen hasara eşittir. Çarpılı kart +0 gösterirken çarpısı kısa süre kırmızı parlar. Test: 41 düşman × 73 mühür × 10 kombinasyon × farklı çarpılı sayılarıyla yaklaşık 4900 gerçek saldırıda her adım formülle ve sonuç verilen hasarla tutarlı. Sayım sırasında dokunmak ya da tuşa basmak sayımı hızlandırır; Azaltılmış animasyonda kısa sürer.

Saldırı oyuncunun turunu tamamlar. Oyuncu saldırı yaptıktan sonra aynı tur içerisinde yeni bir saldırı gerçekleştiremez.

### 4.5. Düşman Saldırıları ve Can Sistemi

- Düşmanlar kendilerine ait saldırı hasarına ve özel savaş kurallarına sahiptir.
- Düşmanların özel kuralları savaş sırasında oyuncunun kartlarını, atma hakkını, mühürlerini, akçesini veya aldığı hasarı etkileyebilir.
- Düşman saldırısı gerçekleştiğinde oyuncu can kaybeder.
- Düşmanların canı, saldırı hasarı ve sayacı 4.11'deki formülle hesaplanır; elle yazılmaz.
- Oyuncunun canı savaşlar arasında korunur. Canı sıfıra düşerse yolculuk kaybedilir (düşman saldırısı veya Evren, Peri, İt-Barak gibi kurallardan gelen can kaybı fark etmez).

### 4.6. Zorluk Sistemi (zorluk = harita, 24.12.2026)

Zorluk ayrıca seçilmez; her harita bir zorluktur:

| Harita | Zorluk | Açılma koşulu |
| --: | ------ | ------------- |
| 1 | Hikâye | Başlangıçta açık |
| 2 | Zor    | Harita 1'in patronu (Tepegöz) yenilince |
| 3 | Şeytan | Harita 2'nin patronu (Yelbegen) yenilince |

- Oyuncu canı 100'dür. Mühürler, akçe ve can sonraki haritaya taşınır; çarpılar silinir.
- Eski zorluk çarpanları (Z_can, Z_hasar, Şeytan'da elit sayacı -1) kaldırıldı; harita artışının üstüne ayrıca binmez. Haritaların zorluğu yalnızca 4.11'deki formül ve harita katsayılarıyla belirlenir.
- Kilit için nadir mühür şartı yoktur. Açılan haritalar kalıcı kaydedilir. Kut ("Kutalmış" ünvanı): Harita 3'ün patronu Ker Balık yenilince alınır; nadir mühür şartı yoktur (24.12.2026 gece).
- **Harita seçim ekranı:** Yalnızca üç haritanın resmi (`harita-N-arkaplan.jpg`) sırayla durur; yazı, çerçeve ve kutu yoktur. Kilitli harita karanlık ve soluk durur, tıklanmaz; açık harita üzerine gelince aydınlanır, tıklanınca başlar. Bir haritanın patronu yenilince bu ekrana dönülür ve sıradaki harita karanlıktan aydınlanarak kısa bir animasyonla açılır.
- İlk kez oynayan doğrudan Harita 1'den başlar; seçim ekranı yalnızca birden fazla harita açıksa gösterilir.
- **Yeniden deneme:** Bir haritaya ilk girişteki durum (mühürler, akçe, can, seed) kaydedilir (`erligHan.mapEntries.v1`). Oyuncu ölürse açık haritayı o durumla yeniden deneyebilir. Süren yolculuğun haritasına tıklanırsa kaldığı yerden devam edilir.

### 4.7. Harita ve Düşman Sistemi

Oyunda üç harita bulunur. Her haritada sıradan düşmanlar, elit düşmanlar ve bir final boss yer alır.

**Harita yapısı (katlar ve yol ayrımları):**

- Her harita 6 kattan oluşur ve masadaki bir harita kâğıdına çizilir (5. ve 6.2. bölümler). Tek duraklı kat düz yoldur; iki duraklı kat yol ayrımıdır. Bir ayrımda en fazla 2 yol olur (nadiren 3 olabilir, 4 asla); bazı katlar ayrımsız düz yoldur.
- **Harita adları (proje sahibinin kararı, 24.12.2026):** Harita 1 "Tepegöz'ün Yurdu", Harita 2 "Yelbegen'in Yurdu", Harita 3 "Ker Balık'ın Yurdu".
- **Oyuncu canavar seçmez.** Savaş ve elit duraklarında hangi düşmanın çıkacağını sistem, o haritanın listesinden rastgele seçer. Seçim yolculuğun seed'inden ve harita numarasından türetilen ayrı bir üreteçle yapılır: aynı yolculukta aynı düşman tekrar çıkmaz, sayfa yenilenince seçim değişmez.
- **Yol ayrımlarında türler hep farklıdır:** savaş ya da dükkân, savaş ya da otağ, elit ya da dükkân. İki savaş (elit de savaştır) yan yana seçenek olmaz. Ayrımdaki sol/üst ve sağ/alt sırası seed'e göre değişir.
- Kat düzeni `CONFIG.map.floorPattern` içindedir (bütün haritalarda aynı):
  - Kat 1: Savaş (düz yol)
  - Kat 2: Dükkân (düz yol)
  - Kat 3: Savaş ya da Otağ
  - Kat 4: Elit ya da Dükkân
  - Kat 5: Savaş ya da Otağ
  - Kat 6: Patron (sabit, düz yol)
- Bu düzen 24.12.2026'da sade harita için simülasyonla seçildi (önceki düzen: Kat 2 "Savaş ya da Dükkân"). Denenen 11 yeni düzen içinde dengeyi en iyi koruyan budur (4.14). Seçilmeyen ayrım kolunun yolları haritadan silinir; aynı anda az çizgi görünür.
- Düşmanın katı (f), düşmanın çıktığı durağın katıdır ve can/hasar formülünde kullanılır (4.11).
- Patron yenilince sonraki harita açılır; Harita 3'ün patronu Ker Balık yenilince yolculuk biter.
- Bir yolculukta her haritada en fazla 3 savaş + 1 elit + patron geçilir; 41 düşmanın hepsiyle aynı yolculukta karşılaşılmaz.
- Harita 1 öğreticidir (4.13); düşmanları öğretici diye hafifletilmez.

- **Düşman havuzları** (sırası aşağıdaki listeyle aynı; hangi katta çıkacağını seed belirler):
  - **Harita 1** — Sıradan: Azmıç, Yuha, Dev, Karabasan, Öksökö, Hortlak, Abası, Üör, Körmös · Elit: Mangus, Abra, Semrük, Evren · Patron: Tepegöz
  - **Harita 2** — Sıradan: Üzüt, Ayna, Yek, İçkek, Yelvici, Gulyabani, Karakoncolos, Kumayık · Elit: Yelmoğuz, Kıat, Jeztırnak, Ubır · Patron: Yelbegen
  - **Harita 3** — Sıradan: Çarşamba Karısı, Hırtık, Ala Geyik, Su Anası, Bıçura, Abzar İyesi, Peri, Şahmaran, Tulpar, Gökbörü · Elit: İt-Barak, Albastı, Arçura · Patron: Ker Balık



## Harita 1

Sıradan düşmanlar, oyuncunun karşılaşma sırasıyla:

### Azmıç
- Sınıf: Sıradan
- Özel kural: İlk karşılaşılan düşmandır. Özel kuralı yoktur.
- Ödül: 6 akçe

### Yuha
- Sınıf: Sıradan
- Özel kural: Suv takımındaki kartlar kart değeri hasarı eklemez.
- Ödül: 6 akçe

### Dev
- Sınıf: Sıradan
- Özel kural: Temür takımındaki kartlar kart değeri hasarı eklemez.
- Ödül: 6 akçe

### Karabasan
- Sınıf: Sıradan
- Özel kural: Igaç takımındaki kartlar kart değeri hasarı eklemez.
- Ödül: 6 akçe

### Öksökö
- Sınıf: Sıradan
- Özel kural: Od takımındaki kartlar kart değeri hasarı eklemez.
- Ödül: 6 akçe

### Hortlak
- Sınıf: Sıradan
- Özel kural: Komut kartları kapalı şekilde çekilir.
- Ödül: 6 akçe

### Abası
- Sınıf: Sıradan
- Özel kural: Her düşman saldırısından sonra özgün canının %8'ini yeniler.
- Ödül: 6 akçe

### Üör
- Sınıf: Sıradan
- Özel kural: Oyuncunun atma hakkı 1 azalır.
- Ödül: 6 akçe

### Körmös
- Sınıf: Sıradan
- Özel kural: Oyuncunun atma hakkı 2 azalır.
- Ödül: 7 akçe

Elit düşmanlar:

### Mangus
- Sınıf: Elit
- Özel kural: Rastgele bir takımın kartları kart değeri hasarı eklemez.
- Ödül: 8 akçe ve %2 kritik ödülü

### Abra
- Sınıf: Elit
- Özel kural: Her dördüncü kart kapalı çekilir.
- Ödül: 8 akçe ve %2 kritik ödülü

### Semrük
- Sınıf: Elit
- Özel kural: Her düşman saldırısından sonra özgün canının %12'sini yeniler.
- Ödül: 8 akçe ve %2 kritik ödülü

### Evren
- Sınıf: Elit
- Özel kural: Atılan her kart için oyuncu 2 can kaybeder.
- Ödül: 8 akçe ve %2 kritik ödülü

Final Boss:

### Tepegöz
- Sınıf: Final Boss
- Özel kural: Her düşman saldırısından sonra saldırı hasarı 8 artar.
- Ödül: 10 akçe

## Harita 2

Sıradan düşmanlar:

### Üzüt
- Sınıf: Sıradan
- Özel kural: 4 veya daha fazla kart içeren saldırılardan %67 hasar alır.
- Ödül: 6 akçe

### Ayna
- Sınıf: Sıradan
- Özel kural: 5 kart içeren saldırılardan %50 hasar alır.
- Ödül: 7 akçe

### Yek
- Sınıf: Sıradan
- Özel kural: 3 veya daha az kart içeren saldırılardan %33,3 hasar alır.
- Ödül: 7 akçe

### İçkek
- Sınıf: Sıradan
- Özel kural: 2 veya daha az kart içeren saldırılardan %25 hasar alır.
- Ödül: 8 akçe

### Yelvici
- Sınıf: Sıradan
- Özel kural: Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.
- Ödül: 6 akçe

### Gulyabani
- Sınıf: Sıradan
- Özel kural: Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.
- Ödül: 7 akçe

### Karakoncolos
- Sınıf: Sıradan
- Özel kural: Her ikinci düşman saldırısı %50 daha fazla hasar verir.
- Ödül: 7 akçe

### Kumayık
- Sınıf: Sıradan
- Özel kural: Oyuncunun en çok kullandığı saldırı türüyle saldırı yapıldığında 1 akçe kaybedilir.
- Ödül: 6 akçe

Elit düşmanlar:

### Yelmoğuz
- Sınıf: Elit
- Özel kural: Daha önce kullanılmış saldırı türlerinden %50 hasar alır. Aynı tür ikinci kez kullanıldığında %0 hasar alır.
- Ödül: 10 akçe ve %4 kritik ödülü

### Kıat
- Sınıf: Elit
- Özel kural: Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.
- Ödül: 10 akçe ve %4 kritik ödülü

### Jeztırnak
- Sınıf: Elit
- Özel kural: Her ikinci düşman saldırısı %75 daha fazla hasar verir.
- Ödül: 10 akçe ve %4 kritik ödülü

### Ubır
- Sınıf: Elit
- Özel kural: Her oyuncu saldırısından sonra 1 akçe kaybedilir.
- Ödül: 10 akçe ve %4 kritik ödülü

Final Boss:

### Yelbegen
- Sınıf: Final Boss
- Özel kural: Aynı türde art arda yapılan saldırılar düşmana 0 hasar verir. Önceki savaşın son saldırısı da hesaba katılır.
- Ödül: 15 akçe

## Harita 3

Sıradan düşmanlar:

### Çarşamba Karısı
- Sınıf: Sıradan
- Özel kural: Saldırıda çift sayılı kart varsa saldırı %50 hasar verir.
- Ödül: 8 akçe

### Hırtık
- Sınıf: Sıradan
- Özel kural: Saldırıda tek sayılı kart varsa saldırı %50 hasar verir.
- Ödül: 8 akçe

### Ala Geyik
- Sınıf: Sıradan
- Özel kural: Saldırıda komut kartı varsa saldırı %50 hasar verir.
- Ödül: 8 akçe

### Su Anası
- Sınıf: Sıradan
- Özel kural: Atılan her kart için düşmanın saldırı hasarı 1, canı 15 artar.
- Ödül: 8 akçe

### Bıçura
- Sınıf: Sıradan
- Özel kural: Atılan her sayı kartı için düşmanın saldırı hasarı 2, canı 30 artar.
- Ödül: 9 akçe

### Abzar İyesi
- Sınıf: Sıradan
- Özel kural: Düşman saldırısından sonra elde kalan bütün kritik kartlar otomatik atılır.
- Ödül: 7 akçe

### Peri
- Sınıf: Sıradan
- Özel kural: Saldırıda kritik kart varsa oyuncu 8 can kaybeder.
- Ödül: 8 akçe

### Şahmaran
- Sınıf: Sıradan
- Özel kural: Savaş başında ve her oyuncu saldırısından sonra eldeki rastgele bir kart taşlaşır ve kullanılamaz.
- Ödül: 8 akçe

### Tulpar
- Sınıf: Sıradan
- Özel kural: Birinci sıradaki mühür savaş boyunca devre dışı kalır.
- Ödül: 7 akçe

### Gökbörü
- Sınıf: Sıradan
- Özel kural: Her düşman saldırısından sonra rastgele bir mühür savaş sonuna kadar devre dışı kalır.
- Ödül: 7 akçe

Elit düşmanlar:

### İt-Barak
- Sınıf: Elit
- Özel kural: Düşman saldırısından sonra elde kalan kritik kartlar otomatik atılır. Atılan her kritik kart için oyuncu 10 can kaybeder.
- Ödül: 11 akçe ve %6 kritik ödülü

### Albastı
- Sınıf: Elit
- Özel kural: Savaş başında ve her oyuncu saldırısından sonra rastgele bir kart taşlaşır.
- Ödül: 13 akçe ve %6 kritik ödülü

### Arçura
- Sınıf: Elit
- Özel kural: Her düşman saldırısından sonra rastgele bir mühür savaş sonuna kadar devre dışı kalır.
- Ödül: 13 akçe ve %6 kritik ödülü

Final Boss:

### Ker Balık
- Sınıf: Final Boss
- Özel kural: Her saldırısından sonra cezası, mevcut düşman kurallarından rastgele biriyle değişir: atma hakkı 1 azalır / el kapasitesi 1 azalır / rastgele bir takım puan vermez / rastgele bir kart taşlaşır / rastgele bir mühür kapanır. Yeni ceza gelince eskisi kalkar. İlk saldırısından önce ceza yoktur. Aktif ceza savaş ekranında yazar. Uygulanamayan ceza (ör. hiç mühür yokken mühür kapatma) çekilmez.
- Ödül: Yolculuk zaferi (oyun biter, zafer ekranı gösterilir)

**Özel kuralların uygulanma biçimi (proje sahibinin onayına açık yorumlar):**

- "Kart değeri hasarı eklemez" (Yuha, Dev, Karabasan, Öksökö, Mangus): kart kombinasyonda sayılır, yalnızca puanı eklenmez. Yalın'da puan kazandıran kart (kullanılmamış en yüksek kart) bu takımdansa hasar 0 olur.
- Kapalı kart (Hortlak, Abra): kart arka yüzüyle gösterilir; seçilebilir ve oynanabilir, ama kimliği bilinmediği için önizlemede kombinasyon ve hasar "?" görünür. Abra'da savaş boyunca çekilen her 4. kart kapalıdır.
- Taşlaşma (Şahmaran, Albastı): taşlaşmış kart saldırıda kullanılamaz ama atılabilir. Savaşın kilitlenmemesi için elde en az bir taşlaşmamış kart bırakılır.
- El kapasitesi (Yelvici, Gulyabani, Kıat): kapasite en az 1'e kadar düşer; eldeki fazla kartlar oynanana kadar elde kalır.
- "Her ikinci düşman saldırısı" (Karakoncolos, Jeztırnak): savaştaki 2., 4., 6. … düşman saldırıları.
- Kumayık: "en çok kullanılan saldırı türü" yolculuk boyunca sayılır; eşitlikte eşit olan türlerin hepsi en çok kullanılan sayılır.
- Yelmoğuz: bu savaştan önce (önceki savaşlarda) kullanılmış türler %50; aynı tür bu savaşta ikinci kez kullanılırsa %0.
- Çift/tek sayılı kart (Çarşamba Karısı, Hırtık): yalnızca sayı kartları (2–10) sayılır; As (0) ve Komut kartları sayı kartı değildir.
- Su Anası / Bıçura: düşmanın hem kalan canı hem maksimum canı artar.
- Abzar İyesi / İt-Barak: otomatik atılan kritik kartlar kullanılmış olur; atma hakkını tüketmez; el yeniden doldurulur.
- Akçe kaybı (Kumayık, Ubır) akçeyi 0'ın altına düşürmez.
- Mühür kapatma (Tulpar, Gökbörü, Arçura, Ker Balık): kapanan mühür o savaşta hiçbir etki vermez; rafta "devre dışı" olarak, kural metninin altında da "Kapalı mühür: …" olarak yazar. Tulpar hiç mühür yoksa bir şey kapatmaz.


### 4.8. Ekonomi, Dükkân ve Dinlenme

- Savaşlar kazanıldığında düşmanın belirlenmiş akçe ödülü oyuncuya verilir.
- **Kritik ödül:** Elit düşmanlarda yazan yüzde (Harita 1'de %2, Harita 2'de %4, Harita 3'te %6), o düşmandan kazanılan akçenin 2 katına çıkma ihtimalidir. Örneğin "8 akçe ve %2 kritik ödülü" yazan bir düşman yenildiğinde %2 ihtimalle 16 akçe, %98 ihtimalle 8 akçe verir.
- Dükkânda mühürler akçe karşılığında satın alınabilir.
- Dükkâna her girişte mühür havuzundan rastgele 3 mühür seçenek olarak sunulur.
- Oyuncu elindeki akçeye göre bu 3 seçenek arasından seçim yapar; akçesi yetmeyen mühür satın alınamaz.
- Fare ile bir mührün üzerine gelindiğinde (mobilde dokunulduğunda veya klavyeyle odaklanıldığında) mührün ne işe yaradığını anlatan bir açıklama kutusu gösterilir.
- Dükkân fiyatları mühürlerin kendi veri kayıtlarından alınır.
- **Yenile:** Dükkânda 2 akçelik "Yenile" düğmesi 3 teklifin yerine yeni 3 teklif getirir (ücret `CONFIG.shop.rerollCost`). Akçe yetmezse düğme kilitlidir. Çav mührü varken her dükkân girişindeki ilk yenileme ücretsizdir; düğmede ücret yazar ("Yenile · 2 akçe" / "Yenile · ücretsiz").
- **Ödenen fiyat ekrandaki fiyattır:** raf doluyken bırakılan mühür fiyatı etkileyen bir mühürse (Çav), fiyat bırakmadan önce sabitlenir; akçe eksiye düşmez (24.12.2026 simülasyonunda bulunan hata düzeltildi).
- **Bir girişte birden fazla mühür (24.12.2026 gece; önceki "tek mühür" kuralının yerine):** Dükkân ayrı ekran değildir, haritadaki kilimin üzerinde açılır. Akçe yettiği sürece satılık 3 mührün hepsi tek tek alınabilir; dükkân alınca kapanmaz. Alınan mühür kilimdeki boş yuvaya gider, satıştaki yeri boş kalır, akçe hemen düşer, parası yetmeyen mühürler soluk görünür. Raf doluyken "birini bırak" penceresi açılır, sonra dükkâna dönülür. Yenile'nin ücreti ve kuralı aynıdır; yeni gelenler oyuncudaki mühürlerle aynı olmaz. Çav'ın indirimi her alışta geçerlidir. Dükkândan yalnızca düğmeyle çıkılır: hiçbir şey alınmadıysa "Vazgeç", en az bir mühür alındıysa "Yola devam" (İngilizcesi "Leave" / "Continue"); sonra oyun haritada kendiliğinden sürer. Alınan mühürler kayıtta tutulur (`run.shopBought`); sayfa yenilenince mühür, akçe ve satışta kalanlar aynı gelir. Aynı teklif ikinci kez alınamaz, akçe eksiye düşmez. Yenileme yalnızca alımdan önce yapılabilir. 6 mühür sınırı ve raf doluyken bırakılacak mührü seçme kuralı aynen geçerlidir.
- Dinlenme/otağ noktalarında oyuncu, kaybettiği sağlığın %40'ını geri kazanır (yukarı yuvarlanır; ör. 39 eksik canda 16). Can, otağa varınca kendiliğinden yenilenir (düğme yoktur); bu sırada otağ videosu oynar (5. bölüm).
- Yenilenen sağlık maksimum canı aşamaz.
- Dükkân ve dinlenme noktaları harita ilerleyişinin bir parçasıdır.
- Akçe ödülleri ve kritik ödül ihtimalleri `js/config.js` (CONFIG.rewards) ve düşman kayıtlarındadır; Ker Balık akçe değil yolculuk zaferi verir.

### 4.9. Mühür Sistemi

Oyunda toplam 73 mühür bulunur (49 sıradan, 24 nadir). Veriler `js/sealData.js`, etkiler `js/sealEffects.js` içindedir.

Mühür kategorileri:

- Hasar (kırmızı)
- Savunma (yeşil)
- Yardımcı (mavi)
- Ekonomi (sarı)
- Diğer (mor)

Mühürlerin isimleri, etkileri, sayıları ve nadirlikleri proje sahibinin güncel mühür listesine göre korunur. Fiyatlar 24.12.2026 gece proje sahibinin isteğiyle yeniden düzenlendi: sıradan 7–10, nadir 11–15 akçe; eski sıra temel alındı (grubunda güçlü mühür daha pahalı), Kıyım nadirlerde belirgin güçlü olduğu için 14 akçe; adında + olan artısız halinden ucuz değildir (testli). Açıklamalar proje sahibinin isteğiyle 24.12.2026'da yeniden yazıldı: Türk mitolojisi havasında, en fazla iki kısa cümle, etki ve sayı ilk okuyuşta anlaşılır, güncel adlar (Yalın, Bişegü, Akın, Orda, As) ve "akçe" geçer. Her açıklama `sealEffects.js`'teki gerçek etkiyle karşılaştırıldı; eski açıklamanın etkiden ayrıldığı yerlerde (Öç, Tegşürme, Yanalama, Orum, Bilge, Yuğ Töreni, Karındaş) yeni açıklama koddaki etkiyi anlatır.

- Aynı anda en fazla 6 mühür taşınır. Raf doluyken yeni mühür alınırsa oyuncu hangisini bırakacağını seçer; bırakılan mühür geri gelmez.
- Satın alınan (keşfedilen) mühür kalıcı koleksiyona eklenir.
- Düşmanların mühür kapatma etkileri yalnızca ilgili savaş boyunca geçerlidir; koleksiyon kaydını silmez.
- Mühürler tıklanmaz. Fareyle üzerine gelince, telefonda dokununca ya da klavyeyle seçince ne işe yaradığı yazar (raf, dükkân, koleksiyon, bırakma penceresi — mühürlerin göründüğü her yerde).
- Eski isimlerin karşılıkları: **Tekli = Yalın**, **Yürüyüş = Mart = Bişegü**, **Sürü = Akın**, **Büyük Savaş Birliği = Orda**, **Prime-0 = As** (son ikisi proje sahibince 24.12.2026'da açıklandı; açıklamalarda yeni adlar yazar).
- Kapsam kuralı: Açıklamada "savaşlar boyunca" gibi bir ifade yoksa etki o savaşla sınırlıdır.
- Savaş başında verilen haklar (Atım, Tergüçi) mühür savaş içinde kapansa da o savaşta kalır; Tınış kapanırsa gecikme sonraki sayaç yenilemesinde kalkar.

**Uygulama biçimi (yorumlar proje sahibince 24.12.2026'da onaylandı):**

- "Saldırı kartı" = kombinasyonda skora giren kart (Igaç, Temür, Suv, Od, Subaşı, Küç). Hanlık'la komut kartları da skora girer.
- İkiz / İkiz+: "ikili" sayısı = aynı değerdeki kart gruplarındaki çiftler (üçlü = 1 ikili, dörtlü = 2 ikili).
- Çifte İkiz / Çifte İkiz+: seçilen kartlarda iki farklı çift varsa ("içeren": Orda da sayılır).
- Üçleme, Akın, Yalnguz (Yalın) mühürleri: yalnızca kazanan kombinasyon o türse.
- Eş: en az 2 kart, hepsi aynı değerde. Erk ve Tansık: seçilen kartların hepsi komut / kritik.
- Karındaş: seçilen kartlar yalnızca iki takımdan oluşur ve bu takımlar Igaç + Suv veya Od + Temür'dür.
- Yılkı: "kombo oluşturmayan" = Yalın saldırı; seçilen her kart +35.
- Yuğ Töreni: destede (çekme destesinde) olmayan kart sayısı = 52 − kalan deste.
- Öç: +25 ile başlar; kazanılan her savaşta +5 artar (yolculuk boyunca, `scope: persistent`).
- Küg: bir türün bu mühürle kullanıldığı her seferde o tür +50 (yolculuk boyunca). Bilge: bu savaşta kullanılan farklı tür sayısı x %20.
- Sevinç: +%20 kritik şansla başlar, her kazanılan savaşta 4 puan azalır (en az 0). Bertik: her düşman saldırısında +7, savaşlar boyunca birikir.
- İrteyiş: her düşman saldırısından sonra rastgele tür seçilir; o savaşta o tür %75 fazla hasar verir.
- Saltlık: bu savaştaki bir önceki saldırı Yalın ise %125.
- Otama: o savaşta kaybedilen canın %40'ı; Suk: eksik canın %8'i (ikisi de yukarı yuvarlanır).
- Arıklatma: kritik kartlı saldırıdan sonraki ilk düşman saldırısı %50. Korgan: her savaşta düşmanın ilk saldırısı %50.
- Tegşürme: savaş sonunda kalan her atma hakkı için 2 akçe. Yanalama: bu savaşta kullanılan farklı tür sayısı kadar akçe (en fazla 3). Kağan: 5 − (sayı kartı içeren saldırı sayısı), en az 0.
- Kara Ant: atma hakkı bitince de atılabilir; bu atmalarda atılan her kart 5 can. (Tek atmada en fazla 5 kart sınırı sürer.)
- Uruk: atılan her kritik kart için eldeki rastgele bir kritik olmayan kart bu savaşta kritik olur.
- Yağı: Yalın saldırıdan sonra çekilen ilk kart, destede varsa kritik karttır. Çaşut: tek atmada 2 veya 3 kart atılırsa sonraki çekilen kart, destede varsa komut kartıdır.
- Közgü: her düşman saldırısından sonra eldeki en düşük dereceli açık kart, en yüksek dereceli kartın kopyasına dönüşür; kart elden çıkınca kendi kimliğine döner (deste 52 kart kalır).
- Orum: elit düşmanların kritik ödül ihtimali ikiye katlanır (%2 → %4 …).
- Çav: dükkân fiyatları 1 akçe düşer; her dükkân girişindeki ilk "Yenile" ücretsizdir (proje sahibinin kararı).
- **Çerig / Çerig+** (proje sahibinin kararı): Orda saldırıları +150 / +300 hasar (kazanan kombinasyon Orda ise; Altın Orda sayılmaz, diğer kombinasyon mühürleriyle aynı biçim).
- **Yaruk** (proje sahibinin kararı): As kartlar "aynı takım" koşulunda (Akın, Altın Orda, Erlig'in Eli) her takım olarak sayılır; takımı As olmayan kartlar belirler. Çekilen As kritik olur. Not: As zaten kritik karttır (4.1); bu kısım As kritikliğini kaybettiren bir durum olursa işe yarar. Takıma bağlı mühür bonusları (ör. Igaç: Igaç kartı başına) ve Mangus'un takım kuralı As'ı kendi takımında sayar.
- **Küzet** (proje sahibinin kararı): aldığın hasar 1 azalır; canın %50'nin altındayken (düşman saldırısı anında) 2 azalır.
- **Umunçsuz** (proje sahibinin kararı): her düşman saldırısından sonra elden rastgele 1 kart otomatik atılır, yerine yeni kart çekilir; atma hakkı harcanmaz.
- **Yanut** (proje sahibinin kararı): tam 5 kartla saldırınca elden rastgele 1 kart otomatik atılır, yerine yeni kart çekilir; atma hakkı harcanmaz.
- Umunçsuz ve Yanut'un otomatik atması oyuncu atması sayılmaz (proje sahibince onaylandı): atılan kart kullanılmış olur, ama atmaya bağlı kurallar (Evren, Su Anası, Bıçura cezaları; Uruk, Çaşut, Kara Ant) tetiklenmez.

**73 mührün hepsi bağlıdır ve dükkânda satılır** (24.12.2026; `TODO` kalan mühür yok). 24 nadir mührün hepsi dükkânda çıkabilir ve toplanabilir (testle doğrulandı; Kut artık nadir mühür istemez).

### 4.10. Kayıt Sistemi

- Kayıt tarayıcının `localStorage` alanındadır; sunucu veya veritabanı gerekmez.
- **Profil** (`erligHan.profile.v1`, kalıcı): keşfedilen mühürler (koleksiyon), açılan haritalar (`unlockedMaps`), tamamlanan haritalar ve Kut ("Kutalmış") alındı bilgisi. Eski kayıttaki tamamlanan zorluklar açılan haritalara çevrilir (Hikâye bitmişse 2, Zor ya da Şeytan bitmişse 3 harita açık).
- **Harita girişleri** (`erligHan.mapEntries.v1`): her haritaya ilk girişteki durum; ölünce o harita bu durumla yeniden denenir. Bozuksa yok sayılır.
- **Yolculuk** (`erligHan.run.v1`): devam eden yolculuk her işlemden sonra kaydedilir (harita, savaş, el, mühürler, akçe, ekran ve rastgele üretecin anlık durumu). Sayfa yenilenince logoya dokunan oyuncu kaldığı yerden devam eder. Biten yolculuğun kaydı silinir.
- Kayıt bozuksa veya biçimi geçersizse oyun çökmez: kayıt yok sayılır ve silinir.
- Kitabın Ayarlar bölümündeki Çıkış: **Yeni oyun** (onaylı) yolculuğu bitirir ve Harita 1'den başlatır, koleksiyon ve açılan haritalar kalır; **Tüm ilerlemeyi sil** (onaylı) yolculuğu, harita girişlerini, açılan haritaları ve koleksiyonu siler (ses ve animasyon ayarları kalır).
- **Mühürler (kitapta):** keşfedilen mühürler açıklamalarıyla görünür, keşfedilmeyenler gizli ("? ? ?") kalır. Ayrı koleksiyon ekranı yoktur (24.12.2026 akşam).
- **Kilitler:** Harita 2, Harita 1'in patronu yenilince; Harita 3, Harita 2'nin patronu yenilince açılır (nadir mühür şartı yok). Kut ("Kutalmış" ünvanı): Harita 3'ün patronu Ker Balık yenilince alınır; nadir mühür şartı yoktur (24.12.2026 gece).

### 4.11. Düşman Can, Hasar ve Sayaç Formülü

Düşman değerleri elle yazılmaz; formülle hesaplanır. Bütün katsayılar tek bir `CONFIG` nesnesindedir (`js/config.js`). Katsayılarda değişiklik yapılmadan önce proje sahibine sorulur.

- `m` = harita (1–3), `f` = düşmanın çıktığı durağın katı (1–6, 4.7'deki kat düzeni)
- `CAN   = 5'e yuvarla( 150 x 1.7^(m-1) x (1 + 0.10 x (f-1)) x T_can x H_can[m] )`
- `HASAR = yuvarla( 10 x (1 + 0.5 x (m-1)) x (1 + 0.05 x (f-1)) x T_hasar x H_hasar[m] )`

| Tip | T_can | T_hasar | Sayaç |
| --- | ----: | ------: | ----: |
| Sıradan | 1.0 | 1.0 | 3 |
| Elit | 1.4 | 1.3 | 3 |
| Patron | 1.8 | 1.6 | 4 |

**Harita katsayıları** (`CONFIG.enemyFormula.mapHpMult` / `mapDmgMult`; proje sahibinin izniyle 24.12.2026 gece simülasyonla yeniden seçildi, hedef: kazanma oranı Harita 1 ≈ %85, Harita 2 ≈ %70, Harita 3 ≈ %55):

| Harita | H_can | H_hasar |
| --: | ----: | ------: |
| 1 (Hikâye) | 1.50 | 1.30 |
| 2 (Zor) | 1.25 | 1.05 |
| 3 (Şeytan) | 1.25 | 1.20 |

24.12.2026 gece yeni çarpılı kart kuralı ve yeni mühür fiyatlarıyla oranlar %99,9 / %93,9 / %77,9'a çıktığı için proje sahibinin talimatıyla yalnızca bu katsayılar yeniden ayarlandı (önceki: can 1.02 / 0.88 / 0.94, hasar 1.00 / 0.90 / 1.00). Yeni sonuç (1000 oyun): %86,8 / %71,1 / %54,1. **Dükkânda birden fazla mühür (24.12.2026 gece):** otomatik oyuncu akçe yettikçe birden fazla mühür alınca oranlar %86,8 / %69,5 / %58,2 oldu (yolculuk başına mühür 3,6 → 4,8); Harita 3 hedeften uzaklaştığı için proje sahibinin talimatıyla yalnızca Harita 3 can katsayısı 1.20 → 1.25 yapıldı. Yeni sonuç (1000 oyun): %86,8 / %69,5 / %54,6.

Eski zorluk katsayıları (Z_can, Z_hasar) kaldırıldı (4.6). Formül yalnızca can, hasar ve sayacı belirler; kombinasyonlar, kart puanları, atma hakkı, düşman özel kuralları, çarpılı ve kritik kart kuralları aynen geçerlidir.

**Durakların değerleri** (koddan üretilmiştir; düşmanın değeri çıktığı katın satırındadır. Su Anası, Bıçura ve Tepegöz'ün değerleri savaş içinde kuralları gereği artar):

| Harita | Kat | Durak | Can | Hasar | Sayaç |
| --: | --: | --- | --: | --: | --: |
| 1 | 1 | Sıradan | 225 | 13 | 3 |
| 1 | 2 | Sıradan | 250 | 14 | 3 |
| 1 | 3 | Sıradan | 270 | 14 | 3 |
| 1 | 4 | Elit | 410 | 19 | 3 |
| 1 | 5 | Sıradan | 315 | 16 | 3 |
| 1 | 6 | Patron | 610 | 26 | 4 |
| 2 | 1 | Sıradan | 320 | 16 | 3 |
| 2 | 2 | Sıradan | 350 | 17 | 3 |
| 2 | 3 | Sıradan | 385 | 17 | 3 |
| 2 | 4 | Elit | 580 | 24 | 3 |
| 2 | 5 | Sıradan | 445 | 19 | 3 |
| 2 | 6 | Patron | 860 | 32 | 4 |
| 3 | 1 | Sıradan | 540 | 24 | 3 |
| 3 | 2 | Sıradan | 595 | 25 | 3 |
| 3 | 3 | Sıradan | 650 | 26 | 3 |
| 3 | 4 | Elit | 985 | 36 | 3 |
| 3 | 5 | Sıradan | 760 | 29 | 3 |
| 3 | 6 | Patron | 1465 | 48 | 4 |

**41 düşman** (hangi katta çıkacağı yolculuğun seed'ine göre belirlenir; değerleri o katın satırındadır):

| Harita | Düşman | Sınıf | Çıkabileceği katlar | Ödül |
| --: | --- | --- | --- | --- |
| 1 | Azmıç | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Yuha | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Dev | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Karabasan | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Öksökö | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Hortlak | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Abası | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Üör | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 1 | Körmös | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 1 | Mangus | Elit | 4 | 8 akçe + %2 kritik |
| 1 | Abra | Elit | 4 | 8 akçe + %2 kritik |
| 1 | Semrük | Elit | 4 | 8 akçe + %2 kritik |
| 1 | Evren | Elit | 4 | 8 akçe + %2 kritik |
| 1 | Tepegöz | Patron | 6 | 10 akçe |
| 2 | Üzüt | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 2 | Ayna | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 2 | Yek | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 2 | İçkek | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 2 | Yelvici | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 2 | Gulyabani | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 2 | Karakoncolos | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 2 | Kumayık | Sıradan | 1, 2, 3, 5 | 6 akçe |
| 2 | Yelmoğuz | Elit | 4 | 10 akçe + %4 kritik |
| 2 | Kıat | Elit | 4 | 10 akçe + %4 kritik |
| 2 | Jeztırnak | Elit | 4 | 10 akçe + %4 kritik |
| 2 | Ubır | Elit | 4 | 10 akçe + %4 kritik |
| 2 | Yelbegen | Patron | 6 | 15 akçe |
| 3 | Çarşamba Karısı | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Hırtık | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Ala Geyik | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Su Anası | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Bıçura | Sıradan | 1, 2, 3, 5 | 9 akçe |
| 3 | Abzar İyesi | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 3 | Peri | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Şahmaran | Sıradan | 1, 2, 3, 5 | 8 akçe |
| 3 | Tulpar | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 3 | Gökbörü | Sıradan | 1, 2, 3, 5 | 7 akçe |
| 3 | İt-Barak | Elit | 4 | 11 akçe + %6 kritik |
| 3 | Albastı | Elit | 4 | 13 akçe + %6 kritik |
| 3 | Arçura | Elit | 4 | 13 akçe + %6 kritik |
| 3 | Ker Balık | Patron | 6 | Yolculuk zaferi |

### 4.12. Rastgelelik (Seed)

- Oyundaki bütün rastgelelik (deste karıştırma, dükkân seçenekleri, Mangus'un takımı, taşlaşan kart, devre dışı kalan mühür, elit kritik ödülü) seed'li üreteçten gelir (`js/random.js`).
- Haritadaki düşman seçimi ve yol ayrımlarının sırası, ana üreteci etkilemeyen ayrı bir seed'li üreteçle (yolculuk seed'i + harita numarası) yapılır; aynı seed her zaman aynı haritayı verir.
- Aynı seed ve aynı oyuncu hamleleri aynı oyunu üretir. Seed ekranda yazmaz (24.12.2026'da harita ekranındaki bütün yazılar kaldırıldı); `index.html?seed=123` ile belirli bir seed'le başlanabilir.

### 4.13. Öğretici (Harita 1)

- Harita 1 öğreticidir: kurallar, kombinasyonlar ve mekanikler oynarken, ilgili an geldiğinde kısa ipuçlarıyla adım adım anlatılır (harita, savaş, kombinasyonlar, sayaç, kart atma, kritik kartlar, kullanılmış kartlar, düşman kuralları, elitler, dükkân, otağ, patron).
- **Erlig Han'ın anlatımı (24.12.2026):** Harita 1'de ipuçları her zaman açıktır. Diyalog çubuğu ekranın en üstünde, ortada durur (24.12.2026 öğleden sonra; masanın üstü kuralının tek yazı istisnası): ince ve yarı saydamdır, Erlig Han konuşuyormuş gibi yazı daktilo gibi harf harf çıkar. Harita, dükkân ve savaşta aynı yerdedir; kitabı, kilimi ve mühürleri, canavarı ve ayarlar simgesini kapatmaz, yalnızca kendi alanı tıklanır. Çubuğun yüksekliği metnin tamamına göre baştan ayrılır, yazı çıkarken büyümez. Dar ekranda kilim şeridinin altına gelir ve masadaki içerik çubuk kadar aşağı iner. Çubuğa tıklayınca yazı tamamlanır, bir daha tıklayınca sonrakine geçilir. Erlig Han kısa, ağırbaşlı ve gizemli konuşur ama kuralı açıkça anlatır (çarpılı kart kuralı dahil); sayılar oyunun verisinden okunur. Aynı ipucu aynı harita denemesinde bir kez çıkar (yolculuk kaydındaki `seenHints`). Animasyonlar azaltılmışsa yazı bir anda çıkar.
- Öğretici düşmanları hafifletmez: can, hasar ve sayaç formülü aynen uygulanır.

### 4.14. Denge Simülasyonu

- `tests/simulation.js` oyunun içinde değil, ayrı bir test dosyasıdır: `node tests/simulation.js [oyun sayısı]` (varsayılan 1000).
- Oyunun kendi modüllerini kullanarak otomatik yolculuklar oynatır (Harita 1'den başlar, kazanınca sonraki haritaya geçer); harita başına kazanma oranını, ortalama kalan canı ve 0 vurulan saldırı oranını raporlar.
- Otomatik oyuncu dükkândan parası yeten en değerli mührü alır ve kullanır (raf doluysa en zayıfını bırakır). `--muhursuz` mühür almadan oynar; `--ayar yol=değer` CONFIG'i yalnızca simülasyonda değiştirir (ör. `--ayar enemyFormula.hpMapGrowth=1.7`), `config.js`'e dokunmaz.
- **Katsayı geçmişi:** 23.12.2026'da proje sahibinin onayıyla "Öneri C" uygulandı: haritalar arası can artışı 2 → 1,7; patron can çarpanı 2,2 → 1,8. Önceki katsayılarla toplam zafer Hikâye %19,4 · Zor %2,5 · Şeytan %0,1 idi (mühürsüz: üçünde de %0).
- **Sonuçlar (23.12.2026, 1000 oyun, geçerli katsayılar, Umunçsuz ve Yanut satışta):** toplam zafer Hikâye %56,3 · Zor %20,0 · Şeytan %1,8. Harita başına kazanma: Hikâye %99,9 / %86,7 / %65,0; Zor %96,8 / %53,6 / %38,5; Şeytan %67,6 / %20,6 / %12,9. En çok ölünen yerler: Harita 2 patronu Yelbegen, Harita 3 patronu Ker Balık ve Harita 3'ün ilk katı.
- **Yeni harita yapısı (24.12.2026, 1000 oyun, katsayılar aynı):** Düşmanı sistem seçtiği ve ayrımlarda türler farklı olduğu için üç kat düzeni denendi:
  - A — iki elit katı (Kat 3 ve 5: elit ya da otağ): Hikâye %42,6 · Zor %16,6 · Şeytan %0,6 (çok zorlaştı).
  - **B — tek elit katı (Kat 4: elit ya da dükkân), seçilen düzen:** Hikâye %56,4 · Zor %19,0 · Şeytan %1,5. Harita başına kazanma: Hikâye %100 / %86,7 / %65,1; Zor %96,8 / %53,6 / %36,6; Şeytan %68,9 / %18,9 / %11,5. En çok ölünen yerler: Ker Balık, Yelbegen, Harita 3'ün ilk katı (Şeytan'da Tepegöz).
  - C — tek elit katı (Kat 3: elit ya da otağ): Hikâye %53,8 · Zor %21,7 · Şeytan %2,2.
  - B, önceki dengeye (Hikâye %56,3 · Zor %20,0 · Şeytan %1,8) en yakın olduğu için seçildi; katsayılar değiştirilmedi.
- **Mühürler tamamlandıktan sonra (24.12.2026, 1000 oyun; Çerig, Çerig+, Yaruk satışta, Küzet -2, katsayılar ve kat düzeni aynı):** toplam zafer Hikâye %56,0 · Zor %20,5 · Şeytan %2,5. Harita başına kazanma: Hikâye %99,7 / %87,3 / %64,4; Zor %95,5 / %54,5 / %39,4; Şeytan %71,4 / %21,1 / %16,6. Denge belirgin biçimde değişmedi. (Otomatik oyuncu "Yenile"yi kullanmaz.)
- **Dükkânda tek alım ve Aşama 5 (24.12.2026, 1000 oyun, katsayılar ve kat düzeni aynı; otomatik oyuncu her dükkândan en fazla bir mühür alır):** toplam zafer Hikâye %53,9 · Zor %21,2 · Şeytan %3,7. Harita başına kazanma: Hikâye %99,7 / %88,1 / %61,4; Zor %95,5 / %52,1 / %42,6; Şeytan %71,3 / %22,9 / %22,7. Yolculuk başına ortalama 3,3 mühür alındı. Denge belirgin biçimde değişmedi; katsayılara dokunulmadı.
- **Sade harita (24.12.2026, 1000 oyun, katsayılar aynı; yeni kat düzeni: Kat 2 düz yol Dükkân):** toplam zafer Hikâye %53,9 · Zor %20,8 · Şeytan %2,9 (önceki düzen 53,9 / 21,2 / 3,7). Harita başına kazanma: Hikâye %99,7 / %86,3 / %62,7; Zor %95,7 / %52,4 / %41,5; Şeytan %71,1 / %21,8 / %18,7. Yolculuk başına ortalama 3,2 mühür. Denge belirgin biçimde değişmedi. Denenen düzenlerde, ayrımsız katlar zorunlu bir elit ya da otağsız bir kat getirdiğinde zafer belirgin düştü (ör. Kat 4 düz Elit: Hikâye %41,7); Kat 5'i düz Otağ yapmak ise kolaylaştırdı (Hikâye %62,8). Bir denemede (3 yollu ayrım) raf doluyken Çav bırakılınca akçenin -1'e düştüğü bir hata bulundu ve düzeltildi (4.8).
- **Zorluk = harita ve çarpılı kart kuralı (24.12.2026, 1000 oyun; tek yolculuk Harita 1 → 2 → 3, mühür, akçe ve can taşınır):** Katsayılar önce 1 iken (300 oyun) harita başına kazanma %88,3 / %55,8 / %53,4 idi. Proje sahibinin izniyle harita katsayıları seçildi (4.11): kazanma Harita 1 (Hikâye) %84,6 (846/1000, ort. kalan can 78,4), Harita 2 (Zor) %70,3 (595/846, ort. can 59,9), Harita 3 (Şeytan) %57,0 (339/595, ort. can 48,4); baştan sona zafer %33,9; yolculuk başına ortalama 3,6 mühür. **0 vuruş sıklığı** (otomatik oyuncunun saldırılarında kombinasyonu kuran kartların hepsi çarpılı): Harita 1 %14,2 (2118/14964), Harita 2 %21,2 (2697/12733), Harita 3 %8,7 (619/7097). Durum denetimleri bozulmadı.
- **Uçtan uca denetim (Aşama 5):** Simülasyon her durak sonrası oyun durumunu da denetler (can azami canı aşmaz ve 0'da yolculuk biter, akçe eksiye düşmez, en fazla 6 ve birbirinden farklı mühür, yeni haritada kullanılmış kart bilgisi sıfırlanır). Bozulursa hatayı yazar ve çıkış kodu 1 olur.
- `--ayar` JSON da kabul eder: `--ayar 'map.floorPattern=[["savas"],["savas","dukkan"],...]'`.
- Kural testleri: `node tests/logic-test.js`.

## 5. Ekranlar

0. **Açılış ve Başlangıç Videosu (24.12.2026):** Sayfa açılınca başlangıç videosu ve müzik dokunuş beklemeden başlatılmayı dener; tarayıcı izin verirse siyah ekran hiç görünmez. Tarayıcı engellerse düz siyah ekran gelir: düğme ya da kutu yoktur, yazı da yoktur; ortada yalnızca logo hafifçe parlayıp söner (Azaltılmış animasyonda sabit durur). Ekranın herhangi bir yerine bir kez tıklanınca, dokununca ya da bir tuşa basılınca siyah ekran yaklaşık 1 saniyede solar, altından `videolar/baslangic.mp4` gelir ve müzik aynı anda yumuşakça başlar; videonun kendi sesi müziğin altında kısık kalır (`CONFIG.music.videoVolume`). Video "Geç" düğmesi veya Esc ile atlanabilir. Video bittiğinde son karesinde durur ve ana menü bu donmuş karenin üzerinde görünür; "Geç" ile atlanırsa video doğrudan son kareye gider. **Logo ve "dokun" yazısı (24.12.2026 gece):** Ekranda hiçbir "dokun" / "Başlamak için dokun" / "Devam etmek için dokun" yazısı yoktur (iki dilde). Logo `resimler/logo.png` (proje sahibinin `erlig_han_logo.png` dosyası; çevresindeki saydam boşluk kırpıldı, 900 px genişliğe küçültüldü, çizime dokunulmadı; eski logo proje dışında yedekte). Ana menüde ortalı, eskisine yakın boyda (en fazla 440 px); üzerine gelince ve klavyeyle odaklanınca kendi şeklinde kırmızımsı parlar; ekran okuyucu adı "Başla" / "Start".
1. **Ana Menü (açılış):** Çoklu buton listesi yoktur; ekranda yalnızca logo görünür. Oyuncu logoya tıklayınca harita birden açılmaz: önce masaya eğilme videosu (`videolar/masaya-egilme.mp4`, atlanabilir) oynar; son karesi masadır (`savas-arkaplan.jpg` ile aynı kare) ve oyun bu masanın üzerinde sürer. Aktif yolculuk varsa kaldığı yerden devam eder. İkincil seçenekler (Zorluklar, Koleksiyon, Nasıl Oynanır, Ayarlar ve aktif yolculuk varken Yeni Yolculuk) sağ alt köşede küçük ve göze batmayan bağlantılardır.
2. **Harita Seçimi (zorluk = harita):** Yalnızca üç haritanın resmi; kilitli olan karanlık ve tıklanmaz (4.6). İlk oyunda gösterilmez.
3. **Harita Ekranı (masadaki kâğıt):** Harita ekranın arka planı değildir; masa hep görünür. Harita, masaya fırlatılan bir kâğıt gibi dönerek gelir, düşer, hafifçe zıplar, sonra katları açılır; altında kendi silueti biçiminde gerçek gölgesi vardır. Kâğıdın yüzeyi haritanın resmidir (`harita-N-arkaplan.jpg`; bu geçici kâğıt proje sahibinin kararıyla kalıcıdır, `harita-kagidi.png` aranmaz) ve korsan haritası / eski parşömen gibi soluk durur.
   - Gidilmemiş yollar açık renkli, soluk, kesikli ve elle çizilmiş gibi hafif kıvrımlı çizgilerdir (ayak izi yoktur). Yürüyüş tıklama istemeden kendiliğinden oynar (3–4 saniye): kesikler sırayla, tek tek ve yavaşça (her biri yaklaşık 0,65 saniyede) koyu mürekkep rengine döner; geçilen yol koyu kalır. Açık ve koyu renk farkı belirgindir. Seçilmeyen ayrım kollarının yolları silinir. Düz yolda sıradaki sembolün önünde, ayrımda ayrım noktasında durulur; ayrımda seçim yapılınca o yola yürünür.
   - **Semboller:** `resimler/sembol-savas.png`, `sembol-elit.png`, `sembol-patron.png`, `sembol-dukkan.png`, `sembol-otag.png` duraklarda parşömen renkli küçük bir zemin üzerinde durur; hepsi benzer büyüklükte görünür (patron biraz daha büyük).
   - **Kilim ve mühürler:** Oyuncunun mühürleri masanın sağ üstündeki kilimin üzerinde taş gibi durur (en fazla 6; boş yuvalar soluk çukurdur). Kilim harita, dükkân ve savaşta aynı yerde ve boyutta kalır; ekran değişince taşlar kaybolup yeniden gelmez (yalnızca tam ekran videolarda gizlenir). Savaşta bir mühür etki edince (hasara katkı, can, akçe, atma vb.) taşı kısa süre parlar ve hafifçe zıplar; düşman kuralıyla kapanan mühür sönük ve çatlak görünür. Taşlar tıklanmaz; üzerine gelince, dokununca ya da klavyeyle odaklanınca adı, türü, nadirliği ve açıklaması görünür. Masa sahnesi 16:9 olduğundan kilim yalnızca ekran en az 5:3 genişlikteyken tam görünür; daha dar ekranlarda (telefon, dik tablet) mühürler haritanın üstünde, kilim desenli (yalnızca CSS) bir şeritte okunur boyutta durur.
   - Telefonda ve dokunmatik ekranlarda semboller parmakla rahat basılacak boyuttadır (en az 44 piksel, patron 52). Sütunlar arasına yer kalsın diye harita kâğıdı en az 600 piksel genişlikte kalır; dar ekranda masa yatay kaydırılabilir ve yürüyüş sırasında görünüm kendiliğinden oyuncuyu izler.
   - Duraklar isim ya da portre değil semboldür: savaş, elit, patron, dükkân ve otağ için ayrı semboller. Yalnızca ulaşılabilen semboller tıklanır ve hafifçe parlar.
   - **Yazı yok (24.12.2026):** Harita ekranında üstteki yazılar (harita numarası, zorluk, can, akçe, mühür sayısı, harita ilerlemesi, harita adı) ve alttaki sembol açıklama satırı kaldırıldı. Akçe yalnızca kilimdeki mühürlerin altında yazar. Harita adı yalnızca ekran okuyucu için durur. Kâğıt üç haritada da tamamen masanın üstündedir (Erlig Han'a, taşlara, kitaba ve kilime taşmaz); bütün duraklar derinin içindedir (patron sembolü artık kenardan taşmaz).
   - **Duraklara geçiş:** Dükkân: harita masada kalır, kilimdeki mühürler yuvarlanıp gider ve satılık 3 mühür yuvarlanarak gelip birden durur (6. madde). Otağ: harita kalkar, otağ videosu oynar (7. madde). Savaş: harita kalkar, düşman kartı masaya düşer, sonra oyuncunun kartları desteden tek tek dağıtılır. Durak bitince harita masaya geri gelir (dükkândan sonra zaten masadadır) ve yürüyüş kaldığı yerden sürer.
4. **Savaş Ekranı (24.12.2026'da baştan tasarlandı, aynı gün yerleşimi düzeltildi):** Oyuncu eli, deste, kart seçimi, saldırı, atma hakkı, sayaç, düşman (can, can oluğu, hasar, sayaç, özel kural) ve mühür bilgileri. Savaştan kaçılamaz.
   - **Genel kural (proje sahibi aksini söylemedikçe):** Bütün düğme, yazı, kart ve göstergeler yalnızca masanın üstünde durur. Hiçbiri Erlig Han'ın kalkanına, göbeğine, eline ya da başka bir uzvuna, arkadaki taşlara gelmez. Masa yüzeyi arka plan resminin yaklaşık %34,5 yüksekliğinden aşağısıdır; kitap ve kilim masanın üzerindeki eşyalardır.
   - **Yerleşim:** Canavar tahtası masanın karşı tarafında, tamamı masanın üstündedir. Canavarın adı tahtada yazmaz (yalnızca özellik notunda ve ekran okuyucu metninde); kalan can tahtanın sağ alt köşesinde kırmızı tek sayıdır. Sayaç sikkesi tahtanın sol yanında, alt köşe hizasında, masanın üzerinde ayrı durur; tahta öne atılırken yaklaşık %10 büyüdüğü için arada bunu ve en az 12 pikseli karşılayan boşluk vardır. Önde soldan sağa: deste, sıralama hapı (koyu kahverengi dikey parça; üstteki yuvarlak düğmede dört takımın simgesi 2x2 — Igaç ağaç, Od alev, Temür demir çekiç, Suv su damlası —, alttakinde "123" ve sağa ok; seçili düğme koyu kırmızı, simgesi krem; "Takıma göre sırala" / "Sayıya göre sırala"; tercih kaydedilir), altında küçük "Temizle", dizili kartlar, "Saldır", "At" ve oyuncunun can göstergesi. Atılan kart yığını ve "Atılan 3" yazısı kaldırıldı (24.12.2026); atılan kartlar desteye uçar. Kombinasyon adı ve hasarı tahtanın altında, kartların üstünde büyük yazar. Akçe kilimdeki mühürlerin hemen altında yazar.
   - **El:** 8 kartın hepsi tam görünür, üst üste binmez; aralarında küçük boşluk vardır. Sığmazsa kartlar orantılı küçülür; telefonda iki sıra (4 + 4) olur.
   - **Kaydırma yok:** Savaşta yatay ya da dikey kaydırma çubuğu çıkmaz (fareyle eğilme de artık yoktur). (Neden: 3D sahne sayfanın akışındaydı ve eskiden eğilince taşıyordu; artık ekranı kaplayan sabit, taşmayı kesen bir katmandır. Çubuk gizlenmedi.)
   - **Kaldırılan yazılar:** "Sıradan · Harita 2 · Kat 3 · Tur 4" satırı; "Kart seç", "Kart seçilmedi", "Seçilen 0 / 5 · Hesap 0 · Mühürler —"; savaş kaydı ("Yalın: 18 hasar verdin. …"); "Altın kenar: kritik · Çarpı: kullanılmış"; sayacın üstündeki "Sayaç" yazısı; "At"ın altındaki "Atma hakkı 3" yazısı; sol alttaki eski can yazısı. Bu bilgiler ekran okuyucular için gizli metin olarak durur. Verilen ve alınan hasar, vurulan yerde kısa süre belirip kaybolan bir sayıyla gösterilir.
   - **Canavar özelliği:** Ekranda sürekli durmaz; mühürlerdeki gibi fareyle canavar tahtasının üzerine gelince, telefonda dokununca ve klavyeyle odaklanınca parşömen bir notta açılır. Kural durumu değişince (ör. Ker Balık'ın yeni cezası) not birkaç saniye kendiliğinden görünür.
   - **Canavar tahtası:** Yan çevrilmiş bir oyun kartı gibi görünür, üstünde canavar resmi vardır. Portrelerdeki beyaz çerçeve, proje sahibinin izniyle yalnızca o beyaz kenar kırpılarak kaldırıldı (38 portre; Körmös'ün siyah çerçevesi de; Tepegöz'de çerçeve yoktu, Gulyabani ve Peri saydam). Üst veriye dokunulmadı. Özgünlerin yedeği proje dışında saklanır.
   - **Oyuncu canı:** "At"ın sağında, canavarınkiyle aynı biçimde ama yeşil bir can oluğu; üstünde "65 / 100" gibi sayı. Düşman vurunca akarak azalır.
   - **Kutu ve panel yok:** Çerçeveli dikdörtgen kutu, düz panel ve web sitesi düğmesi görünümü kullanılmaz; her şey masanın üzerinde duran gerçek nesneler gibidir. Can, akçe, atma hakkı, deste sayısı ve kombinasyon yazısı kutusuz, masaya işlenmiş gibi durur (koyu hale ile okunur). Savaşta masaya tepeden tek lamba vurur: ortadaki parşömen biraz kararır.
   - **3D sahne:** Masa CSS `perspective` ve `preserve-3d` ile kurulmuş perspektifli bir sahnedir (kütüphane yok). Fareyle eğilme proje sahibinin isteğiyle tamamen kaldırıldı (24.12.2026); kartların üzerine gelme, dağıtma ve saldırı animasyonları kalır.
   - **Düşman tahtası (24.12.2026):** Sabit durur (nefes alma ya da sallanma yok); vuruş, saldırı ve kül animasyonları kalır. Eskisinin yaklaşık 1,7 katıdır (2 katı masadan taşıp kartlara biniyordu; sığan en büyük boy). Can oluğu yoktur: tahtanın sağ üstünde yalnızca kalan can sayısı yazar ve vurdukça sayarak düşer. Sayaç sikkesi tahtanın sol kenarında, alt köşeye yakındır. Canavarın hasarı önceden hiçbir yerde yazmaz; yalnızca vurunca çıkar. Tıklanmaz.
   - **Sayaç sikkesi:** Düşmanın saldırı sayacı `resimler/sayac.png` sikkesinin üzerinde gösterilir: yalnızca kalan saldırı sayısı sikkeye kazınmış gibi yazılır. Sayaç her azaldığında sayı kor gibi kırmızı parlar ve yavaşça söner (yaklaşık 1,8 saniye); sayaç 1'e inince sikke kırmızı parlar. Resim yoksa CSS halka kalır.
   - **Dağıtma:** kartlar önde hafif yelpaze gibi dizilir; desteden 3D dönerek (arka yüzden ön yüze) tek tek dağıtılır. Atılan kartlar desteye uçar.
   - **Kartlar:** Kart resimlerindeki beyaz kenar kırpıldı (proje sahibinin izniyle; özgünlerin yedeği proje dışında); köşeler CSS ile yuvarlatılır. Kartlar masadaki kitap gibi davranır: üzerine gelince hafif kalkar ve aydınlanır (parlaklık 1,18), basınca içe çöker (0,92), gölgesi kalkınca büyür. Seçili kart yukarıda kalır ve altın ışıklı kenarla açıkça ayrılır. Kritik kartın ince altın kenarı, kullanılmış kartın çarpısı vardır.
   - **Saldır ve At:** "Saldır" masada duran yontulmuş bir taş, "At" dikişli bir deri parçasıdır; basınca masaya gömülür. Kalan atma hakkı yalnızca "At" düğmesinin içindeki sayıyla görünür.
   - **El sıralama:** "Takım" ve "Sayı" masaya bırakılmış yanık ahşap fişler (deste ile dizili kartların arasında); kartlar yeni yerlerine kayarak geçer, tercih hatırlanır (`erligHan.settings.v1`). Seçili düğmeye yeniden basılırsa çekiliş sırasına dönülür. Kapalı kartlar kimlikleri gizli kalsın diye hep sonda durur. "Temizle" seçili kartları bırakır.
   - **Kombinasyon vurgusu:** Seçili kombinasyonun adı ve hasar değeri masanın ortasında büyük ve belirgin yazar. Kart seçilmemişken orada yazı yoktur.
   - **Oyuncu saldırınca:** seçili kartlar havalanır, dönerek düşmana çarpar; düşman kartı geriye savrulur, kızarır, hasar sayısı fırlar, tahtadaki can sayısı sayarak düşer. Büyük hasarda (kritik vuruş ya da düşmanın azami canının %25'i) savrulma güçlenir ve masa da sarsılır.
   - **Düşman saldırınca:** düşman kartı geriye gerilip öne atılır, masa sarsılır, kenarlar kızarır, kaybedilen can oyuncunun can göstergesinin yanında büyük yazar. Bu saldırı, vuruş anı rahat görünsün diye yaklaşık 1,4 kat yavaştır (kart dağıtma hızı aynıdır).
   - **Düşman ölünce (kül):** son vuruşta tahta kül olur: kenarlardan kor gibi yanarak kararır, parçalara ayrılıp ufalanır, küller savrulup kaybolur (yaklaşık 1,75 saniye), sonra oyun normal sürer. Canvas ve JavaScript ile çizilir; `file://` altında resimden piksel okunamadığı için (`getImageData`) resim `drawImage` ile küçük parçalara bölünerek çizilir. 41 canavarın hepsinde denendi. Sonuç yazısı canavarın boşalan yerinde görünür.
   - **Kitap (oyun rehberi):** Savaş arka planındaki kitabın üzerine `resimler/kitap.png` yerleştirilir ve kitap tıklanabilir. Tıklanınca açılan pencerede oyun rehberi vardır: 10 kombinasyon ve temel hasarları, 4 takım ve kart puanları, el ve atma hakkı, düşman sayacı, harita sembollerinin anlamı. Bilgiler oyunun kendi verilerinden (`comboConfig`, `cardData`, `CONFIG`, `mapSystem`) okunur; kitapta yeni kural yazılmaz. Telefonda sayfalar alt alta dizilir. Dar ekranlarda arka plandaki kitap görünmediği için aynı kitap resmi küçük gösterilir (savaşta sol üstte; telefonda harita ve dükkânda sol altta, masanın üzerinde).
   - **Kitap her masa ekranında:** Kitap göründüğü her ekranda (harita, dükkân, savaş, videosuz otağ) tıklanır; üstüne gelme ve basma tepkisi her yerde aynıdır, telefonda dokununca açılır. Kitap açıkken oyun olduğu yerde bekler; kapatınca aynı ekrana, aynı duruma dönülür (seçili kartlar, can, sayaç ve dükkândaki mühürler değişmez). Kart dağıtma, saldırı ya da yürüyüş sürerken tıklanırsa kitap animasyon biter bitmez açılır (`motion.whenIdle`). Otağ videosu, ölüm ve bitiş videoları tam ekran olduğundan o sırada kitap görünmez.
   - **Erlig Han'ın diyalog çubuğu (Harita 1):** ekranın en üstünde ortada, ince ve yarı saydam (4.13).
   - **Deste penceresi:** Desteye tıklayınca 52 kartın resimli hali görünür: 4 takım 4 sıra, kartlar kendi dik oranlarında ve bütün olarak (kırpılmaz, uzatılmaz; sembol ve sayı okunur). Kullanılmış kartlar koyulaşır, üstlerinde kırmızı çarpı kalır; kritik kartların ince altın kenarı vardır. Açıklama paragrafı yoktur, yalnızca kısa sayı bilgisi ("Destede 43 · Atılan 1 · Kullanılmış 1 / 52"). Pencere ekrana sığar; telefonda satırda 5 kart olur ve pencere kendi içinde aşağı kayar.
   - Saldırı önizlemesinde mühürlerin katkısı ve kritik vuruş şansı yazar.
5. **Savaş Sonucu:** Kazanınca ödül masanın ortasında kazınmış yazı ve taş düğmeyle gösterilir (kutu yok). Can biterse panel gösterilmez; ölüm akışı başlar (11. madde).
6. **Dükkân (ayrı ekran değildir):** Dükkân durağına gelince harita masada kalır; kilimdeki mühürler yuvarlanarak gider, satılık 3 mühür yuvarlanarak gelip kilimin üzerinde birden durur. Her mührün altında yalnızca fiyatı yazan satın alma düğmesi (ör. "15 akçe"), yanlarında "Yenile" ve "Vazgeç" düğmeleri vardır. Üzerine gelince ya da dokununca mührün açıklaması görünür; akçesi yetmeyen mühür ve düğmesi kilitli durur. Alınan mühür yerinden kalkıp söner, yeri boş çukur kalır; alışverişte düğmelerin üstünde küçük "Boş yuva: N" yazar. "Vazgeç" ya da "Yola devam"a basılınca satılıklar yuvarlanıp gider, oyuncunun mühürleri (yeni alınanlar kısa süre parlar) yuvarlanarak geri gelir; yaklaşık 2,4 saniye göründükten sonra oyun kendiliğinden haritada devam eder. Raf doluysa bırakılacak mühür sorulur (4.8, 4.9). **Dükkân kamerası (24.12.2026 gece):** Dükkâna varınca rafın mühürleri yuvarlanıp gider, kamera kilime yaklaşır (~0,8 sn), satılık mühürler yakınlaşma bitince yuvarlanarak gelir. Kamera alışveriş boyunca yakında kalır; "Vazgeç" ya da "Yola devam" ile çıkılınca oyuncunun mühürleri geri gelir, kamera aynı yumuşaklıkla geri çekilir (~0,8 sn), yürüyüş sürer. Masa, kitap, kilim ve harita masası birlikte hareket eder (`js/mapView.js`, yalnızca CSS `translate` + `scale`; her katmanın kayması aynı kamera hesabından); dönünce stiller silinir, her şey piksel piksel eski yerindedir. Erlig Han'ın konuşma çubuğu ve pencereler yakınlaşmaz. Çevre hafifçe kararır. Yakınlaşma geniş ekranda 1,6 kat; masa resmi (1280 px) bulanıklaşmasın diye resim en fazla 1,9 kat büyür (1920 ekranda 1,3 kat). Masa resminin kenarı ekrana girmez: kilim resmin sağ kenarında olduğundan tam ortaya değil, gidebildiği kadar ortaya gelir. Telefonda kilim şeridi alt kenarından hafifçe büyür (~1,06 kat; konuşma çubuğu fiyatları örtmez). Azaltılmış animasyonda kamera hareket etmez, yalnızca çevre kısa bir geçişle kararır. Sayfa dükkândayken yenilenirse dükkân yakın açılır. Mühür açıklama kutuları ekranın kenarından taşarsa yana kaydırılır.
7. **Dinlenme/Otağ:** `videolar/otag.mp4` oynar (Erlig Han bakır kâsede ayran uzatır, yaklaşık 5 saniye). Can çubuğu ekranın altında sabit durur; eller kâseyi kavrayıp kaldırınca (videonun 4,4. saniyesi, karelerden doğrulandı) dolmaya başlar ve artan can yanında yeşil "+..." olarak yazar. Video kâse ağza yaklaşırken biter: son kare yaklaşık 1,5 saniye tutulur ve CSS ile yavaşça kâseye yakınlaşılır, can dolar, sonra ekran kararır ve haritaya dönülür. Video açılmazsa can çubuğu masanın üzerinde dolar.
8. **Mühürler:** Kitabın Mühürler bölümündedir (ayrı ekran yok); keşfedilenler açıklamalarıyla, keşfedilmeyenler gizli görünür.
9. **Oyun Sonu:** Harita 3'ün patronu (Ker Balık) yenilince bitiş videosu (`videolar/bitis-ekrani.mp4`, atlanabilir) oynar; son karesi oyun sonu ekranının arka planı olur. Zafer ekranı (24.12.2026 gece): yalnızca "Ünvan kazandınız:", altında kocaman "Kutalmış" ünvan resmi (`resimler/unvan-kutalmis.png`; bilgisayarda ekranın ~%65'i, telefonda ~%90'ı, esnemez, kaydırma yok; hafifçe büyüyüp bir kez parlayarak gelir, Azaltılmış animasyonda yalnızca belirir; ekran okuyucu metni "Kutalmış") ve en altta "Ana Menü". Başka yazı yoktur. Kut ("Kutalmış" ünvanı): Harita 3'ün patronu Ker Balık yenilince alınır; nadir mühür şartı yoktur (24.12.2026 gece). Harita 1 ve 2'nin patronundan sonra harita seçimine dönülür (4.6).
10. **Kitap ve Ayarlar (24.12.2026 akşam):** Ayarlar ayrı pencere değildir, dişli simgesi yoktur: masadaki kitabın Ayarlar bölümündedir. Gerçek bir kitap gibi açılır (koyu deri kapak, parşömen sayfalar, yalnızca CSS). Üst kenarında kumaş ayraçlar durur: **Oyun Rehberi**, **Mühürler**, **Ayarlar**; ayraca tıklayınca sayfa çevrilerek o bölüme gidilir. Kaydırma çubuğu yoktur: içerik `js/bookView.js` ile sayfalara bölünür, sığmayan sonraki sayfaya geçer, ara başlık sayfa dibinde yalnız kalmaz, iki sayfalı görünümde her bölüm sol sayfada başlar. Sağ sayfaya dokununca ileri, sol sayfaya dokununca geri 3B (CSS `preserve-3d`, ~0,5 sn) çevrilir; ← → oklar ve parmakla kaydırma da çalışır (`touch-action: none`, tarayıcının geri hareketine gitmez); sayfadaki düğme ve kaydırıcılar sayfayı çevirmez. Telefonda (≤760 px ya da dik ekran) tek sayfa görünür. Esc ya da sağ üstteki deri çarpı kitabı kapatır; açıkken oyun bekler, kapatınca aynı duruma dönülür; kor parlaması korunur. **Oyun Rehberi** resimlidir, az yazılıdır: 10 kombinasyonun her biri oyunun kart resimleriyle küçük bir örnek el, adı, temel hasarı ve bir kısa cümleyle (Çifte İkiz: iki 7 ve iki 9); örnek eller açılışta `comboConfig.detectMatchingCombos` / `resolvePriorityCombo` ile doğrulanır. Çarpılı kart kuralı üç örnekle (İkiz 34 / 27 / 0); takımlar, kart değerleri (+2, +9, +10, Komut +10, As +11), sayaç sikkesi, "At" hakkı ve harita sembolleri resimle. Bilgiler oyunun verilerinden okunur, kitapta yeni kural yazılmaz. **Mühürler:** 73 mührün hepsi yalnızca burada, sayfalara bölünmüş; bulunanlar açıklama, nadirlik ve fiyatla görünür, bulunmayanlar "? ? ?" olarak gizli kalır (eski koleksiyon ekranı kaldırıldı). **Ayarlar:** Müzik (aç/kapat, ses), Animasyonlar (Açık / Azaltılmış), Emeği Geçenler (kitabın son sayfası) ve Çıkış yalnızca buradadır. Çıkış: "Ana menüye dön"; "Yeni oyun" (onaylı: yolculuk biter, Harita 1'den başlanır, mühür koleksiyonu ve açılan haritalar kalır); "Tüm ilerlemeyi sil" (onaylı: yolculuk, harita girişleri, açılan haritalar ve koleksiyon silinir, logolu ana ekrana dönülür). Eski ayarlar penceresi, sağ üstteki dişli ve "Nasıl Oynanır" ekranı kaldırıldı. Ana menüde kitap olmadığından ayarlara yalnızca masadaki kitaptan ulaşılır.
10a. **Dil (24.12.2026 gece):** Ana menüde "Haritalar"ın yanında küçük "TR / EN" taşı; aynısı kitaptaki Ayarlar'ın en üstünde. Türkçe varsayılandır; seçim kaydedilir, sayfa yenilenmeden uygulanır (savaşın ortasında da: seçili kartlar, can, sayaç değişmez). Metinler `js/lang.js`'te; özel adlar (Erlig Han, canavarlar, takımlar, kombinasyon ve mühür adları, Kut, akçe, kişi adları) çevrilmez. Harita adları İngilizcede "Tepegöz's Land" gibi; rehberde "İkiz (Pair)" gibi kısa karşılık. Denetim: `node tests/lang-test.js`.
11. **Ölüm:** Can bitince ekran kısaca kararır (masadan uzaklaşan bir video yoktur), ardından `videolar/yenilgi.mp4` oynar (yaklaşık 9 saniye; videoya ya da "Geç"e tıklayınca geçilir). Video bitince siyah ekran beklenmez: oyunun logolu ana ekranı hemen, oyun ilk defa açılmış gibi gelir (ekranda "dokun" yazısı yoktur). Yarım kalan yolculuk silinir; mühür koleksiyonu, açılan zorluklar ve ayarlar silinmez.

## 6. Görsel Dil ve Arayüz Tasarımı

- Karanlık mitolojik atmosfer.
- **Tasarım kuralı:** Arayüz hazır şablon ya da "yapay zekâ yapımı" gibi görünmemelidir. Genel geçer kart/panel kalıpları, gereksiz rozetler ve geliştirici etiketleri oyuncu ekranlarında kullanılmaz.
- **Doğrudan tıklanan resimler:** Açılıştaki logo, eldeki kartlar, deste ve kitap. Yanlarına ayrıca "Seç", "Aç" gibi buton konmaz; resimlere kutu ya da çerçeve eklenmez. Fare üzerine gelince hafif yükselip aydınlanır, basınca içe çöker, seçili kart yukarı kalkar (yalnızca CSS; resim dosyaları değiştirilmez).
- **Tıklanmayanlar:** Düşman portreleri hiçbir ekranda tıklanmaz ve üzerine gelince buton gibi tepki vermez. Mühürler tıklanmaz; açıklamaları üzerine gelince / dokununca / klavyeyle seçince görünür.
- **Yazılı butonlar** (Saldır, Kart At, fiyat düğmesi, Geç, Ayarlar vb.) yalnızca CSS ile eskitilmiş taş ya da dövme metal levha gibi görünür (SVG veya resim üretilmez). Düz renkli kutu, yuvarlak köşeli hazır buton, mor-mavi geçiş, neon parlama ve emoji kullanılmaz.
- Hepsi klavyeyle (Tab, Enter, Space) ve telefonda dokunarak çalışır.
- **Para birimi:** Ekranda her yerde "akçe" yazılır (mühür açıklamaları dahil); miktarlar aynıdır.
- **Kitap katmanı:** Kitap (`kitap.png`) masa arka planının üstünde ayrı, tıklanabilir bir katmandır; göründüğü her masa ekranında (harita, dükkân, savaş, videosuz otağ) tıklanır. 24.12.2026'da yenilenen `kitap.png` masa resmiyle aynı 16:9 karede, kitabın tam üstünde duran saydam katmandır; bu yüzden üzerine gelince yerinden kaymaz (kayarsa masadaki kitap da görünür). Tıklama alanı kitabın kendi şeklidir (`clip-path`).
- **Kitabın koru:** Üzerine gelince (klavye odağında da) kitap içten yanıyormuş gibi parlar: cilt ve sayfa kenarlarında, kapaktaki sade Türk damgasında ve çatlaklarda ince, düzensiz turuncu kor çizgileri; ortadan sıcak ışık; çevresine ve masaya hafif turuncu yansıma; birkaç küçük kıvılcım. 0,4 sn'de yanar, yavaşça dalgalanır, imleç çekilince 0,6 sn'de söner. Kod içi SVG ve CSS ile kitabın şeklinde kırpılarak çizilir (`mask-image` yok), resim değişmez, tıklamayı engellemez. Telefonda dokununca kısa parlar, sonra kitap açılır. Azaltılmış animasyonda dalgalanma ve kıvılcım yoktur.
- **Yeni masa (24.12.2026):** `savas-arkaplan.jpg` tepeden çekilmiş masadır: üst kenarda (sahnenin üst ~%13'ü) Erlig Han'ın giysisi, sol üstte kitap, sağ üstte kilim (sol kenarı çapraz), ortada büyük parşömen. Mühür taşları, dükkân ve akçe kilimin düz üst bölgesinde; harita kâğıdı ve canavar tahtası ortadaki parşömenin üstünde; kartlar ve düğmeler masanın alt kenarında. Dik telefonda harita kâğıdı 90° çevrilir (katlar yukarıdan aşağı), semboller dik kalır; yana kaydırma yoktur, duraklar en az 44 pikseldir. `masaya-egilme.mp4`'ün son karesi masa resmiyle aynıdır (ortalama piksel farkı %1'in altında).
- **Haritadaki semboller:** Yalnızca ulaşılabilen semboller tıklanır (doğrudan tıklanan resimler gibi, ayrı buton yoktur).
- **Kodla çizilebilenler (istisna):** Resim üretilmez; görselleri proje sahibi hazırlar. Yalnızca haritadaki yol çizgileri ve hasar efektleri (uçan hasar sayıları, sarsıntı, kızarma, kızaran kenarlar, düşman kartının kül olup parçalanması) kodla çizilir. Mühür taşları ve dar ekrandaki kilim şeridi, yazılı butonlar gibi yalnızca CSS ile (degrade ve gölge) biçimlenir.
- Türk mitolojisinden esinlenen sembolik arayüz.
- Kartlar, düşmanlar ve savaş bilgileri masadaki nesneler olarak birbirinden net ayrılır (panel yok).
- Kart ve mühür alanlarında okunabilirlik önceliklidir.
- Düşmanların özel kuralları savaş ekranında anlaşılır biçimde gösterilmelidir.
- Kritik kartlar ve kullanılmış kartlar görsel olarak ayırt edilmelidir.
- İlk sürümde nihai görseller yerine CSS taslakları, geometrik semboller ve metin yer tutucuları kullanılabilir.
- Nihai görseller `resimler/` klasöründen eklenir: 52 kart resmi (`<takım>-<kimlik>.jpg`, ör. `igac-0.jpg`, `od-komut-2.jpg`; 0 = As), kart arka yüzü, logo, savaş arka planı ve kitap.
- **Sekme simgesi ve paylaşım kartı (25.12.2026):** `resimler/favicon.png` (64×64) ve `resimler/favicon-180.png` (180×180, ana ekran simgesi) proje sahibinin `fav_icon.png` resminden hazırlandı (saydam boşluğu kırpıldı, kareye ortalandı, esnetilmedi; özgünü proje dışında yedekte). `resimler/paylasim.jpg` (1200×630) `ekran-1.jpg`'den esnetmeden kırpıldı; `index.html` başındaki `og:` ve `twitter:` etiketleri bunu tam adresle gösterir.
- **Menü arka planı:** Ana menü ve diğer menü ekranlarının (Harita Seçimi; ayarlar, mühürler ve rehber kitaptadır) arka planı, başlangıç videosunun donmuş son karesidir. `menu-arkaplan.jpg` kullanılmaz; proje klasörünün dışına taşındı. Menü yazıları okunabilirlik için koyu yanık ahşap levhalar üzerinde gösterilir.
- **Malzemeler (24.12.2026):** Bütün ekran ve pencerelerde lacivert paneller, ince altın çerçeveli yuvarlak kutular ve düz web yazı tipi kullanılmaz. Yerine masadaki eşyalarla aynı dünyadan malzemeler vardır (hepsi yalnızca CSS, resim üretilmez): menü levhaları yanık ahşap; pencereler (kayıt silme, mühür bırakma), mühür açıklamaları, bildirimler ve öğretici notları yıpranmış parşömen; kitap penceresi koyu deri kap içinde parşömen sayfalar; deste penceresi yanık ahşap tepsi; düğmeler masaya konmuş taş, dövme demir ve deri parçalarıdır ve basınca hafifçe çöker. Haritadaki durum yazıları kutusuz, masaya işlenmiş gibidir.
- **Yazı tipi:** Başlıklarda ve büyük sayılarda Grenze Gotisch, metinde aynı ailenin Grenze yüzü kullanılır. İkisi de Türkçe harflerin hepsini (ğ, ş, ı, İ, ç, ö, ü) destekler ve SIL Open Font License 1.1 ile ücretsizdir; dosyalar ve lisansları `fonts/` klasöründedir (`grenze-gotisch.ttf`, `grenze.ttf`, `OFL-*.txt`). Yazı tipi yüklenemezse Georgia kullanılır. Takım simgeleri kart resimlerinin içindedir; ayrıca takım simgesi kullanılmaz.
- Videolar `videolar/` klasöründedir: `baslangic.mp4` (açılış), `masaya-egilme.mp4` (logodan sonra masaya eğilme; eski adı `savaş_ekranı.mp4`), `otag.mp4` (otağda ayran; eski adı `Otağ.mp4`), `yenilgi.mp4` (ölüm; eski adı `Yenilgi.mp4`), `bitis-ekrani.mp4` (zafer; eski adı `bitiş_ekranı.mp4`). Videoların kendi sesi müziğin altında kısık kalır. Simurglu otağ videosu klasörde yoktu (taşınacak dosya çıkmadı).
- **Harita sembolleri (yerleşti, 24.12.2026):** `resimler/sembol-savas.png`, `sembol-elit.png`, `sembol-patron.png`, `sembol-dukkan.png`, `sembol-otag.png`. Proje sahibinin izniyle yalnızca çevrelerindeki büyük saydam boşluk kırpıldı ve en fazla 512 piksele küçültüldü (çizim ve renkler değişmedi; özgünlerin yedeği proje dışında). Dosya yoksa basit mürekkep şekilleri görünür.
- **Eksik görseller:** Oyuncu ekranında "… görseli" gibi yer tutucu yazısı gösterilmez. Eksik bir görsel ya da video aynı adla eklenince kod değişmeden kullanılır:
  - Harita kâğıdı: şimdiki geçici kâğıt (haritanın kendi resmi, CSS ile soluk) proje sahibinin kararıyla kalıcıdır; `harita-kagidi.png` artık aranmaz ve beklenmez.
  - Videolar açılmazsa oyun takılmaz: masaya eğilme yerine masa yumuşakça belirir; otağda can çubuğu masanın üzerinde dolar; ölümde kararmadan sonra doğrudan ana ekrana dönülür; bitiş videosu yerine oyun sonu doğrudan açılır.
  - Artık beklenmeyen dosyalar: `harita-kagidi.png` (geçici kâğıt kalıcı), `ayak-izi.png` (ayak izleri kaldırıldı), `dukkan.jpg` (dükkân kilimde açılır), `otag.jpg` (otağ videosu var), `yenilgi.jpg` (yenilgi videosu var).

### 6.2. Animasyonlar

- Yalnızca HTML, CSS ve JavaScript (tarayıcının Web Animations API'si); harici kütüphane yoktur. `file://` ve GitHub Pages'te çalışır.
- Dosyalar: `js/motion.js` (animasyon yardımcıları, kilit, isteğe bağlı dosya denetimi), `js/mapView.js` (masadaki harita, yollar, yürüyüş, fırlatma/kaldırma), `js/combatFx.js` (savaş efektleri, kart dağıtma, el sıralama kayması).
- **Oyun durumu önce değişir ve kaydedilir, animasyon sonra oynar.** Sayfa animasyon sırasında yenilense de oyun bozulmaz.
- **Animasyon sürerken tıklamalar oyunu bozmaz:** bir kilit oyun işlemlerini (saldırı, kart atma, sembol seçme, dükkândan çıkma vb.) animasyon bitene kadar yok sayar; "Geç", pencere kapatma, mühür açıklaması ve ses düğmesi çalışmaya devam eder.
- **Animasyonlar (Ayarlar):** "Açık" (varsayılan) ya da "Azaltılmış". Bu oyun tercihi sistemin hareket azaltma ayarından (`prefers-reduced-motion`) önce gelir: sistem hareket azaltma istese de oyuncu "Azaltılmış" seçmedikçe animasyonlar oynar. "Azaltılmış"ta süreler yaklaşık beşte bire iner, CSS geçişleri ve sürekli animasyonlar (logo ve kor parlaması, yanıp sönme) kapanır (`body.reduce-motion`). Videolar oynar ve atlanabilir. 24.12.2026 denetimi: proje sahibinin bilgisayarında (Zorin, GNOME) masaüstü animasyonları açık, hareket azaltma kapalı bulundu; sistem ayarına dokunulmadı.
- **Kilim:** dükkânda taşlar yuvarlanır (yalnızca taşın yüzü döner; ad ve fiyat taş durduktan sonra belirir); gelen taşlar farklı uzaklıklardan başlayıp hepsi birden durur.
- **Otağ ve ölüm:** otağda son kare tutulup yakınlaşılır ve kararılır; ölümde ekran kısaca kararır, yenilgi videosundan sonra logolu ana ekran siyah ekran beklemeden gelir.
- **Savaş masası (3D):** CSS `perspective` + `preserve-3d`; fareyle eğilme ve düşmanın nefes alması yoktur (24.12.2026'da kaldırıldı; tahta sabit durur); kartların 3D dağıtılması, dönerek atılması, düşmanın savrulması ve öne atılması (yaklaşık 1,4 kat yavaş), sayaç korunun sönmesi, kül olma (canvas, `js/combatFx.js`).
- Telefonda akıcılık için yalnızca `transform`, `opacity` ve `filter` canlandırılır; harita kâğıdının koyu zemini tarayıcıda bir SVG süzgeciyle saydamlaşır (resim dosyası değişmez).

### 6.1. Müzik ve `sesler/` klasörü

- Arka plan müziği `sesler/muzik.mp3` dosyasıdır; dosya değiştirilmez. Müzik: Emir Ege Demir. Kendisinin bilgisi dahilinde kullanılmıştır (README "Kaynaklar ve lisanslar"; oyunda Ayarlar ekranında da yazar).
- Müzik tek bir ses öğesinde kesintisiz döngüde çalar; ekran değişince baştan başlamaz (`js/music.js`).
- Sayfa açılınca müzik ve başlangıç videosu kendiliğinden başlatılmayı dener; tarayıcı izin verirse siyah ekran görünmez. Tarayıcılar çoğu zaman sesi kullanıcı etkileşimi olmadan başlatmaz; o zaman siyah ekranda yalnızca logo hafifçe parlar ve ilk dokunuşta/tuşta başlangıç videosu ve müzik aynı anda başlar, müzik yumuşakça girer. Videoların kendi sesi müziğin altında kısık kalır (`CONFIG.music.videoVolume`, %25).
- İlk ses seviyesi %100'dür (`CONFIG.music`; 24.12.2026'da %40'tan değişti). Ayarlar'da aç/kapat düğmesi ve ses seviyesi kaydırıcısı vardır; tercih `localStorage`'da (`erligHan.settings.v1`) saklanır. "Kaydı sil" ses tercihini silmez.
- Sekme arka plana geçince müzik durur, dönünce kaldığı yerden devam eder.
- Dosya yoksa veya tarayıcı sesi desteklemiyorsa oyun hatasız çalışır; Ayarlar'da "Müzik dosyası bulunamadı" yazar.
- Harici ses kütüphanesi kullanılmaz.
- Sayaç: `resimler/sayac.png` (proje sahibinin `sayaç.png` dosyası; adı düzeltildi, en fazla 400 piksele küçültüldü — 2720×1530 → 400×225, saydam PNG; özgün dosyanın yedeği proje dışında).
- Yerleşen görseller: harita arka planları `resimler/harita-1-arkaplan.jpg` … `harita-3-arkaplan.jpg` (en fazla 1920 piksel genişlik) ve 41 düşman portresi `resimler/dusman-<id>.jpg` (en fazla 500 piksel; saydam olanlar `.png`: Gulyabani, Peri). Uzantı `js/enemyData.js` içindeki `PORTRAIT_PNG_IDS` listesinden gelir.
- Proje sahibinin görseli olmayan alanlarda CSS yer tutucuları kullanılır. Beklenen görsel kalmadı (`harita-kagidi.png` artık beklenmiyor).
  - Mühür resimleri şimdilik yok; mühürler kilimde kategori simgeli taşlar olarak görünür.
- Yeni görsel eklenirken boyut küçültme ve biçim değişikliği (saydam olmayan → `.jpg` kalite 85, saydam → `.png`) proje sahibinin izniyle yapılır; başka değişiklik yapılmaz.
- Mobil ve masaüstü ekranları desteklenmelidir.
- Animasyonlar Ayarlar'dan azaltılabilir; oyun tercihi `prefers-reduced-motion` sistem ayarından önce gelir (proje sahibinin kararı, 24.12.2026).

## 7. Kullanılan Teknolojiler ve Teknik Kısıtlar

- **HTML5:** Semantik ekran yapısı ve erişilebilir arayüz bileşenleri.
- **CSS3:** Responsive yerleşim, koyu tema, animasyonlar ve görsel tasarım.
- **Vanilla JavaScript:** Kart sistemi, savaş mantığı, kombinasyon tespiti, düşman kuralları, mühürler ve kayıt yönetimi.
- **localStorage:** Yerel kayıt ve koleksiyon verileri.
- **GitHub Pages:** Statik site olarak yayınlama.

Teknik kısıtlar:

- PHP, Python, Node.js veya başka bir backend kullanılmayacaktır.
- Sunucu veya veritabanı gerektiren sistem kurulmayacaktır.
- En fazla 3 harici kütüphane kullanılabilir; mümkünse hiç kullanılmayacaktır.
- Kod sade, modüler ve proje sahibi tarafından açıklanabilir olmalıdır.
- Açık lisanslı yazı tipleri, ikonlar ve diğer harici kaynaklar README'de belirtilmelidir.
- Proje sahibi tarafından sağlanmayan nihai görseller kullanılmamalıdır.

## 8. Dosya ve Klasör Yapısı

Gerçek dosya düzeni (25.12.2026). Her dosyanın görevi `AGENTS.md` 3. bölümde tek tek yazar. Eski "önerilen" düzendeki `css/` klasörü, `battle.js`, `shop.js`, `rest.js` ve `mapData.js` hiç kullanılmadı.

```text
erlig-han/
├── index.html
├── style.css
├── responsive.css
├── README.md
├── PROJE.md
├── AGENTS.md
├── js/
│   ├── config.js, random.js, comboConfig.js, cardData.js, sealData.js, enemyData.js   (veri)
│   ├── enemyRules.js, sealEffects.js, combat.js, mapSystem.js, shopSystem.js,
│   │   saveSystem.js, tutorial.js, gameState.js                                       (oyun mantığı, DOM'a dokunmaz)
│   └── motion.js, mapView.js, combatFx.js, bookView.js, lang.js, ui.js, music.js,
│       main.js                                                                        (arayüz)
├── tests/        # logic-test.js, lang-test.js, simulation.js (Node; siteye yüklenmez)
├── fonts/        # grenze-gotisch.ttf, grenze.ttf ve OFL lisansları
├── resimler/     # proje sahibinin görselleri, favicon.png, favicon-180.png, paylasim.jpg
├── videolar/     # baslangic, masaya-egilme, otag, yenilgi, bitis-ekrani (.mp4)
└── sesler/       # muzik.mp3
```

## 9. Beş Aşamalı Geliştirme Planı

### Aşama 1 — Çalışan Temel Yapı

- Klasör ve dosya düzeni.
- Ana Menü.
- Zorluk Seçimi.
- Harita ekranı.
- Savaş ekranı taslağı.
- Ekran geçişleri.
- Responsive temel yapı.

### Aşama 2 — Oynanabilir Savaş Sistemi

- 52 kartlık deste altyapısı.
- Kart çekme, seçme ve atma.
- Kullanılmış kartların işaretlenmesi.
- Deste sıfırlama ve karıştırma.
- Saldırı kombinasyonları.
- Saldırı sayacı.
- Düşman saldırısı ve can sistemi.
- Kritik kart altyapısı.

### Aşama 3 — Harita, Düşman ve İlerleme

- Üç haritalı ilerleyiş.
- Sıradan, elit ve boss düşmanları.
- Düşmanların özel kuralları.
- Savaş kazanma ve akçe ödülleri.
- Dükkân sistemi.
- Dinlenme/otağ sistemi.
- Harita patronları.
- Final boss ve oyun sonu akışı.

Eksik düşman canı, hasarı veya ödül bilgileri uydurulmayacaktır. Gerekirse geçici test şablonları kullanılacak ve gerçek verilerden ayrı tutulacaktır.

### Aşama 4 — Mühür, Koleksiyon ve Kayıt

- 73 mühürlük veri kaynağının entegrasyonu.
- 24 nadir mührün toplanabilir olması (eski 8 / 16 / 24 nadir mühür kilidi 24.12.2026'da kalktı; haritalar bir önceki patronu yenince açılır).
- En fazla 6 aktif mühür sınırı.
- Koleksiyon (24.12.2026 akşamdan beri kitabın Mühürler bölümü).
- Zorluk kilitleri.
- `localStorage` kayıt ve devam et sistemi.

### Aşama 5 — Test, Hata Düzeltme ve Teslim

- Uçtan uca oyun testleri.
- Savaş ve kombinasyon testleri.
- Düşman özel kural testleri.
- Mühür etkileşimleri.
- Kayıt ve yükleme testleri.
- Mobil ve masaüstü kontrolleri.
- Erişilebilirlik ve performans kontrolleri.
- README ve proje raporu hazırlığı.

Her aşama tamamlandığında test sonuçları raporlanmalı ve sonraki aşamaya geçmeden önce proje sahibinin onayı beklenmelidir.

**Aşama 5 yapılanlar (24.12.2026, proje sahibinin onayıyla):**

- Uçtan uca oyun testleri: gerçek tarayıcıda (başsız Chrome) masaüstü 1366×768 ve telefon 390×844 boyutunda açılış, başlangıç videosu ve müzik, logo ve masaya eğilme videosu, harita yürüyüşü, klavyeyle sembol seçme, savaş kazanma, kilimde dükkân (Yenile, satın alma, Vazgeç, kayıttan dönüş), otağ videosu ve can dolumu, ölüm ve yenilgi videosu, zafer ve bitiş videosu, sayfa yenilenince kaldığı yerden devam. Ekran görüntüleri incelendi, bulunan hatalar düzeltildi (açıklama kutusunun düğmeleri örtmesi, telefonda öğretici ipucunun Saldır düğmesini örtmesi, düşman kartında sayıların satıra kırılması, telefonda önizleme şeridinin sıkışması).
- Savaş, kombinasyon, düşman kuralı, mühür, kayıt ve kilit testleri: `node tests/logic-test.js` (hepsi geçer). Denge ve uçtan uca durum denetimi: `node tests/simulation.js` (4.14).
- Erişilebilirlik: bütün düğmelerin ve odaklanabilen öğelerin erişilebilir adı var, bütün resimlerde `alt` var; harita sembolü Enter ile, kart Space ile seçilir; mühür açıklaması klavyeyle odaklanınca görünür. Hareket azaltma açıkken animasyonlar kısalır.
- Performans: görseller küçültüldü, videolar yalnızca gerektiğinde yüklenir (`preload="none"`, açılış videosu hariç), animasyonlarda yalnızca `transform`/`opacity`/`filter`. Konsolda hata yok; tek "bulunamadı" isteği isteğe bağlı `harita-kagidi.png` denetimidir.
- README nihai teslim raporu olarak güncellendi (kişisel bölümler proje sahibine bırakıldı).

**Durum (24.12.2026):** Aşama 1, 2, 3 ve 4 tamamlandı ve proje sahibince onaylandı. Aşama 4 sonrası düzeltmeler (Öneri C katsayıları, Umunçsuz ve Yanut, müzik) yapıldı. Proje sahibinin isteğiyle oyun animasyonlu hale getirildi (açılış dokunuşu, masaya eğilme ve bitiş videoları, masadaki harita kâğıdı ve yürüyüş, sistemin seçtiği düşmanlar, durak geçişleri, savaş efektleri). 24.12.2026: ertelenen mühür soruları cevaplandı (Çerig, Çerig+, Yaruk, Küzet, Çav ve dükkânda "Yenile" bağlandı; 73 mührün hepsi satılır), sayaç sikkesi yerleşti, telefonda harita sembolleri en az 44 piksel oldu; ardından proje sahibinin son görselleriyle harita sembolleri, kilimde dükkân, otağ videosu ve ölüm akışı eklendi ve Aşama 5 uygulandı. Proje sahibinin tarayıcı denemesi ve GitHub'a yüklemesi bekleniyor.

**Durum (24.12.2026):** Proje sahibinin Aşama 5 denemesinden sonraki düzeltmeler yapıldı: Ayarlar'da "Animasyonlar: Açık / Azaltılmış" (oyun tercihi sistem ayarından önce gelir), kendiliğinden başlayan açılış (engellenirse soluk "dokun"), ölümden sonra doğrudan logolu ana ekran, her masa ekranında aynı yerde duran kilim ve etki eden mührün parlaması, baştan tasarlanan 3D savaş masası (kutu ve panel yok), beyaz kenarı kırpılan kartlar, sade harita (yeni kat düzeni, tek tek koyulaşan yollar, kalıcı geçici kâğıt, harita adları), kitapta oyun rehberi, müzik künyesi.

**Durum (24.12.2026, ikinci deneme sonrası):** Savaş ekranı yerleşimi düzeltildi (her şey masanın üstünde; canavar tahtası aşağıda; 8 kart binmeden tam görünür, telefonda 4 + 4; eğilme kaydırma çubuğu çıkarmaz; "Takım" / "Sayı" / "Temizle" deste ile kartların arasında; kalan atma hakkı "At"ın içinde; yeşil oyuncu can oluğu; akçe kilimde). Gereksiz yazılar kaldırıldı, canavar özelliği üzerine gelince açılır. Portrelerin beyaz çerçevesi kırpıldı, canavar ölünce tahta kül olur, düşman saldırısı 1,4 kat yavaşladı, sayaç azalınca kor gibi parlar. Deste penceresi kart resimleriyle. Bütün ekranlar parşömen, yanık ahşap, demir, taş ve deri görünümüne ve Grenze yazı tiplerine geçti. Kitap göründüğü her ekranda tıklanır. Testte bulunan hata düzeltildi: savaş sonundaki "Haritaya Devam Et" taşı 3D sahnede tıklamayı alamıyordu. Proje sahibinin denemesi ve GitHub'a yüklemesi bekleniyor.

**Durum (24.12.2026, teslim günü):** Proje sahibinin son denemesinden sonra: harita kâğıdı üç haritada masanın üstünde ve bütün duraklar içinde; harita ekranındaki bütün yazılar ve sembol açıklama satırı kaldırıldı. Zorluk = harita (Harita 1 Hikâye, 2 Zor, 3 Şeytan), harita seçim ekranı yalnızca üç harita resmi; patrondan sonra seçim ekranına dönülür ve sıradaki harita animasyonla açılır; haritaya ilk girişteki durumla yeniden deneme. Harita katsayıları simülasyonla seçildi (4.11, 4.14). Yeni çarpılı kart kuralı (4.3). Savaşta tahta sabit ve büyük, can oluğu yok (kalan can sayarak düşer), sayaç sol alt kenarda, hasar önceden yazmaz, eğilme ve atılan yığını kaldırıldı. Erlig Han'ın daktilo diyalog çubuğu (4.13). Ayarlar simgesi ve penceresi, Emeği Geçenler, Deneyimi sıfırla. "Ortak" → "Sıradan". Tarihler düzeltildi (yanlışlıkla 25.12.2026 yazılan yerler 24.12.2026 oldu; yedek klasörlerinin adları değiştirilmedi).

**Durum (24.12.2026, yeni masa ve kitap):** Proje sahibinin yenilediği masa resmi, kitap ve masaya eğilme videosuna uyuldu (6). Diyalog çubuğu ekranın en üstüne taşındı. Canavarın adı tahtadan kalktı, kalan can sağ altta kırmızı; sayaç tahtanın solunda ayrı. Takım/Sayı yerine dikey sıralama hapı. Kitap üzerine gelince kor gibi yanar. 73 mührün açıklaması yeniden yazıldı (4.9; isim, etki, sayı, nadirlik, fiyat aynı). README kaynaklarına esin kaynakları eklendi.

**Durum (24.12.2026 akşam, A):** Erlig Han'ın yazısı bilgisayarda 24, telefonda 18 piksel; uzun konuşma bölümlere ayrılır. Sıralama düğmesi köşeli ve yarı saydam (%55, telefonda %80; üzerine gelince tam). Saldır koyu kırmızı mühür mumu (yalnızca CSS). Vuruş sayımı (4.4). Haritada yürüyüş 1,5 kat hızlı. Sayaç rakamı 2 kat. Yeni Yalın kuralı (4.3). Ana menüde yalnızca logo ve taş "Haritalar" düğmesi (`resimler/demir-buton.png`); harita seçiminin arka planı `resimler/harita-menu-arkaplan.jpg`, sağ üstte "Geri dön" çarpısı (Esc de çalışır). Emeği Geçenler tamamlandı. Sonradan: "Haritalar" düğmesi ana menünün sağ alt köşesine alındı ve biraz küçültüldü (taş esnemez, yazı boyu aynı). **Düğme boyu (24.12.2026 gece):** Haritalar ve TR / EN tam aynı boyda (124 × 46,5 px), yan yana, logonun altında ortalı (telefonda alt alta). Videolardaki "Geç" düğmeleri de aynı taş (`demir-buton.png`), biraz küçük (117 × 44 px), yeri sağ alt köşe; resim önceden yüklenir.

## 10. Şimdilik Yapılmayacak Özellikler

- Yapay zekâ veya kod ile görsel üretilmesi (görseller yalnızca proje sahibi tarafından sağlanır). İstisna: haritadaki yol çizgileri ve hasar efektleri kodla çizilir (6. bölüm).
- 3B motor ya da kütüphane (savaş masası yalnızca CSS `perspective` / `preserve-3d` ve JavaScript ile kurulur, 6.2).
- Proje sahibinin videoları (açılış, masaya eğilme, otağ, yenilgi, bitiş) ve arka plan müziği dışında ses efektleri.
- Çevrimiçi çok oyunculu sistem.
- Sunucu veya veritabanı.
- Mobil uygulama paketlemesi.
- Kesinleşmemiş kart dağılımı ve düşman değerlerinin uydurulması.

## 11. Kesinleşmemiş Bilgiler ve TODO Listesi

Aşağıdaki konular proje sahibi tarafından kesinleştirilene kadar tahmin edilmemelidir:

1. 4.7 sonundaki düşman kuralı yorumlarının onayı (proje sahibinin isteğiyle şimdilik olduğu gibi kalır).

Çözülenler (24.12.2026): 52 kartlık destenin kart ve takım dağılımı ile kart değerleri (4.1; `js/cardData.js`), kitap penceresinin içeriği (oyun rehberi, oyunun kendi verilerinden) ve haritaların adları ("Tepegöz'ün Yurdu", "Yelbegen'in Yurdu", "Ker Balık'ın Yurdu").


Eksik veriler için geçici test değerleri gerekiyorsa bunlar gerçek oyun verilerinden ayrı tutulmalı ve açıkça işaretlenmelidir.

## 12. Proje Teslim ve Yayın Bilgileri

- **Proje adı:** ERLİG HAN
- **Proje sahibi:** Delfin Kara
- **Canlı site:** https://delfiida.github.io/proje/erlig-han/ (depo kökündeki küçük index.html buraya yönlendirir)
- **GitHub deposu:** https://github.com/Delfiida/proje
- **Proje raporu:** README.md (Türkçe ve İngilizce; `resimler/` ve `videolar/` içinde README yoktur, yalnızca en dıştaki README.md)

Bu belge, oyunun tasarım ve teknik geliştirme kararları için temel referanstır. Proje sahibi tarafından kesinleştirilen yeni kararlar doğrultusunda güncellenmelidir.

