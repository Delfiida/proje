/**
 * motion.js — Animasyon yardımcıları (arayüz katmanı, kütüphane yok).
 *
 * - animate(): tarayıcının Web Animations API'sini (element.animate) Promise ile sarar.
 *   Destek yoksa (eski tarayıcı, test ortamı) animasyon atlanır ve hemen biter.
 * - Hareket azaltma açıksa bütün süreler kısalır (CONFIG değil, erişilebilirlik ayarı).
 * - Kilit (lock): animasyon sürerken oyun işlemleri yapılamaz; tıklamalar oyunu bozmaz.
 * - Görsel/video denetimi (probe): isteğe bağlı dosyalar (sembol, ayak izi, harita kâğıdı)
 *   gelmemişse sade geçici çözüm kullanılır; dosya aynı adla eklenince kod değişmeden kullanılır.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  const REDUCED_SCALE = 0.2;   // Hareket azaltmada süreler bu oranda kısalır
  const SAFETY_MARGIN_MS = 400; // Animasyon olayı gelmezse kilit yine de açılır

  /**
   * Animasyonlar azaltılmış mı? Ayarlar'daki "Animasyonlar" seçeneği sistem ayarından önce gelir:
   * varsayılan Açık; yalnızca oyuncu "Azaltılmış" seçerse animasyonlar kısalır.
   */
  function prefersReducedMotion() {
    const saveSystem = ErligHan.saveSystem;
    if (saveSystem && typeof saveSystem.loadSettings === "function") {
      return saveSystem.loadSettings().animations === "reduced";
    }
    return false;
  }

  /** CSS tarafı: body.reduce-motion sınıfı, CSS geçiş ve animasyonlarını kapatır. */
  function applyMotionPreference() {
    if (global.document && document.body) {
      document.body.classList.toggle("reduce-motion", prefersReducedMotion());
    }
  }

  /** Süreyi hareket azaltma ayarına göre ölçekler. */
  function dur(ms) {
    return prefersReducedMotion() ? Math.round(ms * REDUCED_SCALE) : ms;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
  }

  function canAnimate(element) {
    return Boolean(element) && typeof element.animate === "function";
  }

  /**
   * Bir öğeyi canlandırır; bitince çözülen Promise döner.
   * options.duration hareket azaltmaya göre kısaltılır.
   */
  function animate(element, keyframes, options) {
    if (!canAnimate(element)) {
      return Promise.resolve();
    }
    const opts = Object.assign({ fill: "none", easing: "ease" }, options);
    opts.duration = dur(opts.duration || 300);
    opts.delay = dur(opts.delay || 0);
    let animation;
    try {
      animation = element.animate(keyframes, opts);
    } catch (error) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          resolve(animation);
        }
      };
      animation.onfinish = finish;
      animation.oncancel = finish;
      setTimeout(finish, opts.duration + opts.delay + SAFETY_MARGIN_MS);
    });
  }

  /** requestAnimationFrame ile ilerleyen döngü: step(t) 0→1; destek yoksa hemen 1. */
  function tween(durationMs, step) {
    const total = dur(durationMs);
    if (typeof global.requestAnimationFrame !== "function" || total <= 0) {
      step(1);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const start = global.performance && performance.now ? performance.now() : Date.now();
      const tick = (now) => {
        const t = Math.min(1, ((now || Date.now()) - start) / total);
        step(t);
        if (t < 1) {
          global.requestAnimationFrame(tick);
        } else {
          resolve();
        }
      };
      global.requestAnimationFrame(tick);
      // Sekme arka plandaysa rAF durur: süre dolunca yine de biter.
      setTimeout(() => {
        step(1);
        resolve();
      }, total + SAFETY_MARGIN_MS * 2);
    });
  }

  /* ------------------------------ Kilit ------------------------------ */
  let lockCount = 0;

  let idleWaiters = [];

  function isBusy() {
    return lockCount > 0;
  }

  /** Kilit açılınca (bütün animasyonlar bitince) çözülen söz; kilit yoksa hemen çözülür. */
  function whenIdle() {
    if (lockCount === 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => idleWaiters.push(resolve));
  }

  /** fn() bitene kadar kilit tutulur; body'ye "is-animating" eklenir. Hata olsa da kilit açılır. */
  async function runLocked(fn) {
    lockCount += 1;
    document.body.classList.add("is-animating");
    try {
      return await fn();
    } catch (error) {
      if (global.console) {
        console.error(error);
      }
      return null;
    } finally {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.body.classList.remove("is-animating");
        const waiters = idleWaiters;
        idleWaiters = [];
        waiters.forEach((resolve) => setTimeout(resolve, 0));
      }
    }
  }

  /* ------------------------ İsteğe bağlı dosyalar ------------------------ */
  const probeCache = {};

  /** Resim var mı? (önbellekli Promise<boolean>) */
  function probeImage(src) {
    if (!probeCache[src]) {
      probeCache[src] = new Promise((resolve) => {
        if (typeof global.Image !== "function") {
          resolve(false);
          return;
        }
        const image = new global.Image();
        image.onload = () => resolve(image.naturalWidth > 0 || image.width > 0 || true);
        image.onerror = () => resolve(false);
        image.src = src;
        setTimeout(() => resolve(false), 8000);
      });
    }
    return probeCache[src];
  }

  /** Daha önce denetlenmiş bir dosyanın bilinen sonucu (henüz bilinmiyorsa false). */
  const knownResults = {};
  function rememberProbe(src) {
    return probeImage(src).then((ok) => {
      knownResults[src] = ok;
      return ok;
    });
  }
  function isKnownAvailable(src) {
    return knownResults[src] === true;
  }

  ErligHan.motion = {
    prefersReducedMotion,
    applyMotionPreference,
    dur,
    wait,
    animate,
    tween,
    isBusy,
    whenIdle,
    runLocked,
    probeImage: rememberProbe,
    isKnownAvailable
  };
})(window);
