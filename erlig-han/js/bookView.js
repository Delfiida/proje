/**
 * bookView.js — Masadaki kitap (arayüz; oyun kuralı tanımlamaz).
 *
 * Gerçek bir kitap gibi açılır: kenarındaki ayraçlar (Oyun Rehberi, Mühürler, Ayarlar) o bölüme götürür.
 * İçerik oyunun kendi verilerinden yazılır (comboConfig, cardData, CONFIG, mapSystem, sealData, saveSystem)
 * ve sayfalara bölünür: sığmayan blok sonraki sayfaya geçer, kaydırma çubuğu yoktur.
 * Bilgisayarda iki sayfa (sol + sağ), telefonda tek sayfa görünür.
 * Sağ sayfaya dokununca ileri, sol sayfaya dokununca geri çevrilir (3B, ~0,5 sn); ← → oklar ve parmakla
 * kaydırma da çalışır. Sayfadaki düğmelere basmak sayfayı çevirmez.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const TURN_MS = 500;
  const SWIPE_PX = 40;

  // Kombinasyon örnekleri: oyunun kart resimleriyle küçük bir el. Her örnek açılışta comboConfig ile doğrulanır.
  const COMBO_EXAMPLES = {
    yalin: { cards: ["igac-2", "od-9", "suv-5"], note: "Kombinasyon yoksa seçilenlerin en yüksek çarpısız kartı sayılır." },
    ikiz: { cards: ["igac-7", "od-7"], note: "Aynı değerde iki kart." },
    cifte_ikiz: { cards: ["igac-7", "od-7", "temur-9", "suv-9"], note: "İki ayrı ikiz." },
    ucleme: { cards: ["igac-8", "od-8", "suv-8"], note: "Aynı değerde üç kart." },
    dortleme: { cards: ["igac-4", "od-5", "temur-6", "suv-7", "igac-8"], note: "Ardışık beş kart, takım fark etmez." },
    akin: { cards: ["od-2", "od-5", "od-7", "od-9", "od-komut-1"], note: "Aynı takımdan beş kart." },
    orda: { cards: ["igac-6", "od-6", "suv-6", "temur-3", "igac-3"], note: "Bir Üçleme ve bir İkiz." },
    ulu_kurultay: { cards: ["igac-9", "od-9", "temur-9", "suv-9"], note: "Aynı değerde dört kart." },
    altin_orda: { cards: ["suv-5", "suv-6", "suv-7", "suv-8", "suv-9"], note: "Aynı takımdan ardışık beş kart." },
    erligin_eli: { cards: ["temur-10", "temur-komut-1", "temur-komut-2", "temur-komut-3", "temur-0"], note: "Aynı takımdan 10, üç Komut ve As." }
  };

  // Çarpılı kart kuralı: mühürsüz iki 7 ile İkiz (PROJE.md 4.3)
  const CROSS_EXAMPLES = [
    { crossed: [], total: 34, text: "İkisi çarpısız: 20 + 7 + 7" },
    { crossed: ["od-7"], total: 27, text: "Biri çarpılı: 20 + 7 + 0" },
    { crossed: ["igac-7", "od-7"], total: 20, text: "İkisi çarpılı: yalnız temel 20" }
  ];

  const state = {
    pages: [],          // sayfa öğeleri (sırayla)
    sections: {},       // bölüm kimliği → ilk sayfa
    index: 0,           // solda (telefonda tek) duran sayfanın sırası
    single: false,
    turning: false,
    bound: false,
    ask: ""
  };

  /* ------------------------------ Yardımcılar ------------------------------ */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      // Sayfalar ölçülerek bölündüğü için yazı burada, eklenmeden önce seçili dile çevrilir.
      node.textContent = ErligHan.lang.tr(text);
    }
    return node;
  }

  function block(className, children) {
    const node = el("section", `book-block ${className || ""}`.trim());
    (children || []).forEach((child) => child && node.appendChild(child));
    return node;
  }

  function cardById(id) {
    const { cardData } = ErligHan;
    if (!state.deck) {
      state.deck = cardData.createStandardDeck();
    }
    return state.deck.find((card) => card.id === id);
  }

  /** Oyunun kart resmi (küçük). Çarpılı kart koyu ve kırmızı çarpılı görünür. */
  function cardImage(id, crossed) {
    const card = cardById(id);
    const wrap = el("span", `book-card${crossed ? " is-crossed" : ""}${card && card.isCritical ? " is-critical" : ""}`);
    const img = el("img");
    img.src = card ? card.imagePath : "";
    img.alt = "";
    img.loading = "lazy";
    wrap.appendChild(img);
    wrap.setAttribute("aria-hidden", "true");
    return wrap;
  }

  function hand(ids, crossedIds) {
    const row = el("span", "book-hand");
    ids.forEach((id) => row.appendChild(cardImage(id, crossedIds && crossedIds.includes(id))));
    return row;
  }

  function title(text) {
    return block("book-title-block", [el("h3", "book-title", text)]);
  }

  /** Örnek elin gerçekten o kombinasyonu kurduğunu oyunun kendi tespitiyle doğrular. */
  function detectCombo(ids) {
    const { comboConfig } = ErligHan;
    const cards = ids.map(cardById).filter(Boolean).map((card) => Object.assign({}, card, { isUsed: false }));
    const matched = comboConfig.detectMatchingCombos(cards, {});
    const best = comboConfig.resolvePriorityCombo(matched);
    return best ? best.id : null;
  }

  /* ------------------------------ Oyun Rehberi ------------------------------ */
  function guideBlocks() {
    const { comboConfig, cardData, CONFIG, mapSystem } = ErligHan;
    const player = CONFIG.player;
    const blocks = [title("Oyun Rehberi")];

    blocks.push(block("book-lead", [el("p", "book-text",
      `Elinde ${player.handSize} kart olur. En çok ${player.maxSelectedCards} kart seç, Saldır'a bas: vuruş, kombinasyonun temel hasarı ile onu kuran kartların puanıdır.`)]));

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Kombinasyonlar")]));
    comboConfig.COMBO_CONFIG.slice().sort((a, b) => a.order - b.order).forEach((combo) => {
      const example = COMBO_EXAMPLES[combo.id];
      if (!example) {
        return;
      }
      const ok = detectCombo(example.cards) === combo.id;
      const head = el("p", "book-combo-head");
      const name = el("strong", "book-combo-name");
      name.textContent = combo.name; // kombinasyon adı çevrilmez
      const gloss = ErligHan.lang.comboGloss(combo); // İngilizcede "(Pair)" gibi kısa karşılık, adın altında
      if (gloss) {
        const small = el("span", "book-combo-gloss");
        small.textContent = `(${gloss})`;
        name.append(small);
      }
      head.append(name, el("span", "book-combo-dmg", combo.id === "yalin" ? "kart değeri" : `${combo.baseDamage}`));
      blocks.push(block(`book-combo${ok ? "" : " is-unverified"}`, [
        hand(example.cards),
        head,
        el("p", "book-combo-note", example.note)
      ]));
    });

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Çarpılı kart")]));
    blocks.push(block("book-lead", [el("p", "book-text",
      "Kullandığın ve attığın kartlar bu harita boyunca çarpılı kalır. Çarpılı kart kombinasyon kurar, +0 ekler; temel hasar yine gelir.")]));
    CROSS_EXAMPLES.forEach((example) => {
      const head = el("p", "book-combo-head");
      head.append(el("strong", "book-combo-name", "İkiz"), el("span", "book-combo-dmg", String(example.total)));
      blocks.push(block("book-combo", [hand(["igac-7", "od-7"], example.crossed), head, el("p", "book-combo-note", example.text)]));
    });

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Takımlar")]));
    const suits = el("div", "book-suits");
    cardData.SUITS.forEach((suit) => {
      const item = el("span", "book-suit");
      item.append(cardImage(`${suit.id}-7`), el("span", "book-suit-name", suit.name));
      suits.appendChild(item);
    });
    blocks.push(block("book-suits-block", [suits]));

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Kart değerleri")]));
    const values = el("div", "book-values");
    const ace = cardData.RANK_DEFINITIONS.find((rank) => rank.isPrimeZero);
    const command = cardData.RANK_DEFINITIONS.find((rank) => rank.isCommandCard);
    [["igac-2", "2"], ["igac-9", "9"], ["igac-10", "10"], ["igac-komut-1", String(command.pointValue)], ["igac-0", String(ace.pointValue)]]
      .forEach(([id, value]) => {
        const item = el("span", "book-value");
        item.append(cardImage(id), el("span", "book-value-num", `+${value}`));
        values.appendChild(item);
      });
    blocks.push(block("book-values-block", [values,
      el("p", "book-combo-note", "Altın kenarlı kartlar kritiktir: As, 10 ve Komut.")]));

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Sayaç ve atma hakkı")]));
    const coin = el("span", "book-coin");
    const coinImg = el("img");
    coinImg.src = "resimler/sayac.png";
    coinImg.alt = "";
    coin.append(coinImg, el("strong", "book-coin-num", "3"));
    const coinRow = el("div", "book-icon-row");
    coinRow.append(coin, el("p", "book-text", "Her saldırında sikke bir azalır; sıfırda canavar vurur ve sayaç yeniden dolar."));
    const discard = el("span", "book-discard", "At");
    discard.appendChild(el("span", "book-discard-num", String(player.discardsPerCombat)));
    const discardRow = el("div", "book-icon-row");
    discardRow.append(discard, el("p", "book-text",
      `Her savaşta ${player.discardsPerCombat} atma hakkın var; bir atışta en çok ${player.maxSelectedCards} kart, yerine yenileri gelir.`));
    blocks.push(block("book-icons-block", [coinRow]));
    blocks.push(block("book-icons-block", [discardRow]));

    blocks.push(block("book-sub-block", [el("h4", "book-sub", "Harita sembolleri")]));
    const names = mapSystem.SYMBOL_NAMES;
    const symbolText = {
      savas: "Sıradan bir canavar.",
      elit: `Güçlü canavar; akçesi bazen ${CONFIG.rewards.eliteCritMultiplier} katı.`,
      patron: "Haritanın efendisi; yenince sıradaki harita açılır.",
      dukkan: `Akçen yettikçe ${CONFIG.shop.offerCount} mühürden istediğini al.`,
      otag: `Kaybettiğin canın %${Math.round(CONFIG.rest.healMissingRatio * 100)}'ı geri gelir.`
    };
    Object.keys(symbolText).forEach((key) => {
      const row = el("div", "book-icon-row");
      const img = el("img", "book-symbol");
      img.src = `resimler/sembol-${key}.png`;
      img.alt = "";
      const text = el("p", "book-text");
      const label = el("strong");
      label.textContent = `${ErligHan.lang.tr(names[key])}: `;
      text.append(label, document.createTextNode(ErligHan.lang.tr(symbolText[key])));
      row.append(img, text);
      blocks.push(block("book-icons-block", [row]));
    });
    return blocks;
  }

  /* ------------------------------ Mühürler ------------------------------ */
  function sealBlocks() {
    const { sealData, saveSystem } = ErligHan;
    const blocks = [title("Mühürler")];
    const found = sealData.SEALS.filter((seal) => saveSystem.isSealDiscovered(seal.id)).length;
    blocks.push(block("book-lead", [el("p", "book-text",
      `Bulduğun mühürler: ${found} / ${sealData.SEALS.length} · Nadir: ${saveSystem.countDiscoveredRare()} / 24. Bulmadıkların gizli kalır.`)]));
    sealData.SEAL_CATEGORIES.forEach((category) => {
      blocks.push(block("book-sub-block", [el("h4", "book-sub", category)]));
      sealData.getSealsByCategory(category).forEach((seal) => {
        const known = saveSystem.isSealDiscovered(seal.id);
        const stone = el("span", `seal-stone book-stone ${ErligHan.ui.sealCategoryClass(seal)}${seal.rarity === "Nadir" ? " is-rare" : ""}${known ? "" : " is-unknown"}`);
        stone.setAttribute("aria-hidden", "true");
        stone.appendChild(el("span", "seal-stone-face", known ? seal.icon : "?"));
        const body = el("div", "book-seal-body");
        if (known) {
          const head = el("p", "book-seal-head");
          const name = el("strong");
          name.textContent = seal.name; // mühür adı çevrilmez
          const meta = el("span", "book-seal-meta");
          meta.textContent = ` · ${ErligHan.lang.tr(seal.rarity)} · ${seal.cost} akçe`;
          head.append(name, meta);
          body.append(head, el("p", "book-seal-desc", seal.description));
        } else {
          body.append(el("p", "book-seal-head is-unknown", `? ? ? · ${seal.rarity}`));
        }
        const row = el("div", "book-seal");
        row.append(stone, body);
        blocks.push(block("book-seal-block", [row]));
      });
    });
    return blocks;
  }

  /* ------------------------------ Ayarlar ------------------------------ */
  function templateBlocks(templateId) {
    const template = document.getElementById(templateId);
    if (!template) {
      return [];
    }
    const copy = template.content.cloneNode(true);
    ErligHan.lang.translateTree(copy);
    return Array.from(copy.children);
  }

  function settingsBlocks() {
    return [title("Ayarlar")].concat(templateBlocks("book-settings-template"));
  }

  function creditBlocks() {
    return [title("Emeği Geçenler")].concat(templateBlocks("book-credits-template"));
  }

  /* ------------------------------ Sayfalara bölme ------------------------------ */
  function makePage(section) {
    const page = el("div", "book-page");
    page.dataset.section = section;
    const body = el("div", "book-page-body");
    const foot = el("span", "book-page-num");
    foot.setAttribute("aria-hidden", "true");
    page.append(body, foot);
    return page;
  }

  /**
   * Bloklar ölçü alanında sırayla sayfaya konur; sayfa taşarsa blok sonraki sayfaya geçer.
   * Her bölüm yeni sayfada başlar.
   */
  function paginate(sections) {
    const measure = document.querySelector("#book-dialog .book-measure");
    const pages = [];
    const starts = {};
    sections.forEach(({ id, blocks }) => {
      // İki sayfalı görünümde her bölüm sol sayfada başlar: gerekirse boş sayfa eklenir.
      if (!state.single && pages.length % 2 === 1) {
        pages.push(blankPage());
      }
      let page = makePage(id);
      measure.replaceChildren(page);
      let body = page.querySelector(".book-page-body");
      starts[id] = pages.length;
      pages.push(page);
      blocks.forEach((node) => {
        body.appendChild(node);
        if (body.scrollHeight > body.clientHeight + 1 && body.children.length > 1) {
          body.removeChild(node);
          // Ara başlık sayfanın dibinde yalnız kalmaz: ardındaki blokla birlikte yeni sayfaya geçer.
          const carry = [];
          while (body.children.length > 1 && body.lastElementChild.classList.contains("book-sub-block")) {
            carry.unshift(body.lastElementChild);
            body.removeChild(body.lastElementChild);
          }
          page = makePage(id);
          measure.replaceChildren(page);
          body = page.querySelector(".book-page-body");
          carry.forEach((item) => body.appendChild(item));
          body.appendChild(node);
          pages.push(page);
        }
      });
    });
    measure.replaceChildren();
    pages.forEach((page, i) => {
      const num = page.querySelector(".book-page-num");
      if (num) {
        num.textContent = String(i + 1);
      }
    });
    return { pages, starts };
  }

  function isSingle() {
    return global.matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches;
  }

  /** Kitabı yeniden yazar ve sayfalara böler (açılınca ve ekran boyutu değişince). */
  function layout(keepSection) {
    const dialog = document.getElementById("book-dialog");
    if (!dialog) {
      return;
    }
    const previous = keepSection || (state.pages[state.index] && state.pages[state.index].dataset.section) || "rehber";
    state.single = isSingle();
    dialog.classList.toggle("is-single", state.single);
    state.deck = null;
    const result = paginate([
      { id: "rehber", blocks: guideBlocks() },
      { id: "muhurler", blocks: sealBlocks() },
      { id: "ayarlar", blocks: settingsBlocks() },
      { id: "emek", blocks: creditBlocks() }
    ]);
    state.pages = result.pages;
    state.sections = result.starts;
    state.ask = "";
    state.index = alignIndex(state.sections[previous] || 0);
    showSpread();
    ErligHan.ui.renderLanguageButtons();
    ErligHan.ui.renderMusicSettings(ErligHan.music.getState());
    ErligHan.ui.updateReducedMotionStatus();
  }

  /** İki sayfalı görünümde sol sayfa çift sıradadır. */
  function alignIndex(index) {
    const max = Math.max(0, state.pages.length - 1);
    const clamped = Math.max(0, Math.min(max, index));
    return state.single ? clamped : clamped - (clamped % 2);
  }

  function slot(side) {
    return document.querySelector(`#book-dialog .book-slot-${side}`);
  }

  function blankPage() {
    return el("div", "book-page is-blank");
  }

  function pageAt(index) {
    return state.pages[index] || blankPage();
  }

  function showSpread() {
    const left = slot("left");
    const right = slot("right");
    if (!left || !right) {
      return;
    }
    left.replaceChildren(pageAt(state.index));
    right.replaceChildren(state.single ? blankPage() : pageAt(state.index + 1));
    markTabs();
    const status = document.getElementById("book-page-status");
    if (status) {
      const last = state.single ? state.index + 1 : Math.min(state.pages.length, state.index + 2);
      status.textContent = `Sayfa ${state.index + 1}${state.single || last === state.index + 1 ? "" : `–${last}`} / ${state.pages.length}`;
    }
  }

  function markTabs() {
    const current = state.pages[state.index] ? state.pages[state.index].dataset.section : "";
    const section = current === "emek" ? "ayarlar" : current;
    document.querySelectorAll("#book-dialog .book-tab").forEach((tab) => {
      const active = tab.dataset.section === section;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  /* ------------------------------ Sayfa çevirme ------------------------------ */
  /** Kopya sayfa: kimlikler silinir (aynı kimlik iki kez bulunmasın), tıklanmaz. */
  function ghost(page) {
    const copy = page.cloneNode(true);
    copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    copy.setAttribute("aria-hidden", "true");
    return copy;
  }

  /**
   * Bir yaprak 3B döner (~0,5 sn). İleri: sağ sayfanın üstündeki yaprak sırttan sola döner, arkasında yeni sol sayfa.
   * Geri: sol sayfanın üstündeki yaprak sağa döner, arkasında yeni sağ sayfa. Telefonda tek sayfa sola devrilir.
   */
  function turnTo(target) {
    const next = alignIndex(target);
    if (state.turning || next === state.index) {
      return Promise.resolve();
    }
    const forward = next > state.index;
    const oldIndex = state.index;
    const spread = document.querySelector("#book-dialog .book-spread");
    const motion = ErligHan.motion;
    if (!spread || motion.dur(TURN_MS) <= 0 || !spread.animate) {
      state.index = next;
      showSpread();
      return Promise.resolve();
    }
    state.turning = true;
    const leaf = el("div", `book-leaf ${forward ? "is-forward" : "is-back"}${state.single ? " is-single" : ""}`);
    const front = el("div", "book-leaf-face is-front");
    const back = el("div", "book-leaf-face is-back");
    let underLeft;
    let underRight;
    if (state.single) {
      front.appendChild(ghost(pageAt(forward ? oldIndex : next)));
      back.appendChild(blankPage());
      underLeft = forward ? pageAt(next) : pageAt(oldIndex);
    } else if (forward) {
      front.appendChild(ghost(pageAt(oldIndex + 1)));
      back.appendChild(ghost(pageAt(next)));
      underLeft = pageAt(oldIndex);
      underRight = pageAt(next + 1);
    } else {
      front.appendChild(ghost(pageAt(oldIndex)));
      back.appendChild(ghost(pageAt(next + 1)));
      underLeft = pageAt(next);
      underRight = pageAt(oldIndex + 1);
    }
    leaf.append(front, back);
    // Yaprağın altında görünen sayfalar
    slot("left").replaceChildren(underLeft);
    if (!state.single) {
      slot("right").replaceChildren(underRight);
    }
    spread.appendChild(leaf);
    const from = state.single ? (forward ? 0 : -180) : 0;
    const to = state.single ? (forward ? -180 : 0) : (forward ? -180 : 180);
    return motion.animate(leaf, [
      { transform: `rotateY(${from}deg)` },
      { transform: `rotateY(${to}deg)` }
    ], { duration: TURN_MS, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }).then(() => {
      leaf.remove();
      state.index = next;
      state.turning = false;
      showSpread();
    });
  }

  function step(direction) {
    const by = state.single ? 1 : 2;
    return turnTo(state.index + direction * by);
  }

  function goToSection(section) {
    if (state.sections[section] === undefined) {
      return;
    }
    turnTo(state.sections[section]);
  }

  /* ------------------------------ Etkileşim ------------------------------ */
  const INTERACTIVE = "button, input, label, a, select, output, [data-action]";

  function bind() {
    if (state.bound) {
      return;
    }
    const dialog = document.getElementById("book-dialog");
    const spread = dialog && dialog.querySelector(".book-spread");
    if (!dialog || !spread) {
      return;
    }
    state.bound = true;
    let downX = null;
    let downY = null;
    let swiped = false;
    spread.addEventListener("pointerdown", (event) => {
      downX = event.clientX;
      downY = event.clientY;
      swiped = false;
    });
    spread.addEventListener("pointerup", (event) => {
      if (downX === null || event.target.closest(INTERACTIVE)) {
        downX = null;
        return;
      }
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      downX = null;
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        step(dx < 0 ? 1 : -1);
      }
    });
    spread.addEventListener("click", (event) => {
      if (swiped || event.target.closest(INTERACTIVE)) {
        swiped = false;
        return;
      }
      const slotEl = event.target.closest(".book-slot");
      if (!slotEl) {
        return;
      }
      if (state.single) {
        const r = slotEl.getBoundingClientRect();
        step(event.clientX > r.left + r.width / 2 ? 1 : -1);
      } else {
        step(slotEl.dataset.side === "right" ? 1 : -1);
      }
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.target.tagName === "INPUT") {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    });
    let resizeTimer = 0;
    global.addEventListener("resize", () => {
      if (!dialog.open) {
        return;
      }
      global.clearTimeout(resizeTimer);
      resizeTimer = global.setTimeout(() => layout(), 200);
    });
  }

  /** Kitabı açılmış olarak hazırlar (pencere açıldıktan sonra çağrılır: sayfa ölçüsü için görünür olmalı). */
  function open(section) {
    bind();
    state.turning = false;
    layout(section);
  }

  /** Çıkış onayı: "new" / "wipe" / "" (vazgeç). Onay kutusu düğmelerin yerinde açılır. */
  function setAsk(kind) {
    state.ask = kind;
    document.querySelectorAll("#book-dialog .book-confirm").forEach((box) => {
      box.hidden = box.dataset.for !== kind;
    });
    document.querySelectorAll("#book-dialog .book-exit > button").forEach((button) => {
      button.hidden = Boolean(kind);
    });
  }

  ErligHan.bookView = { open, layout, goToSection, step, setAsk, detectCombo, COMBO_EXAMPLES };
})(window);
