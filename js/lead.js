/* ============================================================================
   Lead — общая отправка события в Facebook Pixel / dataLayer.
   Используется на index.html и на get.html.
   ========================================================================== */

(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var defaults = {
    name: 'Lead',
    params: {
      content_name: 'Live TV Player — Android APK',
      content_category: 'download',
      content_type: 'product'
    },
    value: 0,
    currency: 'EUR',
    addToCart: false
  };

  var cfg = Object.assign({}, defaults, CFG.leadEvent || {});
  cfg.params = Object.assign({}, defaults.params, (CFG.leadEvent && CFG.leadEvent.params) || {});

  function fbqReady() {
    return typeof window.fbq === 'function';
  }

  function track(source) {
    var params = Object.assign({}, cfg.params);
    if (cfg.value) {
      params.value = cfg.value;
      if (cfg.currency) params.currency = cfg.currency;
    }

    var payload = {
      event: cfg.name || 'Lead',
      params: params,
      source: source || 'button',
      at: new Date().toISOString()
    };

    if (fbqReady()) {
      try {
        if (cfg.addToCart) window.fbq('track', 'AddToCart', params);
        window.fbq('track', cfg.name || 'Lead', params, { eventID: 'lead_' + Date.now() });
      } catch (e) {
        console.warn('[LTP] pixel error', e);
      }
    } else {
      console.info('[LTP] Lead (пиксель не подключён):', payload);
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'lead', lead_source: payload.source, lead_event: payload.event });
    document.dispatchEvent(new CustomEvent('app:lead', { detail: payload }));
    return payload;
  }

  window.LTPLead = { track: track, event: cfg };
})();
