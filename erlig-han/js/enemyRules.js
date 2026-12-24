/**
 * enemyRules.js — Düşman özel kurallarının savaş içindeki davranışları.
 *
 * Her kural türü (enemyData.js içindeki rule.type) aşağıdaki "kancalardan" yalnızca
 * ihtiyaç duyduklarını tanımlar. combat.js bu kancaları savaşın ilgili anlarında çağırır:
 *   onCombatSetup        Savaş başında, mühürler ve ilk el hazırlanmadan önce (Tulpar)
 *   onCombatStart        Savaş başında (ilk el çekildikten sonra)
 *   isFaceDownOnDraw     Kart çekilirken: kart kapalı mı?
 *   cardGivesNoPoints    Kartın puanı hasara eklenmez mi?
 *   damageMultiplier     Oyuncu saldırısının hasar çarpanı
 *   afterPlayerAttack    Oyuncu saldırısından sonra
 *   enemyAttackDamage    Düşman saldırısının hasarı
 *   afterEnemyAttack     Düşman saldırısından sonra
 *   onDiscard            Oyuncu kart attığında
 * Kancalar mesaj dizisi döndürebilir; mesajlar savaş günlüğünde gösterilir.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  function suitName(suitId) {
    const suit = ErligHan.cardData.SUITS.find((item) => item.id === suitId);
    return suit ? suit.name : suitId;
  }

  function isEvenNumberCard(card) {
    return card.isNumberCard && Number(card.rankKey) % 2 === 0;
  }

  function isOddNumberCard(card) {
    return card.isNumberCard && Number(card.rankKey) % 2 === 1;
  }

  const CARD_CHECKS = {
    even: isEvenNumberCard,
    odd: isOddNumberCard,
    command: (card) => card.isCommandCard
  };

  function losePlayerHp(run, amount) {
    run.hp = Math.max(0, run.hp - amount);
  }

  function loseGold(run, amount) {
    const lost = Math.min(run.gold, amount);
    run.gold -= lost;
    return lost;
  }

  function petrifyRandomCard(combat) {
    const candidates = combat.hand.filter((card) => !card.isPetrified);
    // Elde en az bir kullanılabilir kart bırakılır; aksi halde savaş kilitlenirdi.
    if (candidates.length <= 1) {
      return [];
    }
    const card = ErligHan.random.pick(candidates);
    card.isPetrified = true;
    return [`${card.isFaceDown ? "Kapalı bir kart" : card.displayName} taşlaştı.`];
  }

  function sealNameAt(run, index) {
    const seal = ErligHan.sealData.getSealById(run.activeSeals[index]);
    return seal ? seal.name : `${index + 1}. yuva`;
  }

  /** Rastgele bir mührü kapatır; kapatılan yuvanın sırasını (veya -1) döndürür. */
  function disableRandomSealIndex(combat, run) {
    const candidates = run.activeSeals
      .map((_, index) => index)
      .filter((index) => !combat.disabledSealIndexes.includes(index));
    if (candidates.length === 0) {
      return -1;
    }
    const index = ErligHan.random.pick(candidates);
    combat.disabledSealIndexes.push(index);
    return index;
  }

  function disableRandomSeal(combat, run) {
    const index = disableRandomSealIndex(combat, run);
    return index >= 0 ? [`${sealNameAt(run, index)} mührü savaş sonuna kadar devre dışı.`] : [];
  }

  /* ---------------- Ker Balık: her saldırısından sonra cezası değişir ---------------- */
  const KER_PENALTIES = {
    discard: {
      text: "Atma hakkı 1 azaldı.",
      apply(combat) {
        const before = combat.discardsRemaining;
        combat.discardsRemaining = Math.max(0, before - 1);
        return { amount: before - combat.discardsRemaining };
      },
      undo(combat, run, data) {
        combat.discardsRemaining += data.amount;
      }
    },
    hand: {
      text: "El kapasitesi 1 azaldı.",
      apply(combat) {
        const before = combat.handSize;
        combat.handSize = Math.max(ErligHan.CONFIG.player.minHandSize, before - 1);
        return { amount: before - combat.handSize };
      },
      undo(combat, run, data) {
        combat.handSize += data.amount;
      }
    },
    suit: {
      text: "",
      apply(combat) {
        const suit = ErligHan.random.pick(ErligHan.cardData.SUITS);
        combat.ruleState.blockedSuitId = suit.id;
        return { suitId: suit.id };
      },
      undo(combat) {
        combat.ruleState.blockedSuitId = null;
      }
    },
    petrify: {
      text: "",
      apply(combat) {
        const candidates = combat.hand.filter((card) => !card.isPetrified);
        if (candidates.length <= 1) {
          return null;
        }
        const card = ErligHan.random.pick(candidates);
        card.isPetrified = true;
        return { cardId: card.id };
      },
      undo(combat, run, data) {
        const card = combat.hand.find((item) => item.id === data.cardId);
        if (card) {
          card.isPetrified = false;
        }
      }
    },
    seal: {
      text: "",
      apply(combat, run) {
        const index = disableRandomSealIndex(combat, run);
        return index >= 0 ? { index } : null;
      },
      undo(combat, run, data) {
        combat.disabledSealIndexes = combat.disabledSealIndexes.filter((index) => index !== data.index);
      }
    }
  };

  function describeKerPenalty(combat, run) {
    const penalty = combat.ruleState.kerPenalty;
    if (!penalty) {
      return "";
    }
    const { type, data } = penalty;
    if (type === "discard") return "Atma hakkın 1 azaldı.";
    if (type === "hand") return "El kapasiten 1 azaldı.";
    if (type === "suit") return `${suitName(data.suitId)} takımı puan vermiyor.`;
    if (type === "petrify") {
      const card = combat.hand.find((item) => item.id === data.cardId);
      return card && !card.isFaceDown ? `${card.displayName} taşlaştı.` : "Bir kart taşlaştı.";
    }
    return `${sealNameAt(run, data.index)} mührü kapandı.`;
  }

  function changeKerPenalty(combat, run) {
    const old = combat.ruleState.kerPenalty;
    if (old) {
      KER_PENALTIES[old.type].undo(combat, run, old.data);
      combat.ruleState.kerPenalty = null;
    }
    // Uygulanamayan cezalar (mühür yoksa mühür kapatma vb.) havuzdan çıkarılıp yeniden çekilir.
    const pool = ErligHan.random.shuffle(Object.keys(KER_PENALTIES));
    for (const type of pool) {
      const data = KER_PENALTIES[type].apply(combat, run);
      if (data) {
        combat.ruleState.kerPenalty = { type, data };
        return [`Ker Balık'ın yeni cezası: ${describeKerPenalty(combat, run)}`];
      }
    }
    return [];
  }

  const RULES = {
    none: {},

    suitNoPoints: {
      cardGivesNoPoints: (combat, card, rule) => card.suitId === rule.suitId
    },

    randomSuitNoPoints: {
      onCombatStart(combat) {
        const suit = ErligHan.random.pick(ErligHan.cardData.SUITS);
        combat.ruleState.blockedSuitId = suit.id;
        return [`Mangus bu savaşta ${suit.name} takımını seçti: bu kartlar puan eklemez.`];
      },
      cardGivesNoPoints: (combat, card) => card.suitId === combat.ruleState.blockedSuitId
    },

    faceDownCommand: {
      isFaceDownOnDraw: (combat, card) => card.isCommandCard
    },

    faceDownEveryNth: {
      isFaceDownOnDraw: (combat, card, rule) => combat.drawCount % rule.n === 0
    },

    healAfterEnemyAttack: {
      afterEnemyAttack(combat, run, rule) {
        const enemy = combat.enemy;
        const heal = Math.min(enemy.maxHp - enemy.hp, Math.round(enemy.maxHp * rule.percent / 100));
        enemy.hp += heal;
        return heal > 0 ? [`${enemy.name} ${heal} can yeniledi.`] : [];
      }
    },

    discardLimitDelta: {
      onCombatStart(combat, run, rule) {
        combat.discardsRemaining = Math.max(0, combat.discardsRemaining + rule.delta);
        return [`Atma hakkın ${Math.abs(rule.delta)} azaldı: ${combat.discardsRemaining} hak.`];
      }
    },

    hpLossPerDiscardedCard: {
      onDiscard(combat, run, cards, rule) {
        const loss = cards.length * rule.amount;
        losePlayerHp(run, loss);
        return [`Evren: attığın ${cards.length} kart için ${loss} can kaybettin.`];
      }
    },

    damageGrowthAfterEnemyAttack: {
      afterEnemyAttack(combat, run, rule) {
        combat.enemy.damage += rule.amount;
        return [`${combat.enemy.name} öfkelendi: saldırı hasarı ${combat.enemy.damage} oldu.`];
      }
    },

    cardCountMultiplier: {
      damageMultiplier(combat, run, ctx, rule) {
        const count = ctx.cards.length;
        const tooMany = rule.minCards !== undefined && count >= rule.minCards;
        const tooFew = rule.maxCards !== undefined && count <= rule.maxCards;
        return tooMany || tooFew ? rule.multiplier : 1;
      }
    },

    handSizeLossAfterEnemyAttack: {
      afterEnemyAttack(combat, run, rule) {
        const min = ErligHan.CONFIG.player.minHandSize;
        combat.handSize = Math.max(min, combat.handSize - rule.amount);
        return [`El kapasiten ${combat.handSize} karta düştü.`];
      }
    },

    everySecondEnemyAttackBonus: {
      enemyAttackDamage(combat, baseDamage, rule) {
        const attackNumber = combat.enemyAttackCount + 1;
        return attackNumber % 2 === 0 ? Math.round(baseDamage * (1 + rule.bonus)) : baseDamage;
      }
    },

    goldLossOnMostUsedCombo: {
      afterPlayerAttack(combat, run, ctx, rule) {
        const counts = Object.values(ctx.comboCountsBefore);
        const max = counts.length > 0 ? Math.max(...counts) : 0;
        if (max > 0 && ctx.comboCountsBefore[ctx.comboId] === max) {
          const lost = loseGold(run, rule.amount);
          return lost > 0 ? [`Kumayık: en çok kullandığın saldırı türü için ${lost} akçe kaybettin.`] : [];
        }
        return [];
      }
    },

    repeatedComboPenalty: {
      damageMultiplier(combat, run, ctx, rule) {
        if (combat.comboHistory.includes(ctx.comboId)) {
          return rule.laterRepeat; // Bu savaşta ikinci kez: %0
        }
        if ((ctx.comboCountsBefore[ctx.comboId] || 0) > 0) {
          return rule.firstRepeat; // Daha önce (önceki savaşlarda) kullanılmış: %50
        }
        return 1;
      }
    },

    goldLossAfterPlayerAttack: {
      afterPlayerAttack(combat, run, ctx, rule) {
        const lost = loseGold(run, rule.amount);
        return lost > 0 ? [`Ubır: ${lost} akçe kaybettin.`] : [];
      }
    },

    consecutiveComboZero: {
      damageMultiplier(combat, run, ctx) {
        const previous = combat.comboHistory.length > 0
          ? combat.comboHistory[combat.comboHistory.length - 1]
          : run.lastComboId;
        return previous === ctx.comboId ? 0 : 1;
      }
    },

    cardPresenceMultiplier: {
      damageMultiplier(combat, run, ctx, rule) {
        return ctx.cards.some(CARD_CHECKS[rule.check]) ? rule.multiplier : 1;
      }
    },

    discardBuffsEnemy: {
      onDiscard(combat, run, cards, rule) {
        const counted = rule.numberCardsOnly ? cards.filter((card) => card.isNumberCard) : cards;
        if (counted.length === 0) {
          return [];
        }
        combat.enemy.damage += counted.length * rule.damage;
        combat.enemy.hp += counted.length * rule.hp;
        combat.enemy.maxHp += counted.length * rule.hp;
        return [`${combat.enemy.name} güçlendi: hasar ${combat.enemy.damage}, can ${combat.enemy.hp}.`];
      }
    },

    autoDiscardCriticals: {
      afterEnemyAttack(combat, run, rule) {
        const criticals = combat.hand.filter((card) => card.isCritical);
        if (criticals.length === 0) {
          return [];
        }
        ErligHan.combat.discardCards(combat, criticals);
        const messages = [`${criticals.length} kritik kart otomatik atıldı.`];
        if (rule.hpLossPerCard > 0) {
          const loss = criticals.length * rule.hpLossPerCard;
          losePlayerHp(run, loss);
          messages.push(`Her kritik kart için ${rule.hpLossPerCard} can: toplam ${loss} can kaybettin.`);
        }
        return messages;
      }
    },

    hpLossOnCriticalAttack: {
      afterPlayerAttack(combat, run, ctx, rule) {
        if (!ctx.cards.some((card) => card.isCritical)) {
          return [];
        }
        losePlayerHp(run, rule.amount);
        return [`Peri: saldırında kritik kart vardı, ${rule.amount} can kaybettin.`];
      }
    },

    petrifyCards: {
      onCombatStart: (combat) => petrifyRandomCard(combat),
      afterPlayerAttack: (combat) => petrifyRandomCard(combat)
    },

    disableFirstSeal: {
      onCombatSetup(combat, run) {
        if (run.activeSeals.length === 0) {
          return ["Tulpar: kapatacak mühür yok."];
        }
        combat.disabledSealIndexes.push(0);
        return [`Tulpar: ${sealNameAt(run, 0)} mührü bu savaş boyunca devre dışı.`];
      }
    },

    disableRandomSealAfterEnemyAttack: {
      afterEnemyAttack: (combat, run) => disableRandomSeal(combat, run)
    },

    kerBalikPenalty: {
      afterEnemyAttack: (combat, run) => changeKerPenalty(combat, run),
      cardGivesNoPoints: (combat, card) => card.suitId === combat.ruleState.blockedSuitId
    }
  };

  function getHandler(combat, hookName) {
    const rule = combat.enemy.rule || { type: "none" };
    const handlers = RULES[rule.type] || RULES.none;
    return { fn: handlers[hookName], rule };
  }

  /** Mesaj döndüren kancaları çağırır; kanca yoksa boş dizi döner. */
  function runHook(combat, hookName, ...args) {
    const { fn, rule } = getHandler(combat, hookName);
    return fn ? fn(combat, ...args, rule) || [] : [];
  }

  function isFaceDownOnDraw(combat, card) {
    const { fn, rule } = getHandler(combat, "isFaceDownOnDraw");
    return fn ? Boolean(fn(combat, card, rule)) : false;
  }

  function cardGivesNoPoints(combat, card) {
    const { fn, rule } = getHandler(combat, "cardGivesNoPoints");
    return fn ? Boolean(fn(combat, card, rule)) : false;
  }

  function damageMultiplier(combat, run, ctx) {
    const { fn, rule } = getHandler(combat, "damageMultiplier");
    return fn ? fn(combat, run, ctx, rule) : 1;
  }

  function enemyAttackDamage(combat, baseDamage) {
    const { fn, rule } = getHandler(combat, "enemyAttackDamage");
    return fn ? fn(combat, baseDamage, rule) : baseDamage;
  }

  /** Savaş ekranında kural metninin altında gösterilen anlık durum. */
  function describeRuleState(combat, run) {
    const parts = [];
    if (combat.enemy.rule && combat.enemy.rule.type === "kerBalikPenalty") {
      const text = describeKerPenalty(combat, run);
      parts.push(text ? `Aktif ceza: ${text}` : "Aktif ceza: yok (ilk saldırısından sonra gelir).");
    } else if (combat.ruleState.blockedSuitId) {
      parts.push(`Bu savaşta puan eklemeyen takım: ${suitName(combat.ruleState.blockedSuitId)}.`);
    }
    if (run && combat.disabledSealIndexes.length > 0) {
      const names = combat.disabledSealIndexes.map((index) => sealNameAt(run, index));
      parts.push(`Kapalı mühür: ${names.join(", ")}.`);
    }
    return parts.join(" ");
  }

  ErligHan.enemyRules = {
    runHook,
    isFaceDownOnDraw,
    cardGivesNoPoints,
    damageMultiplier,
    enemyAttackDamage,
    describeRuleState
  };
})(window);
