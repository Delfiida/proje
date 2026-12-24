/**
 * tutorial.js — Harita 1 öğreticisi: kurallar oynarken, ilgili an geldiğinde adım adım anlatılır.
 *
 * - İpuçları yalnızca Harita 1'de ve her zaman açıktır; aynı ipucu aynı harita denemesinde bir kez çıkar
 *   (yolculuk kaydındaki seenHints). Erlig Han konuşuyormuş gibi alttaki diyalog çubuğunda harf harf yazılır.
 * - Öğretici düşmanları hafifletmez; can, hasar ve sayaç formülü aynen uygulanır.
 * - Kombinasyon adları ve temel hasarları comboConfig.js'ten okunur (kural tekrar yazılmaz).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  function comboListText() {
    return ErligHan.comboConfig.COMBO_CONFIG
      .map((combo) => `${combo.name}: ${combo.id === "yalin" ? "en yüksek kartın puanı" : combo.baseDamage}`)
      .join(" · ");
  }

  const C = () => ErligHan.CONFIG;

  // Erlig Han'ın sözleri: kısa, ağırbaşlı, gizemli; ama kural açıkça söylenir (sayılar oyunun verisinden).
  const HINTS = {
    map: {
      title: "Erlig Han",
      text: () => "Yol kendiliğinden yürünür, ölümlü. Ayrıma gelince parlayan işaretlerden birini seç: savaş, elit, dükkân ya da otağ. Yolun sonunda bu toprağın efendisi bekler."
    },
    combat: {
      title: "Erlig Han",
      text: () => `Elinde ${C().player.handSize} kart var. En çok ${C().player.maxSelectedCards} tanesini seç ve Saldır'a bas. Kartların neyi kurduğu ve ne kadar vuracağı tahtanın solunda yazar.`
    },
    combos: {
      title: "Erlig Han",
      text: () => `Kartlar en güçlü dizilişe göre sayılır. Vuruş, dizilişin temel gücü artı onu kuran kartların puanıdır; As 11, Komut 10 sayar. ${comboListText()}.`
    },
    counter: {
      title: "Erlig Han",
      text: () => "Tahtanın kenarındaki sikke, canavarın sabrıdır. Her saldırında bir azalır; sıfır olunca canavar vurur ve sayaç yeniden kurulur. Canın savaştan savaşa taşınır."
    },
    discard: {
      title: "Erlig Han",
      text: () => `İstemediğin kartları seç ve At'a bas; yerlerine yenileri gelir. Her savaşta ${C().player.discardsPerCombat} kez atabilirsin, bir atışta en çok ${C().player.maxSelectedCards} kart.`
    },
    critical: {
      title: "Erlig Han",
      text: () => "As, 10 ve Komut kartları altın kenarlıdır: kritik kartlar. Bazı canavarlar onlardan nefret eder."
    },
    used: {
      title: "Erlig Han",
      text: () => "Kullandığın ve attığın kartlar çarpılanır; çarpı bu harita boyunca kalır. Çarpılı kart diziliş kurar ama puan vermez; dizilişin kendi hasarı yine gelir. Yalnız Yalın'ın kendi hasarı yoktur: seçtiklerinin hepsi çarpılıysa Yalın boşa düşer. Elli iki kartın hepsi çarpılanınca çarpılar silinir. Desteye dokunursan hangilerinin çarpılı olduğunu görürsün."
    },
    enemyRule: {
      title: "Erlig Han",
      text: () => "Her canavarın bir huyu vardır. Tahtasının üzerine gel ya da dokun; huyunu öğren, kartını ona göre seç."
    },
    elite: {
      title: "Erlig Han",
      text: () => "Bu bir elit. Daha güçlüdür, daha çok akçe bırakır; bazen akçesi iki katına çıkar."
    },
    shop: {
      title: "Erlig Han",
      text: () => `Kilimin üstüne ${C().shop.offerCount} mühür gelir. Üstüne gel ya da dokun, ne işe yaradığını gör; almak için altındaki fiyata bas. Akçen yettikçe hepsini alabilirsin. Yenile ${C().shop.rerollCost} akçe ister; işin bitince Vazgeç ya da Yola devam seni yola döndürür. En çok 6 mühür taşırsın.`
    },
    rest: {
      title: "Erlig Han",
      text: () => `Otağda sana ayran uzatırım. İç; kaybettiğin canın %${Math.round(C().rest.healMissingRatio * 100)}'ı geri gelir.`
    },
    boss: {
      title: "Erlig Han",
      text: () => "Bu toprağın efendisi karşında. Onu yenersen sıradaki harita açılır; mühürlerin, akçen ve canın seninle gelir, çarpılar silinir."
    }
  };

  let queue = [];

  /** İpucu tetikler: Harita 1'de ve daha önce gösterilmemişse sıraya ekler. */
  function trigger(hintId, run) {
    if (!run || run.mapNumber !== 1 || !HINTS[hintId]) {
      return;
    }
    // Harita 1'de ipuçları her zaman açıktır; aynı ipucu aynı harita denemesinde bir kez çıkar.
    const seen = Array.isArray(run.seenHints) ? run.seenHints : [];
    if (seen.includes(hintId) || queue.includes(hintId)) {
      return;
    }
    queue.push(hintId);
  }

  /** Ekrana ve oyun durumuna bakarak ilgili ipuçlarını tetikler. */
  function observe(run, screen) {
    if (!run) {
      return;
    }
    if (screen === "map" || screen === "shop" || screen === "rest") {
      trigger(screen, run);
      return;
    }
    if (screen !== "combat" || !run.combat) {
      return;
    }
    const combat = run.combat;
    const visibleHand = combat.hand.filter((card) => !card.isFaceDown);
    trigger("combat", run);
    if (combat.enemy.className === "Final Boss") {
      trigger("boss", run);
    } else if (combat.enemy.className === "Elit") {
      trigger("elite", run);
    }
    if (combat.enemy.rule.type !== "none") {
      trigger("enemyRule", run);
    }
    if (visibleHand.some((card) => card.isCritical)) {
      trigger("critical", run);
    }
    if (combat.selectedCardIds.length > 0) {
      trigger("combos", run);
    }
    if (combat.turn > 1) {
      trigger("counter", run);
      trigger("discard", run);
    }
    if (visibleHand.some((card) => card.isUsed)) {
      trigger("used", run);
    }
  }

  function peek() {
    if (queue.length === 0) {
      return null;
    }
    const id = queue[0];
    return { id, title: HINTS[id].title, text: HINTS[id].text() };
  }

  function dismiss() {
    const id = queue.shift();
    const run = ErligHan.gameState && ErligHan.gameState.state.activeRun;
    if (id && run) {
      run.seenHints = Array.isArray(run.seenHints) ? run.seenHints : [];
      if (!run.seenHints.includes(id)) {
        run.seenHints.push(id);
      }
    }
  }

  function clearQueue() {
    queue = [];
  }

  ErligHan.tutorial = { HINTS, trigger, observe, peek, dismiss, clearQueue };
})(window);
