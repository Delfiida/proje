/**
 * ui.js — Ekran geçişleri ve arayüzün DOM güncellemesi.
 * Oyun kurallarını hesaplamaz; yalnızca gameState, combat, harita ve dükkân durumunu yansıtır.
 * Dükkân ayrı ekran değildir: harita ekranında kilimin üzerinde açılır (renderKilim).
 * Otağ videolar/otag.mp4 ile oynar (playRestScene); video açılmazsa can çubuğu masanın üzerinde dolar.
 * Harita kâğıdı mapView.js, savaş efektleri combatFx.js, animasyon yardımcıları motion.js içindedir.
 * Tıklanan resimler: logo, eldeki kartlar, deste, kitap; haritada ulaşılabilen semboller.
 * Düşman portreleri ve mühürler tıklanmaz
 * (mühürlerin açıklaması üzerine gelince / dokununca / klavyeyle odaklanınca görünür).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const SEAL_CATEGORY_CLASS = {
    Hasar: "is-damage",
    Savunma: "is-defense",
    Yardımcı: "is-utility",
    Ekonomi: "is-economy",
    Diğer: "is-other"
  };

  let tooltipCounter = 0; // Mühür açıklama kutularının benzersiz kimlikleri

  function setText(id, text) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = text;
    }
  }

  function createButton(text, action, className, data) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.action = action;
    button.textContent = text;
    Object.assign(button.dataset, data || {});
    return button;
  }

  // Dükkân ayrı bir bölüm değildir: harita ekranında kilimin üzerinde açılır.
  const SCREEN_SECTIONS = { shop: "map" };

  function getScreenElement(screenId) {
    return document.getElementById(`screen-${SCREEN_SECTIONS[screenId] || screenId}`);
  }

  function clearFeedbackBanners() {
    const banners = document.querySelectorAll(".feedback-banner");
    banners.forEach((banner) => {
      banner.textContent = "";
      banner.hidden = true;
    });
  }

  function showFeedback(targetKey, message) {
    const banner = document.getElementById(`${targetKey}-feedback`);
    if (banner) {
      banner.textContent = message;
      banner.hidden = false;
    }

    const announcer = document.getElementById("global-announcer");
    if (announcer) {
      announcer.textContent = message;
    }
  }

  function showScreen(screenId) {
    const allScreens = document.querySelectorAll(".screen");
    const target = getScreenElement(screenId);
    if (!target) {
      return;
    }

    clearFeedbackBanners();

    allScreens.forEach((section) => {
      section.hidden = true;
      section.classList.remove("is-active");
    });

    target.hidden = false;
    target.classList.add("is-active");
    // Arka plan görselleri CSS'te body[data-screen] değerine göre seçilir.
    document.body.dataset.screen = screenId;
    target.focus({ preventScroll: true });
    // Kilim şeridinin yüksekliği ekrana göre değişir (dar ekranda masa ve küçük kitap bu şeridin altından başlar)
    syncKilimHeight();
  }

  /* ---------------------------- Ana menü ---------------------------- */
  function renderMainMenu(hasActiveRun) {
    // Ekranda "dokun" yazısı yoktur (24.12.2026 gece): yalnızca logo; ekran okuyucu için görünmeyen ad "Başla"
    const logoBtn = document.getElementById("btn-logo-start");
    if (logoBtn) {
      logoBtn.setAttribute("aria-label", "Başla");
      logoBtn.dataset.continue = hasActiveRun ? "true" : "false";
    }
  }

  /* ------------------------------ Harita ------------------------------ */
  /**
   * Harita: HUD ve masadaki kâğıt. holdLeg = true ise şu anki yürüyüş ayağı henüz yürünmemiş çizilir
   * (main.js kâğıdı fırlatıp yürüyüşü canlandırır).
   */
  function renderMap(run, holdLeg) {
    if (!run) {
      return;
    }
    const { mapView } = ErligHan;
    setText("map-title", ErligHan.mapSystem.MAP_LAYOUTS[run.mapNumber].name);
    mapView.render(run, Boolean(holdLeg));
    renderKilim(run, "rack");
  }

  /* ------------------------------ Kilim ------------------------------ */
  /**
   * Taş mühür (tıklanmaz): üzerine gelince, dokununca (data-action="toggle-seal-info") ya da
   * klavyeyle odaklanınca açıklama kutusu görünür.
   */
  function createSealStone(seal, isDisabled) {
    const stone = document.createElement("div");
    stone.className = `seal-stone ${SEAL_CATEGORY_CLASS[seal.category] || ""}${seal.rarity === "Nadir" ? " is-rare" : ""}`;
    stone.classList.toggle("is-disabled", Boolean(isDisabled));
    stone.tabIndex = 0;
    stone.dataset.action = "toggle-seal-info";
    stone.dataset.sealId = seal.id;
    tooltipCounter += 1;
    const tooltipId = `seal-tip-${tooltipCounter}`;
    stone.setAttribute("aria-describedby", tooltipId);
    stone.setAttribute("aria-label", `${seal.name} mührü${isDisabled ? " (bu savaşta kapalı)" : ""}`);

    const face = document.createElement("span");
    face.className = "seal-stone-face";
    face.setAttribute("aria-hidden", "true");
    face.textContent = seal.icon;

    const name = document.createElement("span");
    name.className = "seal-stone-name";
    name.setAttribute("aria-hidden", "true");
    name.textContent = seal.name;

    const tooltip = document.createElement("span");
    tooltip.className = "seal-tooltip";
    tooltip.id = tooltipId;
    tooltip.setAttribute("role", "tooltip");
    const head = document.createElement("span");
    head.className = "seal-tooltip-head";
    head.textContent = `${seal.name} · ${seal.category} · ${seal.rarity}${isDisabled ? " · bu savaşta kapalı" : ""}`;
    tooltip.append(head, document.createTextNode(sealDescription(seal)));

    stone.append(face, name, tooltip);
    return stone;
  }

  /**
   * Kilimdeki taşlar: mode "rack" = oyuncunun mühürleri (boş yuvalar soluk çukur), "shop" = satılık 3 mühür.
   * Raf, mühürler ya da kapalı yuvalar değişmedikçe yeniden çizilmez: ekran değişince taşlar yerinde kalır.
   * @param {number[]} disabledIndexes Savaşta düşman kuralıyla kapanan mühür yuvaları
   */
  function renderKilim(run, mode, disabledIndexes) {
    const { sealData } = ErligHan;
    const rack = document.getElementById("kilim-rack");
    const shop = document.getElementById("kilim-shop");
    const offersEl = document.getElementById("shop-offers");
    if (!run || !rack || !shop || !offersEl) {
      return;
    }
    const isShop = mode === "shop" && Array.isArray(run.shopOffers);
    const disabled = Array.isArray(disabledIndexes) ? disabledIndexes : [];
    rack.hidden = isShop;
    shop.hidden = !isShop;
    setText("kilim-gold-value", String(run.gold));
    const signature = `${run.activeSeals.join(",")}|${disabled.join(",")}`;
    if (rack.dataset.signature !== signature) {
      rack.dataset.signature = signature;
      rack.innerHTML = "";
      for (let index = 0; index < sealData.MAX_ACTIVE_SEALS; index += 1) {
        const seal = sealData.getSealById(run.activeSeals[index]);
        const isOff = disabled.includes(index);
        if (seal) {
          const stone = createSealStone(seal, isOff);
          rack.appendChild(stone);
        } else {
          const socket = document.createElement("span");
          socket.className = "kilim-socket";
          socket.classList.toggle("is-disabled", isOff);
          socket.setAttribute("aria-hidden", "true");
          rack.appendChild(socket);
        }
      }
    }
    if (!isShop) {
      offersEl.innerHTML = "";
      syncKilimHeight();
      return;
    }
    renderShopOffers(run, offersEl);
    syncKilimHeight();
  }

  /**
   * Dar ekranda kilim sayfanın üstünde şerittir: savaş masası bu şeridin altından başlar (--kilim-h).
   * Geniş ekranda kilim masa resmindeki kilimin üzerindedir ve yer kaplamaz (0).
   */
  function syncKilimHeight() {
    const kilim = document.getElementById("kilim");
    if (!kilim || !document.body) {
      return;
    }
    const style = global.getComputedStyle ? global.getComputedStyle(kilim) : null;
    const inFlow = style && style.position !== "fixed" && style.display !== "none";
    const height = inFlow ? Math.ceil(kilim.getBoundingClientRect().bottom) : 0;
    document.body.style.setProperty("--kilim-h", `${Math.max(0, height)}px`);
  }

  function renderShopOffers(run, offersEl) {
    const { sealData, shopSystem } = ErligHan;
    offersEl.innerHTML = "";
    run.shopOffers.forEach((offer) => {
      if (offer.sold) {
        // Satılan mührün yeri boş kalır (diğer teklifler kaymaz)
        const empty = document.createElement("div");
        empty.className = "kilim-offer is-sold";
        empty.setAttribute("aria-hidden", "true");
        const socket = document.createElement("span");
        socket.className = "kilim-socket";
        empty.appendChild(socket);
        offersEl.appendChild(empty);
        return;
      }
      const seal = sealData.getSealById(offer.sealId);
      const price = shopSystem.getPrice(run, seal.id);
      const check = shopSystem.canBuy(run, offer);
      const item = document.createElement("div");
      item.className = "kilim-offer";
      item.classList.toggle("is-locked", !check.ok);
      // Satın alma düğmesinin üzerinde yalnızca fiyat yazar; akçe yetmezse kilitli durur.
      const buyBtn = createButton(`${price} akçe`, "buy-seal", "btn btn-primary btn-price", { sealId: seal.id });
      buyBtn.disabled = !check.ok;
      buyBtn.setAttribute("aria-label", `${seal.name} mührünü ${price} akçeye satın al${check.ok ? "" : ` (${check.reason})`}`);
      item.append(createSealStone(seal), buyBtn);
      offersEl.appendChild(item);
    });
    renderRerollButton(run);
    renderShopStatus(run);
  }

  /**
   * Dükkânda: kaç yuvanın boş olduğu ve çıkış düğmesinin yazısı
   * (hiçbir şey alınmadıysa "Vazgeç", en az bir mühür alındıysa "Yola devam").
   */
  function renderShopStatus(run) {
    const free = Math.max(0, ErligHan.sealData.MAX_ACTIVE_SEALS - run.activeSeals.length);
    setText("kilim-slots", `Boş yuva: ${free}`);
    const leave = document.getElementById("btn-shop-leave");
    if (leave) {
      const bought = Array.isArray(run.shopBought) && run.shopBought.length > 0;
      leave.textContent = bought ? "Yola devam" : "Vazgeç";
      leave.classList.toggle("is-continue", bought);
    }
  }

  /* --------------------------- Eldeki kartlar --------------------------- */
  function buildCardAriaLabel(card, isSelected) {
    if (card.isFaceDown) {
      return `Kapalı kart${card.isPetrified ? ", taşlaşmış" : ""}${isSelected ? ", seçili" : ""}`;
    }
    const parts = [`${card.displayName}, ${card.pointValue} puan`];
    if (card.isCritical) {
      parts.push("kritik kart");
    }
    if (card.isUsed) {
      parts.push("kullanılmış: puanı hasara eklenmez");
    }
    if (card.isPetrified) {
      parts.push("taşlaşmış: saldırıda kullanılamaz, atılabilir");
    }
    if (isSelected) {
      parts.push("seçili");
    }
    return parts.join(", ");
  }

  function buildCardCaption(card) {
    if (card.isFaceDown) {
      return "Kapalı kart";
    }
    return `${card.suit} ${card.label} · ${card.isUsed ? "puansız" : `${card.pointValue}p`}`;
  }

  /**
   * Eldeki bir kartı resmiyle oluşturur. Takım simgesi kart resminin içindedir.
   * Kapalı kartlar arka yüzle gösterilir (kimliği, kritikliği ve kullanılmışlığı gizlenir).
   */
  function createHandCardButton(card, isSelected, isEnded) {
    const { cardData } = ErligHan;
    const button = createButton("", "toggle-card", "hand-card", { cardId: card.id });
    const showFace = !card.isFaceDown;
    button.classList.toggle("is-selected", isSelected);
    button.classList.toggle("is-critical", showFace && Boolean(card.isCritical));
    button.classList.toggle("is-used", showFace && Boolean(card.isUsed));
    button.classList.toggle("is-face-down", !showFace);
    button.classList.toggle("is-petrified", Boolean(card.isPetrified));
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    button.setAttribute("aria-label", buildCardAriaLabel(card, isSelected));
    button.disabled = isEnded;

    const frame = document.createElement("span");
    frame.className = "hand-card-frame";
    const image = document.createElement("img");
    image.className = "hand-card-img";
    image.src = showFace ? card.imagePath : cardData.CARD_BACK_IMAGE;
    image.alt = "";
    image.decoding = "async";
    frame.appendChild(image);

    // Arka yüz: kart desteden 3D dönerek gelirken görünür (yalnızca CSS ve aynı arka yüz resmi)
    const back = document.createElement("span");
    back.className = "hand-card-back";
    back.setAttribute("aria-hidden", "true");
    const backImage = document.createElement("img");
    backImage.src = cardData.CARD_BACK_IMAGE;
    backImage.alt = "";
    backImage.decoding = "async";
    back.appendChild(backImage);

    button.title = buildCardCaption(card);
    button.append(frame, back);
    return button;
  }

  /**
   * Elin ekrandaki sırası (oyun durumu değişmez): "suit" = takım, "rank" = sayı, "none" = çekiliş sırası.
   * Kapalı kartlar kimlikleri gizli kalsın diye hep sonda ve kendi sıralarında durur.
   */
  function sortHandForDisplay(hand, mode) {
    if (mode !== "suit" && mode !== "rank") {
      return hand.slice();
    }
    const suitIndex = {};
    ErligHan.cardData.SUITS.forEach((suit, index) => {
      suitIndex[suit.id] = index;
    });
    const open = hand.filter((card) => !card.isFaceDown);
    const hidden = hand.filter((card) => card.isFaceDown);
    open.sort((a, b) => {
      const bySuit = suitIndex[a.suitId] - suitIndex[b.suitId];
      const byRank = a.rankOrder - b.rankOrder;
      return mode === "suit" ? (bySuit || byRank) : (byRank || bySuit);
    });
    return open.concat(hidden);
  }

  function renderSortButtons(mode) {
    [["btn-sort-suit", "suit"], ["btn-sort-rank", "rank"]].forEach(([id, value]) => {
      const button = document.getElementById(id);
      if (button) {
        button.setAttribute("aria-pressed", String(mode === value));
        button.classList.toggle("is-active", mode === value);
      }
    });
  }

  function renderCombatHand(combatState) {
    const handContainer = document.getElementById("combat-hand");
    if (!handContainer) {
      return;
    }
    handContainer.innerHTML = "";
    const selectedSet = new Set(combatState.selectedCardIds);
    const isEnded = combatState.status !== "ongoing";
    const mode = ErligHan.saveSystem.loadSettings().handSort;
    renderSortButtons(mode);
    const cards = sortHandForDisplay(combatState.hand, mode);
    const clearedNow = (combatState.crossesCleared || 0) > (handContainer.dataset.crossesCleared === undefined
      ? (combatState.crossesCleared || 0) : Number(handContainer.dataset.crossesCleared));
    handContainer.dataset.crossesCleared = String(combatState.crossesCleared || 0);
    if (clearedNow) {
      playCrossesCleared(handContainer);
    }
    cards.forEach((card, index) => {
      const button = createHandCardButton(card, selectedSet.has(card.id), isEnded);
      applyFanPosition(button, index, cards.length);
      handContainer.appendChild(button);
    });
  }

  /** Yelpaze: ortadan uzaklaştıkça kart biraz döner ve aşağı iner (yalnızca görünüm). */
  function applyFanPosition(button, index, count) {
    const offset = index - (count - 1) / 2;
    const narrow = typeof global.matchMedia === "function" &&
      global.matchMedia("(max-aspect-ratio: 5/3), (max-width: 899px)").matches;
    const step = narrow ? 0 : 0.8;
    button.style.setProperty("--fan-rot", `${(offset * step).toFixed(2)}deg`);
    button.style.setProperty("--fan-drop", "0px");
  }

  /* ------------------------------ Mühürler ------------------------------ */
  // Açıklama kutularına benzersiz kimlik (seed'li rastgeleliği etkilememek için basit sayaç).

  function sealDescription(seal) {
    const { sealEffects } = ErligHan;
    if (sealEffects.UNIMPLEMENTED[seal.id]) {
      return `${seal.description} (Etkisi henüz bağlanmadı.)`;
    }
    return seal.description;
  }

  function createSealInfo(seal, extraText) {
    const wrapper = document.createElement("div");
    wrapper.className = `seal-chip ${SEAL_CATEGORY_CLASS[seal.category] || ""}`;
    wrapper.tabIndex = 0;
    wrapper.dataset.action = "toggle-seal-info";
    tooltipCounter += 1;
    const tooltipId = `seal-tip-${tooltipCounter}`;
    wrapper.setAttribute("aria-describedby", tooltipId);

    const name = document.createElement("strong");
    name.className = "seal-chip-name";
    name.textContent = `${seal.icon} ${seal.name}`;

    const meta = document.createElement("span");
    meta.className = "seal-chip-meta";
    meta.textContent = `${seal.category} · ${seal.rarity}${extraText ? ` · ${extraText}` : ""}`;

    const tooltip = document.createElement("span");
    tooltip.className = "seal-tooltip";
    tooltip.id = tooltipId;
    tooltip.setAttribute("role", "tooltip");
    tooltip.textContent = sealDescription(seal);

    wrapper.append(name, meta, tooltip);
    return wrapper;
  }

  /** Mobilde dokununca açıklama kutusu açılır/kapanır (fareyle üzerine gelme CSS ile). */
  function toggleSealInfo(element) {
    const isOpen = element.classList.contains("is-open");
    document.querySelectorAll(".seal-chip.is-open, .seal-stone.is-open, .enemy-card.is-open")
      .forEach((chip) => chip.classList.remove("is-open"));
    element.classList.toggle("is-open", !isOpen);
    if (!isOpen) {
      fitTooltip(element);
    }
  }

  /**
   * Açıklama kutusu ekranın kenarından taşarsa yana kaydırılır (dükkân yakınken kutu da büyür).
   * Kaydırma kutunun kendi ölçeğinde yapılır: ekrandaki taşma / büyüme oranı.
   */
  function fitTooltip(owner) {
    const tooltip = owner && owner.querySelector(".seal-tooltip");
    if (!tooltip) {
      return;
    }
    tooltip.style.translate = "";
    const rect = tooltip.getBoundingClientRect();
    if (!rect.width || !tooltip.offsetWidth) {
      return;
    }
    const scale = rect.width / tooltip.offsetWidth;
    const edge = 6;
    let shift = 0;
    if (rect.left < edge) {
      shift = edge - rect.left;
    } else if (rect.right > global.innerWidth - edge) {
      shift = global.innerWidth - edge - rect.right;
    }
    if (shift) {
      tooltip.style.translate = `${shift / scale}px 0`;
    }
  }

  /** Fareyle üzerine gelince ve klavyeyle odaklanınca da açıklama kutusu ekranın içinde kalır. */
  function bindTooltipFit() {
    const fit = (event) => {
      const owner = event.target && event.target.closest && event.target.closest('[data-action="toggle-seal-info"]');
      if (owner) {
        global.requestAnimationFrame(() => fitTooltip(owner));
      }
    };
    document.addEventListener("mouseover", fit, { passive: true });
    document.addEventListener("focusin", fit);
  }

  /** Savaşta da mühürler kilimde durur; düşman kuralıyla kapanan yuvalar sönük görünür. */
  /** 52 kartın hepsi çarpılanınca çarpılar silinir: eldeki kartların üzerinden kırmızı çarpılar solarak kalkar. */
  function playCrossesCleared(handContainer) {
    const { motion } = ErligHan;
    const flash = document.createElement("div");
    flash.className = "crosses-cleared";
    flash.setAttribute("aria-hidden", "true");
    handContainer.appendChild(flash);
    motion.animate(flash, [
      { opacity: 0, transform: "scale(0.9)" },
      { opacity: 1, transform: "scale(1)", offset: 0.25 },
      { opacity: 0, transform: "scale(1.15)" }
    ], { duration: 1400, easing: "ease-out" }).then(() => flash.remove());
    const live = document.getElementById("global-announcer");
    if (live) {
      live.textContent = "Bütün çarpılar silindi.";
    }
  }

  function renderCombatSeals(run, combatState) {
    renderKilim(run, "rack", combatState.disabledSealIndexes || []);
  }

  /** Etki eden mühürlerin taşları kısa süre parlar ve hafifçe zıplar. */
  function pulseSeals(sealIds) {
    const wanted = new Set(sealIds);
    document.querySelectorAll("#kilim-rack .seal-stone").forEach((stone) => {
      if (!wanted.has(stone.dataset.sealId)) {
        return;
      }
      stone.classList.remove("is-pulse");
      void stone.offsetWidth;
      stone.classList.add("is-pulse");
      setTimeout(() => stone.classList.remove("is-pulse"), 1000);
    });
  }

  /**
   * Bir savaş adımında hangi mühürler etki etti: hasar hesabına girenler (sealParts) ile
   * savaş kaydında "Ad:" ya da "(Ad … azalttı)" biçiminde geçenler.
   */
  function findActedSeals(run, message, sealParts) {
    const { sealData } = ErligHan;
    const text = message || "";
    const reduced = (text.match(/\(([^)]*) azalttı\)/) || [])[1] || "";
    const partNames = new Set((sealParts || []).map((part) => part.name));
    return run.activeSeals.filter((id) => {
      const seal = sealData.getSealById(id);
      if (!seal) {
        return false;
      }
      return partNames.has(seal.name) || text.includes(`${seal.name}:`) ||
        reduced.split(/,\s*/).includes(seal.name);
    });
  }

  /* ------------------------------- Savaş ------------------------------- */
  function renderCombatResult(run, combatState) {
    const panel = document.getElementById("combat-result-panel");
    const actionsEl = document.getElementById("combat-result-actions");
    if (!panel || !actionsEl) {
      return;
    }
    panel.classList.remove("is-win", "is-loss");
    actionsEl.innerHTML = "";

    if (combatState.status === "ongoing") {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;

    if (combatState.status === "won") {
      const reward = combatState.reward || { gold: 0, critical: false, sealMessages: [] };
      const isBoss = combatState.enemy.className === "Final Boss";
      const isFinal = isBoss && run.mapNumber >= run.totalMaps;
      panel.classList.add("is-win");
      setText("combat-result-title", `${combatState.enemy.name} yenildi!`);
      setText("combat-result-summary",
        `${isFinal ? "Yolculuk tamamlandı." : `+${reward.gold} akçe${reward.critical ? " (kritik ödül: 2 kat!)" : ""}.`} ` +
        `${(reward.sealMessages || []).join(" ")} ` +
        `Canın: ${run.hp} / ${run.maxHp} · Akçe: ${run.gold}`);
      const label = isFinal ? "Yolculuğu Bitir" : isBoss ? "Sonraki Haritaya Geç" : "Haritaya Devam Et";
      actionsEl.append(createButton(label, "continue-after-combat", "table-stone"));
      return;
    }

    // Yenilgide panel gösterilmez: ekran kararır, yenilgi videosu oynar, ana ekrana dönülür (main.js).
    panel.hidden = true;
  }

  function describePreview(evaluation) {
    if (!evaluation.hasSelection) {
      return { combo: "Kart seçilmedi", damage: "0", seals: "—" };
    }
    if (evaluation.hasFaceDown) {
      return { combo: "? (kapalı kart seçili)", damage: "?", seals: "?" };
    }
    const notes = [];
    if (evaluation.usedCount > 0) {
      notes.push(`${evaluation.usedCount} kullanılmış kart puansız`);
    }
    if (evaluation.enemyMultiplier !== 1) {
      notes.push(`düşman kuralı x${evaluation.enemyMultiplier}`);
    }
    if (evaluation.hasPetrified) {
      notes.push("taşlaşmış kartla saldırılamaz");
    }
    if (evaluation.critChance > 0) {
      notes.push(`kritik vuruş şansı %${Math.round(evaluation.critChance * 100)} (2 kat)`);
    }
    const flat = evaluation.sealFlat ? ` + ${evaluation.sealFlat}` : "";
    const pct = evaluation.sealBonusPercent ? ` x ${(1 + evaluation.sealBonusPercent).toFixed(2).replace(/\.?0+$/, "")}` : "";
    const formula = `(${evaluation.baseDamage} + ${evaluation.cardPoints}${flat})${pct}`;
    const sealText = evaluation.sealParts.length
      ? evaluation.sealParts.map((part) => `${part.name} ${part.text}`).join(" · ")
      : "—";
    return {
      combo: evaluation.comboName,
      damage: `${evaluation.damage} = ${formula}${notes.length ? ` · ${notes.join(" · ")}` : ""}`,
      seals: sealText
    };
  }

  /** Seçili kombinasyonun adı ve temel hasarı büyük gösterilir. */
  function renderComboCallout(evaluation) {
    const callout = document.getElementById("combo-callout");
    if (!callout) {
      return;
    }
    const empty = !evaluation.hasSelection;
    callout.classList.toggle("is-empty", empty);
    callout.classList.toggle("is-blocked", Boolean(evaluation.hasPetrified));
    if (empty) {
      setText("combo-callout-name", "");
      setText("combo-callout-damage", "");
    } else if (evaluation.hasFaceDown) {
      setText("combo-callout-name", "Kapalı kart seçili");
      setText("combo-callout-damage", "?");
    } else {
      // Kart seçiliyken yalnızca kombinasyonun adı ve temel hasarı görünür; toplam, Saldır'a basınca sayılır.
      setText("combo-callout-name", evaluation.comboName);
      setText("combo-callout-damage", evaluation.comboId ? String(evaluation.baseDamage) : "");
    }
    const signature = empty ? "" : `${evaluation.comboName}|${evaluation.baseDamage}`;
    callout.dataset.changed = callout.dataset.signature !== signature ? "1" : "";
    callout.dataset.signature = signature;
  }

  function renderCombat(run) {
    if (!run || !run.combat) {
      return;
    }
    const { combat, enemyRules } = ErligHan;
    const combatState = run.combat;
    const enemy = combatState.enemy;
    const evaluation = combat.evaluateSelectedAttack(combatState, run);
    const preview = describePreview(evaluation);

    setText("combat-node-label", enemy.nodeLabel);
    setText("combat-enemy-class", enemy.className);
    setText("combat-turn", String(combatState.turn));
    setText("combat-deck-count", String(combatState.drawPile.length));
    const pile = document.querySelector(".discard-pile");
    if (pile) {
      pile.classList.toggle("is-empty", combatState.discardPile.length === 0);
      pile.classList.toggle("is-few", combatState.discardPile.length > 0 && combatState.discardPile.length < 4);
    }
    setText("combat-discard-remaining", String(combatState.discardsRemaining));
    setText("btn-discard-badge", String(combatState.discardsRemaining));
    const discardButton = document.getElementById("btn-combat-discard");
    if (discardButton) {
      discardButton.setAttribute("aria-label", `Kart at, kalan atma hakkı ${combatState.discardsRemaining}`);
    }

    setText("combat-enemy-name", enemy.name);
    setText("combat-enemy-tip-name", enemy.name);
    const portrait = document.getElementById("combat-portrait");
    const entry = ErligHan.enemyData.getEnemyById(enemy.id);
    if (portrait && entry && portrait.getAttribute("src") !== entry.portrait) {
      portrait.src = entry.portrait;
      portrait.alt = `${enemy.name} portresi`;
    }
    setText("combat-enemy-rule", enemy.ruleText);
    const ruleStateEl = document.getElementById("combat-enemy-rule-state");
    if (ruleStateEl) {
      const extra = enemyRules.describeRuleState(combatState, run);
      const changed = Boolean(extra) && ruleStateEl.textContent !== extra;
      ruleStateEl.textContent = extra;
      ruleStateEl.hidden = !extra;
      if (changed) {
        flashEnemyInfo(); // Yeni ceza / kapanan mühür: özellik notu kısa süre kendiliğinden açılır
      }
    }
    setText("combat-enemy-damage", String(enemy.damage));
    setText("combat-enemy-hp", String(enemy.hp));
    const hpPercent = enemy.maxHp > 0 ? Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100)) : 0;
    ["combat-enemy-hp-fill", "combat-enemy-hp-ghost"].forEach((id) => {
      const bar = document.getElementById(id);
      if (bar) {
        bar.style.width = `${hpPercent}%`;
      }
    });
    setText("combat-enemy-counter", `${enemy.attackCounter} / ${enemy.maxAttackCounter}`);
    setText("combat-attack-counter", String(enemy.attackCounter));

    const counterCoin = document.getElementById("combat-counter-coin");
    if (counterCoin) {
      counterCoin.classList.toggle("is-warning", enemy.attackCounter <= 1);
      // Sayaç her azaldığında sayı kor gibi kırmızı parlar ve yavaşça söner (aynı savaşta)
      const key = `${combatState.enemy.id}|${run.mapNumber}|${run.currentNodeId}`;
      const previous = Number(counterCoin.dataset.count);
      if (counterCoin.dataset.key === key && enemy.attackCounter < previous) {
        counterCoin.classList.remove("is-ember");
        void counterCoin.offsetWidth;
        counterCoin.classList.add("is-ember");
      }
      counterCoin.dataset.key = key;
      counterCoin.dataset.count = String(enemy.attackCounter);
    }
    const enemySpot = document.querySelector(".enemy-spot");
    if (enemySpot && combatState.status === "ongoing") {
      enemySpot.classList.remove("is-ashed");
    }
    const enemyCard = document.getElementById("combat-enemy-card");
    if (enemyCard) {
      enemyCard.classList.toggle("is-attacking", Boolean(combatState.enemyAttackedLastTurn));
      enemyCard.dataset.enemyClass = enemy.className;
    }

    setText("combat-selected-count", `${combatState.selectedCardIds.length} / ${combatState.maxSelectedCards}`);
    setText("combat-combo-name", preview.combo);
    renderComboCallout(evaluation);
    setText("combat-predicted-damage", preview.damage);
    setText("combat-seal-bonus", preview.seals);
    setText("combat-log-text", combatState.lastActionMessage);
    setText("combat-player-hp", `${run.hp} / ${run.maxHp}`);
    const playerPercent = run.maxHp > 0 ? Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100)) : 0;
    ["combat-player-hp-fill", "combat-player-hp-ghost"].forEach((id) => {
      const bar = document.getElementById(id);
      if (bar) {
        bar.style.width = `${playerPercent}%`;
      }
    });

    const isEnded = combatState.status !== "ongoing";
    const hasSelection = combatState.selectedCardIds.length > 0;
    const attackBtn = document.getElementById("btn-combat-attack");
    const discardBtn = document.getElementById("btn-combat-discard");
    const clearBtn = document.getElementById("btn-combat-clear");
    if (attackBtn) {
      attackBtn.disabled = isEnded || !hasSelection;
    }
    if (discardBtn) {
      discardBtn.disabled = isEnded || !hasSelection || !combat.canDiscard(combatState, run);
    }
    if (clearBtn) {
      clearBtn.disabled = isEnded || !hasSelection;
    }

    renderCombatHand(combatState);
    renderCombatSeals(run, combatState);
    renderCombatResult(run, combatState);
  }

  /** Canavarın özellik notu kısa süre açılır (yeni ceza ya da kapanan mühür gelince). */
  let enemyInfoTimer = 0;
  function flashEnemyInfo() {
    const card = document.getElementById("combat-enemy-card");
    if (!card) {
      return;
    }
    card.classList.add("is-open");
    clearTimeout(enemyInfoTimer);
    enemyInfoTimer = setTimeout(() => card.classList.remove("is-open"), 3200);
  }

  /* ------------------------------ Dil düğmesi ------------------------------ */
  /** "TR / EN" düğmeleri (ana menü ve kitaptaki Ayarlar): seçili dil parlak, diğeri soluk. */
  function renderLanguageButtons() {
    const current = ErligHan.lang.get();
    document.querySelectorAll(".lang-plaque").forEach((button) => {
      button.querySelectorAll("[data-lang]").forEach((part) => {
        part.classList.toggle("is-active", part.dataset.lang === current);
      });
      button.setAttribute("aria-pressed", current === "en" ? "true" : "false");
    });
  }

  /* ------------------------------ Kitap ------------------------------ */
  // Kitabın içeriği ve sayfaları js/bookView.js'tedir. Mühür taşı rengi buradaki kategori sınıfından gelir.
  function sealCategoryClass(seal) {
    return SEAL_CATEGORY_CLASS[seal.category] || "";
  }

  /* ------------------------------ Dükkân ------------------------------ */
  /** Dükkân: harita masada kalır, satılık mühürler kilimin üzerinde durur; semboller bu sırada tıklanmaz. */
  function renderShop(run) {
    if (!run) {
      return;
    }
    renderMap(run, false);
    renderKilim(run, "shop");
    ErligHan.mapView.setSymbolsReady(false);
  }

  /** "Yenile" düğmesi: ücret (Çav varken ilk yenileme ücretsiz); akçe yetmezse kilitli. */
  function renderRerollButton(run) {
    const button = document.getElementById("btn-shop-reroll");
    if (!button) {
      return;
    }
    const cost = ErligHan.shopSystem.getRerollCost(run);
    const label = cost === 0 ? "Yenile · ücretsiz" : `Yenile · ${cost} akçe`;
    button.textContent = label;
    button.disabled = run.gold < cost;
    button.setAttribute("aria-label", `Dükkân tekliflerini yenile, ${cost === 0 ? "ücretsiz" : `${cost} akçe`}${button.disabled ? " (akçen yetmiyor)" : ""}`);
  }

  /** Raf doluyken: hangi mührün bırakılacağını soran pencere. */
  function renderReplaceDialog(run, newSealId) {
    const { sealData } = ErligHan;
    const newSeal = sealData.getSealById(newSealId);
    setText("replace-dialog-text", `${newSeal.name} mührünü almak için rafından bir mührü bırakmalısın. Bıraktığın mühür geri gelmez.`);
    const list = document.getElementById("replace-dialog-list");
    if (!list) {
      return;
    }
    list.innerHTML = "";
    run.activeSeals.forEach((sealId, index) => {
      const seal = sealData.getSealById(sealId);
      const row = document.createElement("div");
      row.className = "replace-row";
      const dropBtn = createButton("Bırak", "replace-seal", "btn btn-secondary", { sealId: newSealId, replaceIndex: String(index) });
      dropBtn.setAttribute("aria-label", `${seal.name} mührünü bırak, ${newSeal.name} mührünü al`);
      row.append(createSealInfo(seal, ""), dropBtn);
      list.appendChild(row);
    });
  }

  /* ------------------------ Harita seçimi (zorluk = harita) ------------------------ */
  /**
   * Yalnızca üç haritanın resmi sırayla durur (yazı, çerçeve, kutu yok). Kilitli harita karanlık ve soluk,
   * tıklanmaz; açık harita üzerine gelince aydınlanır, tıklanınca başlar. Ekran okuyucu için ad ve zorluk
   * aria-label'dadır.
   */
  function renderDifficulty() {
    const { CONFIG, gameState, mapSystem } = ErligHan;
    const grid = document.getElementById("difficulty-grid");
    if (!grid) {
      return;
    }
    grid.innerHTML = "";
    for (let m = 1; m <= CONFIG.map.totalMaps; m += 1) {
      const unlocked = gameState.isMapUnlocked(m);
      const difficulty = gameState.difficultyForMap(m);
      const button = document.createElement("button");
      button.type = "button";
      button.className = `map-choice ${unlocked ? "is-unlocked" : "is-locked"}`;
      button.dataset.action = "select-map";
      button.dataset.map = String(m);
      button.disabled = !unlocked;
      button.setAttribute("aria-label", `${mapSystem.MAP_LAYOUTS[m].name}, ${difficulty.name}${unlocked ? "" : ", kilitli"}`);
      const image = document.createElement("img");
      image.className = "map-choice-img";
      image.src = `resimler/harita-${m}-arkaplan.jpg`;
      image.alt = "";
      image.decoding = "async";
      button.appendChild(image);
      grid.appendChild(button);
    }
  }

  /** Patron yenilince: sıradaki harita karanlıktan aydınlanarak açılır. */
  function playMapUnlock(mapNumber) {
    const { motion } = ErligHan;
    const button = document.querySelector(`.map-choice[data-map="${mapNumber}"]`);
    if (!button) {
      return Promise.resolve();
    }
    button.classList.add("is-unlocking");
    return motion.animate(button, [
      { filter: "brightness(0.25) saturate(0.2) blur(1px)", transform: "scale(0.96)" },
      { filter: "brightness(1.35) saturate(1.1)", transform: "scale(1.04)", offset: 0.65 },
      { filter: "none", transform: "none" }
    ], { duration: 1600, easing: "ease-out" }).then(() => {
      button.classList.remove("is-unlocking");
      button.focus({ preventScroll: true });
    });
  }

  /* ------------------------------- Otağ ------------------------------- */
  const REST_VIDEO = "videolar/otag.mp4";
  // Eller kâseyi kavrayıp kaldırmaya başlar (karelerden: ~4,2 sn kavrama, ~4,4 sn kalkış).
  const REST_LIFT_AT_SECONDS = 4.4;
  const REST_HOLD_MS = 1500; // Son kare tutulur, kâseye yakınlaşılır
  const REST_FADE_MS = 650;

  function setRestBar(hp, maxHp) {
    const fill = document.getElementById("rest-hp-fill");
    if (fill) {
      fill.style.width = `${maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0}%`;
    }
    setText("rest-hp-value", `${Math.round(hp)} / ${maxHp}`);
  }

  function setRestGain(amount) {
    const gain = document.getElementById("rest-gain");
    if (gain) {
      gain.textContent = amount > 0 ? `+${Math.round(amount)}` : "";
      gain.classList.toggle("is-shown", amount > 0);
    }
  }

  /** Otağ ekranının durgun hali (kayıttan dönüşte de kullanılır). */
  function renderRest(run) {
    setRestBar(run.hp, run.maxHp);
    setRestGain(0);
    const stage = document.getElementById("rest-stage");
    if (stage) {
      stage.classList.remove("is-zooming", "is-fading", "no-video");
    }
    if (run.restHealed === null) {
      setText("rest-status", `Canın ${run.hp} / ${run.maxHp}.`);
    } else {
      setText("rest-status", run.restHealed > 0
        ? `Dinlendin: +${run.restHealed} can. Canın ${run.hp} / ${run.maxHp}.`
        : `Canın zaten dolu: ${run.hp} / ${run.maxHp}.`);
    }
  }

  /** Can çubuğu dolar, yanında yeşil "+..." artar. */
  function fillRestBar(fromHp, toHp, maxHp, duration) {
    const { motion } = ErligHan;
    return motion.tween(duration, (t) => {
      const eased = 1 - Math.pow(1 - t, 3);
      const hp = fromHp + (toHp - fromHp) * eased;
      setRestBar(hp, maxHp);
      setRestGain(hp - fromHp);
    });
  }

  /** Videonun belirli bir saniyeye gelmesini bekler (video takılırsa süre sınırıyla). */
  function waitForVideoTime(video, seconds, limitMs) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          video.removeEventListener("timeupdate", check);
          video.removeEventListener("ended", finish);
          video.removeEventListener("error", finish);
          resolve();
        }
      };
      const check = () => {
        if (video.currentTime >= seconds) {
          finish();
        }
      };
      video.addEventListener("timeupdate", check);
      video.addEventListener("ended", finish);
      video.addEventListener("error", finish);
      global.setTimeout(finish, limitMs);
      check();
    });
  }

  function waitForVideoEnd(video, limitMs) {
    return new Promise((resolve) => {
      if (video.ended) {
        resolve();
        return;
      }
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          video.removeEventListener("ended", finish);
          video.removeEventListener("error", finish);
          resolve();
        }
      };
      video.addEventListener("ended", finish);
      video.addEventListener("error", finish);
      global.setTimeout(finish, limitMs);
    });
  }

  /**
   * Otağ sahnesi: video oynar; eller kâseyi kaldırınca can dolmaya başlar; video bitince son kare
   * tutulur ve yavaşça kâseye yakınlaşılır; sonra kararır. Video açılmazsa çubuk masanın üzerinde dolar.
   * Hareket azaltma açıksa bekleme süreleri kısalır.
   */
  async function playRestScene(fromHp, toHp, maxHp) {
    const { motion } = ErligHan;
    const stage = document.getElementById("rest-stage");
    const video = document.getElementById("rest-video");
    setRestBar(fromHp, maxHp);
    setRestGain(0);
    if (!stage || !video) {
      return;
    }
    stage.classList.remove("is-zooming", "is-fading", "no-video");
    let ok = false;
    try {
      if (video.getAttribute("src") !== REST_VIDEO) {
        video.src = REST_VIDEO;
      } else {
        video.currentTime = 0;
      }
      video.muted = false;
      applyVideoVolume(video);
      ok = await safePlayVideo(video);
    } catch (error) {
      ok = false;
    }
    if (!ok || video.error) {
      stage.classList.add("no-video");
      await fillRestBar(fromHp, toHp, maxHp, motion.dur(1400));
      await motion.wait(motion.dur(600));
    } else {
      await waitForVideoTime(video, REST_LIFT_AT_SECONDS, 8000);
      const filling = fillRestBar(fromHp, toHp, maxHp, motion.dur(2200));
      await waitForVideoEnd(video, 4000);
      video.pause();
      stage.classList.add("is-zooming");
      await Promise.all([filling, motion.wait(motion.dur(REST_HOLD_MS))]);
    }
    setRestBar(toHp, maxHp);
    stage.classList.add("is-fading");
    await motion.wait(motion.dur(REST_FADE_MS));
  }

  /** Otağdan çıkarken sahne temizlenir (video durur, kararma kalkar). */
  function resetRestScene() {
    const stage = document.getElementById("rest-stage");
    const video = document.getElementById("rest-video");
    if (video) {
      video.pause();
    }
    if (stage) {
      stage.classList.remove("is-zooming", "is-fading");
    }
  }

  /* ----------------------------- Oyun sonu ----------------------------- */
  /**
   * Zafer ekranı (24.12.2026 gece): "Ünvan kazandınız:", altında kocaman "Kutalmış" resmi ve Ana Menü.
   * Resim hafifçe büyüyerek ve bir kez parlayarak gelir (CSS; Azaltılmış animasyonda yalnızca belirir).
   */
  function renderGameEnd() {
    const img = document.getElementById("game-end-title-img");
    if (img) {
      img.classList.remove("is-arriving");
      void img.offsetWidth; // animasyon her gelişte baştan oynasın
      img.classList.add("is-arriving");
    }
  }

  /* ----------------------- Erlig Han'ın anlatımı (Harita 1) ----------------------- */
  // Diyalog çubuğu: yazı daktilo gibi harf harf çıkar. Çubuğa tıklayınca yazı tamamlanır,
  // bir daha tıklayınca sonraki ipucuna geçilir. Çubuk yalnızca kendi alanını kaplar.
  const dialogState = { id: null, text: "", shown: 0, timer: 0, pages: [], page: 0 };

  /**
   * Uzun konuşma küçültülmez, bölümlere ayrılır: cümleler, çubuğa iki-üç satır sığacak kadar
   * (bilgisayarda ~150, telefonda ~110 harf) bir araya toplanır. Tek cümle sınırı aşsa da bölünmez.
   */
  function splitDialog(text) {
    const limit = global.innerWidth < 700 ? 110 : 150;
    const sentences = text.split(/(?<=[.!?;:])\s+/);
    const pages = [];
    let current = "";
    sentences.forEach((sentence) => {
      const joined = current ? `${current} ${sentence}` : sentence;
      if (current && joined.length > limit) {
        pages.push(current);
        current = sentence;
      } else {
        current = joined;
      }
    });
    if (current) {
      pages.push(current);
    }
    return pages;
  }

  /** Sıradaki bölümü harf harf yazar. */
  function typeDialogPage() {
    stopTyping();
    dialogState.text = dialogState.pages[dialogState.page] || "";
    const bar = document.getElementById("tutorial-hint");
    if (bar) {
      bar.classList.toggle("has-more", dialogState.page < dialogState.pages.length - 1);
    }
    if (ErligHan.motion.prefersReducedMotion()) {
      dialogState.shown = dialogState.text.length;
      writeDialog();
      return;
    }
    dialogState.shown = 0;
    writeDialog();
    dialogState.timer = global.setInterval(() => {
      dialogState.shown += 1;
      writeDialog();
      if (dialogState.shown >= dialogState.text.length) {
        stopTyping();
      }
    }, TYPE_MS);
  }
  const TYPE_MS = 28;

  function stopTyping() {
    if (dialogState.timer) {
      global.clearInterval(dialogState.timer);
      dialogState.timer = 0;
    }
  }

  function writeDialog() {
    setText("tutorial-hint-text", dialogState.text.slice(0, dialogState.shown));
    const bar = document.getElementById("tutorial-hint");
    if (bar) {
      bar.classList.toggle("is-complete", dialogState.shown >= dialogState.text.length);
    }
  }

  /**
   * Çubuk ekranın en üstünde, ortada durur (CSS). Dar ekranda altındaki içerik çubuğun yüksekliği kadar
   * aşağı iner: yükseklik --dialog-room değişkeniyle bildirilir (görünmez tam metin yüksekliği baştan ayırır).
   */
  function placeDialog(bar) {
    const room = bar && !bar.hidden ? Math.ceil(bar.getBoundingClientRect().height) + 8 : 0;
    document.body.style.setProperty("--dialog-room", `${room}px`);
  }

  let dialogScrollBound = false;

  function renderTutorialHint() {
    const bar = document.getElementById("tutorial-hint");
    if (bar && !dialogScrollBound) {
      dialogScrollBound = true;
      const reposition = () => { if (!bar.hidden) { placeDialog(bar); } };
      const scene = document.querySelector(".table-scene");
      if (scene) {
        scene.addEventListener("scroll", reposition, { passive: true });
      }
      global.addEventListener("resize", reposition);
    }
    if (!bar) {
      return;
    }
    const hint = ErligHan.tutorial.peek();
    bar.hidden = !hint;
    if (!hint) {
      stopTyping();
      dialogState.id = null;
      placeDialog(bar);
      return;
    }
    // Dil değişince aynı ipucu yeni dilde baştan yazılır (kimlik + dil)
    const dialogKey = `${hint.id}|${ErligHan.lang.get()}`;
    if (dialogKey === dialogState.id) {
      placeDialog(bar);
      return;
    }
    const hintText = ErligHan.lang.hintText(hint);
    stopTyping();
    dialogState.id = dialogKey;
    dialogState.pages = splitDialog(hintText);
    dialogState.page = 0;
    setText("tutorial-hint-title", hint.title);
    setText("tutorial-hint-full", hintText);
    // Görünmez en uzun bölüm çubuğun yüksekliğini baştan ayırır: yazı çıkarken çubuk büyümez
    setText("tutorial-hint-ghost", dialogState.pages.reduce((a, b) => (b.length > a.length ? b : a), ""));
    placeDialog(bar);
    typeDialogPage();
  }

  /** Çubuğa tıklama: yazı bitmediyse tamamlar, sonraki bölüm varsa ona geçer (true döner); bittiyse false (sonraki ipucuna geçilir). */
  function completeDialog() {
    if (dialogState.id && dialogState.shown < dialogState.text.length) {
      stopTyping();
      dialogState.shown = dialogState.text.length;
      writeDialog();
      return true;
    }
    if (dialogState.id && dialogState.page < dialogState.pages.length - 1) {
      dialogState.page += 1;
      typeDialogPage();
      return true;
    }
    return false;
  }

  /**
   * Deste inceleme penceresi: 52 kartı takım takım listeler, kullanılmış olanları çarpılar.
   */
  function renderDeckView(combatState) {
    const grid = document.getElementById("deck-dialog-grid");
    const summary = document.getElementById("deck-dialog-summary");
    if (!grid || !summary || !combatState) {
      return;
    }

    const { cardData, combat } = ErligHan;
    grid.innerHTML = "";

    cardData.SUITS.forEach((suit) => {
      const row = document.createElement("section");
      row.className = "deck-view-row";
      row.setAttribute("aria-label", suit.name);

      const title = document.createElement("h3");
      title.className = "deck-view-suit";
      title.textContent = suit.name;

      const list = document.createElement("ul");
      list.className = "deck-view-list";

      cardData.RANK_DEFINITIONS.forEach((rank) => {
        const cardId = `${suit.id}-${rank.key}`;
        const isUsed = combat.isCardUsed(combatState, cardId);
        const isCritical = cardData.isCriticalRank(rank.key);

        const item = document.createElement("li");
        item.className = "deck-view-card";
        item.classList.toggle("is-used", isUsed);
        item.classList.toggle("is-critical", isCritical);
        item.setAttribute(
          "aria-label",
          `${suit.name} ${rank.displayName}${isCritical ? ", kritik" : ""}${isUsed ? ", kullanılmış" : ""}`
        );
        const image = document.createElement("img");
        image.src = cardData.getCardImagePath(suit.id, rank.key);
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        item.appendChild(image);
        list.appendChild(item);
      });

      row.append(title, list);
      grid.appendChild(row);
    });

    summary.textContent =
      `Destede ${combatState.drawPile.length} · Atılan ${combatState.discardPile.length} · ` +
      `Kullanılmış ${combatState.usedCardIds.length} / ${cardData.TOTAL_CARDS}`;
  }

  /**
   * Yerel <dialog> penceresini açar. Açıkken tekrar açılmaz (çift tıklama koruması).
   */
  function openDialog(dialogId) {
    const dialog = document.getElementById(dialogId);
    if (!dialog || dialog.open) {
      return;
    }
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialogId) {
    const dialog = document.getElementById(dialogId);
    if (!dialog || !dialog.open) {
      return;
    }
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  /**
   * Ayarlar → Animasyonlar: Açık / Azaltılmış. Oyun tercihi sistem ayarından önce gelir (varsayılan Açık).
   * Sistem hareket azaltma istiyorsa bilgi olarak yazılır ama oyunu etkilemez.
   */
  function updateReducedMotionStatus() {
    const toggle = document.getElementById("animations-toggle");
    const target = document.getElementById("settings-reduced-motion");
    const reduced = ErligHan.motion.prefersReducedMotion();
    if (toggle) {
      toggle.textContent = reduced ? "Azaltılmış" : "Açık";
      toggle.setAttribute("aria-pressed", reduced ? "false" : "true");
      toggle.setAttribute("aria-label", `Animasyonlar: ${reduced ? "Azaltılmış" : "Açık"}. Değiştirmek için bas.`);
    }
    if (target) {
      const systemReduced = typeof global.matchMedia === "function" &&
        global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.textContent = (reduced
        ? "Azaltılmış: animasyonlar kısalır, geçişler kapanır."
        : "Açık: bütün animasyonlar oynar.") +
        (systemReduced ? " (Sistemin hareket azaltma ayarı açık; oyunda bu seçenek geçerlidir.)" : "");
    }
  }

  /** Ayarlar ekranındaki müzik denetimleri (açık/kapalı, ses seviyesi). */
  function renderMusicSettings(state) {
    const toggle = document.getElementById("music-toggle");
    const slider = document.getElementById("music-volume");
    const output = document.getElementById("music-volume-value");
    const status = document.getElementById("music-status");
    if (!toggle || !slider) {
      return;
    }
    const percent = Math.round(state.musicVolume * 100);
    toggle.textContent = state.musicOn ? "Açık" : "Kapalı";
    toggle.setAttribute("aria-pressed", String(state.musicOn));
    toggle.setAttribute("aria-label", state.musicOn ? "Müzik açık, kapatmak için bas" : "Müzik kapalı, açmak için bas");
    slider.value = String(percent);
    slider.setAttribute("aria-valuetext", `%${percent}`);
    slider.disabled = !state.available;
    toggle.disabled = !state.available;
    if (output) {
      output.textContent = `%${percent}`;
    }
    if (status) {
      status.hidden = state.available;
    }
  }

  /* ------------------------------------------------------------------
     * Açılış: tarayıcı engellerse siyah ekranda yalnızca logo (yazı yok). Tarayıcılar dokunuş olmadan ses çalmaz;
     * dokununca başlangıç videosu ve müzik aynı anda başlar (videonun sesi müziğin altında kısık).
     * Video biter ya da "Geç"/Esc ile atlanırsa son karesinde durur; bu donmuş kare ana menü ve
     * diğer menü ekranlarının (harita seçimi) arka planı olur.
     * ------------------------------------------------------------------ */
  let finishIntroCallback = null;
  let introStarted = false;

  // Son kareyi göstermek için bitişin hemen öncesine gidilir (tam sona gitmek bazı tarayıcılarda boş kare verir).
  const LAST_FRAME_OFFSET_SECONDS = 0.05;

  function seekToLastFrame(video) {
    video.pause();
    if (video.ended) {
      return; // Doğal bitişte video zaten son karede durur.
    }
    const seek = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        video.currentTime = Math.max(0, video.duration - LAST_FRAME_OFFSET_SECONDS);
      }
    };
    if (video.readyState >= 1) {
      seek();
    } else {
      video.addEventListener("loadedmetadata", seek, { once: true });
    }
  }

  /** Videonun kendi sesi müziğin altında kısık kalır; müzik kapalıysa video sesi de kısık kalır. */
  function applyVideoVolume(video) {
    try {
      video.volume = ErligHan.CONFIG.music.videoVolume;
    } catch (error) {
      // Bazı tarayıcılar ses seviyesini yalnızca okunur tutar.
    }
  }

  /** play() denemesi: sesli olmazsa sessiz dener; o da olmazsa denetimleri gösterir. */
  function safePlayVideo(video) {
    let attempt;
    try {
      attempt = video.play();
    } catch (error) {
      return Promise.resolve(false);
    }
    if (!attempt || typeof attempt.catch !== "function") {
      return Promise.resolve(true);
    }
    return attempt.then(() => true).catch(() => {
      video.muted = true;
      let second;
      try {
        second = video.play();
      } catch (error) {
        return false;
      }
      return second && typeof second.then === "function" ? second.then(() => true, () => false) : true;
    });
  }

  /**
   * Başlangıç katmanını menü arka planına dönüştürür: Geç düğmesi gizlenir,
   * ekran okuyuculardan gizlenir ve içerik bu katmanın üzerinde görünür.
   */
  function turnIntroIntoBackdrop(overlay) {
    const skipBtn = document.getElementById("intro-skip");
    const tapBtn = document.getElementById("intro-tap");
    if (skipBtn) {
      skipBtn.hidden = true;
    }
    if (tapBtn) {
      tapBtn.hidden = true;
    }
    overlay.classList.remove("is-waiting", "is-playing");
    overlay.classList.add("is-backdrop");
    overlay.removeAttribute("role");
    overlay.removeAttribute("aria-modal");
    overlay.removeAttribute("aria-label");
    overlay.setAttribute("aria-hidden", "true");
  }

  function finishIntro() {
    if (!finishIntroCallback) {
      return;
    }
    stopAnyKeyStart();
    const done = finishIntroCallback;
    finishIntroCallback = null;

    const overlay = document.getElementById("intro-overlay");
    const video = document.getElementById("intro-video");
    const app = document.getElementById("app");
    if (video) {
      video.controls = false;
      seekToLastFrame(video);
    }
    if (overlay) {
      turnIntroIntoBackdrop(overlay);
    }
    if (app) {
      app.inert = false;
    }
    done();
  }

  /**
   * Açılış videosunu oynatır. withFade = true: dokunuştan sonra siyah ekran yaklaşık 1 saniyede solar.
   * withFade = false: tarayıcı kendiliğinden oynatmaya izin verdi; siyah ekran hiç görünmez.
   */
  function startIntroPlayback(withFade) {
    const overlay = document.getElementById("intro-overlay");
    const tapBtn = document.getElementById("intro-tap");
    const skipBtn = document.getElementById("intro-skip");
    stopAnyKeyStart();
    if (tapBtn) {
      tapBtn.hidden = true;
    }
    if (skipBtn) {
      skipBtn.hidden = false;
      skipBtn.focus();
    }
    overlay.classList.remove("is-waiting", "is-probing");
    overlay.classList.toggle("no-fade", !withFade);
    overlay.classList.add("is-playing");
  }

  /** Dokunuş: siyah ekran solar, altından başlangıç videosu gelir, müzik aynı anda yumuşakça başlar. */
  function beginIntro() {
    if (!finishIntroCallback || introStarted) {
      return;
    }
    introStarted = true;
    const video = document.getElementById("intro-video");
    ErligHan.music.startWithGesture();
    if (!video || video.error) {
      finishIntro(); // Video yoksa doğrudan ana menü (müzik yine başlar)
      return;
    }
    startIntroPlayback(true);
    applyVideoVolume(video);
    safePlayVideo(video).then((ok) => {
      if (!ok && finishIntroCallback) {
        video.controls = true;
      }
    });
  }

  /** Tarayıcı engellerse: düz siyah ekran, ortada yalnızca yeni logo hafifçe parlayıp söner (yazı yok). */
  function showTapPrompt() {
    const overlay = document.getElementById("intro-overlay");
    const tapBtn = document.getElementById("intro-tap");
    if (!finishIntroCallback || introStarted || !overlay) {
      return;
    }
    overlay.classList.remove("is-probing");
    overlay.classList.add("is-waiting");
    if (tapBtn) {
      tapBtn.hidden = false;
      tapBtn.focus();
    }
    document.addEventListener("keydown", anyKeyStart, true);
  }

  // Siyah ekranda herhangi bir tuş da başlatır (Tab odak gezdirmek için serbest kalır).
  function anyKeyStart(event) {
    if (event.key === "Tab") {
      return;
    }
    event.preventDefault();
    beginIntro();
  }

  function stopAnyKeyStart() {
    document.removeEventListener("keydown", anyKeyStart, true);
  }

  /** Sayfa açılınca video ve müzik dokunuş beklemeden başlatılmayı dener (sessize düşmeden). */
  function tryAutoplayIntro() {
    const video = document.getElementById("intro-video");
    if (!video || video.error) {
      showTapPrompt();
      return;
    }
    applyVideoVolume(video);
    let attempt = null;
    try {
      attempt = video.play();
    } catch (error) {
      attempt = null;
    }
    if (!attempt || typeof attempt.then !== "function") {
      showTapPrompt();
      return;
    }
    attempt.then(() => {
      if (!finishIntroCallback || introStarted) {
        return;
      }
      introStarted = true;
      ErligHan.music.tryAutoplay();
      startIntroPlayback(false);
    }).catch(() => showTapPrompt());
  }

  function playIntro(onDone) {
    const overlay = document.getElementById("intro-overlay");
    const video = document.getElementById("intro-video");
    const app = document.getElementById("app");

    if (!overlay) {
      onDone();
      return;
    }

    finishIntroCallback = onDone;
    overlay.hidden = false;
    overlay.classList.remove("is-waiting");
    overlay.classList.add("is-probing");
    if (app) {
      app.inert = true;
    }
    if (video) {
      video.addEventListener("ended", finishIntro, { once: true });
      // Video yüklenemezse doğrudan ana menüye geçilir.
      video.addEventListener("error", () => {
        if (introStarted) {
          finishIntro();
        } else {
          showTapPrompt();
        }
      }, { once: true });
    }
    tryAutoplayIntro();
  }

  function isIntroActive() {
    return finishIntroCallback !== null;
  }

  function isIntroWaiting() {
    return finishIntroCallback !== null && !introStarted;
  }

  /* ------------------------------------------------------------------
     * Ara videolar (masaya eğilme, bitiş). Oynatılır; biter, atlanır ya da dosya yoksa çözülür.
     * keepAsBackdrop: son karesinde kalır ve oyun sonu ekranının arka planı olur.
     * ------------------------------------------------------------------ */
  let finishCutsceneCallback = null;

  function finishCutscene() {
    if (finishCutsceneCallback) {
      const done = finishCutsceneCallback;
      finishCutsceneCallback = null;
      done();
    }
  }

  function isCutsceneActive() {
    return finishCutsceneCallback !== null;
  }

  /** Ara video katmanını gizler (masaya eğilmeden sonra masa resmi aynı kareyi gösterir). */
  function hideCutscene() {
    const overlay = document.getElementById("cutscene");
    const video = document.getElementById("cutscene-video");
    if (video) {
      video.pause();
    }
    if (!overlay || overlay.hidden) {
      return;
    }
    overlay.classList.remove("is-playing");
    // Videonun son karesi masa resmiyle aynıdır; yine de küçük farkı gizlemek için kısa, yumuşak bir solma
    const ms = ErligHan.motion.dur(350);
    if (ms <= 0) {
      overlay.hidden = true;
      overlay.classList.remove("is-backdrop");
      return;
    }
    overlay.style.pointerEvents = "none";
    ErligHan.motion.animate(overlay, [{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out" }).then(() => {
      overlay.style.pointerEvents = "";
      if (!overlay.classList.contains("is-playing")) {
        overlay.hidden = true;
        overlay.classList.remove("is-backdrop");
      }
    });
  }

  function playCutscene(src, keepAsBackdrop) {
    const overlay = document.getElementById("cutscene");
    const video = document.getElementById("cutscene-video");
    const skipBtn = document.getElementById("cutscene-skip");
    const app = document.getElementById("app");
    if (!overlay || !video) {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      let played = false;
      const cleanup = () => {
        video.removeEventListener("ended", onEnd);
        video.removeEventListener("error", onError);
        if (app) {
          app.inert = false;
        }
        if (skipBtn) {
          skipBtn.hidden = true;
        }
        seekToLastFrame(video);
        overlay.classList.remove("is-playing");
        if (keepAsBackdrop && played) {
          overlay.classList.add("is-backdrop");
        }
        resolve(played);
      };
      const onEnd = () => finishCutscene();
      const onError = () => {
        played = false;
        finishCutscene();
      };
      finishCutsceneCallback = cleanup;

      overlay.classList.remove("is-backdrop");
      overlay.hidden = false;
      overlay.classList.add("is-playing");
      if (skipBtn) {
        skipBtn.hidden = false;
        skipBtn.focus();
      }
      if (app) {
        app.inert = true;
      }
      video.addEventListener("ended", onEnd);
      video.addEventListener("error", onError);
      video.muted = false;
      applyVideoVolume(video);
      if (video.getAttribute("src") !== src) {
        video.src = src;
      } else {
        video.currentTime = 0;
      }
      played = true;
      safePlayVideo(video).then((ok) => {
        if (!ok && finishCutsceneCallback === cleanup) {
          played = false;
          finishCutscene(); // Oynatılamıyorsa beklemeden geçilir (sade geçiş kullanılır).
        }
      });
    });
  }

  ErligHan.ui = {
    showScreen,
    showFeedback,
    clearFeedbackBanners,
    playIntro,
    beginIntro,
    finishIntro,
    isIntroActive,
    isIntroWaiting,
    playCutscene,
    finishCutscene,
    isCutsceneActive,
    hideCutscene,
    playRestScene,
    resetRestScene,
    renderKilim,
    sealCategoryClass,
    renderLanguageButtons,
    pulseSeals,
    findActedSeals,
    sortHandForDisplay,
    renderMainMenu,
    renderMap,
    renderCombat,
    renderShop,
    renderReplaceDialog,
    renderDifficulty,
    playMapUnlock,
    toggleSealInfo,
    bindTooltipFit,
    syncKilimHeight,
    renderRest,
    renderGameEnd,
    renderTutorialHint,
    completeDialog,
    renderDeckView,
    openDialog,
    closeDialog,
    updateReducedMotionStatus,
    renderMusicSettings
  };
})(window);
