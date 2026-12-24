/**
 * music.js — Arka plan müziği (arayüz katmanı; tarayıcının kendi <audio> öğesini kullanır, kütüphane yok).
 *
 * - sesler/muzik.mp3 tek bir ses öğesinde kesintisiz döngüde çalar; ekran değişince baştan başlamaz.
 * - Tarayıcılar sesi kullanıcı etkileşimi olmadan başlatmaz: açılıştaki ilk dokunuş ya da tuşla
 *   müzik ve başlangıç videosu aynı anda başlar; müzik yumuşakça girer.
 *   Videoların kendi sesi müziğin altında kısık kalır (CONFIG.music.videoVolume, ui.js).
 * - Sekme arka plana geçince durur, dönünce kaldığı yerden devam eder.
 * - Açık/kapalı ve ses seviyesi tercihi saveSystem ile localStorage'da saklanır (ilk değer %40, CONFIG.music).
 * - Dosya yoksa veya çalınamıyorsa oyun hatasız devam eder; Ayarlar'da bilgi yazar.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const SOURCE = "sesler/muzik.mp3";
  const FADE_STEP_MS = 50;

  let audio = null;
  let settings = { musicOn: true, musicVolume: 0.4 };
  let available = true;
  let userGestured = false;
  let pausedByHiddenTab = false;
  let fadeTimer = null;
  let onChange = () => {};

  function stopFade() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  /** Sesi 0'dan seçili seviyeye yumuşakça çıkarır (hedef seviye fade sırasında değişebilir). */
  function fadeIn() {
    stopFade();
    audio.volume = 0;
    const steps = Math.max(1, Math.round(ErligHan.CONFIG.music.fadeInMs / FADE_STEP_MS));
    let step = 0;
    fadeTimer = setInterval(() => {
      step += 1;
      audio.volume = Math.min(1, settings.musicVolume * Math.min(1, step / steps));
      if (step >= steps) {
        stopFade();
      }
    }, FADE_STEP_MS);
  }

  /** play() bazı tarayıcılarda Promise döndürmez veya hata fırlatır; sonuç her zaman Promise<boolean>. */
  function safePlay() {
    try {
      const attempt = audio.play();
      if (attempt && typeof attempt.then === "function") {
        return attempt.then(() => true, () => false);
      }
      return Promise.resolve(true);
    } catch (error) {
      return Promise.resolve(false);
    }
  }

  function canPlay() {
    return Boolean(audio) && available && userGestured && settings.musicOn && !document.hidden;
  }

  /** Koşullar uygunsa ve müzik duruyorsa yumuşak girişle başlatır. */
  function tryStart() {
    if (!canPlay() || !audio.paused) {
      return;
    }
    audio.volume = 0;
    safePlay().then((ok) => {
      if (ok && !audio.paused) {
        fadeIn();
      }
      // Başarısızsa (tarayıcı izin vermediyse) bir sonraki tıklamada yeniden denenir.
    });
  }

  function handleGesture() {
    userGestured = true;
    tryStart();
  }

  function handleVisibility() {
    if (!audio || !available) {
      return;
    }
    if (document.hidden) {
      if (!audio.paused) {
        stopFade();
        audio.pause();
        pausedByHiddenTab = true;
      }
    } else if (pausedByHiddenTab) {
      pausedByHiddenTab = false;
      if (settings.musicOn) {
        audio.volume = settings.musicVolume;
        safePlay(); // currentTime korunduğu için kaldığı yerden devam eder
      }
    }
  }

  function markUnavailable() {
    available = false;
    stopFade();
    onChange();
  }

  /** Açılıştaki ilk dokunuş ya da tuş: müzik videoyla aynı anda başlar. */
  function startWithGesture() {
    handleGesture();
  }

  /**
   * Sayfa açılınca dokunuş beklemeden başlatmayı dener. Tarayıcı izin verirse müzik yumuşakça girer;
   * izin vermezse sessizce false döner ve müzik ilk dokunuşta başlar.
   */
  function tryAutoplay() {
    if (!audio || !available || !settings.musicOn || document.hidden || !audio.paused) {
      return Promise.resolve(false);
    }
    audio.volume = 0;
    return safePlay().then((ok) => {
      if (ok && !audio.paused) {
        userGestured = true;
        fadeIn();
        return true;
      }
      return false;
    });
  }

  function setEnabled(on) {
    settings.musicOn = Boolean(on);
    ErligHan.saveSystem.saveSettings({ musicOn: settings.musicOn });
    if (!audio || !available) {
      return;
    }
    if (settings.musicOn) {
      userGestured = true; // Ayarlar'daki düğmeye basmak bir kullanıcı etkileşimidir
      tryStart();
    } else {
      stopFade();
      audio.pause();
    }
  }

  function setVolume(volume) {
    settings.musicVolume = Math.min(1, Math.max(0, Number(volume) || 0));
    ErligHan.saveSystem.saveSettings({ musicVolume: settings.musicVolume });
    if (audio && available && !fadeTimer) {
      audio.volume = settings.musicVolume;
    }
  }

  function getState() {
    return { available, musicOn: settings.musicOn, musicVolume: settings.musicVolume };
  }

  /** @param {function} changeCallback Dosya bulunamadığında Ayarlar ekranını yenilemek için */
  function init(changeCallback) {
    onChange = changeCallback || onChange;
    settings = ErligHan.saveSystem.loadSettings();
    if (typeof global.Audio !== "function") {
      available = false;
      return;
    }
    audio = new global.Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.addEventListener("error", markUnavailable);
    audio.src = SOURCE;

    document.addEventListener("pointerdown", handleGesture, true);
    document.addEventListener("keydown", handleGesture, true);
    document.addEventListener("visibilitychange", handleVisibility);
  }

  ErligHan.music = {
    init,
    startWithGesture,
    tryAutoplay,
    setEnabled,
    setVolume,
    getState
  };
})(window);
