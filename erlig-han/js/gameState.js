/**
 * gameState.js — Uygulama ve yolculuk durumunu yöneten merkezi modül.
 *
 * Yolculuk akışı (PROJE.md 3):
 *   Harita (sistem düşmanı seçer; ayrımda oyuncu sembol seçer) → Savaş / Dükkân / Otağ → durak tamamlanır → sonraki kat
 *   → Harita patronu → sonraki harita (kullanılmış kartlar sıfırlanır) → Ker Balık → Oyun Sonu
 * Bu modül DOM kullanmaz; denge simülasyonu (tests/simulation.js) da aynı fonksiyonları çağırır.
 * Kayıt: persist() yolculuğu localStorage'a yazar, restoreSavedRun() sayfa açılınca geri yükler.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const UNLOCK_NOTES = {
    hikaye: "Başlangıçta açık",
    zor: "Hikâye modu tamamlanmalı ve 8 nadir mühür keşfedilmiş olmalı.",
    seytan: "Zor modu tamamlanmalı ve 16 nadir mühür keşfedilmiş olmalı."
  };

  const VALID_SCREENS = new Set([
    "main-menu", "difficulty", "map", "combat", "shop", "rest",
    "game-end"
  ]);

  const state = {
    currentScreen: "main-menu",
    activeRun: null,
    resumeScreen: null // Menüye dönülünce kaldığı ekran (logoya tıklayınca devam)
  };

  function getDifficultyConfig(difficultyId) {
    return ErligHan.CONFIG.difficulties[difficultyId] || null;
  }

  /** Haritanın zorluğu (Harita 1 Hikâye, 2 Zor, 3 Şeytan). */
  function difficultyForMap(mapNumber) {
    const list = Object.values(ErligHan.CONFIG.difficulties);
    return list.find((item) => item.map === mapNumber) || list[0];
  }

  function applyMapDifficulty(run) {
    const difficulty = difficultyForMap(run.mapNumber);
    run.difficultyId = difficulty.id;
    run.difficultyName = difficulty.name;
  }

  /** Harita açık mı? Harita 1 hep açıktır; sonrakiler önceki haritanın patronu yenilince açılır. */
  function isMapUnlocked(mapNumber) {
    return mapNumber >= 1 && mapNumber <= ErligHan.saveSystem.getUnlockedMaps();
  }

  /** İlk kez oynayan (yalnızca Harita 1 açık) doğrudan Harita 1'den başlar; harita seçimi gösterilmez. */
  function hasMapChoice() {
    return ErligHan.saveSystem.getUnlockedMaps() > 1;
  }


  function createFreshRun(runSeed) {
    const { CONFIG, mapSystem } = ErligHan;
    const run = {
      seed: runSeed,
      difficultyId: "hikaye",
      difficultyName: "Hikâye",
      hp: CONFIG.startHp,
      maxHp: CONFIG.startHp,
      gold: 0,
      mapNumber: 1,
      totalMaps: CONFIG.map.totalMaps,
      map: mapSystem.createMap(1, runSeed),
      currentNodeId: null,
      // Kullanılmış (çarpılı) kart kimlikleri: harita boyunca korunur, yeni haritada sıfırlanır (PROJE.md 4.1).
      usedCardIds: [],
      activeSeals: [],
      sealProgress: {},
      discoveredSealIds: [],
      comboCounts: {},
      lastComboId: null,
      combat: null,
      shopOffers: null,
      restHealed: null,
      mapJustUnlocked: false,
      isLost: false,
      isVictory: false,
      kutAchieved: false,
      enemiesDefeated: 0,
      crossResets: 0
    };
    applyMapDifficulty(run);
    return run;
  }

  /**
   * Bir haritayı başlatır. Harita 1: yeni yolculuk. Harita 2-3: o haritaya ilk girişte kaydedilen durumla
   * (mühür, akçe, can) başlar; kayıt yoksa (eski sürümden açılan harita) Harita 1'in başlangıç değerleriyle.
   */
  function startMap(mapNumber, seed) {
    const { random, mapSystem, saveSystem } = ErligHan;
    const target = Number(mapNumber) || 1;
    // Modül nesnesi üzerinden çağrılır: denge simülasyonu bütün haritaları açabilsin diye.
    if (!ErligHan.gameState.isMapUnlocked(target)) {
      return { ok: false, reason: "Bu harita henüz kilitli." };
    }
    const entry = target > 1 ? saveSystem.loadMapEntry(target) : null;
    if (entry) {
      state.activeRun = entry.run;
      random.setState(entry.random);
    } else {
      const runSeed = seed ? (Number(seed) >>> 0) || 1 : random.createSeed();
      random.setSeed(runSeed);
      const run = createFreshRun(runSeed);
      if (target > 1) {
        run.mapNumber = target;
        run.map = mapSystem.createMap(target, runSeed);
        applyMapDifficulty(run);
      }
      state.activeRun = run;
    }
    state.resumeScreen = null;
    state.currentScreen = "map";
    return { ok: true, run: state.activeRun };
  }

  /** Eski adla uyumluluk: zorluk kimliği haritaya çevrilir. */
  function startNewRun(difficultyId, seed) {
    const difficulty = getDifficultyConfig(difficultyId);
    return startMap(difficulty ? difficulty.map : 1, seed);
  }

  function getCurrentNode() {
    const run = state.activeRun;
    return run && run.currentNodeId ? ErligHan.mapSystem.findNode(run.map, run.currentNodeId) : null;
  }

  function startCombat(node) {
    const { enemyData, combat } = ErligHan;
    const run = state.activeRun;
    const entry = enemyData.getEnemyById(node.enemyId);
    const stats = enemyData.computeEnemyStats(entry, node.floor);
    run.combat = combat.createCombatSession({ entry, stats, floor: node.floor, nodeLabel: `Harita ${run.mapNumber} · Kat ${node.floor}` }, run);
    state.currentScreen = "combat";
  }

  /** Haritada bir düğüm seçilir: savaş, dükkân veya otağ başlar. */
  function selectNode(nodeId) {
    const run = state.activeRun;
    if (!hasActiveRun()) {
      return { ok: false, reason: "Aktif yolculuk bulunamadı." };
    }
    if (run.currentNodeId) {
      return { ok: false, reason: "Önce mevcut düğümü tamamlamalısın." };
    }
    const node = ErligHan.mapSystem.findNode(run.map, nodeId);
    if (!node) {
      return { ok: false, reason: "Harita noktası bulunamadı." };
    }
    if (node.status !== "available") {
      return { ok: false, reason: node.status === "locked" ? "Bu kat henüz açılmadı." : "Bu nokta artık seçilemez." };
    }

    run.currentNodeId = node.id;
    run.mapJustUnlocked = false;
    if (node.kind === "enemy") {
      startCombat(node);
    } else if (node.kind === "shop") {
      run.shopOffers = ErligHan.shopSystem.createShopOffers(run);
      run.shopRerolls = 0;
      run.shopPurchased = false;
      run.shopBought = [];
      state.currentScreen = "shop";
    } else {
      run.restHealed = null;
      state.currentScreen = "rest";
    }
    return { ok: true, node };
  }

  /**
   * Savaş kazanıldıysa akçe ödülünü verir (bir kez). Elitlerde CONFIG'deki ihtimalle akçe 2 katı (Orum ihtimali ikiye katlar).
   * Kaybedildiyse yolculuk biter.
   */
  function resolveCombatOutcome() {
    const { CONFIG, random } = ErligHan;
    const run = state.activeRun;
    const combatState = run && run.combat;
    if (!combatState) {
      return;
    }
    if (combatState.status === "lost") {
      run.isLost = true;
      return;
    }
    if (combatState.status !== "won" || combatState.reward) {
      return;
    }

    const { sealEffects } = ErligHan;
    const enemy = combatState.enemy;
    let gold = enemy.goldReward;
    let critical = false;
    if (enemy.className === ErligHan.enemyData.ENEMY_CLASSES.ELITE) {
      const chance = CONFIG.rewards.eliteCritChanceByMap[enemy.mapNumber] * sealEffects.eliteCritChanceMultiplier(run);
      critical = random.chance(chance);
      if (critical) {
        gold *= CONFIG.rewards.eliteCritMultiplier;
      }
    }
    run.gold += gold;
    run.enemiesDefeated += 1;
    // Savaş sonu mühür etkileri (Otama, Suk, Tegşürme, Kağan, Yanalama, Sevinç, Öç)
    const sealMessages = sealEffects.onCombatWon(run, combatState);
    combatState.reward = { gold, critical, sealMessages };
  }

  function completeCurrentNode() {
    const run = state.activeRun;
    ErligHan.mapSystem.completeNode(run.map, run.currentNodeId);
    run.currentNodeId = null;
    run.combat = null;
    run.shopOffers = null;
    run.shopRerolls = 0;
    run.shopPurchased = false;
    run.shopBought = [];
    run.restHealed = null;
  }

  /**
   * Yeni haritaya geçiş: kullanılmış kart bilgisi sıfırlanır (PROJE.md 4.1); mühür, akçe ve can taşınır.
   * Sıradaki harita kalıcı olarak açılır ve bu ilk girişin durumu kaydedilir (ölünce yeniden denemek için).
   */
  function advanceToNextMap() {
    const { saveSystem, random, mapSystem } = ErligHan;
    const run = state.activeRun;
    run.mapNumber += 1;
    run.map = mapSystem.createMap(run.mapNumber, run.seed);
    run.usedCardIds.length = 0;
    run.mapJustUnlocked = true;
    applyMapDifficulty(run);
    saveSystem.unlockMap(run.mapNumber);
    saveSystem.saveMapEntry(run.mapNumber, run, random.getState());
  }

  /**
   * Savaş sonrası "Devam": düğüm tamamlanır. Patron yenildiyse sıradaki harita açılır ve harita seçimine
   * dönülür (nextMap); son haritanın patronuysa oyun sonu.
   */
  function continueAfterCombat() {
    const run = state.activeRun;
    if (!run || !run.combat || run.combat.status !== "won") {
      return { ok: false };
    }
    completeCurrentNode();
    if (ErligHan.mapSystem.isMapComplete(run.map)) {
      const { saveSystem } = ErligHan;
      saveSystem.markDifficultyCompleted(run.difficultyId);
      if (run.mapNumber >= run.totalMaps) {
        // Kut: Harita 3'ün patronunu (Ker Balık) yenmek yeter; nadir mühür şartı yok (24.12.2026 gece)
        run.isVictory = true;
        run.kutAchieved = true;
        saveSystem.markKutAchieved();
        saveSystem.clearRun();
        state.currentScreen = "game-end";
        return { ok: true, victory: true };
      }
      advanceToNextMap();
      state.currentScreen = "difficulty";
      state.resumeScreen = "map";
      return { ok: true, victory: false, nextMap: run.mapNumber };
    }
    state.currentScreen = "map";
    return { ok: true, victory: false };
  }

  /**
   * Raf doluysa replaceIndex ile bırakılacak mühür seçilir (yoksa needsReplace döner).
   * Bir dükkân girişinde akçe yettiği sürece satılık mühürlerin hepsi tek tek alınabilir; dükkân alınca
   * kapanmaz, yalnızca "Vazgeç" / "Yola devam" ile çıkılır (PROJE.md 4.8, 24.12.2026 gece).
   * Satılan teklif `sold` olur (yeri boş kalır); aynı teklif ikinci kez alınamaz, akçe eksiye düşmez.
   */
  function buySeal(sealId, replaceIndex) {
    const run = state.activeRun;
    if (!run || !run.shopOffers || state.currentScreen !== "shop") {
      return { ok: false, reason: "Dükkân açık değil." };
    }
    const result = ErligHan.shopSystem.buySeal(run, run.shopOffers, sealId, replaceIndex);
    if (result.ok) {
      run.shopPurchased = true;
      run.shopBought = (Array.isArray(run.shopBought) ? run.shopBought : []).concat(result.seal.id);
    }
    return result;
  }

  /** Dükkânda "Yenile": 3 teklif değişir. */
  function rerollShop() {
    const run = state.activeRun;
    if (!run || !run.shopOffers || state.currentScreen !== "shop") {
      return { ok: false, reason: "Dükkân açık değil." };
    }
    return ErligHan.shopSystem.rerollOffers(run);
  }

  function restAtCamp() {
    const run = state.activeRun;
    if (!run || state.currentScreen !== "rest" || run.restHealed !== null) {
      return { ok: false };
    }
    run.restHealed = ErligHan.shopSystem.rest(run);
    return { ok: true, healed: run.restHealed };
  }

  function leaveServiceNode() {
    const run = state.activeRun;
    if (!run || !run.currentNodeId) {
      return false;
    }
    completeCurrentNode();
    state.currentScreen = "map";
    return true;
  }

  function clearRun() {
    state.activeRun = null;
    state.resumeScreen = null;
    ErligHan.saveSystem.clearRun();
  }

  const RUN_SCREENS = new Set(["map", "combat", "shop", "rest"]);

  /** Yolculuğu kaydeder (her işlemden sonra çağrılır). Biten yolculuğun kaydı silinir. */
  function persist() {
    const run = state.activeRun;
    if (!run) {
      return;
    }
    const screen = RUN_SCREENS.has(state.currentScreen) ? state.currentScreen : (state.resumeScreen || "map");
    ErligHan.saveSystem.saveRun(run, screen, ErligHan.random.getState());
  }

  /** Sayfa açılınca kayıtlı yolculuğu yükler. Başarılıysa true. */
  function restoreSavedRun() {
    const { saveSystem, random } = ErligHan;
    const saved = saveSystem.loadRun();
    if (!saved) {
      return false;
    }
    state.activeRun = saved.run;
    applyMapDifficulty(saved.run); // Eski kayıt (zorluk sürümü): zorluk artık haritadan gelir
    state.resumeScreen = RUN_SCREENS.has(saved.screen) ? saved.screen : "map";
    random.setState(saved.random);
    return true;
  }

  /** Ayarlar → Kaydı sil (onaydan sonra). */
  function deleteAllSaves() {
    state.activeRun = null;
    state.resumeScreen = null;
    ErligHan.saveSystem.clearAll();
  }

  function setScreen(screenId) {
    if (!VALID_SCREENS.has(screenId)) {
      return false;
    }
    state.currentScreen = screenId;
    return true;
  }

  function hasActiveRun() {
    const run = state.activeRun;
    return Boolean(run && !run.isLost && !run.isVictory && run.hp > 0);
  }

  ErligHan.gameState = {
    UNLOCK_NOTES,
    state,
    getDifficultyConfig,
    difficultyForMap,
    isMapUnlocked,
    hasMapChoice,
    startMap,
    startNewRun,
    getCurrentNode,
    selectNode,
    resolveCombatOutcome,
    continueAfterCombat,
    advanceToNextMap,
    buySeal,
    rerollShop,
    restAtCamp,
    leaveServiceNode,
    clearRun,
    persist,
    restoreSavedRun,
    deleteAllSaves,
    setScreen,
    hasActiveRun
  };
})(window);
