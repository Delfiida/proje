/**
 * mapView.js — Masadaki harita kâğıdı (arayüz katmanı).
 *
 * - Kâğıdın yüzeyi: haritanın kendi resmi (resimler/harita-N-arkaplan.jpg), CSS ile soluk parşömen görünümünde
 *   (resimler/harita-N-arkaplan.jpg). Soluk, eski parşömen görünümü yalnızca CSS ile verilir.
 * - Yollar kodla çizilir (AGENTS.md istisnası): soluk, kesikli, elle çizilmiş gibi hafif kıvrımlı
 *   çizgiler; yüründükçe kesikler tek tek koyulaşır ve koyu kalır.
 * - Duraklar sembolle gösterilir (resimler/sembol-<tür>.png; yoksa basit CSS şekli).
 *   Yalnızca ulaşılabilen semboller tıklanır ve hafifçe parlar.
 * - Yürüyüş kendiliğinden oynar: düz yolda sıradaki sembolün önünde, ayrımda ayrım noktasında durur.
 * - Fırlatma (masaya düşme, zıplama, açılma) ve kaldırma (kıvrılıp masadan kalkma) animasyonları.
 * Oyun kuralı hesaplamaz; yalnızca run.map durumunu çizer.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Kâğıt koordinatları (16:9). Semboller ve yollar bu birimlerle yerleşir.
  const VB_W = 1600;
  const VB_H = 900;
  // Semboller harita resminin (derinin) içinde kalır
  // 24.12.2026: patron sembolü derinin kenarından taşıyordu; sütunlar içeri alındı.
  const COLUMN_X = [330, 460, 595, 730, 865, 1000, 1150]; // 0 = başlangıç, 1-6 = katlar
  const CENTER_Y = 450;
  const FORK_SPREAD = 300;      // Ayrımdaki iki sembolün dikey uzaklığı
  const JUNCTION_OFFSET = 70;   // Ayrım noktası: önceki sütundan bu kadar sonra
  const STOP_GAP = 58;          // Düz yolda sembolün bu kadar önünde durulur
  const DASH = 15;
  const GAP = 12;
  const HAND_WAVE = 3.2;        // Elle çizilmiş görünüm: yolun küçük dalgalanması (birim)
  const WALK_SPEED = 97.5;      // birim/saniye (kendiliğinden yürüyüş; 24.12.2026 1,5 kat hızlandı)
  const CHOICE_SPEED = 240;     // seçimden sonra sembole yürüyüş (1,5 kat)

  const SYMBOL_IDS = ["savas", "elit", "patron", "dukkan", "otag"];

  function symbolImage(symbol) {
    return `resimler/sembol-${symbol}.png`;
  }

  /** İsteğe bağlı dosyaları bir kez denetler; sonuç gelince harita yeniden çizilir (canlandırmadan). */
  function probeOptionalAssets(onChange) {
    const { motion } = ErligHan;
    const sources = SYMBOL_IDS.map(symbolImage);
    Promise.all(sources.map((src) => motion.probeImage(src))).then((results) => {
      if (results.some(Boolean)) {
        onChange();
      }
    });
  }

  /* ------------------------------ Geometri ------------------------------ */
  function nodePoint(floorIndex, index, count) {
    const x = COLUMN_X[floorIndex + 1];
    if (count <= 1) {
      return { x, y: CENTER_Y };
    }
    const top = CENTER_Y - FORK_SPREAD / 2 - (count > 2 ? 40 : 0);
    const span = FORK_SPREAD + (count > 2 ? 80 : 0);
    return { x, y: top + (span * index) / (count - 1) };
  }

  function junctionPoint(floorNumber) {
    return { x: COLUMN_X[floorNumber - 1] + JUNCTION_OFFSET, y: CENTER_Y };
  }

  const START_POINT = { x: COLUMN_X[0] - 30, y: CENTER_Y };

  /** Kenar kimliğinden sabit küçük sapma (elle çizilmiş görünüm; rastgelelik kullanılmaz). */
  function wobble(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i += 1) {
      hash = (Math.imul(hash, 31) + id.charCodeAt(i)) | 0;
    }
    return ((Math.abs(hash) % 37) - 18);
  }

  function quadPoint(a, c, b, t) {
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  }

  /** Eğriyi küçük adımlarla örnekler: noktalar ve birikimli uzunluk. */
  function buildCurve(id, a, b) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy) || 1;
    const bend = wobble(id);
    const control = { x: mx - (dy / length) * bend, y: my + (dx / length) * bend };
    const samples = Math.max(8, Math.round(length / 4));
    const points = [];
    const dist = [0];
    // Elle çizilmiş görünüm: kenara özgü, uçlarda sıfırlanan küçük dalga (rastgelelik yok)
    const phase = (Math.abs(bend) % 7) * 0.9;
    const nx = -dy / length;
    const ny = dx / length;
    for (let i = 0; i <= samples; i += 1) {
      const t = i / samples;
      const base = quadPoint(a, control, b, t);
      const wave = Math.sin(t * Math.PI) * HAND_WAVE *
        (Math.sin(t * length / 37 + phase) + 0.5 * Math.sin(t * length / 13 + phase * 2));
      points.push({ x: base.x + nx * wave, y: base.y + ny * wave });
      if (i > 0) {
        dist.push(dist[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
      }
    }
    return { id, points, dist, length: dist[dist.length - 1] };
  }

  /** Eğri üzerinde d uzaklığındaki nokta ve yön açısı. */
  function pointAt(curve, d) {
    const target = Math.max(0, Math.min(curve.length, d));
    let i = 1;
    while (i < curve.dist.length - 1 && curve.dist[i] < target) {
      i += 1;
    }
    const d0 = curve.dist[i - 1];
    const d1 = curve.dist[i];
    const t = d1 > d0 ? (target - d0) / (d1 - d0) : 0;
    const p0 = curve.points[i - 1];
    const p1 = curve.points[i];
    return {
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
      angle: Math.atan2(p1.y - p0.y, p1.x - p0.x)
    };
  }

  /** Haritanın bütün yollarını (kenarlarını) ve sembol konumlarını hesaplar. */
  function buildLayout(map) {
    const nodes = {};
    map.floors.forEach((floorNodes, floorIndex) => {
      floorNodes.forEach((node, index) => {
        nodes[node.id] = nodePoint(floorIndex, index, floorNodes.length);
      });
    });
    const edges = {};
    map.floors.forEach((floorNodes, floorIndex) => {
      const floorNumber = floorIndex + 1;
      const junction = junctionPoint(floorNumber);
      const sources = floorIndex === 0 ? [{ id: "start", point: START_POINT }]
        : map.floors[floorIndex - 1].map((node) => ({ id: node.id, point: nodes[node.id] }));
      sources.forEach((source) => {
        const id = `in-${floorNumber}-${source.id}`;
        edges[id] = buildCurve(id, source.point, junction);
      });
      floorNodes.forEach((node) => {
        const id = `out-${floorNumber}-${node.id}`;
        edges[id] = buildCurve(id, junction, nodes[node.id]);
      });
    });
    return { nodes, edges };
  }

  /**
   * Yürünmüş yollar ve şu anki yürüyüş ayağı.
   * walked: { edgeId: uzunluk } (tamamen ya da kısmen yürünmüş), leg: [{ edgeId, from, to }]
   */
  function computeWalk(map, layout) {
    const walked = {};
    let previousId = "start";
    let currentFloor = map.currentFloor;
    for (let i = 0; i < map.floors.length; i += 1) {
      const passed = map.floors[i].find((node) => node.status === "passed");
      if (!passed) {
        currentFloor = i + 1;
        break;
      }
      const inId = `in-${i + 1}-${previousId}`;
      const outId = `out-${i + 1}-${passed.id}`;
      walked[inId] = layout.edges[inId].length;
      walked[outId] = layout.edges[outId].length;
      previousId = passed.id;
      currentFloor = i + 2;
    }
    const leg = [];
    const floorNodes = map.floors[currentFloor - 1];
    if (floorNodes) {
      const inId = `in-${currentFloor}-${previousId}`;
      leg.push({ edgeId: inId, from: 0, to: layout.edges[inId].length });
      if (floorNodes.length === 1) {
        const outId = `out-${currentFloor}-${floorNodes[0].id}`;
        const outLength = layout.edges[outId].length;
        leg.push({ edgeId: outId, from: 0, to: Math.max(0, outLength - STOP_GAP) });
      }
    }
    return { walked, leg, currentFloor };
  }

  /** Seçilmeyen (atlanan) durakların yolları: o durağa giden ve oradan çıkan kollar. */
  function skippedEdges(map) {
    const hidden = new Set();
    map.floors.forEach((floorNodes, floorIndex) => {
      floorNodes.filter((node) => node.status === "skipped").forEach((node) => {
        hidden.add(`out-${floorIndex + 1}-${node.id}`);
        hidden.add(`in-${floorIndex + 2}-${node.id}`);
      });
    });
    return hidden;
  }

  /* ------------------------------ Çizim ------------------------------ */
  let current = null; // { layout, dashes: {edgeId: [{d, el}]}, walkedTo: {edgeId: d} }

  function svgEl(tag, attrs) {
    const element = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach((key) => element.setAttribute(key, attrs[key]));
    return element;
  }

  function drawDashes(group, curve) {
    const list = [];
    for (let s = 0; s < curve.length; s += DASH + GAP) {
      const e = Math.min(curve.length, s + DASH);
      const a = pointAt(curve, s);
      const m = pointAt(curve, (s + e) / 2);
      const b = pointAt(curve, e);
      const path = svgEl("path", {
        d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${m.x.toFixed(1)} ${m.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        class: "road-dash"
      });
      group.appendChild(path);
      list.push({ d: e, el: path });
    }
    return list;
  }

  /**
   * Dar ekranda masa yatay kaydırılabilir (responsive.css): görünüm, viewBox'taki x noktasını
   * ortalayacak biçimde kayar. Kaydırma yoksa hiçbir şey yapmaz.
   */
  function follow(x, smooth) {
    const table = document.querySelector(".map-table");
    const sheet = document.getElementById("map-sheet");
    if (!table || !sheet || table.scrollWidth <= table.clientWidth + 1) {
      return;
    }
    const sheetLeft = sheet.offsetLeft;
    const target = sheetLeft + (x / VB_W) * sheet.offsetWidth - table.clientWidth / 2;
    const left = Math.max(0, Math.min(table.scrollWidth - table.clientWidth, target));
    if (smooth && typeof table.scrollTo === "function") {
      table.scrollTo({ left, behavior: "smooth" });
    } else {
      table.scrollLeft = left;
    }
  }

  /** Yürüyüşün şu an ulaştığı yerin x'i (kaydırma için). */
  function followEdge(edgeId, distance) {
    const curve = current && current.layout.edges[edgeId];
    if (curve) {
      follow(pointAt(curve, distance).x, false);
    }
  }

  /** d uzaklığına kadar olan kesik çizgileri koyulaştırır (koyu kalır). */
  function revealTo(edgeId, distance) {
    if (!current) {
      return;
    }
    const previous = current.walkedTo[edgeId] || 0;
    if (distance <= previous) {
      return;
    }
    current.walkedTo[edgeId] = distance;
    (current.dashes[edgeId] || []).forEach((dash) => {
      if (dash.d - DASH <= distance) {
        dash.el.classList.add("is-walked");
      }
    });
  }

  function createSymbolButton(run, node, point) {
    const { mapSystem, motion } = ErligHan;
    const symbol = mapSystem.getSymbol(node);
    const isAvailable = node.status === "available";
    const button = document.createElement("button");
    button.type = "button";
    button.className = `map-symbol symbol-${symbol} is-${node.status}`;
    button.style.left = `${(point.x / VB_W) * 100}%`;
    button.style.top = `${(point.y / VB_H) * 100}%`;
    button.dataset.action = "select-map-node";
    button.dataset.nodeId = node.id;
    button.disabled = !isAvailable;
    const stateText = { available: "gidilebilir", passed: "geçildi", skipped: "kapandı", locked: "henüz uzak" }[node.status];
    button.setAttribute("aria-label", `Kat ${node.floor}: ${mapSystem.describeSymbol(node)}, ${stateText}`);
    button.title = mapSystem.describeSymbol(node);

    if (motion.isKnownAvailable(symbolImage(symbol))) {
      const image = document.createElement("img");
      image.className = "map-symbol-img";
      image.src = symbolImage(symbol);
      image.alt = "";
      button.appendChild(image);
    } else {
      // Geçici basit şekil (resimler/sembol-<tür>.png gelince o kullanılır)
      const shape = document.createElement("span");
      shape.className = `map-symbol-shape shape-${symbol}`;
      shape.setAttribute("aria-hidden", "true");
      button.appendChild(shape);
    }
    return button;
  }

  /**
   * Haritayı çizer.
   * @param {object} run
   * @param {boolean} holdLeg true ise şu anki yürüyüş ayağı çizilir ama henüz yürünmez (walkLeg canlandırır)
   */
  function render(run, holdLeg) {
    const { mapSystem, motion } = ErligHan;
    const sheet = document.getElementById("map-sheet");
    const svg = document.getElementById("map-roads");
    const symbols = document.getElementById("map-symbols");
    const paper = document.getElementById("map-paper");
    const paperShadow = document.getElementById("map-paper-shadow");
    const shadowBox = document.getElementById("map-sheet-shadow");
    if (!run || !sheet || !svg || !symbols) {
      return;
    }
    const map = run.map;
    // Kâğıt: haritanın kendi resmi; CSS ile soluk parşömen görünümü (proje sahibinin kararıyla kalıcı).
    const paperSrc = mapSystem.MAP_LAYOUTS[run.mapNumber].background;
    if (paper && paper.getAttribute("src") !== paperSrc) {
      paper.src = paperSrc;
    }
    if (paperShadow && paperShadow.getAttribute("src") !== paperSrc) {
      paperShadow.src = paperSrc;
    }
    sheet.dataset.map = String(run.mapNumber);

    const layout = buildLayout(map);
    const walk = computeWalk(map, layout);
    current = { layout, dashes: {}, walkedTo: {}, leg: walk.leg, currentFloor: walk.currentFloor };

    svg.innerHTML = "";
    svg.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    const roads = svgEl("g", { class: "map-road-layer" });
    // Başlangıç işareti: yolun başladığı küçük mürekkep lekesi
    roads.appendChild(svgEl("circle", { cx: START_POINT.x, cy: START_POINT.y, r: 9, class: "road-start" }));
    // Sade harita: seçilmeyen ayrım kollarının yolları çizilmez; aynı anda az çizgi görünür.
    const hidden = skippedEdges(map);
    Object.keys(layout.edges).forEach((edgeId) => {
      if (hidden.has(edgeId)) {
        return;
      }
      current.dashes[edgeId] = drawDashes(roads, layout.edges[edgeId]);
    });
    svg.append(roads);

    Object.keys(walk.walked).forEach((edgeId) => revealTo(edgeId, walk.walked[edgeId]));
    if (!holdLeg) {
      walk.leg.forEach((part) => revealTo(part.edgeId, part.to));
    }

    symbols.innerHTML = "";
    map.floors.forEach((floorNodes) => {
      floorNodes.forEach((node) => {
        symbols.appendChild(createSymbolButton(run, node, layout.nodes[node.id]));
      });
    });
    setSymbolsReady(!holdLeg);

    // Dar ekranda görünüm yürüyüşün başladığı (ya da bittiği) yere kayar.
    const focusLeg = walk.leg.length ? walk.leg[holdLeg ? 0 : walk.leg.length - 1] : null;
    if (focusLeg && typeof global.requestAnimationFrame === "function") {
      global.requestAnimationFrame(() => followEdge(focusLeg.edgeId, holdLeg ? focusLeg.from : focusLeg.to));
    }
  }

  /** Yürüyüş bitene kadar semboller tıklanmaz ve parlamaz. */
  function setSymbolsReady(ready) {
    const sheet = document.getElementById("map-sheet");
    if (sheet) {
      sheet.classList.toggle("is-ready", ready);
    }
  }

  /** Bir dizi yol parçasını sırayla yürür (kesik çizgiler tek tek koyulaşır). */
  function walkParts(parts, speed, minMs, maxMs) {
    const { motion } = ErligHan;
    const total = parts.reduce((sum, part) => sum + Math.max(0, part.to - part.from), 0);
    if (!current || total <= 0) {
      return Promise.resolve();
    }
    const duration = Math.max(minMs, Math.min(maxMs, (total / speed) * 1000));
    return motion.tween(duration, (t) => {
      let remaining = total * t;
      for (const part of parts) {
        const span = Math.max(0, part.to - part.from);
        const step = Math.min(span, remaining);
        revealTo(part.edgeId, part.from + step);
        followEdge(part.edgeId, part.from + step);
        remaining -= step;
        if (remaining <= 0) {
          break;
        }
      }
    });
  }

  /** Şu anki ayağı kendiliğinden yürür (3-4 saniye; kesikler tek tek koyulaşır); bitince semboller tıklanır. */
  async function walkLeg() {
    if (!current) {
      return;
    }
    setSymbolsReady(false);
    await walkParts(current.leg, WALK_SPEED, 2000, 2700);
    current.leg.forEach((part) => revealTo(part.edgeId, part.to));
    setSymbolsReady(true);
  }

  /** Ayrımda seçilen sembole doğru yürür (düz yolda zaten önündedir). */
  async function walkToNode(nodeId) {
    if (!current) {
      return;
    }
    const edgeId = `out-${current.currentFloor}-${nodeId}`;
    const curve = current.layout.edges[edgeId];
    if (!curve) {
      return;
    }
    const from = current.walkedTo[edgeId] || 0;
    const to = Math.max(from, curve.length - STOP_GAP);
    setSymbolsReady(false);
    await walkParts([{ edgeId, from, to }], CHOICE_SPEED, 470, 1070);
  }

  /* -------------------------- Kâğıt animasyonları -------------------------- */
  function sheetParts() {
    return {
      sheet: document.getElementById("map-sheet"),
      fold: document.getElementById("map-sheet-fold"),
      shadow: document.getElementById("map-sheet-shadow")
    };
  }

  const RESTING = "translate(0, 0) rotate(-1.4deg) scale(1)";
  const SHADOW_REST = "translate(16px, 20px) scale(1)";

  /**
   * Kâğıt masaya fırlatılır: dönerek gelir, düşer, hafifçe zıplar, sonra katları açılır.
   * returning = true: duraktan sonra geri gelir (katlanmadan, daha kısa).
   */
  async function tossIn(returning) {
    const { motion } = ErligHan;
    const { sheet, fold, shadow } = sheetParts();
    if (!sheet) {
      return;
    }
    sheet.classList.remove("is-lifted");
    if (shadow) {
      shadow.classList.remove("is-lifted");
    }
    const startPose = returning
      ? "translate(-4%, -95vh) rotate(9deg) scale(1.18)"
      : "translate(55vw, -85vh) rotate(-215deg) scale(1.3)";
    const flight = returning ? 650 : 820;
    const fold0 = returning ? "" : " scale(0.34, 0.5)";
    const shadowFar = `translate(140px, 170px) scale(1.25)${fold0}`;

    const tossing = motion.animate(sheet, [
      { transform: startPose, offset: 0 },
      { transform: "translate(0, 0) rotate(-3deg) scale(1)", offset: 0.72, easing: "ease-out" },
      { transform: "translate(0, -2.4%) rotate(-1deg) scale(1.015)", offset: 0.86, easing: "ease-in-out" },
      { transform: RESTING, offset: 1 }
    ], { duration: flight, easing: "cubic-bezier(.3,.1,.45,1)" });
    const shadowAnim = motion.animate(shadow, [
      { transform: shadowFar, opacity: 0.05, offset: 0 },
      { transform: SHADOW_REST + fold0, opacity: 0.85, offset: 0.72 },
      { transform: `translate(30px, 36px) scale(1.01)${fold0}`, opacity: 0.55, offset: 0.86 },
      { transform: SHADOW_REST + fold0, opacity: 0.85, offset: 1 }
    ], { duration: flight, easing: "cubic-bezier(.3,.1,.45,1)", fill: returning ? "none" : "forwards" });
    if (!returning) {
      // Uçarken katlı durur; düştükten sonra önce yana, sonra boyuna açılır.
      fold.style.transform = "scale(0.34, 0.5)";
      await Promise.all([tossing, shadowAnim]);
      // Gölge de kâğıtla birlikte açılır.
      await Promise.all([
        motion.animate(fold, [
          { transform: "scale(0.34, 0.5)" },
          { transform: "scale(1, 0.5) skewY(-1deg)" }
        ], { duration: 260, easing: "ease-out", fill: "forwards" }),
        motion.animate(shadow, [
          { transform: `${SHADOW_REST} scale(0.34, 0.5)` },
          { transform: `${SHADOW_REST} scale(1, 0.5)` }
        ], { duration: 260, easing: "ease-out", fill: "forwards" })
      ]);
      await Promise.all([
        motion.animate(fold, [
          { transform: "scale(1, 0.5) skewY(-1deg)" },
          { transform: "scale(1, 1)" }
        ], { duration: 280, easing: "cubic-bezier(.2,.9,.3,1.15)", fill: "forwards" }),
        motion.animate(shadow, [
          { transform: `${SHADOW_REST} scale(1, 0.5)` },
          { transform: SHADOW_REST }
        ], { duration: 280, easing: "cubic-bezier(.2,.9,.3,1.15)", fill: "forwards" })
      ]);
      if (shadow && typeof shadow.getAnimations === "function") {
        shadow.getAnimations().forEach((animation) => animation.cancel());
      }
      fold.style.transform = "";
      fold.getAnimations && fold.getAnimations().forEach((animation) => animation.cancel());
    } else {
      await Promise.all([tossing, shadowAnim]);
    }
  }

  /** Kâğıt kıvrılıp masadan kalkar (dükkân, otağ, savaşa geçerken). */
  async function liftOff() {
    const { motion } = ErligHan;
    const { sheet, shadow } = sheetParts();
    if (!sheet || sheet.closest("[hidden]")) {
      return;
    }
    const lifting = motion.animate(sheet, [
      { transform: RESTING, opacity: 1 },
      { transform: "perspective(1100px) translate(1%, -6%) rotateX(28deg) rotate(1deg) scale(1.04)", opacity: 1, offset: 0.35 },
      { transform: "perspective(1100px) translate(8%, -120%) rotateX(62deg) rotate(7deg) scale(1.2)", opacity: 0 }
    ], { duration: 620, easing: "cubic-bezier(.5,0,.75,.2)", fill: "forwards" });
    const shadowAnim = motion.animate(shadow, [
      { transform: SHADOW_REST, opacity: 0.85 },
      { transform: "translate(90px, 120px) scale(1.2)", opacity: 0 }
    ], { duration: 620, easing: "ease-in", fill: "forwards" });
    await Promise.all([lifting, shadowAnim]);
    sheet.classList.add("is-lifted");
    if (shadow) {
      shadow.classList.add("is-lifted");
    }
  }

  /** Kalkma animasyonunun bıraktığı son durumu temizler (kâğıt yeniden görünür). */
  function resetSheet() {
    const { sheet, fold, shadow } = sheetParts();
    [sheet, fold, shadow].forEach((element) => {
      if (element && typeof element.getAnimations === "function") {
        element.getAnimations().forEach((animation) => animation.cancel());
      }
    });
    [sheet, shadow].forEach((element) => {
      if (element) {
        element.classList.remove("is-lifted");
      }
    });
    if (fold) {
      fold.style.transform = "";
    }
  }

  /* ------------------------------ Dükkân kamerası ------------------------------
   * Dükkân durağında kamera kilime yaklaşır. Gerçek bir kamera yoktur: masa, kitap, kilim ve harita katmanlarının
   * her biri aynı yakınlaşmayı alır (CSS translate + scale özellikleri; katmanların kendi transform'u bozulmaz).
   * Bir katmanın merkezi c ise, ekrandaki her nokta q için sonuç F + t + s·(q − F) olur:
   *   katmanın kayması = (1 − s)·(F − c) + t      (F: kilimin merkezi, t: kilimi hedefe taşıyan kayma)
   * Böylece katmanlar birbirinden ayrılmaz; dönüşte stiller silinir, her şey piksel piksel eski yerindedir.
   * Erlig Han'ın konuşma çubuğu ve pencereler bu katmanların dışındadır, yakınlaşmaz.
   */
  // Harita masası (.map-table) ekrana sabitlenmiştir; kabına dönüşüm verilirse sabit öğe kabına göre yerleşir,
  // bu yüzden kamera doğrudan harita masasına verilir.
  const CAMERA_LAYERS = [".combat-backdrop", ".book-hotspot-frame", ".table-book", "#kilim", "#screen-map .map-table"];
  const CAMERA_MS = 800;
  const CAMERA_EASE = "cubic-bezier(.45,0,.2,1)";
  const CAMERA_ZOOM_WIDE = 1.6; // geniş ekran
  const CAMERA_ZOOM_NARROW = 1.1; // telefon: kilim şerittir, hafif yakınlaşma
  const TABLE_IMAGE_W = 1280; // savas-arkaplan.jpg genişliği: resim bu oranın çok üstünde büyürse bulanıklaşır
  const MAX_IMAGE_UPSCALE = 1.9; // 1366 ve 1280'de 1,6 kat; 1920'de masa resmi zaten büyütüldüğünden 1,3 kat
  let camera = null;

  function cameraLayers() {
    return CAMERA_LAYERS.map((selector) => document.querySelector(selector))
      .filter((element) => element && element.getClientRects().length > 0);
  }

  /** Katmanın dönüşümsüz merkezi (kendi transform'unun kaydırması çıkarılır; dönme merkez etrafındadır). */
  function layerCenter(element) {
    const rect = element.getBoundingClientRect();
    const value = getComputedStyle(element).transform;
    const matrix = value && value !== "none" ? new DOMMatrixReadOnly(value) : { e: 0, f: 0 };
    return { x: rect.left + rect.width / 2 - matrix.e, y: rect.top + rect.height / 2 - matrix.f };
  }

  function unionRect(elements) {
    const rects = elements.filter(Boolean).map((element) => element.getBoundingClientRect()).filter((r) => r.width > 0);
    if (!rects.length) {
      return null;
    }
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  /**
   * Masa resmi yakınken de ekranı kaplamalı (kenarı ekrana girmemeli): hedef nokta buna göre sınırlanır.
   * Kilim masa resminin sağ kenarında olduğundan geniş ekranda tam ortaya değil, gidebildiği kadar ortaya gelir.
   */
  function clampToTable(plan) {
    const backdrop = document.querySelector(".combat-backdrop");
    if (!backdrop || !backdrop.getClientRects().length) {
      return plan;
    }
    const b = backdrop.getBoundingClientRect();
    const { s, focus } = plan;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Yakınken masa: sol = hedef.x + s·(b.left − odak.x) ≤ 0, sağ = hedef.x + s·(b.right − odak.x) ≥ vw (dikeyde de aynı)
    const clamp = (value, low, high) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value)));
    const x = clamp(plan.target.x, vw - s * (b.right - focus.x), -s * (b.left - focus.x));
    const y = clamp(plan.target.y, vh - s * (b.bottom - focus.y), -s * (b.top - focus.y));
    return { s, focus, target: { x, y } };
  }

  /** Yakınlaşma ölçüsü ve odak: dükkânın mühürleri, fiyatları ve düğmeleri ekranın içinde kalır. */
  function cameraPlan() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const kilim = document.getElementById("kilim");
    const content = unionRect([kilim.querySelector(".kilim-gold"), document.getElementById("shop-offers"),
      kilim.querySelector(".kilim-actions")]) || kilim.getBoundingClientRect();
    const hint = document.getElementById("tutorial-hint");
    const wide = window.matchMedia("(min-aspect-ratio: 5/3) and (min-width: 900px)").matches;
    if (!wide) {
      // Telefon: şerit yerinde kalır, alt kenarından hafifçe büyür (altındaki konuşma çubuğu fiyatları örtmez);
      // içerik ekranın iki yanından ve üstünden çıkmaz.
      const bottom = kilim.getBoundingClientRect().bottom;
      const s = Math.max(1, Math.min(CAMERA_ZOOM_NARROW, (vw - 12) / content.width,
        (bottom - 2) / Math.max(1, bottom - content.top)));
      const focus = { x: vw / 2, y: bottom };
      return clampToTable({ s, focus, target: focus });
    }
    const backdrop = document.querySelector(".combat-backdrop");
    const stageW = backdrop ? backdrop.getBoundingClientRect().width : vw;
    const sharpCap = Math.max(1.3, MAX_IMAGE_UPSCALE * TABLE_IMAGE_W / stageW);
    const top = hint && !hint.hidden && hint.getClientRects().length ? hint.getBoundingClientRect().bottom + 16 : 16;
    const room = { w: vw - 48, h: vh - top - 24 };
    // Açıklama kutuları mühürlerin üstünde açılır: yukarıda bir taş boyu yer bırakılır.
    const s = Math.max(1, Math.min(CAMERA_ZOOM_WIDE, sharpCap, room.w / content.width, room.h / (content.height * 1.35)));
    const focus = { x: content.left + content.width / 2, y: content.top + content.height / 2 };
    const target = { x: vw / 2, y: top + room.h / 2 + content.height * 0.12 * s };
    return clampToTable({ s, focus, target });
  }

  function cameraFrames(layer, s) {
    return [{ translate: "0px 0px", scale: "1" }, { translate: `${layer.x}px ${layer.y}px`, scale: String(s) }];
  }

  function placeVignette(plan, on) {
    const vignette = document.getElementById("camera-vignette");
    if (!vignette) {
      return null;
    }
    if (plan) {
      vignette.style.setProperty("--vx", `${Math.round(plan.target.x)}px`);
      vignette.style.setProperty("--vy", `${Math.round(plan.target.y)}px`);
    }
    vignette.classList.toggle("is-on", on);
    return vignette;
  }

  /**
   * Dükkâna varınca kamera kilime yaklaşır (~0,8 sn). instant: sayfa yenilenince doğrudan yakın açılır.
   * Azaltılmış animasyonda kamera hareket etmez; yalnızca çevre kısa bir geçişle kararır.
   */
  async function zoomToShop(instant) {
    const { motion } = ErligHan;
    if (camera || typeof document === "undefined") {
      return;
    }
    document.body.classList.add("camera-shop");
    const reduced = motion.prefersReducedMotion();
    const plan = reduced ? null : cameraPlan();
    const vignette = placeVignette(plan || { target: { x: window.innerWidth / 2, y: window.innerHeight / 3 } }, true);
    camera = { plan, layers: [] };
    if (!plan) {
      if (vignette && !instant) {
        await motion.animate(vignette, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
      }
      return;
    }
    const { s, focus, target } = plan;
    const t = { x: target.x - focus.x, y: target.y - focus.y };
    camera.layers = cameraLayers().map((element) => {
      const c = layerCenter(element);
      return { element, x: (1 - s) * (focus.x - c.x) + t.x, y: (1 - s) * (focus.y - c.y) + t.y };
    });
    if (!instant) {
      const runs = camera.layers.map((layer) => layer.element.animate(cameraFrames(layer, s),
        { duration: CAMERA_MS, easing: CAMERA_EASE, fill: "forwards" }));
      if (vignette) {
        runs.push(vignette.animate([{ opacity: 0 }, { opacity: 1 }], { duration: CAMERA_MS, easing: CAMERA_EASE }));
      }
      await Promise.all(runs.map((run) => run.finished.catch(() => null)));
    }
    camera.layers.forEach((layer) => {
      layer.element.style.translate = `${layer.x}px ${layer.y}px`;
      layer.element.style.scale = String(s);
      layer.element.getAnimations().filter((run) => run.effect && run.effect.getKeyframes()
        .some((frame) => frame.scale !== undefined)).forEach((run) => run.cancel());
    });
  }

  /** Kamera eski yerine çekilir (~0,8 sn); stiller silinir, her şey önceki yerindedir. */
  async function zoomBackFromShop() {
    const { motion } = ErligHan;
    if (!camera) {
      return;
    }
    const { plan, layers } = camera;
    const vignette = document.getElementById("camera-vignette");
    if (plan) {
      const runs = layers.map((layer) => layer.element.animate(cameraFrames(layer, plan.s).reverse(),
        { duration: CAMERA_MS, easing: CAMERA_EASE }));
      if (vignette) {
        runs.push(vignette.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CAMERA_MS, easing: CAMERA_EASE, fill: "forwards" }));
      }
      layers.forEach((layer) => {
        layer.element.style.translate = "";
        layer.element.style.scale = "";
      });
      await Promise.all(runs.map((run) => run.finished.catch(() => null)));
    } else if (vignette) {
      await motion.animate(vignette, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    }
    resetCamera();
  }

  /** Kamerayı anında eski haline getirir (dükkân dışına çıkılınca, örneğin kitaptan ana menüye). */
  function resetCamera() {
    if (camera) {
      camera.layers.forEach((layer) => {
        layer.element.style.translate = "";
        layer.element.style.scale = "";
      });
    }
    camera = null;
    if (typeof document === "undefined") {
      return;
    }
    const vignette = document.getElementById("camera-vignette");
    if (vignette) {
      vignette.classList.remove("is-on");
      vignette.getAnimations().forEach((run) => run.cancel());
    }
    document.body.classList.remove("camera-shop");
  }

  /** Pencere boyutu değişince yakın görünüm yeni ölçüye göre yeniden kurulur. */
  function refitCamera() {
    if (!camera) {
      return;
    }
    resetCamera();
    zoomToShop(true);
  }

  ErligHan.mapView = {
    VB_W,
    VB_H,
    buildLayout,
    computeWalk,
    probeOptionalAssets,
    render,
    walkLeg,
    walkToNode,
    tossIn,
    liftOff,
    resetSheet,
    zoomToShop,
    zoomBackFromShop,
    resetCamera,
    refitCamera,
    isCameraOn: () => Boolean(camera),
    setSymbolsReady,
    follow
  };
})(window);
