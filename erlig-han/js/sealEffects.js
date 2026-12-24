/**
 * sealEffects.js — 73 mührün savaş ve yolculuk içindeki etkileri (PROJE.md 4.9).
 *
 * Mühür verileri (isim, açıklama, nadirlik, fiyat) sealData.js'tedir; bu dosya yalnızca
 * davranışları tanımlar. combat.js, gameState.js ve shopSystem.js aşağıdaki kancaları çağırır:
 *
 *   combatSetup        Savaş başı: el kapasitesi, atma hakkı, düşman sayacı değişimleri
 *   comboOptions       Kombinasyon kuralı değişiklikleri (takım birleştirme, 4 kartlık Bişegü/Akın, boşluklu Bişegü)
 *   extraScoringCards  Kombinasyondan bağımsız puan veren kartlar (Hanlık)
 *   attackBonus        Saldırı bonusları: sabit hasar, yüzde, kritik vuruş şansı
 *   afterPlayerAttack  Saldırıdan sonra (can kaybı, akçe, sayaçlar)
 *   enemyDamage        Düşman saldırısının hasarını azaltma
 *   afterEnemyAttack   Düşman saldırısından sonra
 *   onDiscard          Kart atıldığında
 *   discardRule        Atma hakkı bitince atma (Kara Ant)
 *   onCombatWon        Savaş kazanılınca (akçe, iyileşme, kalıcı sayaçlar)
 *   shopPrice          Dükkân fiyatı (Çav)
 *   shopRerollCost     Dükkân "Yenile" ücreti (Çav: her girişte ilk yenileme ücretsiz)
 *   onCardDrawn        Kart çekilince (Yaruk: As kritik olur)
 *   eliteCritChanceMultiplier  Elit kritik ödül ihtimali (Orum)
 *
 * Hasar (PROJE.md 4.4):
 *   hasar = yuvarla( (temel + kart puanları + sabit mühür bonusları)
 *                    x (1 + yüzde bonusların toplamı) x düşman çarpanı ) — kritik vuruşta x2
 *
 * Devre dışı mühürler (Tulpar, Gökbörü, Arçura, Ker Balık) hiçbir kancada sayılmaz.
 * Savaş başında verilen haklar (Atım, Tergüçi) mühür sonradan kapansa da o savaşta kalır.
 *
 * Kapsam kuralı: Açıklamada "savaşlar boyunca" gibi bir ifade yoksa etki o savaşla sınırlıdır.
 * Etkisi henüz bağlanamayan mühürler UNIMPLEMENTED listesindedir (TODO) ve dükkânda satılmaz.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  // Etkisi bağlanamayan mühürler (TODO; dükkânda satılmaz). 24.12.2026 itibarıyla boş:
  // Çerig/Çerig+ (Büyük Savaş Birliği = Orda) ve Yaruk (Prime-0 = As) proje sahibince açıklandı.
  const UNIMPLEMENTED = {};

  // Kısmen bağlanan mühürler (çalışan kısım uygulanır, eksik kısım TODO). Şu an boş.
  const PARTIAL = {};

  function isImplemented(sealId) {
    return !UNIMPLEMENTED[sealId];
  }

  /** Savaşta etkin mühür kimlikleri (devre dışı yuvalar hariç). */
  function activeSealIds(run, combat) {
    const disabled = combat ? combat.disabledSealIndexes : [];
    return run.activeSeals.filter((_, index) => !disabled.includes(index));
  }

  function has(run, combat, sealId) {
    return activeSealIds(run, combat).includes(sealId);
  }

  function countActive(run, combat, sealId) {
    return activeSealIds(run, combat).filter((id) => id === sealId).length;
  }

  function seal(sealId) {
    return ErligHan.sealData.getSealById(sealId);
  }

  /* --------------------------- Kalıcı sayaçlar --------------------------- */
  function getProgress(run) {
    if (!run.sealProgress) {
      run.sealProgress = {};
    }
    return run.sealProgress;
  }

  /** Mühür alınınca kalıcı sayacı başlatılır (Sevinç, Bertik, Öç, Küg). */
  function onSealAcquired(run, sealId) {
    const progress = getProgress(run);
    const effect = seal(sealId).effect;
    if (sealId === "sevinc") {
      progress.sevinc = effect.initialPercent;
    } else if (sealId === "bertik") {
      progress.bertik = effect.initialAmount;
    } else if (sealId === "oc") {
      progress.oc = effect.initialAmount;
    } else if (sealId === "kug") {
      progress.kug = {};
    }
  }

  function onSealRemoved(run, sealId) {
    delete getProgress(run)[sealId];
  }

  /* ----------------------------- Savaş başı ----------------------------- */
  function combatSetup(run, combat) {
    let handSize = 0;
    let discards = 0;
    let counter = 0;
    activeSealIds(run, combat).forEach((id) => {
      const effect = seal(id).effect;
      if (effect.kind === "modify_hand_size") {
        handSize += effect.delta;
      } else if (effect.kind === "modify_discard_limit") {
        discards += effect.delta;
      } else if (effect.kind === "delay_enemy_attack_turns") {
        counter += effect.delayTurns;
      }
    });
    return { handSize, discards, counter };
  }

  /** Düşman sayacının yeniden başladığı değer (Tınış kapanırsa gecikme de kalkar). */
  function enemyCounterDelay(run, combat) {
    return has(run, combat, "tinis") ? seal("tinis").effect.delayTurns : 0;
  }

  /* --------------------------- Kombinasyon kuralları --------------------------- */
  function comboOptions(run, combat) {
    const merged = [];
    activeSealIds(run, combat).forEach((id) => {
      const effect = seal(id).effect;
      if (effect.kind === "merge_suits") {
        merged.push(effect.suits.map(suitIdByName));
      }
    });
    return {
      wildAces: has(run, combat, "yaruk"),          // Yaruk: As kartlar tüm takımlar olarak sayılır
      mergedSuits: merged,
      fourCardRuns: has(run, combat, "tortegu"),   // Yürüyüş = Bişegü, Sürü = Akın
      gappedRuns: has(run, combat, "tore")          // Mart = Bişegü
    };
  }

  function suitIdByName(name) {
    const suit = ErligHan.cardData.SUITS.find((item) => item.name === name);
    return suit ? suit.id : name;
  }

  /** Hanlık: seçilen komut kartları kombinasyondan bağımsız olarak puan verir. */
  function extraScoringCards(run, combat, cards, scoringCards) {
    if (!has(run, combat, "hanlik")) {
      return [];
    }
    const ids = new Set(scoringCards.map((card) => card.id));
    return cards.filter((card) => card.isCommandCard && !ids.has(card.id));
  }

  /* ------------------------------ Saldırı ------------------------------ */
  function countPairs(cards) {
    const groups = {};
    cards.forEach((card) => {
      groups[card.rankKey] = (groups[card.rankKey] || 0) + 1;
    });
    return Object.values(groups).reduce((sum, size) => sum + Math.floor(size / 2), 0);
  }

  function lastCombo(combat) {
    return combat.comboHistory.length > 0 ? combat.comboHistory[combat.comboHistory.length - 1] : null;
  }

  /**
   * Bir saldırının mühür bonusları.
   * @param ctx { cards, comboId, matchedComboIds, scoringCards }
   * @returns { flat, percent, critChance, parts: [ {name, text} ] }
   */
  function attackBonus(run, combat, ctx) {
    const result = { flat: 0, percent: 0, critChance: ErligHan.CONFIG.crit.baseChance, parts: [] };
    const { cards, comboId, matchedComboIds, scoringCards } = ctx;
    const attackIndex = combat.comboHistory.length; // 0 = savaşın ilk saldırısı
    const progress = getProgress(run);
    const sealState = combat.sealState;

    const addFlat = (s, amount) => {
      if (amount) {
        result.flat += amount;
        result.parts.push({ name: s.name, text: `+${amount}` });
      }
    };
    const addPercent = (s, pct) => {
      if (pct) {
        result.percent += pct / 100;
        result.parts.push({ name: s.name, text: `+%${Math.round(pct)}` });
      }
    };

    activeSealIds(run, combat).forEach((id) => {
      const s = seal(id);
      const e = s.effect;
      switch (e.kind) {
        case "flat_damage_per_suit_card":
          addFlat(s, e.amount * scoringCards.filter((card) => card.suit === e.suit).length);
          break;
        case "percent_damage_per_suit_card":
          addPercent(s, e.percent * scoringCards.filter((card) => card.suit === e.suit).length);
          break;
        case "flat_damage_all_attacks":
          addFlat(s, e.amount);
          break;
        case "flat_damage_by_combo":
          if (e.comboName && comboId === comboIdByName(e.comboName)) {
            addFlat(s, e.amount);
          }
          break;
        case "flat_damage_if_contains_combo":
          if (matchedComboIds.includes(comboIdByName(e.comboName))) {
            addFlat(s, e.amount);
          }
          break;
        case "flat_damage_per_pair":
          addFlat(s, e.amountPerPair * countPairs(cards));
          break;
        case "decaying_flat_damage":
          addFlat(s, Math.max(e.minAmount, e.initialAmount + e.stepDelta * attackIndex));
          break;
        case "flat_damage_per_command_card":
          addFlat(s, e.amount * scoringCards.filter((card) => card.isCommandCard).length);
          break;
        case "percent_damage_first_attack":
          if (attackIndex === 0) {
            addPercent(s, e.percent);
          }
          break;
        case "scaling_flat_damage":
          addFlat(s, progress.oc !== undefined ? progress.oc : e.initialAmount);
          break;
        case "percent_damage_only_command_cards":
          if (cards.length > 0 && cards.every((card) => card.isCommandCard)) {
            addPercent(s, e.percent);
          }
          break;
        case "percent_damage_low_hp":
          if (run.hp <= run.maxHp * e.hpThresholdPercent / 100) {
            addPercent(s, e.percent);
          }
          break;
        case "percent_damage_same_rank":
          if (cards.length >= 2 && cards.every((card) => card.rankKey === cards[0].rankKey)) {
            addPercent(s, e.percent);
          }
          break;
        case "percent_damage_stack_per_discard":
          addPercent(s, e.percentPerCard * sealState.discardedSinceAttack);
          break;
        case "random_combo_percent_bonus":
          if (sealState.irteyisComboId && sealState.irteyisComboId === comboId) {
            addPercent(s, e.percent);
          }
          break;
        case "percent_damage_after_single_attack":
          if (lastCombo(combat) === "yalin") {
            addPercent(s, e.percent);
          }
          break;
        case "flat_damage_min_cards":
          if (cards.length >= e.minCards) {
            addFlat(s, e.amount);
          }
          break;
        case "scaling_percent_per_unique_combo":
          addPercent(s, e.percentPerUniqueCombo * new Set(combat.comboHistory).size);
          break;
        case "flat_damage_per_missing_deck_card":
          addFlat(s, e.amountPerCard * (ErligHan.cardData.TOTAL_CARDS - combat.drawPile.length));
          break;
        case "percent_damage_with_self_damage":
          addPercent(s, e.percent);
          break;
        case "percent_damage_against_elite_or_boss":
          if (combat.enemy.className !== "Sıradan") {
            addPercent(s, e.percent);
          }
          break;
        case "percent_damage_only_critical_cards":
          if (cards.length > 0 && cards.every((card) => card.isCritical)) {
            addPercent(s, e.percent);
          }
          break;
        case "decaying_crit_chance_on_win":
          result.critChance += (progress.sevinc !== undefined ? progress.sevinc : e.initialPercent) / 100;
          break;
        case "scaling_flat_damage_on_enemy_attack":
          addFlat(s, progress.bertik || 0);
          break;
        case "percent_damage_paired_suits": {
          const suits = new Set(cards.map((card) => card.suit));
          const fits = e.suitPairs.some((pair) => pair.every((name) => suits.has(name)) && suits.size === 2);
          if (fits) {
            addPercent(s, e.percent);
          }
          break;
        }
        case "percent_damage_per_played_card":
          addPercent(s, e.percentPerCard * cards.length);
          break;
        case "flat_damage_per_unscored_card":
          if (comboId === "yalin") {
            addFlat(s, e.amountPerCard * cards.length);
          }
          break;
        case "scaling_flat_damage_per_combo_usage":
          addFlat(s, e.amountPerUse * ((progress.kug && progress.kug[comboId]) || 0));
          break;
        case "percent_bonus_per_critical_card":
          addPercent(s, e.percent * scoringCards.filter((card) => card.isCritical).length);
          break;
        case "modify_crit_chance_percent":
          result.critChance += e.deltaPercent / 100;
          break;
        default:
          break;
      }
    });

    result.critChance = Math.max(0, Math.min(1, result.critChance));
    return result;
  }

  function comboIdByName(name) {
    const combo = ErligHan.comboConfig.COMBO_CONFIG.find((item) => item.name === name);
    return combo ? combo.id : null;
  }

  /** Oyuncu saldırısından sonra (hasar uygulandı, kartlar atıldı). */
  function afterPlayerAttack(run, combat, ctx) {
    const messages = [];
    const sealState = combat.sealState;
    const progress = getProgress(run);
    sealState.discardedSinceAttack = 0; // Yığın sıfırlanır

    activeSealIds(run, combat).forEach((id) => {
      const s = seal(id);
      const e = s.effect;
      if (e.kind === "percent_damage_with_self_damage") {
        run.hp = Math.max(0, run.hp - e.selfDamage);
        messages.push(`${s.name}: ${e.selfDamage} can kaybettin.`);
      } else if (e.kind === "gold_if_min_number_cards") {
        if (ctx.cards.filter((card) => card.isNumberCard).length >= e.minNumberCards) {
          run.gold += e.gold;
          messages.push(`${s.name}: +${e.gold} akçe.`);
        }
      } else if (e.kind === "reduce_next_enemy_attack_percent_if_crit_card") {
        if (ctx.cards.some((card) => card.isCritical)) {
          sealState.ariklatmaArmed = true;
        }
      } else if (e.kind === "force_critical_draw_after_single") {
        if (ctx.comboId === "yalin") {
          sealState.nextDrawCritical = true;
        }
      } else if (e.kind === "scaling_flat_damage_per_combo_usage") {
        progress.kug = progress.kug || {};
        progress.kug[ctx.comboId] = (progress.kug[ctx.comboId] || 0) + 1;
      } else if (e.kind === "discard_on_exact_card_attack") {
        if (ctx.cards.length === e.exactAttackCards && combat.enemy.hp > 0) {
          messages.push(...autoDiscardRandom(combat, s.name, e.discardCount));
          ErligHan.combat.drawCardsUpToLimit(combat, run);
        }
      }
    });

    if (ctx.cards.some((card) => card.isNumberCard)) {
      sealState.numberCardAttacks += 1; // Kağan
    }
    return messages;
  }

  /**
   * Umunçsuz / Yanut: elden rastgele kart(lar) otomatik atılır, yerine yenisi çekilir; atma hakkı harcanmaz
   * (proje sahibinin kararı, 23.12.2026). Atılan kart kullanılmış sayılır. Otomatik atma olduğu için
   * oyuncu atmasına bağlı kurallar (Evren, Su Anası, Bıçura, Uruk, Çaşut, Kara Ant) tetiklenmez.
   */
  function autoDiscardRandom(combat, sealName, count) {
    const messages = [];
    for (let i = 0; i < count && combat.hand.length > 0; i += 1) {
      const card = ErligHan.random.pick(combat.hand);
      const label = card.isFaceDown ? "kapalı bir kart" : card.displayName;
      ErligHan.combat.discardCards(combat, [card]);
      messages.push(`${sealName}: ${label} atıldı, yerine yeni kart çekildi.`);
    }
    return messages;
  }

  /** Düşman saldırısının hasarı (Korgan, Arıklatma, Küzet). */
  function enemyDamage(run, combat, damage) {
    let result = damage;
    const notes = [];
    if (has(run, combat, "korgan") && combat.enemyAttackCount === 0) {
      result = Math.round(result * (1 - seal("korgan").effect.reductionPercent / 100));
      notes.push("Korgan");
    }
    if (combat.sealState.ariklatmaArmed) {
      combat.sealState.ariklatmaArmed = false;
      if (has(run, combat, "ariklatma")) {
        result = Math.round(result * (1 - seal("ariklatma").effect.reductionPercent / 100));
        notes.push("Arıklatma");
      }
    }
    const kuzet = countActive(run, combat, "kuzet");
    if (kuzet > 0) {
      // Can %50'nin altındayken azalma 1 yerine 2 olur.
      const effect = seal("kuzet").effect;
      const lowHp = run.hp < run.maxHp * effect.lowHpThresholdPercent / 100;
      result -= kuzet * (lowHp ? effect.lowHpReduction : effect.baseReduction);
      notes.push("Küzet");
    }
    return { damage: Math.max(0, result), notes };
  }

  function rankValue(card) {
    return card.pointValue * 100 + card.rankOrder;
  }

  const COPY_FIELDS = ["suitId", "suit", "colorGroup", "rankKey", "label", "displayName", "rankOrder",
    "pointValue", "isNumberCard", "isCommandCard", "isPrimeZero", "isCritical", "imagePath"];

  /** Közgü: en düşük dereceli kart, en yüksek dereceli kartın kopyasına dönüşür (elden çıkınca geri döner). */
  function transformLowestToHighest(combat) {
    const visible = combat.hand.filter((card) => !card.isFaceDown);
    if (visible.length < 2) {
      return [];
    }
    const sorted = visible.slice().sort((a, b) => rankValue(a) - rankValue(b));
    const lowest = sorted[0];
    const highest = sorted[sorted.length - 1];
    if (rankValue(lowest) === rankValue(highest)) {
      return [];
    }
    if (!lowest.originalFace) {
      lowest.originalFace = {};
      COPY_FIELDS.forEach((field) => {
        lowest.originalFace[field] = lowest[field];
      });
    }
    COPY_FIELDS.forEach((field) => {
      lowest[field] = highest[field];
    });
    return [`Közgü: ${lowest.originalFace.displayName}, ${highest.displayName} kopyasına dönüştü.`];
  }

  /** Yaruk: çekilen As kart kritik olur (elden çıkınca kendi durumuna döner). */
  function onCardDrawn(run, combat, card) {
    if (card.isPrimeZero && !card.isCritical && has(run, combat, "yaruk")) {
      card.isCritical = true;
      card.grantedCritical = true;
    }
  }

  /* ------------------------------ Dükkân yenileme (Çav) ------------------------------ */
  /** Bu dükkân girişinde "Yenile"nin fiyatı: Çav varken ilk yenileme ücretsiz. */
  function shopRerollCost(run, rerollsUsed) {
    const freeRerolls = run.activeSeals.includes("cav") ? seal("cav").effect.freeRerolls : 0;
    return rerollsUsed < freeRerolls ? 0 : ErligHan.CONFIG.shop.rerollCost;
  }

  /** Kopya kart elden çıkınca kendi kimliğine döner. */
  function restoreCardFace(card) {
    if (card.originalFace) {
      Object.assign(card, card.originalFace);
      delete card.originalFace;
    }
    if (card.grantedCritical) {
      card.isCritical = ErligHan.cardData.isCriticalRank(card.rankKey);
      delete card.grantedCritical;
    }
  }

  function afterEnemyAttack(run, combat) {
    const messages = [];
    const progress = getProgress(run);
    activeSealIds(run, combat).forEach((id) => {
      const s = seal(id);
      const e = s.effect;
      if (e.kind === "random_combo_percent_bonus") {
        const combo = ErligHan.random.pick(ErligHan.comboConfig.COMBO_CONFIG);
        combat.sealState.irteyisComboId = combo.id;
        messages.push(`${s.name}: bu savaşta ${combo.name} saldırıları %${e.percent} fazla hasar verir.`);
      } else if (e.kind === "scaling_flat_damage_on_enemy_attack") {
        progress.bertik = (progress.bertik || 0) + e.stepDelta;
        messages.push(`${s.name}: bonus +${progress.bertik} oldu.`);
      } else if (e.kind === "transform_lowest_hand_card_to_highest") {
        messages.push(...transformLowestToHighest(combat));
      } else if (e.kind === "forced_discard_after_enemy_attack") {
        // El, düşman saldırısından sonra combat.js içinde yeniden doldurulur.
        messages.push(...autoDiscardRandom(combat, s.name, e.count));
      }
    });
    return messages;
  }

  /** Kart atıldığında (oyuncu atması). */
  function onDiscard(run, combat, cards) {
    const messages = [];
    const sealState = combat.sealState;
    sealState.discardedSinceAttack += cards.length;

    if (has(run, combat, "uruk")) {
      cards.filter((card) => card.isCritical).forEach(() => {
        const candidates = combat.hand.filter((card) => !card.isCritical && !cards.includes(card));
        const target = ErligHan.random.pick(candidates);
        if (target) {
          target.isCritical = true;
          target.grantedCritical = true;
          messages.push(`Uruk: kritik etki ${target.isFaceDown ? "kapalı bir karta" : target.displayName + " kartına"} geçti.`);
        }
      });
    }
    if (has(run, combat, "casut") && seal("casut").effect.validCounts.includes(cards.length)) {
      sealState.nextDrawCommand = true;
      messages.push("Çaşut: çekeceğin sonraki kart komut kartı olacak.");
    }
    return messages;
  }

  /** Kara Ant: atma hakkı bitse de atılabilir; normal sınırın üzerindeki her kart için can kaybı. */
  function discardRule(run, combat) {
    if (!has(run, combat, "kara_ant")) {
      return null;
    }
    return { unlimited: true, hpCostPerCard: seal("kara_ant").effect.hpCostPerExtraCard };
  }

  /** Çekilecek kartı yönlendirir (Yağı: kritik, Çaşut: komut). Kartın destedeki yerini döndürür. */
  function chooseDrawIndex(combat) {
    const sealState = combat.sealState;
    const pile = combat.drawPile;
    let index = -1;
    if (sealState.nextDrawCritical) {
      sealState.nextDrawCritical = false;
      index = findFromTop(pile, (card) => card.isCritical);
    } else if (sealState.nextDrawCommand) {
      sealState.nextDrawCommand = false;
      index = findFromTop(pile, (card) => card.isCommandCard);
    }
    return index;
  }

  function findFromTop(pile, predicate) {
    for (let i = pile.length - 1; i >= 0; i -= 1) {
      if (predicate(pile[i])) {
        return i;
      }
    }
    return -1;
  }

  /** Savaş kazanılınca: akçe, iyileşme ve kalıcı sayaçlar. Mesaj listesi döner. */
  function onCombatWon(run, combat) {
    const messages = [];
    const progress = getProgress(run);
    const lostThisCombat = Math.max(0, combat.sealState.hpAtStart - run.hp);

    activeSealIds(run, combat).forEach((id) => {
      const s = seal(id);
      const e = s.effect;
      if (e.kind === "heal_percent_of_lost_hp") {
        const heal = Math.min(run.maxHp - run.hp, Math.ceil(lostThisCombat * e.percent / 100));
        if (heal > 0) {
          run.hp += heal;
          messages.push(`${s.name}: +${heal} can.`);
        }
      } else if (e.kind === "heal_percent_of_missing_hp") {
        const heal = Math.ceil((run.maxHp - run.hp) * e.percent / 100);
        if (heal > 0) {
          run.hp += heal;
          messages.push(`${s.name}: +${heal} can.`);
        }
      } else if (e.kind === "gold_per_unused_discard") {
        const gold = e.goldPerUnit * Math.max(0, combat.discardsRemaining);
        if (gold > 0) {
          run.gold += gold;
          messages.push(`${s.name}: +${gold} akçe.`);
        }
      } else if (e.kind === "battle_end_gold_minus_number_card_attacks") {
        const gold = Math.max(e.minGold, e.baseGold - e.penaltyPerAttack * combat.sealState.numberCardAttacks);
        if (gold > 0) {
          run.gold += gold;
          messages.push(`${s.name}: +${gold} akçe.`);
        }
      } else if (e.kind === "gold_by_attack_types_capped") {
        const gold = Math.min(e.maxGold, new Set(combat.comboHistory).size);
        if (gold > 0) {
          run.gold += gold;
          messages.push(`${s.name}: +${gold} akçe.`);
        }
      } else if (e.kind === "decaying_crit_chance_on_win") {
        progress.sevinc = Math.max(0, (progress.sevinc !== undefined ? progress.sevinc : e.initialPercent) - e.decayPerWinPercent);
      } else if (e.kind === "scaling_flat_damage") {
        progress.oc = (progress.oc !== undefined ? progress.oc : e.initialAmount) + e.stepDelta;
      }
    });
    return messages;
  }

  /* ------------------------------ Dükkân ------------------------------ */
  function shopPrice(run, sealEntry) {
    const discount = run.activeSeals.includes("cav") ? seal("cav").effect.discount : 0;
    return Math.max(0, sealEntry.cost - discount);
  }

  function eliteCritChanceMultiplier(run) {
    return run.activeSeals.includes("orum") ? seal("orum").effect.multiplier : 1;
  }

  function createCombatSealState(run) {
    return {
      hpAtStart: run.hp,
      discardedSinceAttack: 0,
      numberCardAttacks: 0,
      irteyisComboId: null,
      ariklatmaArmed: false,
      nextDrawCritical: false,
      nextDrawCommand: false
    };
  }

  ErligHan.sealEffects = {
    UNIMPLEMENTED,
    PARTIAL,
    onCardDrawn,
    shopRerollCost,
    isImplemented,
    activeSealIds,
    has,
    onSealAcquired,
    onSealRemoved,
    createCombatSealState,
    combatSetup,
    enemyCounterDelay,
    comboOptions,
    extraScoringCards,
    attackBonus,
    afterPlayerAttack,
    enemyDamage,
    afterEnemyAttack,
    onDiscard,
    discardRule,
    chooseDrawIndex,
    restoreCardFace,
    onCombatWon,
    shopPrice,
    eliteCritChanceMultiplier
  };
})(window);
