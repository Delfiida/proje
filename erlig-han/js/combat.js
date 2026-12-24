/**
 * combat.js — Tekil savaş motoru: deste döngüsü, saldırı, kart atma, sayaç ve düşman saldırısı.
 *
 * Kurallar:
 * - Savaş başında 52 kart (seed'li) karıştırılır ve 8 kart çekilir (CONFIG.player).
 * - En fazla 5 kart seçilip saldırılır; savaş başına 3 atma hakkı vardır, bir atmada en fazla 5 kart.
 * - Kullanılan ve atılan kartlar deste bitene kadar tekrar çekilmez; deste bitince eldekiler hariç
 *   kalan kartlar karıştırılıp yeni deste yapılır.
 * - Her oyuncu saldırısı sayacı 1 azaltır; sayaç 0 olunca düşman saldırır ve sayaç yeniden başlar.
 * - Düşman özel kuralları enemyRules.js kancalarıyla uygulanır.
 *
 * Hasar (PROJE.md 4.4):
 *   hasar = yuvarla( (kombinasyon temel hasarı + skora giren kartların puanı + sabit mühür bonusları)
 *                    x (1 + mühür yüzde bonuslarının toplamı) x düşman kuralı çarpanı )
 *   Kritik vuruşta (şans yalnızca mühürlerden, CONFIG.crit) hasar 2 katı olur.
 * Mühür etkileri sealEffects.js kancalarıyla uygulanır.
 *
 * Kullanılmış kartlar (PROJE.md 4.1 ve 4.3):
 * - Saldırıda kullanılan veya atılan kart "kullanılmış" (isUsed) olur; bilgi yolculuk durumundaki
 *   `usedCardIds` listesinde tutulur, harita boyunca silinmez, yeni haritada sıfırlanır.
 * - Kullanılmış kart tekrar çekildiğinde kombinasyonda sayılır ama puanı hasara eklenmez.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  function applyUsedFlags(deck, usedCardIds) {
    const usedSet = new Set(usedCardIds);
    deck.forEach((card) => {
      card.isUsed = usedSet.has(card.id);
      card.isFaceDown = false;
      card.isPetrified = false;
    });
    return deck;
  }

  function markCardsUsed(combatState, cards) {
    cards.forEach((card) => {
      ErligHan.sealEffects.restoreCardFace(card); // Közgü kopyası / Uruk kritiği elden çıkınca kalkar
      card.isUsed = true;
      if (!combatState.usedCardIds.includes(card.id)) {
        combatState.usedCardIds.push(card.id);
      }
    });
    clearCrossesIfAllUsed(combatState);
  }

  let deckSizeCache = 0;

  /** 52 kartın hepsi çarpılı olunca bütün çarpılar silinir (arayüz kısa bir animasyonla gösterir). */
  function clearCrossesIfAllUsed(combatState) {
    if (!deckSizeCache) {
      deckSizeCache = ErligHan.cardData.createStandardDeck().length;
    }
    if (combatState.usedCardIds.length < deckSizeCache) {
      return false;
    }
    combatState.usedCardIds.length = 0;
    combatState.drawPile.concat(combatState.hand, combatState.discardPile).forEach((card) => {
      card.isUsed = false;
    });
    combatState.crossesCleared = (combatState.crossesCleared || 0) + 1;
    return true;
  }

  function isCardUsed(combatState, cardId) {
    return combatState.usedCardIds.includes(cardId);
  }

  function countCriticalCards(cards) {
    return cards.filter((card) => card.isCritical).length;
  }

  function addToHand(combatState, card, run) {
    combatState.drawCount += 1;
    card.isPetrified = false;
    card.isFaceDown = ErligHan.enemyRules.isFaceDownOnDraw(combatState, card);
    if (run) {
      ErligHan.sealEffects.onCardDrawn(run, combatState, card); // Yaruk
    }
    combatState.hand.push(card);
  }

  /** run verilirse çekilen kartlara mühür etkileri (Yaruk) uygulanır. */
  function drawCardsUpToLimit(combatState, run) {
    let reshuffled = false;

    while (combatState.hand.length < combatState.handSize) {
      if (combatState.drawPile.length === 0) {
        const handIds = new Set(combatState.hand.map((card) => card.id));
        const recyclable = combatState.discardPile.filter((card) => !handIds.has(card.id));
        if (recyclable.length === 0) {
          break;
        }
        combatState.drawPile = ErligHan.random.shuffle(recyclable);
        combatState.discardPile = [];
        reshuffled = true;
      }

      // Yağı / Çaşut: çekilecek kart mühürle yönlendirilebilir.
      const forcedIndex = ErligHan.sealEffects.chooseDrawIndex(combatState);
      const nextCard = forcedIndex >= 0 ? combatState.drawPile.splice(forcedIndex, 1)[0] : combatState.drawPile.pop();
      if (!nextCard) {
        break;
      }
      addToHand(combatState, nextCard, run);
    }

    return { reshuffled };
  }

  /**
   * @param {object} setup { entry, stats, floor, nodeLabel } — düşman kaydı ve formülle hesaplanan değerler
   * @param {object} run Yolculuk durumu (usedCardIds, activeSeals, comboCounts paylaşılır)
   */
  function createCombatSession(setup, run) {
    const { CONFIG, cardData, random, enemyRules, sealEffects } = ErligHan;
    const deck = applyUsedFlags(cardData.createStandardDeck(), run.usedCardIds);
    const { entry, stats } = setup;

    const combatState = {
      status: "ongoing", // "ongoing" | "won" | "lost"
      turn: 1,
      handSize: CONFIG.player.handSize,
      maxSelectedCards: CONFIG.player.maxSelectedCards,
      discardsRemaining: CONFIG.player.discardsPerCombat,
      drawPile: random.shuffle(deck),
      hand: [],
      discardPile: [],
      selectedCardIds: [],
      usedCardIds: run.usedCardIds,
      drawCount: 0,
      enemyAttackCount: 0,
      comboHistory: [],
      disabledSealIndexes: [],
      ruleState: {},
      sealState: sealEffects.createCombatSealState(run),
      enemy: {
        id: entry.id,
        name: entry.name,
        className: entry.className,
        mapNumber: entry.mapNumber,
        floor: setup.floor,
        rule: entry.rule,
        ruleText: entry.ruleText,
        goldReward: entry.goldReward,
        maxHp: stats.maxHp,
        hp: stats.maxHp,
        damage: stats.damage,
        attackCounter: stats.attackCounter,
        maxAttackCounter: stats.attackCounter,
        baseAttackCounter: stats.attackCounter,
        nodeLabel: setup.nodeLabel
      },
      lastActionMessage: "",
      enemyAttackedLastTurn: false,
      reward: null
    };

    // Önce mühür kapatan düşman kuralı (Tulpar), sonra mühürlerin savaş başı etkileri, sonra ilk el.
    const setupMessages = enemyRules.runHook(combatState, "onCombatSetup", run);
    const mods = sealEffects.combatSetup(run, combatState);
    combatState.handSize += mods.handSize;
    combatState.discardsRemaining += mods.discards;
    combatState.enemy.maxAttackCounter += mods.counter;
    combatState.enemy.attackCounter += mods.counter;

    drawCardsUpToLimit(combatState, run);
    const messages = enemyRules.runHook(combatState, "onCombatStart", run);
    combatState.lastActionMessage = ["Savaş başladı.", ...setupMessages, ...messages].join(" ");
    return combatState;
  }

  function getSelectedCards(combatState) {
    if (!combatState) {
      return [];
    }
    const selectedSet = new Set(combatState.selectedCardIds);
    return combatState.hand.filter((card) => selectedSet.has(card.id));
  }

  function toggleCardSelection(combatState, cardId) {
    if (!combatState || combatState.status !== "ongoing") {
      return { ok: false, reason: "Savaş sona erdiği için kart seçilemez." };
    }

    if (!combatState.hand.some((card) => card.id === cardId)) {
      return { ok: false, reason: "Kart elde bulunamadı." };
    }

    const currentIndex = combatState.selectedCardIds.indexOf(cardId);
    if (currentIndex !== -1) {
      combatState.selectedCardIds.splice(currentIndex, 1);
      return { ok: true, selected: false };
    }

    if (combatState.selectedCardIds.length >= combatState.maxSelectedCards) {
      return { ok: false, reason: `En fazla ${combatState.maxSelectedCards} kart seçebilirsin.` };
    }

    combatState.selectedCardIds.push(cardId);
    return { ok: true, selected: true };
  }

  function clearSelection(combatState) {
    if (combatState && combatState.status === "ongoing") {
      combatState.selectedCardIds = [];
    }
  }

  /**
   * Skora giren kartların puanı: kullanılmış kartlar ve düşman kuralının etkisiz kıldığı kartlar puan eklemez.
   */
  function cardScore(combatState, card) {
    const crossed = Boolean(card.isUsed);
    const blocked = !crossed && ErligHan.enemyRules.cardGivesNoPoints(combatState, card);
    return { id: card.id, points: crossed || blocked ? 0 : card.pointValue, crossed, blocked };
  }

  function sumScoringPoints(combatState, scoringCards) {
    return scoringCards.reduce((sum, card) => sum + cardScore(combatState, card).points, 0);
  }

  function emptyEvaluation(cards) {
    return {
      hasSelection: cards.length > 0,
      cardCount: cards.length,
      comboId: null,
      comboName: cards.length > 0 ? "Kombinasyon bulunamadı" : "Kart seçilmedi",
      baseDamage: 0,
      cardPoints: 0,
      sealFlat: 0,
      sealBonusPercent: 0,
      sealParts: [],
      critChance: 0,
      enemyMultiplier: 1,
      damage: 0,
      scoringCards: [],
      criticalCount: countCriticalCards(cards),
      usedCount: cards.filter((card) => card.isUsed).length,
      allCrossed: false,
      hasFaceDown: cards.some((card) => card.isFaceDown),
      hasPetrified: cards.some((card) => card.isPetrified)
    };
  }

  function evaluateSelectedAttack(combatState, run) {
    const selectedCards = getSelectedCards(combatState);
    const result = emptyEvaluation(selectedCards);
    if (selectedCards.length === 0) {
      return result;
    }

    const { comboConfig, enemyRules, sealEffects } = ErligHan;
    const matched = comboConfig.detectMatchingCombos(selectedCards, sealEffects.comboOptions(run, combatState));
    const winningCombo = comboConfig.resolvePriorityCombo(matched);
    if (!winningCombo) {
      return result;
    }

    // Çarpılı kart kuralı (24.12.2026 gece): çarpılı kart +0 ekler, temel hasarı silmez; mühürler her zamanki gibi.
    // Yalnızca Yalın'ın temel hasarı yoktur: seçilenlerin hepsi çarpılıysa Yalın 0 vurur, mühür bonusu eklenmez.
    const comboCards = winningCombo.scoringCards;
    if (comboCards.length === 0 || (winningCombo.id === "yalin" && comboCards.every((card) => card.isUsed))) {
      return Object.assign(result, {
        comboId: winningCombo.id,
        comboName: winningCombo.name,
        baseDamage: winningCombo.baseDamage,
        allCrossed: true,
        damage: 0,
        scoringCards: comboCards
      });
    }
    const scoringCards = comboCards.concat(
      sealEffects.extraScoringCards(run, combatState, selectedCards, comboCards));
    const cardPoints = sumScoringPoints(combatState, scoringCards);
    const bonus = sealEffects.attackBonus(run, combatState, {
      cards: selectedCards,
      comboId: winningCombo.id,
      matchedComboIds: matched.map((combo) => combo.id),
      scoringCards
    });
    const enemyMultiplier = enemyRules.damageMultiplier(combatState, run, {
      cards: selectedCards,
      comboId: winningCombo.id,
      comboCountsBefore: run.comboCounts
    });

    return Object.assign(result, {
      comboId: winningCombo.id,
      comboName: winningCombo.name,
      baseDamage: winningCombo.baseDamage,
      cardPoints,
      sealFlat: bonus.flat,
      sealBonusPercent: bonus.percent,
      sealParts: bonus.parts,
      critChance: bonus.critChance,
      enemyMultiplier,
      damage: Math.round((winningCombo.baseDamage + cardPoints + bonus.flat) * (1 + bonus.percent) * enemyMultiplier),
      scoringCards
    });
  }

  /**
   * Vuruş sayımı: savaş motorunun hasar hesabının adım adım dökümü (arayüz ayrıca hesaplamaz).
   * Hasar = (temel + kart puanları + sabit mühür) × (1 + yüzde mühür) × düşman çarpanı, tek yuvarlama; kritikte ×2.
   * Adımlar: temel hasar → her kart (çarpılı ya da düşman kuralının puanını sildiği kart +0) → sabit mühür →
   * yüzde mühür → düşman kuralı → kritik. Yüzde adımı yuvarlanmış ara değerdir; düşman adımı ya da (yoksa)
   * yüzde adımı formülün kendi sonucunu gösterir. Son değer her zaman verilen hasardır.
   * @returns {{ base:number, cards:Array<{id:string, points:number, crossed:boolean, blocked:boolean}>,
   *   extras:Array<{kind:string, label:string, value:number}>, final:number }}
   */
  function buildAttackTally(combatState, evaluation, dealt, isCrit) {
    const base = evaluation.baseDamage || 0;
    const cards = (evaluation.scoringCards || []).map((card) => {
      const score = cardScore(combatState, card);
      return evaluation.allCrossed ? Object.assign(score, { points: 0 }) : score;
    });
    const extras = [];
    let value = base + cards.reduce((sum, item) => sum + item.points, 0);
    const push = (kind, label, next) => {
      if (next !== value || kind === "enemy") {
        extras.push({ kind, label, value: next });
        value = next;
      }
    };
    if (!evaluation.allCrossed) {
      const subtotal = value + (evaluation.sealFlat || 0);
      if (evaluation.sealFlat) {
        push("seal", `${evaluation.sealFlat > 0 ? "+" : ""}${evaluation.sealFlat}`, subtotal);
      }
      const percent = evaluation.sealBonusPercent || 0;
      const multiplier = evaluation.enemyMultiplier === undefined ? 1 : evaluation.enemyMultiplier;
      if (percent) {
        // Düşman çarpanı yoksa bu adım formülün sonucudur (evaluation.damage).
        // Düşman çarpanı varsa ara değer yuvarlanmaz (ör. 60,75): ×0,5 adımı formülün tek yuvarlamasıyla
        // aynı sonuca çıkar ve ekranda yanlış toplanmış gibi görünmez.
        push("seal", `${percent > 0 ? "+" : "−"}%${Math.round(Math.abs(percent) * 100)}`,
          multiplier === 1 ? evaluation.damage : Math.round(subtotal * (1 + percent) * 100) / 100);
      }
      if (multiplier !== 1) {
        push("enemy", `×${String(Math.round(multiplier * 100) / 100).replace(".", ",")}`, evaluation.damage);
      }
    }
    if (isCrit) {
      push("crit", `Kritik ×${ErligHan.CONFIG.crit.damageMultiplier}`, dealt);
    }
    return { base, cards, extras, final: value };
  }

  /** Verilen kartları elden atılan yığınına taşır ve kullanılmış işaretler. */
  function discardCards(combatState, cards) {
    const ids = new Set(cards.map((card) => card.id));
    combatState.hand = combatState.hand.filter((card) => !ids.has(card.id));
    combatState.selectedCardIds = combatState.selectedCardIds.filter((id) => !ids.has(id));
    combatState.discardPile.push(...cards);
    markCardsUsed(combatState, cards);
  }

  function recordCombo(combatState, run, comboId) {
    combatState.comboHistory.push(comboId);
    run.comboCounts[comboId] = (run.comboCounts[comboId] || 0) + 1;
    run.lastComboId = comboId;
  }

  function finishIfDecided(combatState, run) {
    if (run.hp <= 0) {
      run.hp = 0;
      combatState.status = "lost";
    } else if (combatState.enemy.hp <= 0) {
      combatState.enemy.hp = 0;
      combatState.status = "won";
    }
    return combatState.status !== "ongoing";
  }

  function resolveEnemyAttack(combatState, run) {
    const { enemyRules, sealEffects } = ErligHan;
    const enemy = combatState.enemy;
    const reduced = sealEffects.enemyDamage(run, combatState, enemyRules.enemyAttackDamage(combatState, enemy.damage));
    const damage = reduced.damage;

    run.hp = Math.max(0, run.hp - damage);
    combatState.enemyAttackCount += 1;
    // Sayaç yeniden başlar (Tınış kapanmışsa gecikme de kalkar).
    enemy.maxAttackCounter = enemy.baseAttackCounter + sealEffects.enemyCounterDelay(run, combatState);
    enemy.attackCounter = enemy.maxAttackCounter;
    combatState.enemyAttackedLastTurn = true;

    const note = reduced.notes.length ? ` (${reduced.notes.join(", ")} azalttı)` : "";
    const messages = [`${enemy.name} saldırdı: ${damage} hasar${note}.`];
    messages.push(...enemyRules.runHook(combatState, "afterEnemyAttack", run));
    messages.push(...sealEffects.afterEnemyAttack(run, combatState));
    drawCardsUpToLimit(combatState, run);
    return messages;
  }

  function validateAttack(combatState) {
    if (!combatState || combatState.status !== "ongoing") {
      return "Savaş zaten sona erdi.";
    }
    const selected = getSelectedCards(combatState);
    if (selected.length === 0) {
      return "Saldırı yapmak için en az 1 kart seçmelisin.";
    }
    if (selected.length > combatState.maxSelectedCards) {
      return `En fazla ${combatState.maxSelectedCards} kartla saldırabilirsin.`;
    }
    if (selected.some((card) => card.isPetrified)) {
      return "Taşlaşmış kart saldırıda kullanılamaz (atılabilir).";
    }
    return null;
  }

  function executeAttack(combatState, run) {
    const error = validateAttack(combatState);
    if (error) {
      return { ok: false, reason: error };
    }

    const { enemyRules, sealEffects, random, CONFIG } = ErligHan;
    const selectedCards = getSelectedCards(combatState);
    const evaluation = evaluateSelectedAttack(combatState, run);
    // Kancalar kartların saldırı anındaki kimliğine bakar (Közgü kopyası elden çıkınca geri döner).
    const ctxCards = selectedCards.map((card) => Object.assign({}, card));
    const ctx = {
      cards: ctxCards,
      comboId: evaluation.comboId,
      comboCountsBefore: Object.assign({}, run.comboCounts)
    };
    // Kritik vuruş zarı yalnızca şans 0'dan büyükse atılır (seed'li rastgelelik akışı korunur).
    const isCrit = evaluation.critChance > 0 && random.chance(evaluation.critChance);
    const dealt = isCrit ? Math.round(evaluation.damage * CONFIG.crit.damageMultiplier) : evaluation.damage;
    // Sayım, kartlar çarpılanmadan önce motorun bu hesabından kurulur.
    const tally = buildAttackTally(combatState, evaluation, dealt, isCrit);

    combatState.enemy.hp = Math.max(0, combatState.enemy.hp - dealt);
    combatState.enemyAttackedLastTurn = false;
    recordCombo(combatState, run, evaluation.comboId);
    discardCards(combatState, selectedCards);
    const drawResult = drawCardsUpToLimit(combatState, run);

    const messages = [`${evaluation.comboName}: ${dealt} hasar verdin${isCrit ? " (kritik vuruş!)" : ""}.`];
    messages.push(...enemyRules.runHook(combatState, "afterPlayerAttack", run, ctx));
    messages.push(...sealEffects.afterPlayerAttack(run, combatState, ctx));

    if (!finishIfDecided(combatState, run)) {
      combatState.enemy.attackCounter -= 1;
      if (combatState.enemy.attackCounter <= 0) {
        messages.push(...resolveEnemyAttack(combatState, run));
      }
      finishIfDecided(combatState, run);
    }

    if (drawResult.reshuffled) {
      messages.push("Deste bitti; kalan kartlar yeniden karıştırıldı.");
    }
    if (combatState.status === "won") {
      messages.push(`${combatState.enemy.name} yenildi!`);
    }
    if (combatState.status === "lost") {
      messages.push("Canın tükendi.");
    }
    if (combatState.status === "ongoing") {
      combatState.turn += 1;
    }
    combatState.lastActionMessage = messages.join(" ");

    return { ok: true, outcome: combatState.status, damageDealt: dealt, isCrit, comboId: evaluation.comboId, tally };
  }

  function executeDiscard(combatState, run) {
    if (!combatState || combatState.status !== "ongoing") {
      return { ok: false, reason: "Savaş sona erdiği için kart atılamaz." };
    }
    const { sealEffects } = ErligHan;
    const extraRule = sealEffects.discardRule(run, combatState); // Kara Ant
    if (combatState.discardsRemaining <= 0 && !extraRule) {
      return { ok: false, reason: "Bu savaş için kart atma hakkın tükendi." };
    }
    const selected = getSelectedCards(combatState);
    if (selected.length === 0) {
      return { ok: false, reason: "Atmak için en az 1 kart seçmelisin." };
    }
    if (selected.length > combatState.maxSelectedCards) {
      return { ok: false, reason: `Tek seferde en fazla ${combatState.maxSelectedCards} kart atabilirsin.` };
    }

    const overLimit = combatState.discardsRemaining <= 0;
    const ctxCards = selected.map((card) => Object.assign({}, card));
    discardCards(combatState, selected);

    const messages = [];
    if (overLimit) {
      const loss = selected.length * extraRule.hpCostPerCard;
      run.hp = Math.max(0, run.hp - loss);
      messages.push(`${selected.length} kart atıldı. Kara Ant: sınırın üzerinde attığın her kart için ${extraRule.hpCostPerCard} can (toplam ${loss}).`);
    } else {
      combatState.discardsRemaining -= 1;
      messages.push(`${selected.length} kart atıldı. Kalan atma hakkı: ${combatState.discardsRemaining}.`);
    }
    messages.push(...ErligHan.enemyRules.runHook(combatState, "onDiscard", run, selected));
    messages.push(...sealEffects.onDiscard(run, combatState, ctxCards));
    const drawResult = drawCardsUpToLimit(combatState, run);
    if (drawResult.reshuffled) {
      messages.push("Deste bitti; kalan kartlar yeniden karıştırıldı.");
    }
    if (finishIfDecided(combatState, run) && combatState.status === "lost") {
      messages.push("Canın tükendi.");
    }
    combatState.lastActionMessage = messages.join(" ");

    return { ok: true, discardedCount: selected.length, outcome: combatState.status };
  }

  /** Atma düğmesi açık mı? (Kara Ant varken hak bitse de atılabilir.) */
  function canDiscard(combatState, run) {
    return combatState.status === "ongoing" &&
      (combatState.discardsRemaining > 0 || Boolean(ErligHan.sealEffects.discardRule(run, combatState)));
  }

  function verifyDeckIntegrity(combatState) {
    const allCards = [...combatState.drawPile, ...combatState.hand, ...combatState.discardPile];
    const seen = new Set();
    const duplicateIds = [];
    allCards.forEach((card) => {
      if (seen.has(card.id)) {
        duplicateIds.push(card.id);
      }
      seen.add(card.id);
    });
    return {
      valid: allCards.length === ErligHan.cardData.TOTAL_CARDS && duplicateIds.length === 0,
      totalCards: allCards.length,
      duplicateIds
    };
  }

  ErligHan.combat = {
    createCombatSession,
    getSelectedCards,
    isCardUsed,
    buildAttackTally,
    countCriticalCards,
    toggleCardSelection,
    clearSelection,
    evaluateSelectedAttack,
    executeAttack,
    executeDiscard,
    discardCards,
    drawCardsUpToLimit,
    verifyDeckIntegrity,
    canDiscard
  };
})(window);
