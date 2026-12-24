/**
 * random.js — Seed'li (tohumlu) rastgele sayı üreteci.
 *
 * Oyundaki bütün rastgelelik (deste karıştırma, dükkân seçenekleri, Mangus'un takımı,
 * elit kritik ödülü vb.) buradan gelir. Aynı seed ve aynı oyuncu hamleleri = aynı oyun.
 * Algoritma: mulberry32 (kısa, hızlı, açıklanabilir 32 bit üreteç).
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  let currentSeed = 1;
  let state = 1;

  function setSeed(seed) {
    currentSeed = (Number(seed) >>> 0) || 1;
    state = currentSeed;
  }

  function getSeed() {
    return currentSeed;
  }

  /** Yeni yolculuk için seed üretir (seed'in kendisi rastgele, sonrası belirlenimci). */
  function createSeed() {
    return (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1;
  }

  /** 0 (dahil) ile 1 (hariç) arasında sayı. */
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(maxExclusive) {
    return Math.floor(next() * maxExclusive);
  }

  function pick(list) {
    return list.length > 0 ? list[int(list.length)] : null;
  }

  function chance(probability) {
    return next() < probability;
  }

  /** Fisher-Yates karıştırma; orijinal diziyi değiştirmez. */
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  /** Kayıt için üretecin anlık durumu: kaldığı yerden aynı sayılarla devam eder. */
  function getState() {
    return { seed: currentSeed, state };
  }

  function setState(saved) {
    currentSeed = (Number(saved.seed) >>> 0) || 1;
    state = Number(saved.state) >>> 0;
  }

  /**
   * Ana akıştan bağımsız, kendi seed'iyle çalışan küçük üreteç (ör. harita düzeni).
   * Ana üretecin durumunu değiştirmez; aynı seed her zaman aynı sırayı verir.
   */
  function createStream(seed) {
    let streamState = (Number(seed) >>> 0) || 1;
    function streamNext() {
      streamState = (streamState + 0x6d2b79f5) >>> 0;
      let t = streamState;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function streamInt(maxExclusive) {
      return Math.floor(streamNext() * maxExclusive);
    }
    function streamShuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = streamInt(i + 1);
        const temp = copy[i];
        copy[i] = copy[j];
        copy[j] = temp;
      }
      return copy;
    }
    return { next: streamNext, int: streamInt, shuffle: streamShuffle };
  }

  ErligHan.random = { setSeed, getSeed, createSeed, next, int, pick, chance, shuffle, getState, setState, createStream };
})(window);
