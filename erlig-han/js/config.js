/**
 * config.js — Oyun dengesini belirleyen bütün sayılar tek nesnede (CONFIG).
 *
 * Denge değiştirilecekse yalnızca bu dosya düzenlenir. Kurallar (kombinasyon temel
 * hasarları, kart puanları, düşman özel kuralları) burada değil, kendi veri dosyalarındadır.
 *
 * Düşman formülleri (PROJE.md 4.11):
 *   m = harita (1-3), f = düşmanın çıktığı durağın katı (1-6)
 *   CAN   = 5'e yuvarla( 150 x 1.7^(m-1) x (1 + 0.10 x (f-1)) x T_can x H_can(m) )
 *   HASAR = yuvarla( 10 x (1 + 0.5 x (m-1)) x (1 + 0.05 x (f-1)) x T_hasar x H_hasar(m) )
 *   Zorluk = harita (24.12.2026): Harita 1 Hikâye, 2 Zor, 3 Şeytan. Eski zorluk çarpanları (Z) kalktı;
 *   H_can / H_hasar harita başına ayar katsayısıdır (simülasyonla seçildi).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const CONFIG = {
    player: {
      handSize: 8,            // Savaş başında çekilen kart
      maxSelectedCards: 5,    // Bir saldırıda / bir atmada en fazla kart
      discardsPerCombat: 3,   // Sabit atma hakkı (düşman kuralları azaltabilir)
      minHandSize: 1          // El kapasitesi düşürülse bile en az bu kadar kalır
    },

    // Zorluk artık ayrı seçilmez: her haritanın zorluğu kendi adıdır (Harita 1 Hikâye, 2 Zor, 3 Şeytan).
    // Can, mühür ve akçe haritadan haritaya taşınır; başlangıç canı yalnızca Harita 1'de verilir.
    startHp: 100,
    difficulties: {
      hikaye: { id: "hikaye", name: "Hikâye", map: 1 },
      zor: { id: "zor", name: "Zor", map: 2 },
      seytan: { id: "seytan", name: "Şeytan", map: 3 }
    },

    enemyFormula: {
      baseHp: 150,
      hpMapGrowth: 1.7,     // 1,7^(m-1) — Öneri C, proje sahibi onayladı (23.12.2026; önceki 2)
      hpFloorStep: 0.10,    // (1 + 0.10 x (f-1))
      hpRoundTo: 5,
      baseDamage: 10,
      dmgMapStep: 0.5,      // (1 + 0.5 x (m-1))
      dmgFloorStep: 0.05,   // (1 + 0.05 x (f-1))
      // Harita başına ayar (H): hedef kazanma oranı Harita 1 ~%85, Harita 2 ~%70, Harita 3 ~%55
      // Proje sahibinin izniyle simülasyonla seçildi (24.12.2026 gece; 1000 oyun, yeni çarpılı kart kuralı
      // "çarpılı kart +0, temel hasar kalır" ve yeni mühür fiyatlarıyla: %86,8 / %71,1 / %54,1).
      // Önceki: can { 1: 1.02, 2: 0.88, 3: 0.94 } · hasar { 1: 1.0, 2: 0.9, 3: 1.0 }
      mapHpMult: { 1: 1.5, 2: 1.25, 3: 1.25 },
      mapDmgMult: { 1: 1.3, 2: 1.05, 3: 1.2 }
    },

    enemyTypes: {
      "Sıradan": { hpMult: 1.0, dmgMult: 1.0, counter: 3 },
      "Elit": { hpMult: 1.4, dmgMult: 1.3, counter: 3 },
      "Final Boss": { hpMult: 1.8, dmgMult: 1.6, counter: 4 }  // Öneri C (önceki 2.2)
    },

    rewards: {
      // Elit düşmanlarda akçe ödülünün 2 katına çıkma ihtimali (Harita 1 / 2 / 3)
      eliteCritChanceByMap: { 1: 0.02, 2: 0.04, 3: 0.06 },
      eliteCritMultiplier: 2
    },

    // Kritik vuruş (PROJE.md 4.9): temel şans %0, yalnızca mühürlerle (Kut, Sevinç) artar.
    crit: {
      baseChance: 0,
      damageMultiplier: 2
    },

    // Harita kilitleri: bir haritanın patronu yenilince sıradaki harita açılır (nadir mühür şartı yok).
    // Kut ("Kutalmış" ünvanı): Harita 3'ün patronunu yenmek yeter; nadir mühür şartı yok (24.12.2026 gece).

    // Müzik (sesler/muzik.mp3): ilk ses seviyesi ve yumuşak giriş süresi
    music: {
      defaultVolume: 1.0,
      fadeInMs: 2500,
      videoVolume: 0.25   // Videoların kendi sesi müziğin altında kısık kalır
    },

    rest: {
      healMissingRatio: 0.4   // Eksik canın %40'ı, yukarı yuvarlanır
    },

    shop: {
      offerCount: 3,
      rerollCost: 2 // "Yenile": 3 teklifi değiştirir (Çav varken her girişte ilk yenileme ücretsiz)
    },

    map: {
      totalMaps: 3,
      floorsPerMap: 6,
      // Kat düzeni (PROJE.md 4.7): tek duraklı kat = düz yol, iki duraklı kat = yol ayrımı.
      // Ayrımda türler hep farklıdır (iki savaş yan yana olmaz); son kat patrondur.
      // Savaş/elit duraklarının düşmanı haritanın listesinden seed'e göre rastgele seçilir.
      // Sade harita (24.12.2026): ayrımda en fazla 2 yol; 1., 2. ve 6. kat ayrımsız düz yol.
      // Simülasyonla seçildi: eski dengeyi korur (Hikâye %53,9 / Zor %20,8 / Şeytan %2,9; önceki düzen 53,9 / 21,2 / 3,7).
      floorPattern: [
        ["savas"],
        ["dukkan"],
        ["savas", "otag"],
        ["elit", "dukkan"],
        ["savas", "otag"],
        ["patron"]
      ]
    }
  };

  ErligHan.CONFIG = CONFIG;
})(window);
