/**
 * cardData.js — 52 kartlık sabit deste veri yapısı.
 *
 * Kart Kimliği (Gerçek Değer) ve Puan Değeri Ayrımı:
 * - 4 Takım (her biri ayrı renk kabul edilir):
 *   - Kırmızı grup: Igaç, Od
 *   - Siyah grup: Temür, Suv
 * - Kart Kimlikleri (rankKey / rankOrder) kombinasyon eşleşmelerinde kullanılır:
 *   - 0 (As): kimlik "0", rankOrder 1 (Erlig’in Eli / sıralamada 0 kimliği korunur), pointValue 11
 *   - 2..10: kimlik "2".."10", rankOrder 2..10, pointValue 2..10
 *   - Komut-1 (11. kart / Vale): kimlik "komut-1", rankOrder 11, pointValue 10
 *   - Komut-2 (12. kart / Kız): kimlik "komut-2", rankOrder 12, pointValue 10
 *   - Komut-3 (13. kart / Papaz): kimlik "komut-3", rankOrder 13, pointValue 10
 * - Bütün komut kartları kombinasyonlarda kullanılabilir.
 *
 * Kritik kartlar (PROJE.md 4.1): As (0), 10, Komut-1, Komut-2, Komut-3.
 * Kritiklik kartın kimliğinden gelir; takımını, kimliğini veya puanını değiştirmez.
 * Her takımda 5, destede toplam 20 kritik kart bulunur.
 *
 * Kart resimleri: resimler/<takım-id>-<kimlik>.jpg (ör. igac-0.jpg, od-komut-2.jpg).
 * Takım simgeleri kart resimlerinin içindedir; ayrıca simge kullanılmaz.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const SUITS = [
    { id: "igac", name: "Igaç", colorGroup: "red" },
    { id: "od", name: "Od", colorGroup: "red" },
    { id: "temur", name: "Temür", colorGroup: "black" },
    { id: "suv", name: "Suv", colorGroup: "black" }
  ];

  const CRITICAL_RANK_KEYS = ["0", "10", "komut-1", "komut-2", "komut-3"];
  const CARD_IMAGE_FOLDER = "resimler";
  const CARD_BACK_IMAGE = "resimler/kart-arka.png";

  function isCriticalRank(rankKey) {
    return CRITICAL_RANK_KEYS.includes(rankKey);
  }

  function getCardImagePath(suitId, rankKey) {
    return `${CARD_IMAGE_FOLDER}/${suitId}-${rankKey}.jpg`;
  }

  // TODO: Kesin deste kart dağılımında ileride adet/özel kart değişikliği olursa buradan güncellenir.
  const RANK_DEFINITIONS = [
    { key: "0", label: "0", displayName: "0 (As)", rankOrder: 1, pointValue: 11, isNumberCard: false, isCommandCard: false, isPrimeZero: true },
    { key: "2", label: "2", displayName: "2", rankOrder: 2, pointValue: 2, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "3", label: "3", displayName: "3", rankOrder: 3, pointValue: 3, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "4", label: "4", displayName: "4", rankOrder: 4, pointValue: 4, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "5", label: "5", displayName: "5", rankOrder: 5, pointValue: 5, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "6", label: "6", displayName: "6", rankOrder: 6, pointValue: 6, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "7", label: "7", displayName: "7", rankOrder: 7, pointValue: 7, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "8", label: "8", displayName: "8", rankOrder: 8, pointValue: 8, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "9", label: "9", displayName: "9", rankOrder: 9, pointValue: 9, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "10", label: "10", displayName: "10", rankOrder: 10, pointValue: 10, isNumberCard: true, isCommandCard: false, isPrimeZero: false },
    { key: "komut-1", label: "K-1", displayName: "Komut-1", rankOrder: 11, pointValue: 10, isNumberCard: false, isCommandCard: true, isPrimeZero: false },
    { key: "komut-2", label: "K-2", displayName: "Komut-2", rankOrder: 12, pointValue: 10, isNumberCard: false, isCommandCard: true, isPrimeZero: false },
    { key: "komut-3", label: "K-3", displayName: "Komut-3", rankOrder: 13, pointValue: 10, isNumberCard: false, isCommandCard: true, isPrimeZero: false }
  ];

  const TOTAL_CARDS = SUITS.length * RANK_DEFINITIONS.length;

  /**
   * 52 kartlık sabit destenin taze bir kopyasını üretir.
   * Kart kimliği (`rankKey`/`rankOrder`) ile puan değeri (`pointValue`) ayrı tutulur.
   */
  function createStandardDeck() {
    const deck = [];

    SUITS.forEach((suit) => {
      RANK_DEFINITIONS.forEach((rank) => {
        deck.push({
          id: `${suit.id}-${rank.key}`,
          suitId: suit.id,
          suit: suit.name,
          colorGroup: suit.colorGroup,
          rankKey: rank.key,
          label: rank.label,
          displayName: `${suit.name} ${rank.displayName}`,
          rankOrder: rank.rankOrder,
          pointValue: rank.pointValue,
          isNumberCard: rank.isNumberCard,
          isCommandCard: rank.isCommandCard,
          isPrimeZero: rank.isPrimeZero,
          isCritical: isCriticalRank(rank.key),
          imagePath: getCardImagePath(suit.id, rank.key)
        });
      });
    });

    return deck;
  }

  ErligHan.cardData = {
    SUITS,
    RANK_DEFINITIONS,
    TOTAL_CARDS,
    CRITICAL_RANK_KEYS,
    CARD_BACK_IMAGE,
    isCriticalRank,
    getCardImagePath,
    createStandardDeck
  };
})(window);
