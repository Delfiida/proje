/**
 * comboConfig.js — 10 Kesin Saldırı Kombinasyonu ve Modüler Tespit Sistemi.
 *
 * Kurallar:
 * - PRIORITY_POLICY = "highest_base_damage": Birden fazla kombinasyon aynı kart grubunda
 *   oluştuğunda mühür bonusları eklenmeden önce temel kombinasyon hasarı en yüksek olan seçilir.
 * - SAME_COLOR_MODE = "same_suit": Igaç, Od, Temür ve Suv ayrı ayrı renk kabul edilir.
 * - Kart kimliği (`rankKey`/`rankOrder`) ile puan değeri (`pointValue`) ayrı tutulur:
 *   Komut-1, Komut-2 ve Komut-3 aynı puanı (10) taşısalar da farklı kart kimlikleridir;
 *   0 (As) 11 puan taşır ancak kimliği "0" olarak korunur.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const PRIORITY_POLICY = "highest_base_damage";
  const SAME_COLOR_MODE = "same_suit";
  const ERLIGIN_ELI_RANK_KEYS = ["10", "komut-1", "komut-2", "komut-3", "0"];

  function groupByRankIdentity(cards) {
    const groups = new Map();
    cards.forEach((card) => {
      const list = groups.get(card.rankKey) || [];
      list.push(card);
      groups.set(card.rankKey, list);
    });
    return groups;
  }

  /**
   * Mühür seçenekleri (sealEffects.comboOptions). Verilmezse standart kurallar geçerlidir.
   * - mergedSuits: [["igac","suv"], ...] — Tüzlük/Birlik: bu takımlar aynı takım sayılır
   * - fourCardRuns: Törtegü — Bişegü (Yürüyüş) ve Akın (Sürü) 4 kartla da oluşur
   * - gappedRuns: Töre — Bişegü (Mart) kartlar arasında en fazla 1 sıra boşlukla oluşur
   * - wildAces: Yaruk — As kartlar her takım olarak sayılır (aynı takım koşulunda)
   */
  const DEFAULT_OPTIONS = { mergedSuits: [], fourCardRuns: false, gappedRuns: false, wildAces: false };

  function suitGroup(card, options) {
    const pair = options.mergedSuits.find((suits) => suits.includes(card.suitId));
    return pair ? pair[0] : card.suitId;
  }

  function hasValidCount(cards, allowFour) {
    return cards.length === 5 || (allowFour && cards.length === 4);
  }

  function hasAllSameSuit(cards, options, allowFour) {
    const opts = options || DEFAULT_OPTIONS;
    if (!hasValidCount(cards, allowFour)) {
      return false;
    }
    // Yaruk: As kartlar her takıma uyar; takımı belirleyen As olmayan kartlardır.
    const fixed = opts.wildAces ? cards.filter((card) => !card.isPrimeZero) : cards;
    if (fixed.length === 0) {
      return true;
    }
    const firstSuit = suitGroup(fixed[0], opts);
    return fixed.every((card) => suitGroup(card, opts) === firstSuit);
  }

  function isConsecutiveOrders(orders, maxStep) {
    const sorted = orders.slice().sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i += 1) {
      const step = sorted[i] - sorted[i - 1];
      if (step < 1 || step > maxStep) {
        return false;
      }
    }
    return true;
  }

  function isFiveCardConsecutive(cards, allowFour, gapped) {
    if (!hasValidCount(cards, allowFour)) {
      return false;
    }
    const maxStep = gapped ? 2 : 1;
    const lowAceOrders = cards.map((card) => card.rankOrder);
    if (isConsecutiveOrders(lowAceOrders, maxStep)) {
      return true;
    }
    // 0 (As) iskambil sıralamasında 10, Komut-1, Komut-2, Komut-3 ardından da ardışık olabilir (10-11-12-13-14)
    const hasZeroAce = cards.some((card) => card.rankKey === "0");
    if (!hasZeroAce) {
      return false;
    }
    const highAceOrders = cards.map((card) => (card.rankKey === "0" ? 14 : card.rankOrder));
    return isConsecutiveOrders(highAceOrders, maxStep);
  }

  function getHighestRankCard(cards) {
    if (cards.length === 0) {
      return null;
    }
    return cards.reduce((best, current) => {
      if (current.pointValue !== best.pointValue) {
        return current.pointValue > best.pointValue ? current : best;
      }
      return current.rankOrder > best.rankOrder ? current : best;
    }, cards[0]);
  }

  const COMBO_CONFIG = [
    {
      id: "yalin",
      order: 1,
      name: "Yalın",
      baseDamage: 0, // Yalın: sabit hasar yok, yalnızca en yüksek kartın değeri sayılır.
      conditionDescription: "Kombo yok. Yalnızca seçilenlerin en yüksek çarpısız kartı puan kazandırır.",
      match(cards, context) {
        if (cards.length === 0 || context.higherComboMatched) {
          return null;
        }
        // Yalın'ı seçilenler arasındaki en yüksek ÇARPISIZ kart kurar; seçilenlerin hepsi çarpılıysa
        // en yüksek kart kurar ve Yalın 0 vurur (temel hasarı yoktur; PROJE.md 4.3, 24.12.2026 gece).
        const uncrossed = cards.filter((card) => !card.isUsed);
        const highest = getHighestRankCard(uncrossed.length > 0 ? uncrossed : cards);
        return {
          scoringCards: highest ? [highest] : []
        };
      }
    },
    {
      id: "ikiz",
      order: 2,
      name: "İkiz",
      baseDamage: 20,
      conditionDescription: "Aynı değere sahip iki kart.",
      match(cards) {
        const groups = groupByRankIdentity(cards);
        for (const list of groups.values()) {
          if (list.length >= 2) {
            return { scoringCards: list.slice(0, 2) };
          }
        }
        return null;
      }
    },
    {
      id: "cifte_ikiz",
      order: 3,
      name: "Çifte İkiz",
      baseDamage: 40,
      conditionDescription: "İki çift ikili ilişki.",
      match(cards) {
        const groups = groupByRankIdentity(cards);
        const pairs = [];
        for (const list of groups.values()) {
          if (list.length >= 2) {
            pairs.push(...list.slice(0, 2));
          }
        }
        if (pairs.length >= 4) {
          return { scoringCards: pairs.slice(0, 4) };
        }
        return null;
      }
    },
    {
      id: "ucleme",
      order: 4,
      name: "Üçleme",
      baseDamage: 80,
      conditionDescription: "Üç kart, aynı değerde.",
      match(cards) {
        const groups = groupByRankIdentity(cards);
        for (const list of groups.values()) {
          if (list.length >= 3) {
            return { scoringCards: list.slice(0, 3) };
          }
        }
        return null;
      }
    },
    {
      id: "dortleme",
      order: 5,
      name: "Bişegü",
      baseDamage: 100,
      conditionDescription: "Beş kart, ardışık sıralama ve herhangi bir renk.",
      match(cards, context) {
        const opts = context.options;
        if (!isFiveCardConsecutive(cards, opts.fourCardRuns, opts.gappedRuns)) {
          return null;
        }
        return { scoringCards: cards.slice() };
      }
    },
    {
      id: "akin",
      order: 6,
      name: "Akın",
      baseDamage: 125,
      conditionDescription: "Aynı renkten beş kart.",
      match(cards, context) {
        if (!hasAllSameSuit(cards, context.options, context.options.fourCardRuns)) {
          return null;
        }
        return { scoringCards: cards.slice() };
      }
    },
    {
      id: "orda",
      order: 7,
      name: "Orda",
      baseDamage: 175,
      conditionDescription: "İkiz ve Üçleme yapılarının birleşimi.",
      match(cards) {
        if (cards.length !== 5) {
          return null;
        }
        const counts = Array.from(groupByRankIdentity(cards).values()).map((list) => list.length);
        if (counts.length === 2 && counts.includes(3) && counts.includes(2)) {
          return { scoringCards: cards.slice() };
        }
        return null;
      }
    },
    {
      id: "ulu_kurultay",
      order: 8,
      name: "Ulu Kurultay",
      baseDamage: 400,
      conditionDescription: "Dört kart, aynı değerde.",
      match(cards) {
        const groups = groupByRankIdentity(cards);
        for (const list of groups.values()) {
          if (list.length >= 4) {
            return { scoringCards: list.slice(0, 4) };
          }
        }
        return null;
      }
    },
    {
      id: "altin_orda",
      order: 9,
      name: "Altın Orda",
      baseDamage: 600,
      conditionDescription: "Beş kart, ardışık değerde ve aynı renk.",
      match(cards, context) {
        if (!hasAllSameSuit(cards, context.options, false) || !isFiveCardConsecutive(cards, false, false)) {
          return null;
        }
        return { scoringCards: cards.slice() };
      }
    },
    {
      id: "erligin_eli",
      order: 10,
      name: "Erlig’in Eli",
      baseDamage: 2000,
      conditionDescription: "Aynı takımdan 10, Komut-1, Komut-2, Komut-3 ve As (0) kartları.",
      match(cards, context) {
        if (!hasAllSameSuit(cards, context.options, false)) {
          return null;
        }
        const rankKeys = new Set(cards.map((card) => card.rankKey));
        const hasAllTargetRanks = ERLIGIN_ELI_RANK_KEYS.every((key) => rankKeys.has(key));
        if (!hasAllTargetRanks) {
          return null;
        }
        return { scoringCards: cards.slice() };
      }
    }
  ];

  /**
   * Seçili kartlarda oluşan tüm kombinasyonları tespit eder.
   */
  function detectMatchingCombos(cards, options) {
    if (!Array.isArray(cards) || cards.length === 0) {
      return [];
    }
    const context = { higherComboMatched: false, options: Object.assign({}, DEFAULT_OPTIONS, options || {}) };

    const higherMatches = [];
    for (let i = 1; i < COMBO_CONFIG.length; i += 1) {
      const combo = COMBO_CONFIG[i];
      const matchResult = combo.match(cards, context);
      if (matchResult) {
        higherMatches.push({
          id: combo.id,
          order: combo.order,
          name: combo.name,
          baseDamage: combo.baseDamage,
          conditionDescription: combo.conditionDescription,
          scoringCards: matchResult.scoringCards
        });
      }
    }

    if (higherMatches.length > 0) {
      return higherMatches;
    }

    const yalin = COMBO_CONFIG[0];
    const yalinMatch = yalin.match(cards, context);
    return yalinMatch
      ? [
          {
            id: yalin.id,
            order: yalin.order,
            name: yalin.name,
            baseDamage: yalin.baseDamage,
            conditionDescription: yalin.conditionDescription,
            scoringCards: yalinMatch.scoringCards
          }
        ]
      : [];
  }

  /**
   * Birden fazla kombinasyon oluştuğunda temel hasarı (mühür bonusları hariç)
   * en yüksek olan tek kombinasyonu seçer.
   */
  function resolvePriorityCombo(matchedCombos) {
    if (!Array.isArray(matchedCombos) || matchedCombos.length === 0) {
      return null;
    }
    return matchedCombos.reduce((best, current) => {
      if (current.baseDamage !== best.baseDamage) {
        return current.baseDamage > best.baseDamage ? current : best;
      }
      return current.order > best.order ? current : best;
    }, matchedCombos[0]);
  }

  function getComboList() {
    return COMBO_CONFIG;
  }

  function hasCompleteComboRules() {
    return COMBO_CONFIG.every(
      (combo) => typeof combo.baseDamage === "number" && typeof combo.match === "function"
    );
  }

  ErligHan.comboConfig = {
    COMBO_CONFIG,
    PRIORITY_POLICY,
    SAME_COLOR_MODE,
    ERLIGIN_ELI_RANK_KEYS,
    getComboList,
    hasCompleteComboRules,
    detectMatchingCombos,
    resolvePriorityCombo
  };
})(window);
