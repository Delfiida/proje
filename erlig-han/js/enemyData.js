/**
 * enemyData.js — 3 haritadaki 41 düşman (PROJE.md 4.7) ve can/hasar/sayaç formülü.
 *
 * - Toplam 41 düşman: 27 Sıradan, 11 Elit, 3 Final Boss.
 *   Harita 1: 9 Sıradan, 4 Elit, Tepegöz · Harita 2: 8 Sıradan, 4 Elit, Yelbegen ·
 *   Harita 3: 10 Sıradan, 3 Elit, Ker Balık.
 * - ruleText: PROJE.md'deki özel kural metni (ekranda gösterilir).
 * - rule: kuralın kodda uygulanan biçimi; davranışlar enemyRules.js içindedir.
 * - Can, hasar ve sayaç elle yazılmaz; düşmanın katına (f) göre computeEnemyStats ile hesaplanır.
 *   Kat, düşmanın haritada çıktığı durağın katıdır; düşmanı mapSystem.js seed'e göre seçer.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const ENEMY_CLASSES = {
    COMMON: "Sıradan",
    ELITE: "Elit",
    BOSS: "Final Boss"
  };

  const C = ENEMY_CLASSES.COMMON;
  const E = ENEMY_CLASSES.ELITE;
  const B = ENEMY_CLASSES.BOSS;

  // Portreler: resimler/dusman-<id>.jpg; saydam olanlar .png (dosya uzantısı burada tutulur).
  const PORTRAIT_PNG_IDS = ["gulyabani", "peri"];

  function portraitPath(id) {
    return `resimler/dusman-${id}.${PORTRAIT_PNG_IDS.includes(id) ? "png" : "jpg"}`;
  }

  // goldReward: düşmanın akçe ödülü (ekranda para birimi "akçe" olarak gösterilir).
  function enemy(id, name, mapNumber, className, goldReward, ruleText, rule) {
    return { id, name, mapNumber, className, goldReward, ruleText, rule, portrait: portraitPath(id) };
  }

  const ENEMIES = [
    // ===================== HARİTA 1 =====================
    enemy("azmic", "Azmıç", 1, C, 6, "İlk karşılaşılan düşmandır. Özel kuralı yoktur.", { type: "none" }),
    enemy("yuha", "Yuha", 1, C, 6, "Suv takımındaki kartlar kart değeri hasarı eklemez.", { type: "suitNoPoints", suitId: "suv" }),
    enemy("dev", "Dev", 1, C, 6, "Temür takımındaki kartlar kart değeri hasarı eklemez.", { type: "suitNoPoints", suitId: "temur" }),
    enemy("karabasan", "Karabasan", 1, C, 6, "Igaç takımındaki kartlar kart değeri hasarı eklemez.", { type: "suitNoPoints", suitId: "igac" }),
    enemy("oksoko", "Öksökö", 1, C, 6, "Od takımındaki kartlar kart değeri hasarı eklemez.", { type: "suitNoPoints", suitId: "od" }),
    enemy("hortlak", "Hortlak", 1, C, 6, "Komut kartları kapalı şekilde çekilir.", { type: "faceDownCommand" }),
    enemy("abasi", "Abası", 1, C, 6, "Her düşman saldırısından sonra özgün canının %8'ini yeniler.", { type: "healAfterEnemyAttack", percent: 8 }),
    enemy("uor", "Üör", 1, C, 6, "Oyuncunun atma hakkı 1 azalır.", { type: "discardLimitDelta", delta: -1 }),
    enemy("kormos", "Körmös", 1, C, 7, "Oyuncunun atma hakkı 2 azalır.", { type: "discardLimitDelta", delta: -2 }),
    enemy("mangus", "Mangus", 1, E, 8, "Rastgele bir takımın kartları kart değeri hasarı eklemez.", { type: "randomSuitNoPoints" }),
    enemy("abra", "Abra", 1, E, 8, "Her dördüncü kart kapalı çekilir.", { type: "faceDownEveryNth", n: 4 }),
    enemy("semruk", "Semrük", 1, E, 8, "Her düşman saldırısından sonra özgün canının %12'sini yeniler.", { type: "healAfterEnemyAttack", percent: 12 }),
    enemy("evren", "Evren", 1, E, 8, "Atılan her kart için oyuncu 2 can kaybeder.", { type: "hpLossPerDiscardedCard", amount: 2 }),
    enemy("tepegoz", "Tepegöz", 1, B, 10, "Her düşman saldırısından sonra saldırı hasarı 8 artar.", { type: "damageGrowthAfterEnemyAttack", amount: 8 }),

    // ===================== HARİTA 2 =====================
    enemy("uzut", "Üzüt", 2, C, 6, "4 veya daha fazla kart içeren saldırılardan %67 hasar alır.", { type: "cardCountMultiplier", minCards: 4, multiplier: 0.67 }),
    enemy("ayna", "Ayna", 2, C, 7, "5 kart içeren saldırılardan %50 hasar alır.", { type: "cardCountMultiplier", minCards: 5, multiplier: 0.5 }),
    enemy("yek", "Yek", 2, C, 7, "3 veya daha az kart içeren saldırılardan %33,3 hasar alır.", { type: "cardCountMultiplier", maxCards: 3, multiplier: 0.333 }),
    enemy("ickek", "İçkek", 2, C, 8, "2 veya daha az kart içeren saldırılardan %25 hasar alır.", { type: "cardCountMultiplier", maxCards: 2, multiplier: 0.25 }),
    enemy("yelvici", "Yelvici", 2, C, 6, "Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.", { type: "handSizeLossAfterEnemyAttack", amount: 1 }),
    enemy("gulyabani", "Gulyabani", 2, C, 7, "Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.", { type: "handSizeLossAfterEnemyAttack", amount: 1 }),
    enemy("karakoncolos", "Karakoncolos", 2, C, 7, "Her ikinci düşman saldırısı %50 daha fazla hasar verir.", { type: "everySecondEnemyAttackBonus", bonus: 0.5 }),
    enemy("kumayik", "Kumayık", 2, C, 6, "Oyuncunun en çok kullandığı saldırı türüyle saldırı yapıldığında 1 akçe kaybedilir.", { type: "goldLossOnMostUsedCombo", amount: 1 }),
    enemy("yelmoguz", "Yelmoğuz", 2, E, 10, "Daha önce kullanılmış saldırı türlerinden %50 hasar alır. Aynı tür ikinci kez kullanıldığında %0 hasar alır.", { type: "repeatedComboPenalty", firstRepeat: 0.5, laterRepeat: 0 }),
    enemy("kiat", "Kıat", 2, E, 10, "Her düşman saldırısından sonra oyuncunun el kapasitesi 1 azalır.", { type: "handSizeLossAfterEnemyAttack", amount: 1 }),
    enemy("jeztirnak", "Jeztırnak", 2, E, 10, "Her ikinci düşman saldırısı %75 daha fazla hasar verir.", { type: "everySecondEnemyAttackBonus", bonus: 0.75 }),
    enemy("ubir", "Ubır", 2, E, 10, "Her oyuncu saldırısından sonra 1 akçe kaybedilir.", { type: "goldLossAfterPlayerAttack", amount: 1 }),
    enemy("yelbegen", "Yelbegen", 2, B, 15, "Aynı türde art arda yapılan saldırılar düşmana 0 hasar verir. Önceki savaşın son saldırısı da hesaba katılır.", { type: "consecutiveComboZero" }),

    // ===================== HARİTA 3 =====================
    enemy("carsamba_karisi", "Çarşamba Karısı", 3, C, 8, "Saldırıda çift sayılı kart varsa saldırı %50 hasar verir.", { type: "cardPresenceMultiplier", check: "even", multiplier: 0.5 }),
    enemy("hirtik", "Hırtık", 3, C, 8, "Saldırıda tek sayılı kart varsa saldırı %50 hasar verir.", { type: "cardPresenceMultiplier", check: "odd", multiplier: 0.5 }),
    enemy("ala_geyik", "Ala Geyik", 3, C, 8, "Saldırıda komut kartı varsa saldırı %50 hasar verir.", { type: "cardPresenceMultiplier", check: "command", multiplier: 0.5 }),
    enemy("su_anasi", "Su Anası", 3, C, 8, "Atılan her kart için düşmanın saldırı hasarı 1, canı 15 artar.", { type: "discardBuffsEnemy", damage: 1, hp: 15, numberCardsOnly: false }),
    enemy("bicura", "Bıçura", 3, C, 9, "Atılan her sayı kartı için düşmanın saldırı hasarı 2, canı 30 artar.", { type: "discardBuffsEnemy", damage: 2, hp: 30, numberCardsOnly: true }),
    enemy("abzar_iyesi", "Abzar İyesi", 3, C, 7, "Düşman saldırısından sonra elde kalan bütün kritik kartlar otomatik atılır.", { type: "autoDiscardCriticals", hpLossPerCard: 0 }),
    enemy("peri", "Peri", 3, C, 8, "Saldırıda kritik kart varsa oyuncu 8 can kaybeder.", { type: "hpLossOnCriticalAttack", amount: 8 }),
    enemy("sahmaran", "Şahmaran", 3, C, 8, "Savaş başında ve her oyuncu saldırısından sonra eldeki rastgele bir kart taşlaşır ve kullanılamaz.", { type: "petrifyCards" }),
    enemy("tulpar", "Tulpar", 3, C, 7, "Birinci sıradaki mühür savaş boyunca devre dışı kalır.", { type: "disableFirstSeal" }),
    enemy("gokboru", "Gökbörü", 3, C, 7, "Her düşman saldırısından sonra rastgele bir mühür savaş sonuna kadar devre dışı kalır.", { type: "disableRandomSealAfterEnemyAttack" }),
    enemy("it_barak", "İt-Barak", 3, E, 11, "Düşman saldırısından sonra elde kalan kritik kartlar otomatik atılır. Atılan her kritik kart için oyuncu 10 can kaybeder.", { type: "autoDiscardCriticals", hpLossPerCard: 10 }),
    enemy("albasti", "Albastı", 3, E, 13, "Savaş başında ve her oyuncu saldırısından sonra rastgele bir kart taşlaşır.", { type: "petrifyCards" }),
    enemy("arcura", "Arçura", 3, E, 13, "Her düşman saldırısından sonra rastgele bir mühür savaş sonuna kadar devre dışı kalır.", { type: "disableRandomSealAfterEnemyAttack" }),
    // Ker Balık'ın ödülü akçe değil, yolculuk zaferidir (goldReward: 0).
    enemy("ker_balik", "Ker Balık", 3, B, 0, "Her saldırısından sonra cezası değişir: atma hakkı 1 azalır, el kapasitesi 1 azalır, rastgele bir takım puan vermez, rastgele bir kart taşlaşır ya da rastgele bir mühür kapanır. Yeni ceza gelince eskisi kalkar.", { type: "kerBalikPenalty" })
  ];

  function getEnemyById(enemyId) {
    return ENEMIES.find((item) => item.id === enemyId) || null;
  }

  function roundToStep(value, step) {
    return Math.round(value / step) * step;
  }

  /**
   * Düşmanın canı, hasarı ve sayacı (formül: config.js ve PROJE.md 4.11).
   * @param {object} enemyEntry ENEMIES kaydı
   * @param {number} floor Düşmanın haritadaki katı (f, 1'den başlar)
   */
  function computeEnemyStats(enemyEntry, floor) {
    const { CONFIG } = ErligHan;
    const formula = CONFIG.enemyFormula;
    const type = CONFIG.enemyTypes[enemyEntry.className];
    const m = enemyEntry.mapNumber;
    const f = floor;
    const mapHp = (formula.mapHpMult && formula.mapHpMult[m]) || 1;
    const mapDmg = (formula.mapDmgMult && formula.mapDmgMult[m]) || 1;

    const rawHp = formula.baseHp *
      Math.pow(formula.hpMapGrowth, m - 1) *
      (1 + formula.hpFloorStep * (f - 1)) *
      type.hpMult * mapHp;

    const rawDamage = formula.baseDamage *
      (1 + formula.dmgMapStep * (m - 1)) *
      (1 + formula.dmgFloorStep * (f - 1)) *
      type.dmgMult * mapDmg;

    return {
      maxHp: roundToStep(rawHp, formula.hpRoundTo),
      damage: Math.round(rawDamage),
      attackCounter: Math.max(1, type.counter)
    };
  }

  ErligHan.enemyData = {
    ENEMY_CLASSES,
    ENEMIES,
    getEnemyById,
    computeEnemyStats
  };
})(window);
