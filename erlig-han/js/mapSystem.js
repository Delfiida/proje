/**
 * mapSystem.js — 3 harita, kat (durak) düzeni ve harita ilerleyişi.
 *
 * Her harita 6 kattan oluşur. Katların türleri CONFIG.map.floorPattern'de yazılıdır:
 * tek duraklı katlar düz yoldur, iki duraklı katlar yol ayrımıdır. Ayrımda her zaman
 * farklı türler bulunur (savaş ya da dükkân, elit ya da otağ gibi); iki savaş yan yana olmaz.
 * Son kat haritanın patronudur ve sabittir.
 *
 * Oyuncu düşman seçmez: savaş ve elit duraklarına hangi düşmanın çıkacağını sistem,
 * o haritanın listesinden (PROJE.md 4.7) rastgele seçer. Seçim yolculuğun seed'inden ve
 * harita numarasından türetilen ayrı bir üreteçle yapılır; böylece aynı yolculukta aynı
 * düşman tekrar çıkmaz, sayfa yenilenince seçim değişmez ve ana rastgelelik akışı etkilenmez.
 * Düşmanın katı (f) can/hasar formülünde kullanılır (durak hangi kattaysa o).
 *
 * Durak türleri (kind): enemy (savaş, elit, patron), shop (dükkân), rest (otağ).
 * Sembol (symbol): savas, elit, patron, dukkan, otag — haritada isim/portre yerine gösterilir.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  // Harita adları proje sahibinin kararıdır (24.12.2026).
  const MAP_LAYOUTS = {
    1: { name: "Tepegöz'ün Yurdu", background: "resimler/harita-1-arkaplan.jpg", boss: "tepegoz" },
    2: { name: "Yelbegen'in Yurdu", background: "resimler/harita-2-arkaplan.jpg", boss: "yelbegen" },
    3: { name: "Ker Balık'ın Yurdu", background: "resimler/harita-3-arkaplan.jpg", boss: "ker_balik" }
  };

  const SYMBOL_NAMES = {
    savas: "Savaş",
    elit: "Elit savaş",
    patron: "Patron",
    dukkan: "Dükkân",
    otag: "Otağ"
  };

  /** Haritanın düşman havuzu: sınıfa göre (Sıradan / Elit). */
  function getEnemyPool(mapNumber, className) {
    return ErligHan.enemyData.ENEMIES
      .filter((entry) => entry.mapNumber === mapNumber && entry.className === className)
      .map((entry) => entry.id);
  }

  /** Harita düzeni için seed: yolculuk seed'i + harita numarası (ana üreteçten bağımsız). */
  function layoutSeed(runSeed, mapNumber) {
    return ((Number(runSeed) >>> 0) ^ Math.imul(mapNumber, 0x9e3779b9)) >>> 0;
  }

  function createNode(mapNumber, floor, index, symbol, enemyId) {
    const base = {
      id: `m${mapNumber}-f${floor}-${index}`,
      floor,
      symbol,
      status: floor === 1 ? "available" : "locked"
    };
    if (symbol === "dukkan") {
      return Object.assign(base, { kind: "shop", name: "Dükkân" });
    }
    if (symbol === "otag") {
      return Object.assign(base, { kind: "rest", name: "Otağ" });
    }
    const entry = ErligHan.enemyData.getEnemyById(enemyId);
    return Object.assign(base, { kind: "enemy", enemyId, name: entry.name, className: entry.className });
  }

  /**
   * Haritanın durak yapısını oluşturur.
   * @param {number} mapNumber 1-3
   * @param {number} runSeed Yolculuğun seed'i (aynı seed = aynı harita)
   */
  function createMap(mapNumber, runSeed) {
    const { CONFIG, random, enemyData } = ErligHan;
    const layout = MAP_LAYOUTS[mapNumber];
    const stream = random.createStream(layoutSeed(runSeed, mapNumber));
    // Her havuz bir kez karıştırılır ve sırayla kullanılır: aynı düşman iki kez çıkmaz.
    const pools = {
      savas: stream.shuffle(getEnemyPool(mapNumber, enemyData.ENEMY_CLASSES.COMMON)),
      elit: stream.shuffle(getEnemyPool(mapNumber, enemyData.ENEMY_CLASSES.ELITE))
    };

    const floors = CONFIG.map.floorPattern.map((pattern, floorIndex) => {
      // Ayrımdaki sol/sağ sırası da seed'e göre değişir.
      const symbols = pattern.length > 1 ? stream.shuffle(pattern) : pattern.slice();
      return symbols.map((symbol, index) => {
        let enemyId = null;
        if (symbol === "patron") {
          enemyId = layout.boss;
        } else if (pools[symbol]) {
          enemyId = pools[symbol].shift();
        }
        return createNode(mapNumber, floorIndex + 1, index, symbol, enemyId);
      });
    });

    return { number: mapNumber, name: layout.name, currentFloor: 1, floors };
  }

  function findNode(map, nodeId) {
    for (const floor of map.floors) {
      const node = floor.find((item) => item.id === nodeId);
      if (node) {
        return node;
      }
    }
    return null;
  }

  /** Seçilen durak tamamlanınca: kattaki diğerleri kapanır, sonraki kat açılır. */
  function completeNode(map, nodeId) {
    const node = findNode(map, nodeId);
    if (!node) {
      return false;
    }
    map.floors[node.floor - 1].forEach((item) => {
      item.status = item.id === nodeId ? "passed" : "skipped";
    });
    const nextFloor = map.floors[node.floor];
    if (nextFloor) {
      nextFloor.forEach((item) => {
        item.status = "available";
      });
      map.currentFloor = node.floor + 1;
    }
    return true;
  }

  function isMapComplete(map) {
    const lastFloor = map.floors[map.floors.length - 1];
    return lastFloor.every((node) => node.status === "passed");
  }

  /** Haritada geçilen son durak (yürüyüşün başlayacağı yer); hiç yoksa null. */
  function getLastPassedNode(map) {
    for (let i = map.floors.length - 1; i >= 0; i -= 1) {
      const passed = map.floors[i].find((node) => node.status === "passed");
      if (passed) {
        return passed;
      }
    }
    return null;
  }

  /** Durağın türünü açıklayan kısa ad (Savaş, Elit savaş, Patron, Dükkân, Otağ). */
  function describeSymbol(node) {
    if (node.symbol && SYMBOL_NAMES[node.symbol]) {
      return SYMBOL_NAMES[node.symbol];
    }
    // Eski kayıtlardaki duraklar (sembol alanı yok)
    if (node.kind === "shop") return SYMBOL_NAMES.dukkan;
    if (node.kind === "rest") return SYMBOL_NAMES.otag;
    if (node.className === "Final Boss") return SYMBOL_NAMES.patron;
    return node.className === "Elit" ? SYMBOL_NAMES.elit : SYMBOL_NAMES.savas;
  }

  /** Sembol kimliği (eski kayıtlar için türden çıkarılır). */
  function getSymbol(node) {
    if (node.symbol) {
      return node.symbol;
    }
    const name = describeSymbol(node);
    return Object.keys(SYMBOL_NAMES).find((key) => SYMBOL_NAMES[key] === name);
  }

  ErligHan.mapSystem = {
    MAP_LAYOUTS,
    SYMBOL_NAMES,
    getEnemyPool,
    createMap,
    findNode,
    completeNode,
    isMapComplete,
    getLastPassedNode,
    describeSymbol,
    getSymbol
  };
})(window);
