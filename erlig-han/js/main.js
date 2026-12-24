/**
 * main.js — Uygulama giriş noktası ve kullanıcı etkileşim yönlendiricisi.
 *
 * Bütün tıklamalar data-action değerine göre tek yerden yönlendirilir.
 * Oyun kuralı hesaplamaz: gameState/combat fonksiyonlarını çağırır, sonra ekranı yeniden çizer.
 * Çift tıklama koruması: her işlem önce oyun durumunu kontrol eder (ör. biten savaşta saldırı,
 * satılmış mührü tekrar alma, tamamlanmış düğümden tekrar devam etme reddedilir).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  /** URL'de ?seed=123 varsa yeni yolculuk bu seed ile başlar (aynı seed = aynı oyun). */
  function getSeedFromUrl() {
    try {
      const value = new URLSearchParams(global.location.search).get("seed");
      return value ? Number(value) : null;
    } catch (error) {
      return null;
    }
  }

  function renderScreen(screenId, options) {
    const { gameState, ui } = ErligHan;
    const run = gameState.state.activeRun;
    switch (screenId) {
      case "main-menu":
        ui.renderMainMenu(gameState.hasActiveRun());
        break;
      case "map":
        ui.renderMap(run, Boolean(options && options.holdLeg));
        break;
      case "combat":
        ui.renderCombat(run);
        break;
      case "shop":
        ui.renderShop(run);
        break;
      case "rest":
        ui.renderRest(run);
        break;
      case "game-end":
        ui.renderGameEnd(run);
        break;
      case "difficulty":
        ui.renderDifficulty();
        break;
      default:
        break;
    }
  }

  /** Öğretici ipuçlarını günceller (yalnızca Harita 1). */
  function updateTutorial() {
    const { gameState, tutorial, ui } = ErligHan;
    tutorial.observe(gameState.state.activeRun, gameState.state.currentScreen);
    ui.renderTutorialHint();
  }

  /** Ekran değiştirir: çizer, gösterir, odaklar. options.holdLeg: haritada yürüyüş sonra canlandırılır. */
  function navigateTo(screenId, options) {
    const { gameState, ui } = ErligHan;
    if (!gameState.setScreen(screenId)) {
      return;
    }
    if (screenId !== "shop") {
      ErligHan.mapView.resetCamera(); // dükkândan başka bir ekrana geçilince kamera yerindedir
    }
    renderScreen(screenId, options);
    ui.showScreen(screenId);
    updateTutorial();
    gameState.persist();
  }

  /** Aynı ekranda kalarak yeniden çizer (odak kaymaz). */
  function refresh() {
    renderScreen(ErligHan.gameState.state.currentScreen);
    updateTutorial();
    ErligHan.gameState.persist();
  }

  /* ------------------------------------------------------------------
   * Animasyonlu geçişler. Oyun durumu her zaman ÖNCE değişir ve kaydedilir,
   * animasyon SONRA oynar: sayfa animasyon sırasında yenilense de oyun bozulmaz.
   * Animasyon sürerken motion.runLocked kilidi oyun işlemlerini engeller.
   * ------------------------------------------------------------------ */
  const TABLE_VIDEO = "videolar/masaya-egilme.mp4";
  const VICTORY_VIDEO = "videolar/bitis-ekrani.mp4";
  const DEFEAT_VIDEO = "videolar/yenilgi.mp4";
  const SHOP_LINGER_MS = 1600; // Dükkândan sonra mühürler kilimde bu kadar görünür; kamera çekilir (0,8 sn), yürüyüş sürer

  // Kilit açıkken bile çalışan işlemler (atlama, açıklama kutusu, pencere kapatma, ses).
  const ALWAYS_ALLOWED = new Set([
    "intro-tap", "skip-intro", "skip-cutscene", "toggle-seal-info", "toggle-enemy-info", "close-dialog",
    "toggle-music", "advance-hint", "open-book", "toggle-animations", "book-goto", "book-ask", "toggle-lang"
  ]);

  // Kitap: masa resminin göründüğü ekranlarda (harita, dükkân, otağ, savaş) tıklanır.
  const BOOK_SCREENS = new Set(["map", "shop", "rest", "combat"]);
  let bookQueued = false;

  /**
   * Kitabı açar. Açıkken oyun olduğu yerde bekler (pencere kapatılınca aynı ekrana, aynı duruma dönülür;
   * oyun durumu değişmez). Kart dağıtma, saldırı ya da yürüyüş sürerken tıklanırsa animasyon biter bitmez açılır.
   */
  function openBook() {
    const { ui, motion, gameState } = ErligHan;
    if (!BOOK_SCREENS.has(gameState.state.currentScreen) || ui.isCutsceneActive()) {
      return;
    }
    if (motion.isBusy()) {
      if (!bookQueued) {
        bookQueued = true;
        motion.whenIdle().then(() => {
          bookQueued = false;
          openBook();
        });
      }
      return;
    }
    const show = () => {
      ui.openDialog("book-dialog");
      ErligHan.bookView.open();
    };
    // Kitap kısa süre kor gibi parlar, sonra açılır (telefonda dokunuşta da görünür)
    if (motion.prefersReducedMotion()) {
      show();
      return;
    }
    document.body.classList.add("book-glow");
    global.setTimeout(() => {
      show();
      global.setTimeout(() => document.body.classList.remove("book-glow"), 200);
    }, 320);
  }


  /** Harita kâğıdı masaya gelir (yeni harita: katlı fırlatma; dönüş: kısa düşüş), sonra yürüyüş. */
  async function showMapAnimated(returning, afterShow) {
    const { ui, mapView } = ErligHan;
    const run = ErligHan.gameState.state.activeRun;
    navigateTo("map", { holdLeg: true });
    if (afterShow) {
      afterShow();
    }
    mapView.resetSheet();
    await mapView.tossIn(returning && !run.mapJustUnlocked);
    await mapView.walkLeg();
    ui.renderTutorialHint();
  }

  /** Savaş başlangıcı: düşman kartı masaya düşer, sonra kartlar desteden tek tek dağıtılır. */
  async function showCombatAnimated() {
    const { combatFx } = ErligHan;
    navigateTo("combat");
    const panel = document.getElementById("combat-result-panel");
    const holdResult = panel && !panel.hidden;
    await combatFx.enemyDrop();
    const run = ErligHan.gameState.state.activeRun;
    if (run && run.combat) {
      ErligHan.ui.pulseSeals(ErligHan.ui.findActedSeals(run, run.combat.lastActionMessage, []));
    }
    await combatFx.dealWholeHand();
    if (holdResult) {
      await combatFx.revealResult();
    }
  }

  /* ------------------------------ Kilim ve dükkân ------------------------------ */
  function kilimStones(which) {
    const selector = which === "shop" ? "#shop-offers .kilim-offer" : "#kilim-rack .seal-stone";
    return Array.from(document.querySelectorAll(selector));
  }

  /**
   * Taşlar kilimin üzerinde yuvarlanır. "out": sağa yuvarlanıp gider; "in": sağdan yuvarlanıp gelir ve
   * hepsi birden durur. Yalnızca taşın yüzü döner; ad ve fiyat taş durduktan sonra belirir.
   */
  function rollStones(elements, direction) {
    const { motion } = ErligHan;
    const count = elements.length;
    return Promise.all(elements.map((element, index) => {
      const face = element.querySelector(".seal-stone-face") || element;
      const labels = Array.from(element.querySelectorAll(".seal-stone-name, .btn-price"));
      const distance = 240 + (count - 1 - index) * 70; // uzaktakiler daha çok yol alır, hepsi aynı anda durur
      if (direction === "out") {
        labels.forEach((label) => motion.animate(label, [{ opacity: 1 }, { opacity: 0 }],
          { duration: 160, fill: "forwards" }));
        return Promise.all([
          motion.animate(element, [
            { transform: "translateX(0)", opacity: 1 },
            { transform: `translateX(${distance}%)`, opacity: 0 }
          ], { duration: 560, delay: 60 * index, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }),
          motion.animate(face, [{ transform: "rotate(0deg)" }, { transform: `rotate(${distance * 2}deg)` }],
            { duration: 560, delay: 60 * index, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" })
        ]);
      }
      const rolling = Promise.all([
        motion.animate(element, [
          { transform: `translateX(${distance}%)`, opacity: 0 },
          { transform: "translateX(-5%)", opacity: 1, offset: 0.86 },
          { transform: "translateX(0)", opacity: 1 }
        ], { duration: 760, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }),
        motion.animate(face, [
          { transform: `rotate(${distance * 2}deg)` },
          { transform: "rotate(-10deg)", offset: 0.86 },
          { transform: "rotate(0deg)" }
        ], { duration: 760, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" })
      ]);
      labels.forEach((label) => motion.animate(label, [{ opacity: 0 }, { opacity: 1 }],
        { duration: 240, delay: 700, fill: "backwards" }));
      return rolling;
    })).then(() => motion.wait(direction === "in" ? motion.dur(260) : 0));
  }

  /**
   * Dükkân durağı: harita masada kalır. Kilimdeki mühürler yuvarlanıp gider, satılık 3 mühür gelir.
   * fromMap = false: kayıttan dönüş (kâğıt masaya fırlatılır, sonra teklifler gelir).
   */
  async function showShopAnimated(fromMap) {
    const { ui, mapView, gameState } = ErligHan;
    const run = gameState.state.activeRun;
    const shop = document.getElementById("kilim-shop");
    if (fromMap) {
      mapView.setSymbolsReady(false);
      await rollStones(kilimStones("rack"), "out");
      document.body.dataset.screen = "shop";
      shop.style.visibility = "hidden";
      ui.renderKilim(run, "shop");
      updateTutorial();
      gameState.persist();
    } else {
      navigateTo("shop");
      mapView.resetSheet();
      shop.style.visibility = "hidden";
      await mapView.tossIn(false);
    }
    // Kamera kilime yaklaşır (~0,8 sn); satılık mühürler yakınlaşma bitince yuvarlanarak gelir.
    await mapView.zoomToShop(false);
    shop.style.visibility = "";
    await rollStones(kilimStones("shop"), "in");
  }

  /**
   * Dükkânda mühür alma (24.12.2026 gece): dükkân kapanmaz, kamera yakında kalır. Durum önce değişip kaydedilir;
   * alınan taş kalkıp söner, yeri boş çukur olur, akçe ve boş yuva sayısı hemen güncellenir.
   * Raf doluysa "birini bırak" penceresi açılır, seçimden sonra dükkâna dönülür.
   * Kilit (runLocked) sayesinde hızlı çift tıklamada aynı mühür iki kez alınmaz.
   */
  function buyInShop(sealId, replaceIndex) {
    const { gameState, motion, ui } = ErligHan;
    return motion.runLocked(async () => {
      ui.clearFeedbackBanners();
      const run = gameState.state.activeRun;
      const offerEl = kilimStones("shop").find((item) => {
        const stone = item.querySelector(".seal-stone");
        return stone && stone.dataset.sealId === sealId;
      });
      const result = gameState.buySeal(sealId, replaceIndex);
      if (result.needsReplace) {
        ui.renderReplaceDialog(run, sealId);
        ui.openDialog("replace-dialog");
        return;
      }
      if (!result.ok) {
        ui.showFeedback("map", result.reason);
        return;
      }
      ui.closeDialog("replace-dialog");
      gameState.persist();
      renderHud();
      if (offerEl) {
        await motion.animate(offerEl, [
          { transform: "translateY(0) scale(1)", opacity: 1 },
          { transform: "translateY(-30%) scale(1.15)", opacity: 1, offset: 0.4 },
          { transform: "translateY(-80%) scale(0.6)", opacity: 0 }
        ], { duration: 520, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" });
      }
      // Üstte bildirim gösterilmez (Erlig Han'ın konuşma çubuğuyla binmesin): taşın kalkışı, akçe ve
      // "Boş yuva" sayısı hemen değişir; ekran okuyucu yeni sayıyı okur (aria-live).
      ui.renderKilim(run, "shop");
    });
  }

  /**
   * Dükkândan çıkış ("Vazgeç" ya da "Yola devam"): durum önce değişip kaydedilir; satılıklar yuvarlanıp gider,
   * oyuncunun mühürleri (yeni alınanlar parlayarak) geri gelir, birkaç saniye görünür, kamera geri çekilir,
   * sonra yürüyüş kendiliğinden sürer.
   */
  function finishShop() {
    const { gameState, motion, ui, mapView } = ErligHan;
    return motion.runLocked(async () => {
      ui.clearFeedbackBanners();
      const run = gameState.state.activeRun;
      if (!run || gameState.state.currentScreen !== "shop") {
        return;
      }
      const bought = Array.isArray(run.shopBought) ? run.shopBought.slice() : [];
      ui.closeDialog("replace-dialog");
      gameState.leaveServiceNode();
      gameState.persist();
      await rollStones(kilimStones("shop"), "out");
      // Taşlar yuvarlanıp gittikten sonra raf yeniden kurulur (eski çıkış animasyonları taşlarda kalmasın).
      document.getElementById("kilim-rack").dataset.signature = "";
      ui.renderKilim(run, "rack");
      const stones = kilimStones("rack");
      stones.filter((stone) => bought.includes(stone.dataset.sealId)).forEach((stone) => stone.classList.add("is-new"));
      await rollStones(stones, "in");
      await motion.wait(motion.dur(SHOP_LINGER_MS));
      // Mühürler kilime döndü: kamera aynı yumuşaklıkla eski yerine çekilir, sonra yürüyüş sürer.
      await mapView.zoomBackFromShop();
      navigateTo("map", { holdLeg: true });
      await mapView.walkLeg();
      ui.renderTutorialHint();
    });
  }

  /** Dükkân "Yenile": durum önce değişip kaydedilir; eski teklifler yuvarlanıp gider, yenileri gelir. */
  function animatedReroll() {
    const { gameState, motion, ui } = ErligHan;
    return motion.runLocked(async () => {
      ui.clearFeedbackBanners();
      const result = gameState.rerollShop();
      if (!result.ok) {
        ui.showFeedback("map", result.reason);
        return;
      }
      gameState.persist();
      await rollStones(kilimStones("shop"), "out");
      ui.renderKilim(gameState.state.activeRun, "shop");
      ErligHan.mapView.setSymbolsReady(false);
      renderHud();
      await rollStones(kilimStones("shop"), "in");
    });
  }

  /** Akçe değişince üst bilgi çubuğu güncellenir (harita yeniden çizilmeden). */
  function renderHud() {
    const run = ErligHan.gameState.state.activeRun;
    const gold = document.getElementById("kilim-gold-value");
    if (run && gold) {
      gold.textContent = String(run.gold);
    }
  }

  /**
   * Otağ: videolar/otag.mp4 oynar; can çubuğu ekranda sabit durur ve eller kâseyi kaldırınca dolar.
   * Can önce yenilenip kaydedilir (sayfa yenilense de iki kez yenilenmez). Sonra haritaya dönülür.
   */
  async function showRestAnimated() {
    const { gameState, ui } = ErligHan;
    const run = gameState.state.activeRun;
    const hpBefore = run.hp;
    gameState.restAtCamp();
    navigateTo("rest");
    await ui.playRestScene(hpBefore, run.hp, run.maxHp);
    gameState.leaveServiceNode();
    gameState.persist();
    await showMapAnimated(true, () => ui.resetRestScene());
  }

  /**
   * Ölüm: kısa kararma, yenilgi videosu (videoya tıklayınca geçilir). Video kararınca oyun ilk açılmış gibi
   * logolu ana ekrana dönülür. Yarım yolculuk silinir; koleksiyon, açılan zorluklar ve ayarlar kalır.
   */
  async function playDeath() {
    const { gameState, motion, ui, tutorial } = ErligHan;
    const fade = document.getElementById("death-fade");
    tutorial.clearQueue();
    gameState.clearRun();
    if (fade) {
      fade.classList.add("is-on");
    }
    await motion.wait(motion.dur(700));
    await ui.playCutscene(DEFEAT_VIDEO, false);
    // Video kararınca siyah ekran beklenmez: logolu ana ekran hemen gelir (kararma katmanı geçişsiz kalkar).
    if (fade) {
      fade.classList.add("is-instant");
      fade.classList.remove("is-on");
    }
    navigateTo("main-menu");
    ui.hideCutscene();
    ui.renderTutorialHint();
    if (fade) {
      void fade.offsetWidth;
      fade.classList.remove("is-instant");
    }
  }

  /** Masaya eğilme videosu oynar; son karesi masa resmidir. Video yoksa masa yumuşakça belirir. */
  async function leanToTable() {
    const { ui, motion } = ErligHan;
    const played = await ui.playCutscene(TABLE_VIDEO, false);
    return { played, fallback: () => motion.animate(document.querySelector(".combat-backdrop"),
      [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" }) };
  }

  /** Logo / yeni yolculuk: masaya eğilinir, sonra hedef ekran animasyonla açılır. */
  function enterTable(target) {
    const { motion, ui } = ErligHan;
    return motion.runLocked(async () => {
      const lean = await leanToTable();
      const screen = target || "map";
      if (screen === "map") {
        const opening = showMapAnimated(false);
        ui.hideCutscene();
        if (!lean.played) {
          lean.fallback();
        }
        await opening;
      } else {
        // Sayfa yenilenmeden önceki durak: savaş, dükkân ya da otağ (otağda can henüz yenilenmediyse yenilenir).
        const shows = { combat: showCombatAnimated, shop: () => showShopAnimated(false), rest: showRestAnimated };
        const opening = (shows[screen] || (() => navigateTo(screen)))();
        ui.hideCutscene();
        await opening;
        if (!lean.played) {
          await lean.fallback();
        }
      }
    });
  }

  /** Haritayı başlatır (Harita 1: yeni yolculuk; Harita 2-3: o haritaya ilk girişteki durumla). */
  function startRun(mapNumber) {
    const { gameState, ui, tutorial } = ErligHan;
    tutorial.clearQueue();
    const result = gameState.startMap(mapNumber, mapNumber === 1 ? getSeedFromUrl() : null);
    if (!result.ok) {
      ui.showFeedback("menu", result.reason);
      return;
    }
    gameState.persist();
    enterTable("map");
  }

  /** Logoya tıklama: aktif yolculuk varsa devam, yoksa yeni yolculuk. */
  function handleLogoStart() {
    const { gameState } = ErligHan;
    if (gameState.hasActiveRun()) {
      enterTable(gameState.state.resumeScreen || "map");
    } else if (gameState.hasMapChoice()) {
      navigateTo("difficulty");
    } else {
      startRun(1);
    }
  }

  /** Harita seçimi: açılan haritaya tıklanır. Süren yolculuk o haritadaysa kaldığı yerden devam eder. */
  function handleSelectMap(mapNumber) {
    const { gameState } = ErligHan;
    if (!gameState.isMapUnlocked(mapNumber)) {
      return;
    }
    const run = gameState.state.activeRun;
    if (gameState.hasActiveRun() && run.mapNumber === mapNumber) {
      gameState.persist();
      enterTable(gameState.state.resumeScreen || "map");
      return;
    }
    gameState.clearRun();
    startRun(mapNumber);
  }

  let difficultyReturn = null;

  /** Harita seçim ekranından gelinen ekrana döner (bilinmiyorsa ana menüye). */
  function closeDifficulty() {
    const { gameState } = ErligHan;
    if (gameState.state.currentScreen !== "difficulty") {
      return;
    }
    const back = difficultyReturn && difficultyReturn !== "difficulty" ? difficultyReturn : "main-menu";
    difficultyReturn = null;
    navigateTo(back);
  }

  function handleBackToMenu() {
    const { gameState, tutorial, ui } = ErligHan;
    const run = gameState.state.activeRun;
    if (run && (run.isLost || run.isVictory)) {
      gameState.clearRun();
      tutorial.clearQueue();
    } else if (run) {
      gameState.state.resumeScreen = gameState.state.currentScreen;
    }
    ui.hideCutscene();
    navigateTo("main-menu");
  }

  /** Haritada sembol seçimi: ayrımdaysa o yola yürünür, kâğıt kalkar, durak açılır. */
  function handleSelectNode(nodeId) {
    const { gameState, ui, motion, mapView } = ErligHan;
    return motion.runLocked(async () => {
      ui.clearFeedbackBanners();
      const run = gameState.state.activeRun;
      const node = run ? ErligHan.mapSystem.findNode(run.map, nodeId) : null;
      if (!node || node.status !== "available" || run.currentNodeId) {
        const result = gameState.selectNode(nodeId);
        ui.showFeedback("map", result.reason || "Bu sembol seçilemez.");
        return;
      }
      await mapView.walkToNode(nodeId);
      const result = gameState.selectNode(nodeId);
      if (!result.ok) {
        mapView.setSymbolsReady(true);
        ui.showFeedback("map", result.reason);
        return;
      }
      gameState.persist();
      const screen = gameState.state.currentScreen;
      if (screen === "shop") {
        // Dükkân ayrı ekran değildir: harita masada kalır, mühürler kilimde değişir.
        await showShopAnimated(true);
        return;
      }
      await mapView.liftOff();
      if (screen === "combat") {
        await showCombatAnimated();
      } else {
        await showRestAnimated();
      }
    });
  }

  /** Durak bitti: kâğıt masaya geri gelir, yürüyüş kaldığı yerden sürer. Zaferde bitiş videosu. */
  function returnToMapAfter(actionFn) {
    const { gameState, motion, ui, tutorial } = ErligHan;
    return motion.runLocked(async () => {
      const result = actionFn();
      if (!result || !result.ok) {
        return;
      }
      tutorial.clearQueue();
      if (result.victory) {
        gameState.persist();
        await ui.playCutscene(VICTORY_VIDEO, true);
        navigateTo("game-end");
        return;
      }
      if (result.nextMap) {
        // Patron yenildi: harita seçimine dönülür, sıradaki harita kısa bir animasyonla açılır.
        gameState.persist();
        await ErligHan.mapView.liftOff();
        navigateTo("difficulty");
        await ui.playMapUnlock(result.nextMap);
        return;
      }
      await showMapAnimated(true);
    });
  }

  /* ------------------------------- Savaş ------------------------------- */
  function holdResultPanel() {
    const panel = document.getElementById("combat-result-panel");
    const wasShown = panel && !panel.hidden;
    if (wasShown) {
      panel.hidden = true;
    }
    return () => {
      if (wasShown) {
        panel.hidden = false;
        return ErligHan.combatFx.revealResult();
      }
      return Promise.resolve();
    };
  }

  /** Saldırı: kartlar düşmana atılır, hasar uçar, can çubuğu akar; düşman saldırırsa hamlesi oynar. */
  function animatedAttack() {
    const { gameState, combat, combatFx, motion, ui } = ErligHan;
    return motion.runLocked(async () => {
      const run = gameState.state.activeRun;
      const combatState = run.combat;
      // Kısa ekranda düşman kartı görünmüyorsa önce ona kayılır; sonunda eski yere dönülür.
      const scrollBack = combatState.selectedCardIds.length > 0 ? await combatFx.bringEnemyIntoView() : () => null;
      const thrown = combatFx.captureSelected();
      const before = combatFx.captureHand();
      const enemyHpBefore = combatState.enemy.hp;
      const playerHpBefore = run.hp;
      const enemyAttacksBefore = combatState.enemyAttackCount;
      const evaluation = combat.evaluateSelectedAttack(combatState, run);
      const sealParts = evaluation.sealParts || [];

      ui.clearFeedbackBanners();
      const result = combat.executeAttack(combatState, run);
      if (!result.ok) {
        refresh();
        ui.showFeedback("combat", result.reason);
        return;
      }
      gameState.resolveCombatOutcome();
      // Durum önce kaydedilir; sayım eski el üzerinde oynar, ekran sayımdan sonra yenilenir.
      gameState.persist();
      // Sayım adımları savaş motorunun kendi hesabından gelir (result.tally); arayüz yeniden hesaplamaz.
      await combatFx.countAttack(result.tally, thrown, evaluation.comboName);
      refresh();
      combatFx.clearTally();
      const releaseResult = holdResultPanel();
      // Vurulan kartlar elden çıktı: gizlenen kopyalar uçarken yeni kartlar desteden gelir.
      const handMoves = combatFx.flipHand(before, true);
      const enemy = combatState.enemy;
      const hpAfterHit = Math.max(0, enemyHpBefore - result.damageDealt);
      const acted = ui.findActedSeals(run, combatState.lastActionMessage, sealParts);
      setTimeout(() => ui.pulseSeals(acted), motion.dur(520));
      await combatFx.playerAttack({
        thrown, damage: result.damageDealt, isCrit: result.isCrit,
        hpBefore: enemyHpBefore, hpAfter: hpAfterHit, maxHp: enemy.maxHp
      });
      const lost = Math.max(0, playerHpBefore - run.hp);
      if (combatState.enemyAttackCount > enemyAttacksBefore) {
        await combatFx.enemyAttack(lost, run.maxHp, run.hp);
      } else if (lost > 0) {
        await combatFx.playerLoses(lost, run.maxHp, run.hp);
      }
      if (combatState.status === "won") {
        await combatFx.enemyDeath();
      }
      await handMoves;
      if (run.isLost) {
        await playDeath();
        return;
      }
      await releaseResult();
      if (combatState.status === "ongoing") {
        await scrollBack();
      }
    });
  }

  /** Kart atma: kartlar desteye uçar, yenileri dağıtılır. */
  function animatedDiscard() {
    const { gameState, combat, combatFx, motion, ui } = ErligHan;
    return motion.runLocked(async () => {
      const run = gameState.state.activeRun;
      const thrown = combatFx.captureSelected();
      const before = combatFx.captureHand();
      const playerHpBefore = run.hp;
      ui.clearFeedbackBanners();
      const result = combat.executeDiscard(run.combat, run);
      gameState.resolveCombatOutcome();
      refresh();
      if (!result.ok) {
        ui.showFeedback("combat", result.reason);
        return;
      }
      const releaseResult = holdResultPanel();
      ui.pulseSeals(ui.findActedSeals(run, run.combat.lastActionMessage, []));
      await Promise.all([combatFx.discardToPile(thrown), combatFx.flipHand(before, true)]);
      const lost = Math.max(0, playerHpBefore - run.hp);
      if (lost > 0) {
        await combatFx.playerLoses(lost, run.maxHp, run.hp);
      }
      if (run.isLost) {
        await playDeath();
        return;
      }
      await releaseResult();
    });
  }

  /** Kart seçimi / seçimi temizleme / sıralama: kartlar yeni yerlerine kayar. */
  function rerenderHandSmoothly(change) {
    const { combatFx } = ErligHan;
    const before = combatFx.captureHand();
    const result = change();
    refresh();
    combatFx.flipHand(before, false);
    const callout = document.getElementById("combo-callout");
    if (callout && callout.dataset.changed === "1" && callout.dataset.signature) {
      combatFx.popCombo();
    }
    return result;
  }

  function handleCombatAction(action, triggerEl) {
    const { gameState, combat, ui, saveSystem } = ErligHan;
    const run = gameState.state.activeRun;
    if (!run || !run.combat) {
      return;
    }
    if (action === "combat-attack") {
      animatedAttack();
      return;
    }
    if (action === "combat-discard") {
      animatedDiscard();
      return;
    }
    ui.clearFeedbackBanners();
    let result = { ok: true };
    rerenderHandSmoothly(() => {
      if (action === "toggle-card") {
        result = combat.toggleCardSelection(run.combat, triggerEl.dataset.cardId);
      } else if (action === "combat-clear") {
        combat.clearSelection(run.combat);
      } else if (action === "sort-hand") {
        const current = saveSystem.loadSettings().handSort;
        const wanted = triggerEl.dataset.sort;
        saveSystem.saveSettings({ handSort: current === wanted ? "none" : wanted });
      }
    });
    if (!result.ok) {
      ui.showFeedback("combat", result.reason);
    }
  }

  function handleAction(action, triggerEl) {
    const { gameState, ui, tutorial, saveSystem, motion } = ErligHan;

    if (motion.isBusy() && !ALWAYS_ALLOWED.has(action)) {
      return; // Animasyon sürerken oyun işlemleri yok sayılır.
    }

    switch (action) {
      case "intro-tap":
        ui.beginIntro();
        break;

      case "skip-intro":
        ui.finishIntro();
        break;

      case "skip-cutscene":
        ui.finishCutscene();
        break;

      case "toggle-animations": {
        const reduced = motion.prefersReducedMotion();
        saveSystem.saveSettings({ animations: reduced ? "on" : "reduced" });
        motion.applyMotionPreference();
        ui.updateReducedMotionStatus();
        break;
      }

      case "logo-start":
        handleLogoStart();
        break;

      case "select-map":
        handleSelectMap(Number(triggerEl.dataset.map));
        break;

      case "open-difficulty":
        // Haritalar düğmesi süren yolculuğu silmez; çarpı ve Esc gelinen ekrana döndürür.
        difficultyReturn = gameState.state.currentScreen;
        navigateTo("difficulty");
        break;

      case "close-difficulty":
        closeDifficulty();
        break;

      case "toggle-lang":
        ErligHan.lang.toggle();
        break;

      case "toggle-music": {
        const music = ErligHan.music;
        music.setEnabled(!music.getState().musicOn);
        ui.renderMusicSettings(music.getState());
        break;
      }
      case "book-goto":
        ErligHan.bookView.goToSection(triggerEl.dataset.section);
        break;

      case "book-ask":
        ErligHan.bookView.setAsk(triggerEl.dataset.ask || "");
        break;

      case "book-to-menu":
        ui.closeDialog("book-dialog");
        handleBackToMenu();
        break;

      case "book-new-game":
        // Yolculuk biter, Harita 1'den başlanır; mühür koleksiyonu ve açılan haritalar kalır.
        ui.closeDialog("book-dialog");
        gameState.clearRun();
        tutorial.clearQueue();
        ui.renderTutorialHint();
        ui.hideCutscene();
        startRun(1);
        break;

      case "book-wipe":
        // Tüm ilerleme silinir (yolculuk, açılan haritalar, koleksiyon); logolu ana ekrana dönülür.
        ui.closeDialog("book-dialog");
        gameState.deleteAllSaves();
        tutorial.clearQueue();
        ui.renderTutorialHint();
        ui.hideCutscene();
        navigateTo("main-menu");
        break;

      case "back-to-menu":
        handleBackToMenu();
        break;

      case "select-map-node":
        handleSelectNode(triggerEl.dataset.nodeId);
        break;

      case "toggle-card":
      case "combat-clear":
      case "combat-attack":
      case "combat-discard":
      case "sort-hand":
        handleCombatAction(action, triggerEl);
        break;

      case "continue-after-combat":
        returnToMapAfter(() => gameState.continueAfterCombat());
        break;

      case "buy-seal":
      case "replace-seal": {
        const sealId = triggerEl.dataset.sealId;
        const replaceIndex = triggerEl.dataset.replaceIndex;
        buyInShop(sealId, replaceIndex);
        break;
      }

      case "leave-shop":
        finishShop();
        break;

      case "reroll-shop":
        animatedReroll();
        break;

      case "cancel-replace":
        ui.closeDialog("replace-dialog");
        break;

      case "toggle-seal-info":
      case "toggle-enemy-info":
        ui.toggleSealInfo(triggerEl);
        break;

      case "open-book":
        // Kitap: oyun rehberi (kombinasyonlar, takımlar, atma hakkı, düşman sayacı, harita sembolleri).
        openBook();
        break;

      case "open-deck-view": {
        const run = gameState.state.activeRun;
        if (run && run.combat) {
          ui.renderDeckView(run.combat);
          ui.openDialog("deck-dialog");
        }
        break;
      }

      case "close-dialog":
        ui.closeDialog(triggerEl.dataset.dialogId);
        break;

      case "advance-hint":
        if (!ui.completeDialog()) {
          tutorial.dismiss();
          ErligHan.gameState.persist();
          ui.renderTutorialHint();
        }
        break;

      default:
        break;
    }
  }

  // Fareyle masa eğilmesi proje sahibinin isteğiyle tamamen kaldırıldı (24.12.2026).

  /**
   * Dil değişti (Türkçe / İngilizce): sayfa yenilenmez. Oyun durumu değişmez; yalnızca ekran yeniden çizilir
   * (animasyon sürüyorsa bitince). Açık kitap yeni dilde yeniden sayfalanır, diyalog yeni dilde yazılır.
   */
  function handleLanguageChange() {
    const { ui, motion, bookView } = ErligHan;
    ui.renderLanguageButtons();
    const redraw = () => {
      const screen = ErligHan.gameState.state.currentScreen;
      renderScreen(screen);
      ui.renderTutorialHint();
      ui.renderMusicSettings(ErligHan.music.getState());
      ui.updateReducedMotionStatus();
      const book = document.getElementById("book-dialog");
      if (book && book.open) {
        bookView.layout();
      }
    };
    if (motion.isBusy()) {
      motion.whenIdle().then(redraw);
    } else {
      redraw();
    }
  }

  function init() {
    const { ui } = ErligHan;
    ErligHan.lang.init();
    ErligHan.lang.onChange(handleLanguageChange);
    ui.renderLanguageButtons();
    ErligHan.motion.applyMotionPreference();
    ui.bindTooltipFit();
    global.addEventListener("resize", () => {
      ui.syncKilimHeight();
      const run = ErligHan.gameState.state.activeRun;
      if (ErligHan.gameState.state.currentScreen === "combat" && run && run.combat && !ErligHan.motion.isBusy()) {
        ui.renderCombat(run);
      }
      if (ErligHan.mapView.isCameraOn() && !ErligHan.motion.isBusy()) {
        ErligHan.mapView.refitCamera(); // dükkân yakınken pencere değişirse yakın görünüm yeniden ölçülür
      }
    });

    document.addEventListener("click", (event) => {
      const actionEl = event.target.closest("[data-action]");
      if (!actionEl || actionEl.disabled) {
        return;
      }
      handleAction(actionEl.dataset.action, actionEl);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && ui.isCutsceneActive()) {
        ui.finishCutscene();
        return;
      }
      if (event.key === "Escape" && ui.isIntroActive() && !ui.isIntroWaiting()) {
        ui.finishIntro();
        return;
      }
      if (event.key === "Escape" && ErligHan.gameState.state.currentScreen === "difficulty" && !document.querySelector("dialog[open]")) {
        closeDifficulty();
        return;
      }
      // Buton olmayan etkileşimli öğeler (mühür açıklama kutuları) Enter/Space ile açılır.
      const target = event.target;
      if ((event.key === "Enter" || event.key === " ") && target.dataset && target.dataset.action &&
          target.tagName !== "BUTTON") {
        event.preventDefault();
        handleAction(target.dataset.action, target);
      }
    });

    // Ses seviyesi kaydırıcısı (sürüklerken anında uygulanır).
    document.addEventListener("input", (event) => {
      if (event.target.id === "music-volume") {
        ErligHan.music.setVolume(Number(event.target.value) / 100);
        ui.renderMusicSettings(ErligHan.music.getState());
      }
    });

    // Müzik: dosya bulunamazsa Ayarlar ekranı bunu gösterir.
    ErligHan.music.init(() => ui.renderMusicSettings(ErligHan.music.getState()));

    // Kayıtlı yolculuk varsa yüklenir; logoya dokununca kaldığı yerden devam eder (bozuk kayıt yok sayılır).
    ErligHan.gameState.restoreSavedRun();
    // İsteğe bağlı resimler (sayaç sikkesi, lejant sembolleri): dosya gelmişse görünür, yoksa sade CSS kalır.
    document.querySelectorAll("img[data-optional]").forEach((image) => {
      const show = () => {
        image.hidden = false;
        image.parentElement.classList.add("has-art");
      };
      if (image.complete && image.naturalWidth > 0) {
        show();
      } else {
        image.addEventListener("load", show, { once: true });
      }
    });
    // Harita sembolü ve harita kâğıdı resimleri gelmişse kullanılır (yoksa basit şekiller).
    ErligHan.mapView.probeOptionalAssets(() => {
      const { gameState } = ErligHan;
      if (gameState.state.currentScreen === "map" && !ErligHan.motion.isBusy()) {
        ui.renderMap(gameState.state.activeRun, false);
      }
    });
    // Dokunuş ya da tuş → başlangıç videosu ve müzik birlikte; video bitince/atlanınca ana menü (yalnızca logo).
    ui.playIntro(() => {
      navigateTo("main-menu");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
