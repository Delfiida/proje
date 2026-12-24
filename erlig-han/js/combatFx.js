/**
 * combatFx.js — Savaş animasyonları (arayüz katmanı; oyun kuralı hesaplamaz).
 *
 * Bütün efektler oyun durumu değiştikten SONRA oynar: main.js önce işlemi yapar, ekranı çizer,
 * sonra burada önceki/sonraki değerlerle (can, hasar, kart konumları) görsel anlatım yapılır.
 * Hasar efektleri (sayılar, sarsıntı, kızarma, parçalanma) kodla çizilir (AGENTS.md istisnası).
 * - Kart dağıtma: kartlar desteden 3D dönerek (arka yüzden ön yüze) tek tek ele gelir.
 * - Saldırı: seçili kartlar havalanır, dönerek düşmana çarpar; düşman kartı geriye savrulup kızarır,
 *   hasar sayısı fırlar, can oluğu akarak azalır; büyük hasarda efekt güçlenir.
 * - Kart atma: atılan kartlar masanın kenarındaki yığına uçar.
 * - Düşman saldırısı: düşman kartı gerilip öne atılır (vuruş anı rahat görünsün diye ENEMY_SLOW kat yavaş),
 *   masa sarsılır, kenarlar kızarır, oyuncunun yeşil can çubuğu akarak azalır.
 * - Düşman ölümü: tahta kül olur — kenarlardan kor gibi yanarak kararır, ufalanır, küller savrulur
 *   (canvas + drawImage ile küçük parçalar; file:// altında getImageData kullanılmaz).
 * - El sıralama ve yeniden çizim: kartlar yeni yerlerine kayarak geçer (FLIP).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const BIG_HIT_RATIO = 0.25;   // Düşmanın azami canının bu oranından büyük hasar "büyük vuruş"
  const BIG_TAKEN_RATIO = 0.15; // Oyuncu canının bu oranından büyük kayıp "ağır darbe"
  const ENEMY_SLOW = 1.4;       // Düşman saldırısı bu kat yavaş oynar (vuruş anı rahat görünsün)
  const ASH_MS = 1750;          // Kül olma süresi (yaklaşık 1,5–2 saniye)

  function motion() {
    return ErligHan.motion;
  }

  function fxLayer() {
    return document.getElementById("fx-layer");
  }

  function rectOf(element) {
    return element && typeof element.getBoundingClientRect === "function" ? element.getBoundingClientRect() : null;
  }

  function center(rect) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function isUsableRect(rect) {
    return Boolean(rect) && rect.width > 0 && rect.height > 0;
  }

  /* --------------------------- Eldeki kartlar --------------------------- */
  /** Eldeki kartların ekrandaki yerleri (yeniden çizimden önce alınır). */
  function captureHand() {
    const map = {};
    document.querySelectorAll("#combat-hand .hand-card").forEach((element) => {
      const rect = rectOf(element);
      if (isUsableRect(rect)) {
        map[element.dataset.cardId] = { rect, element };
      }
    });
    return map;
  }

  function cssTransform(element) {
    const value = global.getComputedStyle ? global.getComputedStyle(element).transform : "none";
    return value && value !== "none" ? value : "";
  }

  /**
   * Yeniden çizimden sonra: kalan kartlar eski yerlerinden kayar, yeni kartlar desteden gelir.
   * @param {object} before captureHand() sonucu
   * @param {boolean} dealNew yeni gelen kartlar desteden dağıtılsın mı
   */
  function flipHand(before, dealNew) {
    const deck = rectOf(document.querySelector(".deck-pile-img"));
    const jobs = [];
    let dealIndex = 0;
    document.querySelectorAll("#combat-hand .hand-card").forEach((element) => {
      const after = rectOf(element);
      if (!isUsableRect(after)) {
        return;
      }
      const base = cssTransform(element);
      const old = before[element.dataset.cardId];
      if (old) {
        const dx = old.rect.left - after.left;
        const dy = old.rect.top - after.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          jobs.push(motion().animate(element, [
            { transform: `translate(${dx}px, ${dy}px) ${base}` },
            { transform: base || "none" }
          ], { duration: 320, easing: "cubic-bezier(.25,.8,.3,1)" }));
        }
      } else if (dealNew && isUsableRect(deck)) {
        jobs.push(dealCard(element, after, deck, base, dealIndex));
        dealIndex += 1;
      }
    });
    return Promise.all(jobs);
  }

  /** Tek bir kartı destenin yerinden elindeki yerine uçurur: arka yüzü görünerek kalkar, havada döner, yüzü açılır. */
  function dealCard(element, after, deck, base, index) {
    const dx = deck.left + deck.width / 2 - (after.left + after.width / 2);
    const dy = deck.top + deck.height / 2 - (after.top + after.height / 2);
    const scale = Math.min(1, deck.width / after.width);
    const tail = base || "";
    return motion().animate(element, [
      { transform: `translate(${dx}px, ${dy}px) rotateZ(-12deg) rotateY(180deg) scale(${scale}) ${tail}`, opacity: 0.4 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) rotateZ(-4deg) rotateY(90deg) scale(1.08) ${tail}`, opacity: 1, offset: 0.5 },
      { transform: `translate(0, -10px) rotateZ(0deg) rotateY(0deg) scale(1.02) ${tail}`, opacity: 1, offset: 0.85 },
      { transform: tail || "none", opacity: 1 }
    ], { duration: 520, delay: 120 * index, easing: "cubic-bezier(.25,.7,.3,1)", fill: "backwards" });
  }

  /** Savaş başında bütün el desteden tek tek dağıtılır. */
  function dealWholeHand() {
    return flipHand({}, true);
  }

  /* ---------------------------- Düşman kartı ---------------------------- */
  function enemyCard() {
    return document.getElementById("combat-enemy-card");
  }

  /** Düşman kartı masaya düşer (savaş başlangıcı). */
  function enemyDrop() {
    const card = enemyCard();
    if (!card) {
      return Promise.resolve();
    }
    card.classList.remove("is-defeated");
    return motion().animate(card, [
      { transform: "translateY(-75vh) rotate(-9deg) scale(1.3)", filter: "drop-shadow(60px 90px 30px rgba(0,0,0,0.15))", offset: 0 },
      { transform: "translateY(0) rotate(1.5deg) scale(1)", filter: "drop-shadow(14px 18px 10px rgba(0,0,0,0.6))", offset: 0.7, easing: "ease-out" },
      { transform: "translateY(-14px) rotate(0deg) scale(1.01)", filter: "drop-shadow(20px 26px 14px rgba(0,0,0,0.5))", offset: 0.84 },
      { transform: "none", filter: "drop-shadow(14px 18px 10px rgba(0,0,0,0.6))", offset: 1 }
    ], { duration: 720, easing: "cubic-bezier(.4,0,.6,1)" });
  }

  /** Hasar / can kaybı sayısı: büyük çıkar, yukarı uçar, söner. */
  function floatNumber(x, y, text, variant, big) {
    const layer = fxLayer();
    if (!layer) {
      return Promise.resolve();
    }
    const label = document.createElement("div");
    label.className = `fx-number is-${variant}${big ? " is-big" : ""}`;
    label.textContent = text;
    label.style.left = `${x}px`;
    label.style.top = `${y}px`;
    layer.appendChild(label);
    return motion().animate(label, [
      { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0 },
      { transform: "translate(-50%, -70%) scale(1.25)", opacity: 1, offset: 0.18 },
      { transform: "translate(-50%, -90%) scale(1)", opacity: 1, offset: 0.55 },
      { transform: "translate(-50%, -260%) scale(0.9)", opacity: 0 }
    ], { duration: big ? 1300 : 1050, easing: "ease-out" }).then(() => label.remove());
  }

  /** Düşmanın can çubuğu: eski değerden yeni değere akarak iner (arkasında gecikmeli iz). */
  function drainEnemyBar(fromHp, toHp, maxHp) {
    return drainBar("combat-enemy", fromHp, toHp, maxHp);
  }

  /** Can oluğu (prefix: "combat-enemy" ya da "combat-player"): değer akarak iner, açık iz gecikmeli gelir. */
  function drainBar(prefix, fromHp, toHp, maxHp) {
    const fill = document.getElementById(`${prefix}-hp-fill`);
    const ghost = document.getElementById(`${prefix}-hp-ghost`);
    const text = document.getElementById(`${prefix}-hp`);
    if ((!fill && !text) || !maxHp) {
      return Promise.resolve();
    }
    const pct = (value) => `${Math.max(0, Math.min(100, (value / maxHp) * 100))}%`;
    const jobs = fill
      ? [motion().animate(fill, [{ width: pct(fromHp) }, { width: pct(toHp) }], { duration: 520, easing: "ease-out" })]
      : [];
    if (ghost) {
      jobs.push(motion().animate(ghost, [{ width: pct(fromHp) }, { width: pct(fromHp), offset: 0.35 }, { width: pct(toHp) }],
        { duration: 1100, easing: "ease-in-out" }));
    }
    if (text) {
      // Canavarın tahtasında yalnızca kalan can yazar; oyuncunun göstergesinde "65 / 100"
      const onlyNumber = prefix === "combat-enemy";
      jobs.push(motion().tween(onlyNumber ? 900 : 600, (t) => {
        const value = Math.round(fromHp + (toHp - fromHp) * t);
        text.textContent = onlyNumber ? String(value) : `${value} / ${maxHp}`;
      }));
    }
    return Promise.all(jobs);
  }

  /** Seçili kartların kopyaları hedefe uçar (saldırı: düşmana, atma: desteye). */
  /** Kartın masadaki yerinde duran, tıklanamayan bir kopyası (animasyon katmanında). */
  function makeClone(item, layer) {
    const clone = item.element.cloneNode(true);
    clone.removeAttribute("id");
    clone.removeAttribute("data-action");
    clone.disabled = true;
    clone.classList.add("fx-card");
    clone.setAttribute("aria-hidden", "true");
    Object.assign(clone.style, {
      left: `${item.rect.left}px`,
      top: `${item.rect.top}px`,
      width: `${item.rect.width}px`,
      height: `${item.rect.height}px`
    });
    layer.appendChild(clone);
    return clone;
  }

  /* ------------------------------ Vuruş sayımı ------------------------------ */
  const TALLY_STEP_MS = 500;

  /** Sayı, çıktığı yerden kombinasyon sayısına uçar (varınca kaybolur). */
  function flyNumber(from, to, text, variant, ms) {
    const layer = fxLayer();
    if (!layer || !from || !to) {
      return Promise.resolve();
    }
    const label = document.createElement("div");
    label.className = `fx-tally-number is-${variant}`;
    label.textContent = text;
    label.style.left = `${from.x}px`;
    label.style.top = `${from.y}px`;
    layer.appendChild(label);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return motion().animate(label, [
      { transform: "translate(-50%, -50%) scale(0.5)", opacity: 0 },
      { transform: "translate(-50%, -80%) scale(1.15)", opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.8)`, opacity: 1, offset: 0.92 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.6)`, opacity: 0 }
    ], { duration: ms, easing: "cubic-bezier(.4,0,.6,1)" }).then(() => label.remove());
  }

  /** Kombinasyon sayısı kısa sarsılır ve yeni değeri alır. */
  /** Sayım değeri: tam sayı olduğu gibi, ara değer (ör. 60,75) Türkçe virgülle. */
  function formatTally(value) {
    return Number.isInteger(value) ? String(value) : String(value).replace(".", ",");
  }

  function bumpTotal(element, value) {
    element.textContent = formatTally(value);
    return motion().animate(element, [
      { transform: "translateX(0) scale(1)" },
      { transform: "translateX(-4px) scale(1.22)", offset: 0.25 },
      { transform: "translateX(4px) scale(1.1)", offset: 0.5 },
      { transform: "translateX(-2px) scale(1.04)", offset: 0.75 },
      { transform: "translateX(0) scale(1)" }
    ], { duration: 240, easing: "ease-out" });
  }

  /**
   * Vuruş sayımı (oyun durumu önce değişip kaydedilir, ekran sayımdan sonra yenilenir):
   * kombinasyon sayısı temel hasardan başlar; kombinasyonu kuran kartlar soldan sağa sırayla
   * kalkar, üstünde değeri (+7, +0…) çıkar ve sayıya uçar; sonra mühür, düşman kuralı ve kritik adımları gelir.
   * Bu sırada ekrana dokunmak ya da bir tuşa basmak sayımı hızlandırır. Son değer tally.final'dir.
   */
  async function countAttack(tally, selected, comboName) {
    const callout = document.getElementById("combo-callout");
    const nameEl = document.getElementById("combo-callout-name");
    const totalEl = document.getElementById("combo-callout-damage");
    if (!callout || !totalEl) {
      return;
    }
    let fast = false;
    const speedUp = () => { fast = true; };
    global.addEventListener("pointerdown", speedUp, true);
    global.addEventListener("keydown", speedUp, true);
    const stepMs = () => (fast ? 110 : TALLY_STEP_MS);
    callout.classList.remove("is-empty");
    callout.classList.add("is-counting");
    if (nameEl) {
      nameEl.textContent = comboName;
    }
    totalEl.textContent = String(tally.base);
    const target = center(rectOf(totalEl));
    let value = tally.base;
    try {
      const byId = new Map(selected.map((item) => [item.element.dataset.cardId, item]));
      // Hiçbir kart atlanmaz: ekranda bulunamayan kartın puanı da sayılır (sayının kendisinden çıkar).
      const order = tally.cards
        .map((card, index) => ({ card, item: byId.get(card.id), index }))
        .sort((a, b) => (a.item ? a.item.rect.left : 1e6 + a.index) - (b.item ? b.item.rect.left : 1e6 + b.index));
      for (const { card, item } of order) {
        const ms = stepMs();
        const from = item
          ? { x: item.rect.left + item.rect.width / 2, y: item.rect.top - 6 }
          : { x: target.x, y: target.y - 60 };
        // Sırası gelen kart hafifçe kalkar (translate, seçili kartın kendi kalkışının üstüne eklenir)
        const lift = item ? motion().animate(item.element, [
          { translate: "0 0" },
          { translate: "0 -14px", offset: 0.3 },
          { translate: "0 -10px" }
        ], { duration: ms, easing: "ease-out", fill: "forwards" }) : Promise.resolve();
        // +0'ın sebebi görünsün: çarpılı kartın çarpısı kısa süre kırmızı parlar
        if (item && card.crossed) {
          item.element.classList.remove("is-cross-flash");
          void item.element.offsetWidth;
          item.element.classList.add("is-cross-flash");
        }
        await flyNumber(from, target, `+${card.points}`, card.points > 0 ? "gain" : "zero", ms);
        value += card.points;
        await Promise.all([lift, bumpTotal(totalEl, value)]);
      }
      for (const step of tally.extras) {
        const ms = stepMs();
        const source = step.kind === "seal" ? document.querySelector(".kilim-rack")
          : step.kind === "enemy" ? enemyCard() : callout;
        const r = rectOf(source);
        const from = isUsableRect(r) ? center(r) : { x: target.x, y: target.y - 60 };
        await flyNumber(from, target, step.label, step.kind, ms);
        value = step.value;
        await bumpTotal(totalEl, value);
      }
      if (value !== tally.final) {
        await bumpTotal(totalEl, tally.final);
      }
      await motion().wait(motion().dur(fast ? 80 : 260));
    } finally {
      // Kartların sayım kalkışı silinir (kopyaları saldırıda kendi yerinden uçar)
      selected.forEach((item) => {
        item.element.classList.remove("is-cross-flash");
        if (item.element.getAnimations) {
          item.element.getAnimations().forEach((animation) => animation.cancel());
        }
      });
      global.removeEventListener("pointerdown", speedUp, true);
      global.removeEventListener("keydown", speedUp, true);
    }
  }

  /** Sayım bittikten sonra kombinasyon yazısı (seçim artık boş) kaybolur. */
  function clearTally() {
    const callout = document.getElementById("combo-callout");
    if (!callout) {
      return;
    }
    callout.classList.remove("is-counting");
    callout.classList.add("is-empty");
    callout.dataset.signature = "";
    ["combo-callout-name", "combo-callout-damage"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = "";
      }
    });
  }

  function throwCards(snapshot, targetRect, mode) {
    const layer = fxLayer();
    if (!layer || !isUsableRect(targetRect)) {
      snapshot.forEach((item) => item.clone && item.clone.remove());
      return Promise.resolve();
    }
    const target = center(targetRect);
    const jobs = snapshot.map((item, index) => {
      // Sayımdan gelen kartın kopyası zaten masadadır; yoksa yeni kopya oluşturulur.
      const clone = item.clone || makeClone(item, layer);
      const from = center(item.rect);
      const dx = target.x - from.x;
      const dy = target.y - from.y;
      const side = index % 2 === 0 ? 1 : -1;
      const pileScale = Math.min(1, targetRect.width / item.rect.width);
      // Saldırı: kart havalanır, dönerek düşmana çarpar. Atma: kart dönerek masanın kenarındaki yığına düşer.
      const keyframes = mode === "attack"
        ? [
          { transform: "translate(0, 0) rotateZ(0deg) rotateX(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.12}px, ${dy * 0.12 - 110}px) rotateZ(${side * 25}deg) rotateX(25deg) scale(1.12)`, opacity: 1, offset: 0.32 },
          { transform: `translate(${dx * 0.7}px, ${dy * 0.7}px) rotateZ(${side * 300}deg) rotateX(45deg) scale(0.75)`, opacity: 1, offset: 0.82 },
          { transform: `translate(${dx}px, ${dy}px) rotateZ(${side * 400}deg) rotateX(55deg) scale(0.5)`, opacity: 0 }
        ]
        : [
          { transform: "translate(0, 0) rotateZ(0deg) rotateY(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) rotateZ(${side * 90}deg) rotateY(90deg) scale(0.9)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) rotateZ(${side * 190}deg) rotateY(180deg) scale(${pileScale})`, opacity: 0.9 }
        ];
      return motion().animate(clone, keyframes, {
        duration: mode === "attack" ? 620 : 520,
        delay: index * 70,
        easing: mode === "attack" ? "cubic-bezier(.45,0,.85,.55)" : "cubic-bezier(.3,.1,.5,1)",
        fill: "forwards"
      }).then(() => clone.remove());
    });
    return Promise.all(jobs);
  }

  /** Masa sarsıntısı (şiddet 1 = hafif, 2 = güçlü): masadaki nesneler ve arka plan masası birlikte sarsılır. */
  function shakeScreen(strength) {
    const s = strength >= 2 ? 14 : 7;
    const offsets = [[0, 0], [-s, s * 0.5], [s * 0.8, -s * 0.6], [-s * 0.5, s * 0.3], [s * 0.3, 0], [0, 0]];
    const options = { duration: strength >= 2 ? 460 : 320, easing: "ease-out" };
    const scene = document.getElementById("table-scene") || document.getElementById("screen-container");
    const backdrop = document.querySelector(".combat-backdrop");
    const jobs = [motion().animate(scene, offsets.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), options)];
    if (backdrop) {
      jobs.push(motion().animate(backdrop, offsets.map(([x, y]) => ({
        transform: `translate(calc(-50% + ${x * 0.6}px), calc(-50% + ${y * 0.6}px))`
      })), options));
    }
    return Promise.all(jobs);
  }

  /** Düşman kartı vurulunca geriye savrulur, sarsılır ve kızarır. */
  function hitEnemy(big) {
    const card = enemyCard();
    if (!card) {
      return Promise.resolve();
    }
    const tilt = big ? 34 : 20;
    const s = big ? 14 : 7;
    const red = "sepia(1) saturate(6) hue-rotate(-35deg) brightness(1.1)";
    const shake = motion().animate(card, [
      { transform: "none", filter: "none" },
      { transform: `rotateX(${tilt}deg) translateZ(-40px) translateX(${-s}px)`, filter: red, offset: 0.18, easing: "ease-out" },
      { transform: `rotateX(${tilt * 0.4}deg) translateX(${s}px) rotateZ(1.5deg)`, filter: "sepia(1) saturate(5) hue-rotate(-35deg)", offset: 0.42 },
      { transform: `rotateX(-4deg) translateX(${-s * 0.5}px) rotateZ(-1deg)`, filter: "sepia(0.6) saturate(3) hue-rotate(-35deg)", offset: 0.64 },
      { transform: `rotateX(2deg) translateX(${s * 0.2}px)`, filter: "none", offset: 0.84 },
      { transform: "none", filter: "none" }
    ], { duration: big ? 760 : 560, easing: "ease-out" });
    return big ? Promise.all([shake, shakeScreen(2)]) : shake;
  }

  /**
   * Oyuncu saldırısının anlatımı.
   * @param {object} info { thrown (captureSelected), damage, isCrit, hpBefore, hpAfter, maxHp }
   */
  async function playerAttack(info) {
    const card = enemyCard();
    const target = rectOf(card);
    await throwCards(info.thrown, target, "attack");
    const big = info.isCrit || info.damage >= info.maxHp * BIG_HIT_RATIO;
    const point = isUsableRect(target) ? center(target) : { x: global.innerWidth / 2, y: global.innerHeight / 3 };
    const label = info.damage > 0 ? `-${info.damage}` : "0";
    await Promise.all([
      hitEnemy(big && info.damage > 0),
      floatNumber(point.x, point.y - 20, info.isCrit ? `${label} KRİTİK` : label, "dealt", big),
      drainEnemyBar(info.hpBefore, info.hpAfter, info.maxHp)
    ]);
  }

  /**
   * Düşman saldırısı: gerilir, hamle yapar; masa sarsılır, kenarlar kızarır, kayıp büyük yazar,
   * oyuncunun can çubuğu akarak azalır. Kart dağıtmadan bağımsız olarak ENEMY_SLOW kat yavaş oynar.
   * @param {number} lost kaybedilen can  @param {number} playerMaxHp  @param {number} hpAfter saldırıdan sonraki can
   */
  async function enemyAttack(lost, playerMaxHp, hpAfter) {
    const card = enemyCard();
    const vignette = document.getElementById("fx-vignette");
    const heavy = lost >= playerMaxHp * BIG_TAKEN_RATIO;
    const slow = (ms) => Math.round(ms * ENEMY_SLOW);
    // Gerilir: geriye yaslanır
    await motion().animate(card, [
      { transform: "none" },
      { transform: "rotateX(16deg) translateZ(-50px) translateY(-14px)", offset: 0.5, easing: "ease-out" },
      { transform: "rotateX(20deg) translateZ(-60px) translateY(-18px)" }
    ], { duration: slow(360), easing: "ease-in" });
    const bar = rectOf(document.querySelector(".combat-player-corner"));
    const point = isUsableRect(bar) ? center(bar) : { x: global.innerWidth * 0.8, y: global.innerHeight * 0.8 };
    const after = typeof hpAfter === "number" ? hpAfter : null;
    await Promise.all([
      // Öne atılır: oyuncuya doğru eğilip yaklaşır, sonra yerine döner
      motion().animate(card, [
        { transform: "rotateX(20deg) translateZ(-60px) translateY(-18px)" },
        { transform: "rotateX(-18deg) translateZ(160px) translateY(60px) scale(1.06)", offset: 0.32, easing: "cubic-bezier(.2,0,.4,1)" },
        { transform: "rotateX(-6deg) translateZ(40px) translateY(14px)", offset: 0.6 },
        { transform: "none" }
      ], { duration: slow(640) }),
      motion().wait(motion().dur(slow(150))).then(() => Promise.all([
        shakeScreen(heavy ? 2 : 1),
        vignette ? motion().animate(vignette, [
          { opacity: 0 }, { opacity: heavy ? 1 : 0.75, offset: 0.2 }, { opacity: 0 }
        ], { duration: slow(heavy ? 900 : 700), easing: "ease-out" }) : null,
        lost > 0 ? floatNumber(point.x, point.y - 30, `-${lost}`, "taken", heavy) : null,
        lost > 0 && after !== null ? drainBar("combat-player", after + lost, after, playerMaxHp) : null
      ]))
    ]);
  }

  /** Oyuncu düşman saldırısı olmadan can kaybedince (ör. kart atma cezası): sayı belirir, çubuk akar. */
  function playerLoses(lost, playerMaxHp, hpAfter) {
    const bar = rectOf(document.querySelector(".combat-player-corner"));
    if (!isUsableRect(bar) || lost <= 0) {
      return Promise.resolve();
    }
    return Promise.all([
      floatNumber(bar.left + bar.width / 2, bar.top, `-${lost}`, "taken", false),
      drainBar("combat-player", hpAfter + lost, hpAfter, playerMaxHp)
    ]);
  }

  /* ------------------------------ Kül olma ------------------------------ */
  /** Seed'li oyun rastgeleliğine dokunmayan basit sayı karıştırıcı (yalnızca görünüm için). */
  function noise(i, j) {
    const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  /**
   * Son vuruşta canavar tahtası kül olur: kenarlardan kor gibi yanarak kararır, küçük parçalara ayrılıp ufalanır,
   * küller savrulup kaybolur (yaklaşık 1,75 saniye). Canvas üzerinde resim drawImage ile küçük parçalara bölünerek
   * çizilir; getImageData kullanılmaz (file:// altında da çalışır). Animasyonlar azaltılmışsa kısalır.
   */
  function enemyDeath() {
    const card = enemyCard();
    const image = document.getElementById("combat-portrait");
    const rect = rectOf(card);
    const spot = document.querySelector(".enemy-spot");
    if (spot) {
      spot.classList.add("is-ashed");
    }
    if (!card || !image || !isUsableRect(rect) || !image.complete || !image.naturalWidth) {
      if (card) {
        card.classList.add("is-defeated");
      }
      return motion().wait(motion().dur(300));
    }
    const canvas = document.createElement("canvas");
    const context = canvas.getContext ? canvas.getContext("2d") : null;
    if (!context) {
      card.classList.add("is-defeated");
      return Promise.resolve();
    }
    // Tuval tahtanın çevresinde geniş durur: küller savrulurken kesilmez
    const padX = rect.width * 0.6;
    const padTop = rect.height * 1.6;
    const padBottom = rect.height * 0.5;
    const ratio = Math.min(2, global.devicePixelRatio || 1);
    const width = rect.width + padX * 2;
    const height = rect.height + padTop + padBottom;
    canvas.className = "fx-ash";
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    Object.assign(canvas.style, {
      left: `${rect.left - padX}px`, top: `${rect.top - padTop}px`, width: `${width}px`, height: `${height}px`
    });
    const layer = fxLayer() || document.body;
    layer.appendChild(canvas);
    card.classList.add("is-defeated");

    const tile = Math.max(6, Math.round(rect.width / 34));
    const cols = Math.ceil(rect.width / tile);
    const rows = Math.ceil(rect.height / tile);
    const srcW = image.naturalWidth / cols;
    const srcH = image.naturalHeight / rows;
    const pieces = [];
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        // Kenara uzaklık: yanma kenarlardan başlar ve içeri ilerler (kenar biraz düzensiz)
        const edge = Math.min(col + 0.5, cols - col - 0.5, (row + 0.5) * cols / rows, (rows - row - 0.5) * cols / rows);
        const depth = edge / (cols / 2);
        pieces.push({
          col, row,
          burn: 0.05 + depth * 0.5 + noise(col, row) * 0.16,
          vx: (noise(row, col + 9) - 0.35) * 1.4,
          vy: -(0.45 + noise(col + 3, row) * 0.9),
          spin: (noise(col, row + 5) - 0.5) * 6
        });
      }
    }
    const life = 0.42; // parça koptuktan sonra savrulma süresi (zaman ölçeğinde)
    const end = 0.75 + life; // en geç kopan parça da sönmüş olur
    const draw = (t) => {
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const ox = padX;
      const oy = padTop;
      pieces.forEach((p) => {
        const x = ox + p.col * tile;
        const y = oy + p.row * tile;
        const sx = p.col * srcW;
        const sy = p.row * srcH;
        const char = Math.max(0, Math.min(1, (t - (p.burn - 0.22)) / 0.22)); // kararma
        if (t < p.burn) {
          // Henüz duruyor: resim parçası; yanma cephesine yaklaştıkça kararır, cephede kor gibi parlar
          context.globalAlpha = 1;
          context.drawImage(image, sx, sy, srcW, srcH, x, y, tile + 0.6, tile + 0.6);
          if (char > 0) {
            context.fillStyle = `rgba(22, 10, 4, ${0.85 * char})`;
            context.fillRect(x, y, tile + 0.6, tile + 0.6);
            const glow = Math.max(0, 1 - Math.abs(t - p.burn + 0.05) / 0.08);
            if (glow > 0) {
              context.fillStyle = `rgba(255, ${120 + Math.round(90 * glow)}, 30, ${0.85 * glow})`;
              context.fillRect(x, y, tile + 0.6, tile + 0.6);
            }
          }
          return;
        }
        // Kopmuş kül parçası: ufalanır, yukarı ve yana savrulur, söner
        const age = (t - p.burn) / life;
        if (age >= 1) {
          return;
        }
        const drift = age * age;
        const px = x + p.vx * drift * width * 0.32 + Math.sin(age * 6 + p.col) * 3;
        const py = y + p.vy * drift * height * 0.55;
        const size = tile * (1 - age * 0.75);
        context.save();
        context.translate(px + tile / 2, py + tile / 2);
        context.rotate(p.spin * age);
        context.globalAlpha = Math.max(0, 1 - age);
        const ember = Math.max(0, 1 - age * 3);
        context.fillStyle = ember > 0
          ? `rgb(${Math.round(60 + 190 * ember)}, ${Math.round(40 + 70 * ember)}, ${Math.round(28 + 10 * ember)})`
          : "rgb(58, 52, 48)";
        context.fillRect(-size / 2, -size / 2, size, size);
        context.restore();
      });
      context.globalAlpha = 1;
    };
    draw(0);
    return motion().tween(ASH_MS, (progress) => {
      draw(progress * end);
    }).then(() => {
      canvas.remove();
    });
  }

  /**
   * Ekran düşman kartını göstermiyorsa (kısa ekranlarda sayfa kaydırılmışken) yumuşakça kaydırır;
   * geri dönüş fonksiyonu animasyonlardan sonra eski kaydırma yerine döner.
   */
  async function bringEnemyIntoView() {
    const rect = rectOf(enemyCard());
    const noop = () => Promise.resolve();
    if (!isUsableRect(rect) || typeof global.scrollTo !== "function") {
      return noop;
    }
    const viewHeight = global.innerHeight || 0;
    if (rect.top >= 0 && rect.top < viewHeight * 0.45) {
      return noop;
    }
    const scene = document.getElementById("table-scene");
    const scroller = scene && scene.scrollHeight > scene.clientHeight + 1 ? scene : null;
    if (!scroller) {
      return noop;
    }
    const startY = scroller.scrollTop;
    const behavior = motion().prefersReducedMotion() ? "auto" : "smooth";
    scroller.scrollTo({ top: Math.max(0, startY + rect.top - 12), behavior });
    await motion().wait(motion().dur(380));
    return async () => {
      scroller.scrollTo({ top: startY, behavior });
      await motion().wait(motion().dur(300));
    };
  }

  /** Seçili kartların kopyalanabilmesi için yerleri ve öğeleri (işlemden önce alınır). */
  function captureSelected() {
    return Array.from(document.querySelectorAll("#combat-hand .hand-card.is-selected"))
      .map((element) => ({ element, rect: rectOf(element) }))
      .filter((item) => isUsableRect(item.rect));
  }

  /** Atılan kartlar masanın kenarındaki yığına uçar (yığın yoksa desteye). */
  function discardToPile(thrown) {
    const pile = rectOf(document.querySelector(".discard-pile")) || rectOf(document.querySelector(".deck-pile-img"));
    return throwCards(thrown, pile, "discard");
  }

  /** Savaş sonucu paneli animasyonlar bitince yumuşakça görünür. */
  function revealResult() {
    const panel = document.getElementById("combat-result-panel");
    if (!panel || panel.hidden) {
      return Promise.resolve();
    }
    return motion().animate(panel, [
      { transform: "translateY(18px) scale(0.97)", opacity: 0 },
      { transform: "none", opacity: 1 }
    ], { duration: 360, easing: "ease-out" });
  }

  /** Kombinasyon adı/hasarı değişince kısa bir vurgu. */
  function popCombo() {
    const callout = document.getElementById("combo-callout");
    return motion().animate(callout, [
      { transform: "scale(0.9)", opacity: 0.6 },
      { transform: "scale(1.06)", opacity: 1, offset: 0.5 },
      { transform: "scale(1)", opacity: 1 }
    ], { duration: 260, easing: "ease-out" });
  }

  ErligHan.combatFx = {
    bringEnemyIntoView,
    captureHand,
    captureSelected,
    countAttack,
    clearTally,
    flipHand,
    dealWholeHand,
    enemyDrop,
    playerAttack,
    enemyAttack,
    enemyDeath,
    playerLoses,
    discardToPile,
    revealResult,
    popCombo,
    floatNumber
  };
})(window);
