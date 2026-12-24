/**
 * saveSystem.js — localStorage tabanlı kalıcı kayıt (PROJE.md 4.10).
 *
 * İki ayrı kayıt tutulur:
 * 1) Profil (erligHan.profile.v1) — yolculuklardan bağımsız, kalıcı:
 *    - seenHints: Harita 1 öğreticisinde gösterilmiş ipuçları
 *    - completedDifficulties: Final patronu yenilerek tamamlanan zorluklar
 *    - discoveredSealIds: Keşfedilen (satın alınan) mühürler — koleksiyon
 *    - kutAchieved: "Kut aldınız!" sonuna ulaşıldı mı
 * 2) Yolculuk (erligHan.run.v1) — devam eden yolculuk, ekran ve rastgele üreteç durumu.
 *
 * Bozuk veya eski biçimli kayıt oyunu çökertmez: yok sayılır ve silinir.
 * localStorage kullanılamıyorsa (gizli pencere, test ortamı) kayıt yalnızca bellekte tutulur.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const PROFILE_KEY = "erligHan.profile.v1";
  const RUN_KEY = "erligHan.run.v1";
  // Ses tercihleri ayrı tutulur; "Kaydı sil" oyun kaydını siler, ses tercihine dokunmaz.
  const SETTINGS_KEY = "erligHan.settings.v1";
  // Her haritaya ilk girişteki durum (mühür, akçe, can): ölünce o harita bu durumla yeniden denenir.
  const MAP_ENTRY_KEY = "erligHan.mapEntries.v1";
  const RUN_VERSION = 1;

  function createEmptyProfile() {
    return { seenHints: [], completedDifficulties: [], discoveredSealIds: [], kutAchieved: false, unlockedMaps: 1 };
  }

  let profile = null;

  function getStorage() {
    try {
      return global.localStorage || null;
    } catch (error) {
      return null;
    }
  }

  function readJson(key) {
    const storage = getStorage();
    if (!storage) {
      return null;
    }
    try {
      const text = storage.getItem(key);
      return text ? JSON.parse(text) : null;
    } catch (error) {
      removeKey(key); // Bozuk kayıt
      return null;
    }
  }

  function writeJson(key, value) {
    const storage = getStorage();
    if (!storage) {
      return false;
    }
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false; // Depolama doluysa veya engelliyse oyun kayıtsız devam eder.
    }
  }

  function removeKey(key) {
    const storage = getStorage();
    if (!storage) {
      return;
    }
    try {
      storage.removeItem(key);
    } catch (error) {
      // yok sayılır
    }
  }

  const isStringArray = (value) => Array.isArray(value) && value.every((item) => typeof item === "string");

  /* ------------------------------ Profil ------------------------------ */
  function loadProfile() {
    if (profile) {
      return profile;
    }
    profile = createEmptyProfile();
    const saved = readJson(PROFILE_KEY);
    if (saved && typeof saved === "object") {
      if (isStringArray(saved.seenHints)) profile.seenHints = saved.seenHints;
      if (isStringArray(saved.completedDifficulties)) profile.completedDifficulties = saved.completedDifficulties;
      if (isStringArray(saved.discoveredSealIds)) {
        // Bilinmeyen mühür kimlikleri (eski sürüm) atılır.
        profile.discoveredSealIds = saved.discoveredSealIds.filter((id) => ErligHan.sealData.getSealById(id));
      }
      profile.kutAchieved = saved.kutAchieved === true;
      const maps = ErligHan.CONFIG.map.totalMaps;
      if (Number.isInteger(saved.unlockedMaps)) {
        profile.unlockedMaps = Math.min(maps, Math.max(1, saved.unlockedMaps));
      } else {
        // Eski kayıt (zorluk sürümü): bitirilen zorluk sonraki haritayı açar (Hikâye → Harita 2, Zor → Harita 3).
        const done = profile.completedDifficulties;
        profile.unlockedMaps = done.includes("zor") || done.includes("seytan") ? 3 : done.includes("hikaye") ? 2 : 1;
      }
    }
    return profile;
  }

  /** Profil önbelleğini bırakır; sonraki okuma localStorage'dan yapılır (testler ve sekme dönüşü için). */
  function reloadProfile() {
    profile = null;
    return loadProfile();
  }

  function saveProfile() {
    writeJson(PROFILE_KEY, loadProfile());
  }

  function hasSeenHint(hintId) {
    return loadProfile().seenHints.includes(hintId);
  }

  function markHintSeen(hintId) {
    if (!hasSeenHint(hintId)) {
      loadProfile().seenHints.push(hintId);
      saveProfile();
    }
  }

  function resetHints() {
    loadProfile().seenHints = [];
    saveProfile();
  }

  function markDifficultyCompleted(difficultyId) {
    const list = loadProfile().completedDifficulties;
    if (!list.includes(difficultyId)) {
      list.push(difficultyId);
      saveProfile();
    }
  }

  function isDifficultyCompleted(difficultyId) {
    return loadProfile().completedDifficulties.includes(difficultyId);
  }

  /* --------------------- Harita kilitleri ve giriş durumu --------------------- */
  function getUnlockedMaps() {
    return loadProfile().unlockedMaps;
  }

  function unlockMap(mapNumber) {
    const current = loadProfile();
    if (mapNumber > current.unlockedMaps && mapNumber <= ErligHan.CONFIG.map.totalMaps) {
      current.unlockedMaps = mapNumber;
      saveProfile();
    }
  }

  function readMapEntries() {
    const saved = readJson(MAP_ENTRY_KEY);
    return saved && typeof saved === "object" ? saved : {};
  }

  /** Haritaya ilk girişte durum kaydedilir (yolculuk kaydıyla aynı biçim). */
  function saveMapEntry(mapNumber, run, randomState) {
    const entries = readMapEntries();
    entries[mapNumber] = { version: RUN_VERSION, savedAt: Date.now(), screen: "map", random: randomState, run };
    return writeJson(MAP_ENTRY_KEY, entries);
  }

  /** Geçerli giriş kaydı varsa { run, random } (kopya) döner; yoksa ya da bozuksa null. */
  function loadMapEntry(mapNumber) {
    const record = readMapEntries()[mapNumber];
    if (!record || !isValidRunRecord(record) || record.run.mapNumber !== mapNumber) {
      return null;
    }
    const copy = JSON.parse(JSON.stringify(record));
    return { run: copy.run, random: copy.random };
  }

  function discoverSeal(sealId) {
    const list = loadProfile().discoveredSealIds;
    if (!list.includes(sealId)) {
      list.push(sealId);
      saveProfile();
    }
  }

  function isSealDiscovered(sealId) {
    return loadProfile().discoveredSealIds.includes(sealId);
  }

  function countDiscoveredRare() {
    const { sealData } = ErligHan;
    return loadProfile().discoveredSealIds.filter((id) => {
      const seal = sealData.getSealById(id);
      return seal && seal.rarity === "Nadir";
    }).length;
  }

  function markKutAchieved() {
    loadProfile().kutAchieved = true;
    saveProfile();
  }

  /* ------------------------------ Yolculuk ------------------------------ */
  /** Kaydın temel biçimini denetler; eksik/yanlış alan varsa kayıt geçersizdir. */
  function isValidRunRecord(record) {
    if (!record || record.version !== RUN_VERSION || typeof record.screen !== "string") {
      return false;
    }
    const random = record.random;
    if (!random || !Number.isFinite(random.seed) || !Number.isFinite(random.state)) {
      return false;
    }
    const run = record.run;
    if (!run || typeof run !== "object") {
      return false;
    }
    const { CONFIG, sealData } = ErligHan;
    const numbersOk = ["hp", "maxHp", "gold", "mapNumber", "seed"].every((key) => Number.isFinite(run[key]));
    if (!numbersOk || run.hp <= 0 || run.mapNumber < 1 || run.mapNumber > CONFIG.map.totalMaps) {
      return false;
    }
    if (!CONFIG.difficulties[run.difficultyId]) {
      return false;
    }
    if (!isStringArray(run.activeSeals) || !run.activeSeals.every((id) => sealData.getSealById(id)) ||
        run.activeSeals.length > sealData.MAX_ACTIVE_SEALS) {
      return false;
    }
    if (!isStringArray(run.usedCardIds) || !isStringArray(run.discoveredSealIds)) {
      return false;
    }
    const map = run.map;
    if (!map || !Array.isArray(map.floors) || map.floors.length !== CONFIG.map.floorsPerMap) {
      return false;
    }
    if (run.combat) {
      const combat = run.combat;
      if (!Array.isArray(combat.hand) || !Array.isArray(combat.drawPile) || !Array.isArray(combat.discardPile) ||
          !combat.enemy || !Number.isFinite(combat.enemy.hp)) {
        return false;
      }
    }
    return true;
  }

  function saveRun(run, screen, randomState) {
    if (!run || run.isLost || run.isVictory) {
      clearRun();
      return false;
    }
    return writeJson(RUN_KEY, { version: RUN_VERSION, savedAt: Date.now(), screen, random: randomState, run });
  }

  /** Geçerli kayıt varsa { run, screen, random } döner; yoksa veya bozuksa null (bozuk kayıt silinir). */
  function loadRun() {
    const record = readJson(RUN_KEY);
    if (!record) {
      return null;
    }
    if (!isValidRunRecord(record)) {
      clearRun();
      return null;
    }
    return { run: record.run, screen: record.screen, random: record.random };
  }

  function clearRun() {
    removeKey(RUN_KEY);
  }

  /** Ayarlar → "Kaydı sil": yolculuk, koleksiyon, kilitler ve ipuçları silinir. */
  /**
   * Ayarlar: müzik { musicOn, musicVolume (0–1) }, el sıralaması { handSort: "none" | "suit" | "rank" } ve
   * animasyonlar { animations: "on" | "reduced" }. Animasyon tercihi sistemin hareket azaltma ayarından önce gelir;
   * varsayılan "on" (Açık). Geçersiz değerler varsayılana döner.
   */
  const HAND_SORTS = ["none", "suit", "rank"];
  const ANIMATION_MODES = ["on", "reduced"];

  function loadSettings() {
    const defaults = { musicOn: true, musicVolume: ErligHan.CONFIG.music.defaultVolume, handSort: "none", animations: "on" };
    const saved = readJson(SETTINGS_KEY);
    if (!saved || typeof saved !== "object") {
      return defaults;
    }
    const volume = Number(saved.musicVolume);
    return {
      musicOn: typeof saved.musicOn === "boolean" ? saved.musicOn : defaults.musicOn,
      musicVolume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : defaults.musicVolume,
      handSort: HAND_SORTS.includes(saved.handSort) ? saved.handSort : defaults.handSort,
      animations: ANIMATION_MODES.includes(saved.animations) ? saved.animations : defaults.animations
    };
  }

  /** Verilen alanları kayıtlı ayarlarla birleştirerek yazar (diğer ayarlar korunur). */
  function saveSettings(partial) {
    const merged = Object.assign(loadSettings(), partial || {});
    return writeJson(SETTINGS_KEY, {
      musicOn: Boolean(merged.musicOn),
      musicVolume: merged.musicVolume,
      handSort: HAND_SORTS.includes(merged.handSort) ? merged.handSort : "none",
      animations: ANIMATION_MODES.includes(merged.animations) ? merged.animations : "on"
    });
  }

  function clearAll() {
    removeKey(RUN_KEY);
    removeKey(MAP_ENTRY_KEY);
    removeKey(PROFILE_KEY);
    profile = createEmptyProfile();
  }

  ErligHan.saveSystem = {
    loadProfile,
    reloadProfile,
    hasSeenHint,
    markHintSeen,
    resetHints,
    markDifficultyCompleted,
    isDifficultyCompleted,
    discoverSeal,
    isSealDiscovered,
    countDiscoveredRare,
    markKutAchieved,
    getUnlockedMaps,
    unlockMap,
    saveMapEntry,
    loadMapEntry,
    isValidRunRecord,
    saveRun,
    loadRun,
    clearRun,
    clearAll,
    loadSettings,
    saveSettings
  };
})(window);
