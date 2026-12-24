/**
 * sealData.js — Erlig Han 73 Mühürlük Tam Veri Kaynağı.
 *
 * Kurallar:
 * - Listedeki 73 mührün tamamı (43 Hasar, 5 Savunma, 13 Yardımcı, 5 Ekonomi, 7 Diğer)
 *   isim, açıklama, kategori, nadirlik ve fiyatı (akçe) değiştirilmeden tutulur. Açıklamalarda para birimi "akçe" olarak yazılır.
 * - 73 mührün tamamı (49 sıradan + 24 nadir) oyunda kullanılır.
 * - Eski takım isimleri kullanılmaz; yalnızca Igaç, Od, Temür ve Suv yer alır.
 * - Açıklaması belirsiz veya henüz kodlanmamış etkiler yorumlanmaz; `TODO` ile işaretlenir.
 * - Etkiler sealEffects.js içinde uygulanır. `implemented: false` olanlar (TODO) dükkânda satılmaz.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const MAX_ACTIVE_SEALS = 6;

  const SEAL_CATEGORIES = [
    "Hasar",
    "Savunma",
    "Yardımcı",
    "Ekonomi",
    "Diğer"
  ];

  const SEAL_RARITIES = ["Sıradan", "Nadir"];

  const CATEGORY_ICONS = {
    Hasar: "▲",
    Savunma: "■",
    Yardımcı: "●",
    Ekonomi: "◆",
    Diğer: "✦"
  };

  /**
   * 73 mührün tam listesi.
   * Alanlar: id, name, description, category, rarity, cost, effect, icon
   */
  const SEALS = [
    // =========================================================================
    // 1. HASAR MÜHÜRLERİ (43 adet: 31 Sıradan, 12 Nadir)
    // =========================================================================
    {
      id: "igac",
      name: "Igaç",
      description: "Ağaç kökünden güç alır. Igaç kartı başına saldırına +15 hasar.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_suit_card",
        suit: "Igaç",
        amount: 15,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yigin",
      name: "Yığın",
      description: "Atılan her kart öfkeyi biriktirir: sonraki saldırına kart başına +%5 hasar. Saldırınca birikim söner.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_discard_and_attack",
        scope: "combat",
        kind: "percent_damage_stack_per_discard",
        percentPerCard: 5,
        resetsOnAttack: true,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "temur",
      name: "Temür",
      description: "Demir dövüldükçe sertleşir. Temür kartı başına saldırına +15 hasar.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_suit_card",
        suit: "Temür",
        amount: 15,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "tavrak",
      name: "Tavrak",
      description: "Kılıcın hep bilenmiş. Her saldırın +15 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_all_attacks",
        amount: 15,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yalnguz",
      name: "Yalnguz",
      description: "Tek kalan kurt daha derin ısırır. Yalın saldırıların +40 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Yalın",
        amount: 40,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "cerig",
      name: "Çerig",
      description: "Ordu toplandığında yer sarsılır. Orda saldırıların +150 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        amount: 150,
        comboName: "Orda", // Büyük Savaş Birliği = Orda (proje sahibi, 24.12.2026)
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "cifte_ikiz",
      name: "Çifte İkiz",
      description: "İki çift, iki kat yemin. Çifte İkiz içeren saldırıların +70 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_if_contains_combo",
        comboName: "Çifte İkiz",
        amount: 70,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ikiz",
      name: "İkiz",
      description: "Kan kardeşler birlikte vurur. Saldırındaki her ikili için +30 hasar.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_pair",
        amountPerPair: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ucleme",
      name: "Üçleme",
      description: "Üç ok bir yay ister. Üçleme saldırıların +85 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Üçleme",
        amount: 85,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "akin",
      name: "Akın",
      description: "Atlılar tek renkte akar. Akın saldırıların +100 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Akın",
        amount: 100,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ivmek",
      name: "İvmek",
      description: "İlk hamle en sert olandır. Savaşın ilk saldırısı +75 hasarla başlar, sonraki her saldırıda bu bonus 15 azalır.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "decaying_flat_damage",
        initialAmount: 75,
        stepDelta: -15,
        minAmount: 0,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "subasi",
      name: "Subaşı",
      description: "Komutanlar öne düşer. Saldırıdaki her Komut kartı +30 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_command_card",
        amount: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "kek",
      name: "Kek",
      description: "İlk kan en tatlısıdır. Her savaşın ilk saldırısı %30 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_first_attack",
        percent: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "oc",
      name: "Öç",
      description: "Öç beklendikçe büyür. Her saldırın +25 hasar verir; kazandığın her savaştan sonra bu bonus 5 artar.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_calculate",
        scope: "persistent",
        kind: "scaling_flat_damage",
        initialAmount: 25,
        stepDelta: 5,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "erk",
      name: "Erk",
      description: "Yalnız beyler vurursa erk tamdır. Yalnızca Komut kartlarından kurulan saldırılar %70 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_only_command_cards",
        percent: 70,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ofke",
      name: "Öfke",
      description: "Yaralı kurt daha tehlikelidir. Canın yarıya ya da altına düşünce saldırıların %30 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_low_hp",
        hpThresholdPercent: 50,
        percent: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "es",
      name: "Eş",
      description: "Aynı yüz, aynı yemin. Hepsi aynı sayıdaki kartlardan kurulan saldırılar %70 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_same_rank",
        percent: 70,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yalnguz_plus",
      name: "Yalnguz+",
      description: "Yalnız kurdun dişi derine iner. Yalın saldırıların +100 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Yalın",
        amount: 100,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ivmek_plus",
      name: "İvmek+",
      description: "Kılıcın bu savaşta hiç körelmez. Her saldırın +30 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_all_attacks",
        amount: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yigin_plus",
      name: "Yığın+",
      description: "Atılan her kart kora dönüşür: sonraki saldırına kart başına +%10 hasar. Saldırınca birikim söner.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_discard_and_attack",
        scope: "combat",
        kind: "percent_damage_stack_per_discard",
        percentPerCard: 10,
        resetsOnAttack: true,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "irteyis",
      name: "İrteyiş",
      description: "Kehanet her düşman saldırısında değişir. Rastgele seçilen kombinasyon %75 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_enemy_attack_and_attack_calculate",
        scope: "combat",
        kind: "random_combo_percent_bonus",
        percent: 75,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "cerig_plus",
      name: "Çerig+",
      description: "Bütün boylar tek sancak altında. Orda saldırıların +300 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        amount: 300,
        comboName: "Orda", // Büyük Savaş Birliği = Orda (proje sahibi, 24.12.2026)
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ikiz_plus",
      name: "İkiz+",
      description: "Kan kardeşlerin yemini ağırdır. Saldırındaki her ikili için +70 hasar.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_pair",
        amountPerPair: 70,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "akin_plus",
      name: "Akın+",
      description: "Akın sel olur, önüne geleni alır. Akın saldırıların +200 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Akın",
        amount: 200,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "cifte_ikiz_plus",
      name: "Çifte İkiz+",
      description: "İki çiftin yemini kanla mühürlenir. Çifte İkiz içeren saldırıların +140 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_if_contains_combo",
        comboName: "Çifte İkiz",
        amount: 140,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "ucleme_plus",
      name: "Üçleme+",
      description: "Üç ok kırılmaz. Üçleme saldırıların +170 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_by_combo",
        comboName: "Üçleme",
        amount: 170,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "saltlik",
      name: "Saltlık",
      description: "Tek vuruş ardından gelen fırtınayı çağırır. Yalın'dan sonraki saldırın %125 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_after_single_attack",
        percent: 125,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "kek_plus",
      name: "Kek+",
      description: "İlk kanın kokusu sürüyü çıldırtır. Her savaşın ilk saldırısı %60 fazla vurur.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_first_attack",
        percent: 60,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "surug",
      name: "Sürüg",
      description: "Kalabalık güçtür. En az 3 kartlı saldırıların +125 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_min_cards",
        minCards: 3,
        amount: 125,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "subasi_plus",
      name: "Subaşı+",
      description: "Komutanlar ölümüne atılır. Saldırıdaki her Komut kartı +70 hasar verir.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_command_card",
        amount: 70,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "bilge",
      name: "Bilge",
      description: "Bilge her yolu dener. Bu savaşta kullandığın her farklı kombinasyon saldırılarına +%20 hasar ekler.",
      category: "Hasar",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "scaling_percent_per_unique_combo",
        percentPerUniqueCombo: 20,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "suv",
      name: "Suv",
      description: "Su sabırla taşı oyar. Suv kartı başına saldırına +%10 hasar.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_per_suit_card",
        suit: "Suv",
        percent: 10,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "od",
      name: "Od",
      description: "Ateş yayıldıkça büyür. Od kartı başına saldırına +%10 hasar.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_per_suit_card",
        suit: "Od",
        percent: 10,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yug_toreni",
      name: "Yuğ Töreni",
      description: "Yası tutulan her kart güç bırakır. Destede kalmayan her kart için saldırıların +2 hasar verir.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_missing_deck_card",
        amountPerCard: 2,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "kiyim",
      name: "Kıyım",
      description: "Kan kanı çağırır. Saldırıların %70 fazla vurur, ama her saldırıda 3 can kaybedersin.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 14,
      effect: {
        trigger: "on_attack_calculate_and_resolve",
        scope: "combat",
        kind: "percent_damage_with_self_damage",
        percent: 70,
        selfDamage: 3,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "alplar",
      name: "Alplar",
      description: "Alplar büyük düşmanı sever. Elit ve patronlara %30 fazla vurursun.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 13,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_against_elite_or_boss",
        percent: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "tansik",
      name: "Tansık",
      description: "Yalnız kader kartlarıyla mucize olur. Yalnızca kritik kartlardan kurulan saldırılar %200 fazla vurur.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 13,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_only_critical_cards",
        percent: 200,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "sevinc",
      name: "Sevinç",
      description: "Sevinç kritik vuruş şansını %20 artırır. Kazandığın her savaşta bu sevinç %4 söner.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 13,
      effect: {
        trigger: "passive_and_on_battle_win",
        scope: "persistent",
        kind: "decaying_crit_chance_on_win",
        initialPercent: 20,
        decayPerWinPercent: 4,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "bertik",
      name: "Bertik",
      description: "Her yara bir yemin bırakır. Her düşman saldırısından sonra saldırıların kalıcı olarak +7 hasar kazanır.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 14,
      effect: {
        trigger: "on_enemy_attack_and_attack_calculate",
        scope: "persistent",
        kind: "scaling_flat_damage_on_enemy_attack",
        initialAmount: 0,
        stepDelta: 7,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "karindas",
      name: "Karındaş",
      description: "Kardeş boylar yan yana dövüşür. Yalnızca Igaç ile Suv ya da Od ile Temür kartlarından kurulan saldırılar %30 fazla vurur.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 14,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_paired_suits",
        suitPairs: [
          ["Igaç", "Suv"],
          ["Od", "Temür"]
        ],
        percent: 30,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "tokis",
      name: "Tokış",
      description: "Her kart bir darbe. Saldırıdaki her kart için +%5 hasar.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 14,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_damage_per_played_card",
        percentPerCard: 5,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "yilki",
      name: "Yılkı",
      description: "Başıboş sürü de ezer. Kombinasyon kurmayan (Yalın) saldırılarda her kart +35 hasar verir.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 15,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "flat_damage_per_unscored_card",
        amountPerCard: 35,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },
    {
      id: "kug",
      name: "Küg",
      description: "Tekrarlanan ezgi güçlenir. Bir kombinasyonu her kullanışında o kombinasyon savaşlar boyunca +50 hasar kazanır.",
      category: "Hasar",
      rarity: "Nadir",
      cost: 15,
      effect: {
        trigger: "on_attack_calculate",
        scope: "persistent",
        kind: "scaling_flat_damage_per_combo_usage",
        amountPerUse: 50,
        implemented: true
      },
      icon: CATEGORY_ICONS.Hasar
    },

    // =========================================================================
    // 2. SAVUNMA MÜHÜRLERİ (5 adet: 4 Sıradan, 1 Nadir)
    // =========================================================================
    {
      id: "ariklatma",
      name: "Arıklatma",
      description: "Kader kartı düşmanı zayıflatır. Saldırında kritik kart varsa düşmanın sonraki saldırısı %50 az vurur.",
      category: "Savunma",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_attack_and_enemy_attack",
        scope: "combat",
        kind: "reduce_next_enemy_attack_percent_if_crit_card",
        reductionPercent: 50,
        implemented: true
      },
      icon: CATEGORY_ICONS.Savunma
    },
    {
      id: "korgan",
      name: "Korgan",
      description: "Kalkan ilk darbeyi karşılar. Her savaşta düşmanın ilk saldırısı %50 az vurur.",
      category: "Savunma",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_enemy_attack",
        scope: "combat",
        kind: "reduce_first_enemy_attack_percent",
        reductionPercent: 50,
        implemented: true
      },
      icon: CATEGORY_ICONS.Savunma
    },
    {
      id: "otama",
      name: "Otama",
      description: "Şifacının otları yarayı kapatır. Savaşı kazanınca o savaşta kaybettiğin canın %40'ı geri gelir.",
      category: "Savunma",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_battle_win",
        scope: "combat",
        kind: "heal_percent_of_lost_hp",
        percent: 40,
        implemented: true
      },
      icon: CATEGORY_ICONS.Savunma
    },
    {
      id: "kuzet",
      name: "Küzet",
      description: "Bekçi hep uyanıktır. Aldığın her darbe 1 azalır; canın yarının altındayken 2 azalır.",
      category: "Savunma",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_enemy_attack",
        scope: "combat",
        kind: "flat_damage_taken_reduction",
        baseReduction: 1,
        lowHpThresholdPercent: 50,
        lowHpReduction: 2, // proje sahibi, 24.12.2026
        implemented: true
      },
      icon: CATEGORY_ICONS.Savunma
    },
    {
      id: "suk",
      name: "Suk",
      description: "Dinlenen yürek toparlanır. Savaşı kazanınca eksik canının %8'i geri gelir.",
      category: "Savunma",
      rarity: "Nadir",
      cost: 13,
      effect: {
        trigger: "on_battle_win",
        scope: "combat",
        kind: "heal_percent_of_missing_hp",
        percent: 8,
        implemented: true
      },
      icon: CATEGORY_ICONS.Savunma
    },

    // =========================================================================
    // 3. YARDIMCI MÜHÜRLER (13 adet: 9 Sıradan, 4 Nadir)
    // =========================================================================
    {
      id: "hanlik",
      name: "Hanlık",
      description: "Han'ın sözü her yerde geçer. Seçtiğin Komut kartları kombinasyona girmese de puan verir.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "command_cards_always_score",
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "atim",
      name: "Atım",
      description: "Bir atış daha. Her savaşta 1 fazla atma hakkın olur.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_battle_start",
        scope: "combat",
        kind: "modify_discard_limit",
        delta: 1,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "kut",
      name: "Kut",
      description: "Gök seni kutsar. Kritik vuruş şansın %5 artar.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "passive_crit_chance",
        scope: "combat",
        kind: "modify_crit_chance_percent",
        deltaPercent: 5,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "terguci",
      name: "Tergüçi",
      description: "Geniş sofra, dolu el. Elinde 1 kart fazla tutarsın.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_battle_start",
        scope: "combat",
        kind: "modify_hand_size",
        delta: 1,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "kuc",
      name: "Küç",
      description: "Kader kartları daha ağır düşer. Saldırıdaki her kritik kart +%25 hasar ekler.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_attack_calculate",
        scope: "combat",
        kind: "percent_bonus_per_critical_card",
        percent: 25,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "atim_plus",
      name: "Atım+",
      description: "İki atış daha. Her savaşta 2 fazla atma hakkın olur.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_battle_start",
        scope: "combat",
        kind: "modify_discard_limit",
        delta: 2,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "tuzluk",
      name: "Tüzlük",
      description: "Ağaç ile su bir soydandır. Igaç ve Suv kartları aynı takım sayılır.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_combo_evaluate",
        scope: "combat",
        kind: "merge_suits",
        suits: ["Igaç", "Suv"],
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "birlik",
      name: "Birlik",
      description: "Demir ile ateş bir ocaktadır. Temür ve Od kartları aynı takım sayılır.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_combo_evaluate",
        scope: "combat",
        kind: "merge_suits",
        suits: ["Temür", "Od"],
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "tortegu",
      name: "Törtegü",
      description: "Dört atlı da akın eder. Bişegü ve Akın 4 kartla da kurulabilir.",
      category: "Yardımcı",
      rarity: "Sıradan",
      cost: 10,
      effect: {
        trigger: "on_combo_evaluate",
        scope: "combat",
        kind: "four_card_straight_flush_rule",
        minCards: 4,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "yagi",
      name: "Yağı",
      description: "Yalnız vuruş kaderi çağırır. Yalın saldırıdan sonra çektiğin ilk kart kritik kart olur.",
      category: "Yardımcı",
      rarity: "Nadir",
      cost: 11,
      effect: {
        trigger: "on_draw_after_attack",
        scope: "combat",
        kind: "force_critical_draw_after_single",
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "uruk",
      name: "Uruk",
      description: "Kader soydan soya geçer. Kritik kart atınca kritikliği elindeki rastgele bir karta geçer.",
      category: "Yardımcı",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_discard",
        scope: "combat",
        kind: "transfer_critical_on_discard",
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "kara_ant",
      name: "Kara Ant",
      description: "Kara yemin, kanla ödenir. Atma hakkın bitse de kart atabilirsin; fazladan attığın her kart 5 cana mal olur.",
      category: "Yardımcı",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_discard",
        scope: "combat",
        kind: "unlimited_discard_with_hp_cost",
        hpCostPerExtraCard: 5,
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },
    {
      id: "umuncsuz",
      name: "Umunçsuz",
      description: "Umut kalmayınca el kendiliğinden yenilenir. Her düşman saldırısından sonra elinden rastgele 1 kart atılır, yerine yenisi gelir; hakkın gitmez.",
      category: "Yardımcı",
      rarity: "Nadir",
      cost: 13,
      effect: {
        trigger: "on_enemy_attack",
        scope: "combat",
        kind: "forced_discard_after_enemy_attack",
        count: 1,
        // Proje sahibinin kararı: elden rastgele 1 kart otomatik atılır, yenisi çekilir, atma hakkı harcanmaz.
        implemented: true
      },
      icon: CATEGORY_ICONS.Yardımcı
    },

    // =========================================================================
    // 4. EKONOMİ MÜHÜRLERİ (5 adet: 1 Sıradan, 4 Nadir)
    // =========================================================================
    {
      id: "tegsurme",
      name: "Tegşürme",
      description: "Saklanan hak akçeye döner. Savaşı kazanınca kullanmadığın her atma hakkı için 2 akçe alırsın.",
      category: "Ekonomi",
      rarity: "Sıradan",
      cost: 8,
      effect: {
        trigger: "on_battle_win",
        scope: "combat",
        kind: "gold_per_unused_discard",
        goldPerUnit: 2,
        implemented: true
      },
      icon: CATEGORY_ICONS.Ekonomi
    },
    {
      id: "cav",
      name: "Çav",
      description: "Adın tüccarlar arasında yayılmış. Dükkânda mühürler 1 akçe ucuz, her dükkândaki ilk Yenile bedava.",
      category: "Ekonomi",
      rarity: "Nadir",
      cost: 11,
      effect: {
        trigger: "on_shop_open",
        scope: "persistent",
        kind: "shop_discount_and_free_reroll",
        discount: 1,
        freeRerolls: 1, // her dükkân girişindeki ilk "Yenile" ücretsiz (ücret: CONFIG.shop.rerollCost)
        implemented: true
      },
      icon: CATEGORY_ICONS.Ekonomi
    },
    {
      id: "tilenci",
      name: "Tilençi",
      description: "Sayı kartları kesesini doldurur. En az 3 sayı kartlı her saldırı 1 akçe kazandırır.",
      category: "Ekonomi",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_attack_resolve",
        scope: "combat",
        kind: "gold_if_min_number_cards",
        minNumberCards: 3,
        gold: 1,
        implemented: true
      },
      icon: CATEGORY_ICONS.Ekonomi
    },
    {
      id: "kagan",
      name: "Kağan",
      description: "Kağan savaş sonunda 5 akçe dağıtır. Sayı kartı içeren her saldırın bu payı 1 azaltır.",
      category: "Ekonomi",
      rarity: "Nadir",
      cost: 12,
      effect: {
        trigger: "on_attack_and_battle_win",
        scope: "combat",
        kind: "battle_end_gold_minus_number_card_attacks",
        baseGold: 5,
        penaltyPerAttack: 1,
        minGold: 0,
        implemented: true
      },
      icon: CATEGORY_ICONS.Ekonomi
    },
    {
      id: "yanalama",
      name: "Yanalama",
      description: "Her yol bir sikke. Savaşı kazanınca kullandığın her farklı kombinasyon için 1 akçe alırsın, en fazla 3.",
      category: "Ekonomi",
      rarity: "Nadir",
      cost: 14,
      effect: {
        trigger: "on_battle_win",
        scope: "combat",
        kind: "gold_by_attack_types_capped",
        maxGold: 3,
        implemented: true
      },
      icon: CATEGORY_ICONS.Ekonomi
    },

    // =========================================================================
    // 5. DİĞER MÜHÜRLER (7 adet: 4 Sıradan, 3 Nadir)
    // =========================================================================
    {
      id: "casut",
      name: "Çaşut",
      description: "Casus beyleri getirir. 2 ya da 3 kart attıktan sonra çektiğin ilk kart Komut kartı olur.",
      category: "Diğer",
      rarity: "Sıradan",
      cost: 7,
      effect: {
        trigger: "on_discard_and_draw",
        scope: "combat",
        kind: "next_draw_command_after_discard_count",
        validCounts: [2, 3],
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "tinis",
      name: "Tınış",
      description: "Soluklanmak için bir nefes. Düşmanın saldırı sayacı 1 tur geç dolar.",
      category: "Diğer",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_enemy_counter_init_and_reset",
        scope: "combat",
        kind: "delay_enemy_attack_turns",
        delayTurns: 1,
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "yaruk",
      name: "Yaruk",
      description: "Işık her rengi taşır. As kartlar her takımdan sayılır ve çekildiklerinde kritik olur.",
      category: "Diğer",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_draw_and_combo_evaluate",
        scope: "combat",
        kind: "prime_zero_wild_suit_and_crit", // Prime-0 = As (proje sahibi, 24.12.2026)
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "tore",
      name: "Töre",
      description: "Töre küçük boşlukları affeder. Bişegü, sıralar arasında en fazla 1 boşlukla da kurulabilir.",
      category: "Diğer",
      rarity: "Sıradan",
      cost: 9,
      effect: {
        trigger: "on_combo_evaluate",
        scope: "combat",
        kind: "gapped_sequence_rule",
        maxGap: 1,
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "orum",
      name: "Orum",
      description: "Kehanet bereketi büyütür. Elitlerden iki kat akçe düşme ihtimalin iki katına çıkar.",
      category: "Diğer",
      rarity: "Nadir",
      cost: 11,
      effect: {
        trigger: "on_elite_reward",
        scope: "persistent",
        kind: "double_elite_crit_reward",
        multiplier: 2,
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "kozgu",
      name: "Közgü",
      description: "Ayna en iyiyi yansıtır. Her düşman saldırısından sonra elindeki en düşük kart en yükseğinin kopyası olur.",
      category: "Diğer",
      rarity: "Nadir",
      cost: 15,
      effect: {
        trigger: "on_enemy_attack",
        scope: "combat",
        kind: "transform_lowest_hand_card_to_highest",
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    },
    {
      id: "yanut",
      name: "Yanut",
      description: "Tam beş kartlık yanıt eli yeniler. 5 kartla saldırınca elinden rastgele 1 kart atılır, yerine yenisi gelir; hakkın gitmez.",
      category: "Diğer",
      rarity: "Nadir",
      cost: 15,
      effect: {
        trigger: "on_attack_resolve",
        scope: "combat",
        kind: "discard_on_exact_card_attack",
        exactAttackCards: 5,
        discardCount: 1,
        // Proje sahibinin kararı: tam 5 kartlı saldırıdan sonra elden rastgele 1 kart atılır, yenisi çekilir,
        // atma hakkı harcanmaz.
        implemented: true
      },
      icon: CATEGORY_ICONS.Diğer
    }
  ];

  function getAllSeals() {
    return SEALS;
  }

  function getSealById(sealId) {
    return SEALS.find((seal) => seal.id === sealId) || null;
  }

  function getSealsByCategory(category) {
    return SEALS.filter((seal) => seal.category === category);
  }

  function getSealsByRarity(rarity) {
    return SEALS.filter((seal) => seal.rarity === rarity);
  }

  function getTodoSeals() {
    return SEALS.filter((seal) => !seal.effect || !seal.effect.implemented);
  }

  ErligHan.sealData = {
    MAX_ACTIVE_SEALS,
    SEAL_CATEGORIES,
    SEAL_RARITIES,
    SEALS,
    getAllSeals,
    getSealById,
    getSealsByCategory,
    getSealsByRarity,
    getTodoSeals
  };
})(window);
