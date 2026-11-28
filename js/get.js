/* ============================================================================
   Страница загрузки (get.html)
   • кнопка «Scarica l'APK» получает ссылку из js/config.js (apkUrl)
   • Lead при клике (если leadTracking.onDownloadPage)
   • внутри Facebook/Instagram показываем подсказку и кнопку «Apri nel browser»
   ========================================================================== */

(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var apkUrl = String(CFG.apkUrl || '').trim();
  var inAppFallback = CFG.inAppFallback !== false;
  var browserPkg = CFG.inAppBrowserPackage !== undefined ? String(CFG.inAppBrowserPackage) : '';
  var leadTracking = Object.assign({ onLanding: false, onDownloadPage: true }, CFG.leadTracking || {});

  var $ = function (sel) { return document.querySelector(sel); };

  var inApp = (function () {
    var ua = navigator.userAgent || '';
    return {
      active: /FBAN|FBAV|FB_IAB|FB4A|FBIOS|Instagram|Messenger|Line\/|TikTok|musical_ly|Snapchat|Pinterest/i.test(ua),
      ios: /iPhone|iPad|iPod/i.test(ua)
    };
  })();

  function isPlaceholder(url) {
    return !url || url === '#' || /example\.(com|org|net)/i.test(url);
  }

  function absolute(url) {
    try { return new URL(url, window.location.href).href; } catch (e) { return url; }
  }

  function buildIntent(url) {
    var u;
    try { u = new URL(url, window.location.href); } catch (e) { return url; }

    if (/(^|\.)play\.google\.com$/i.test(u.hostname)) {
      var appId = u.searchParams.get('id');
      if (appId) return 'market://details?id=' + appId;
    }

    return 'intent://' + u.host + u.pathname + u.search +
      '#Intent;scheme=' + u.protocol.replace(':', '') +
      (browserPkg ? ';package=' + browserPkg : '') +
      ';S.browser_fallback_url=' + encodeURIComponent(u.href) + ';end';
  }

  function openExternal(url) {
    var abs = absolute(url);
    if (!/^https?:/i.test(abs)) { window.location.href = abs; return; }
    try { window.location.href = buildIntent(abs); } catch (e) { /* ignore */ }
    // если система не открыла браузер — подсказка на странице уже видна
  }

  function boot() {
    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    var link = $('#apk-link');
    var note = $('#apk-note');
    var ready = !isPlaceholder(apkUrl);

    if (link) {
      link.setAttribute('href', ready ? apkUrl : '#');
      if (!ready) link.setAttribute('aria-disabled', 'true');

      link.addEventListener('click', function (e) {
        if (!ready) {
          e.preventDefault();
          return;
        }
        if (leadTracking.onDownloadPage && window.LTPLead) {
          window.LTPLead.track('download-page');
        }
        // внутри webview соцсетей файл не скачается — уводим в браузер
        if (inAppFallback && inApp.active) {
          e.preventDefault();
          openExternal(apkUrl);
        }
      });
    }

    if (note && !ready) {
      note.textContent = 'Collegamento al file APK non ancora configurato (js/config.js → apkUrl).';
    }

    // подсказка для webview соцсетей
    var hint = $('#inapp-hint');
    if (hint && inAppFallback && inApp.active) {
      hint.hidden = false;
      var open = $('#open-browser');
      if (open) {
        open.addEventListener('click', function () {
          openExternal(window.location.href);
        });
      }
    }

    // iOS: APK не подходит в принципе
    if (hint && inApp.active && inApp.ios) {
      var p = hint.querySelector('p');
      if (p) p.innerHTML = 'L\'app è solo per <b>Android</b>. Apri questo indirizzo dal browser di un telefono Android.';
    }

    console.info('[LTP get] apk:', apkUrl || '—', '| inApp:', inApp.active);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
