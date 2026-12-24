/**
 * shopSystem.js — Dükkân (mühür satın alma) ve otağ (dinlenme) işlemleri.
 *
 * Dükkân (PROJE.md 4.8):
 * - Her girişte mühür havuzundan (sealData.js) seed'li rastgele 3 seçenek sunulur.
 *   Etkisi henüz bağlanmamış (TODO) mühürler ve oyuncunun zaten taşıdığı mühürler sunulmaz.
 * - Fiyat mührün kendi kaydındaki `cost` alanıdır (Çav mührü 1 akçe indirir); akçesi yetmeyen alınamaz.
 * - Aynı anda en fazla 6 aktif mühür taşınır. Raf doluyken alınan mühür için oyuncu
 *   bırakacağı mührü seçer (replaceIndex).
 *
 * - "Yenile" (CONFIG.shop.rerollCost akçe) 3 teklifin yerine yeni 3 teklif getirir.
 *   Çav mührü varken her dükkân girişindeki ilk yenileme ücretsizdir.
 *
 * Otağ: eksik canın %40'ı yenilenir, yukarı yuvarlanır; maksimum can aşılmaz.
 */
(function (global) {
  "use strict";

  const ErligHan = (global.ErligHan = global.ErligHan || {});

  function createShopOffers(run) {
    const { CONFIG, sealData, random, sealEffects } = ErligHan;
    const pool = sealData.SEALS.filter((seal) => !run.activeSeals.includes(seal.id) && sealEffects.isImplemented(seal.id));
    return random.shuffle(pool)
      .slice(0, CONFIG.shop.offerCount)
      .map((seal) => ({ sealId: seal.id, sold: false }));
  }

  function getPrice(run, sealId) {
    const { sealData, sealEffects } = ErligHan;
    return sealEffects.shopPrice(run, sealData.getSealById(sealId));
  }

  function isRackFull(run) {
    return run.activeSeals.length >= ErligHan.sealData.MAX_ACTIVE_SEALS;
  }

  /** Satın alınabilirlik: { ok, reason }. Raf doluluğu engel değildir (bırakılacak mühür seçilir). */
  function canBuy(run, offer) {
    const seal = ErligHan.sealData.getSealById(offer.sealId);
    if (!seal || offer.sold) {
      return { ok: false, reason: "Bu mühür satıldı." };
    }
    const price = getPrice(run, seal.id);
    if (run.gold < price) {
      return { ok: false, reason: `Akçen yetmiyor (${price} akçe gerekli).` };
    }
    return { ok: true, reason: "" };
  }

  /**
   * @param {number} [replaceIndex] Raf doluysa bırakılacak mührün yuvası (0-5).
   * @returns { ok, seal, needsReplace, removedSeal, reason }
   */
  function buySeal(run, offers, sealId, replaceIndex) {
    const { sealData, sealEffects } = ErligHan;
    const offer = offers.find((item) => item.sealId === sealId);
    if (!offer) {
      return { ok: false, reason: "Mühür dükkânda bulunamadı." };
    }
    const check = canBuy(run, offer);
    if (!check.ok) {
      return check;
    }

    // Fiyat bırakılacak mühürden önce sabitlenir: oyuncu ekranda gördüğü fiyatı öder
    // (ör. Çav bırakılırken indirim yine geçerlidir; akçe eksiye düşmez).
    const price = getPrice(run, sealId);
    let removedSeal = null;
    if (isRackFull(run)) {
      const index = Number(replaceIndex);
      if (!Number.isInteger(index) || index < 0 || index >= run.activeSeals.length) {
        return { ok: false, needsReplace: true, reason: "Rafın dolu: bırakacağın mührü seç." };
      }
      removedSeal = sealData.getSealById(run.activeSeals[index]);
      run.activeSeals.splice(index, 1);
      sealEffects.onSealRemoved(run, removedSeal.id);
    }

    const seal = sealData.getSealById(sealId);
    run.gold -= price;
    run.activeSeals.push(seal.id);
    sealEffects.onSealAcquired(run, seal.id);
    if (!run.discoveredSealIds.includes(seal.id)) {
      run.discoveredSealIds.push(seal.id);
    }
    ErligHan.saveSystem.discoverSeal(seal.id);
    offer.sold = true;
    return { ok: true, seal, removedSeal };
  }

  /** Bu girişte "Yenile"nin şu anki ücreti. */
  function getRerollCost(run) {
    return ErligHan.sealEffects.shopRerollCost(run, run.shopRerolls || 0);
  }

  /** Teklifleri yeniler: { ok, cost, reason }. */
  function rerollOffers(run) {
    const cost = getRerollCost(run);
    if (run.gold < cost) {
      return { ok: false, cost, reason: `Akçen yetmiyor (${cost} akçe gerekli).` };
    }
    run.gold -= cost;
    run.shopRerolls = (run.shopRerolls || 0) + 1;
    run.shopOffers = createShopOffers(run);
    return { ok: true, cost, reason: "" };
  }

  function calculateRestHeal(run) {
    const missing = run.maxHp - run.hp;
    return Math.min(missing, Math.ceil(missing * ErligHan.CONFIG.rest.healMissingRatio));
  }

  function rest(run) {
    const heal = calculateRestHeal(run);
    run.hp += heal;
    return heal;
  }

  ErligHan.shopSystem = { createShopOffers, getPrice, isRackFull, canBuy, buySeal, getRerollCost, rerollOffers, calculateRestHeal, rest };
})(window);
