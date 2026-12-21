/* GA4: basic consent mode, no tag loaded before opt-in. */
(function () {
  'use strict';
  const ID = 'G-8KM9RMTHHH', KEY = 'alby-cookie-preferences-v1';
  const TTL = 180 * 24 * 60 * 60 * 1000;
  let active = false, banner, previousFocus;
  window['ga-disable-' + ID] = true;
  function readChoice() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && typeof c.analytics === 'boolean' && Number.isFinite(c.savedAt) &&
          Date.now() >= c.savedAt && Date.now() - c.savedAt < TTL) return c;
    } catch (e) {}
    return null;
  }
  function clearAnalyticsCookies() {
    const domains = ['', location.hostname, '.' + location.hostname];
    if (location.hostname === 'www.albycosta.it' || location.hostname === 'albycosta.it') {
      domains.push('albycosta.it', '.albycosta.it');
    }
    const names = document.cookie.split(';').map(part => part.trim().split('=')[0])
      .filter(name => /^_ga(?:_|$)/.test(name) || /^_gid$|^_gat(?:_|$)/.test(name));
    names.forEach(name => domains.forEach(domain => {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' +
        (domain ? '; Domain=' + domain : '') + (location.protocol === 'https:' ? '; Secure' : '');
    }));
  }
  function startAnalytics() {
    if (active) return;
    active = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false,
      allow_ad_personalization_signals: false, cookie_expires: TTL / 1000, cookie_update: false });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    script.async = true; script.id = 'alby-ga4-tag';
    document.head.appendChild(script);
  }
  function setChoice(allowed) {
    const wasActive = active;
    try { localStorage.setItem(KEY, JSON.stringify({ analytics: allowed, savedAt: Date.now() })); }
    catch (e) {}
    if (allowed) startAnalytics();
    else {
      window['ga-disable-' + ID] = true;
      clearAnalyticsCookies();
    }
    banner.hidden = true;
    if (wasActive && !allowed) location.reload();
    else if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
  }
  function showPreferences(fromLink) {
    if (fromLink) previousFocus = document.activeElement;
    banner.hidden = false;
    if (fromLink) banner.querySelector('button').focus();
  }
  function init() {
    banner = document.createElement('section');
    banner.className = 'alby-cookie-banner'; banner.id = 'alby-cookie-banner';
    banner.setAttribute('role','region'); banner.setAttribute('aria-label','Preferenze cookie');
    banner.hidden = true;
    banner.innerHTML = '<div class="alby-cookie-top"><strong>Cookie e privacy</strong>' +
      '<button class="alby-cookie-close" type="button" aria-label="Rifiuta i cookie statistici e chiudi">×</button></div>' +
      '<p>Usiamo cookie statistici facoltativi per capire come viene visitato il sito. Puoi scegliere liberamente.</p>' +
      '<div class="alby-cookie-actions"><button type="button" data-choice="no">Solo necessari</button>' +
      '<button type="button" data-choice="yes">Accetta statistici</button></div>' +
      '<a class="alby-cookie-info" href="privacy.html">Informativa privacy e cookie</a>';
    document.body.appendChild(banner);
    banner.querySelector('.alby-cookie-close').addEventListener('click', () => setChoice(false));
    banner.querySelector('[data-choice="no"]').addEventListener('click', () => setChoice(false));
    banner.querySelector('[data-choice="yes"]').addEventListener('click', () => setChoice(true));
    banner.addEventListener('keydown', event => { if (event.key === 'Escape') setChoice(false); });
    document.querySelectorAll('[data-cookie-preferences]').forEach(button => {
      button.addEventListener('click', () => showPreferences(true));
    });
    const choice = readChoice();
    if (choice && choice.analytics) startAnalytics();
    else { clearAnalyticsCookies(); if (!choice) showPreferences(false); }
    window.addEventListener('storage', event => {
      if (event.key !== KEY && event.key !== null) return;
      const updated = readChoice();
      if (active && (!updated || !updated.analytics)) {
        window['ga-disable-' + ID] = true;
        clearAnalyticsCookies(); location.reload();
      } else if (updated && updated.analytics) {
        startAnalytics(); banner.hidden = true;
      } else if (!updated) showPreferences(false);
      else banner.hidden = true;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
