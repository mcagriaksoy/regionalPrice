(function () {
  'use strict';

  const STORAGE_KEY = 'regionalprice_cookie_consent_v2';
  const LEGACY_STORAGE_KEY = 'regionalprice_cookie_consent_v1';
  const GA_MEASUREMENT_ID = window.RP_ANALYTICS_ID || 'G-0GPLWP4J43';

  let analyticsLoaded = false;

  function getPagePrefix() {
    const path = (window.location.pathname || '').replace(/\\/g, '/');
    return (/\/blog(\/|$)/i.test(path) && !/\/blog\.html$/i.test(path)) || /\/pricing\//i.test(path) ? '../' : '';
  }

  function normalizeConsent(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    if (typeof raw.analytics === 'boolean' && typeof raw.ads === 'boolean') {
      return raw;
    }
    if (raw.status === 'accepted') {
      return { analytics: true, ads: false, updatedAt: raw.updatedAt || new Date().toISOString() };
    }
    if (raw.status === 'rejected') {
      return { analytics: false, ads: false, updatedAt: raw.updatedAt || new Date().toISOString() };
    }
    return null;
  }

  function getStoredConsent() {
    try {
      const rawV2 = window.localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        return normalizeConsent(JSON.parse(rawV2));
      }
      const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        return normalizeConsent(JSON.parse(rawV1));
      }
      return null;
    } catch (error) {
      console.warn('Cookie consent state could not be read.', error);
      return null;
    }
  }

  function storeConsent(consent) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        analytics: Boolean(consent.analytics),
        ads: Boolean(consent.ads),
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      console.warn('Cookie consent state could not be saved.', error);
    }
  }

  function ensureAnalytics(consent) {
    if (!consent || !consent.analytics || !GA_MEASUREMENT_ID) {
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

    const adState = consent.ads ? 'granted' : 'denied';

    if (analyticsLoaded) {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: adState,
        ad_user_data: adState,
        ad_personalization: adState
      });
      return;
    }

    analyticsLoaded = true;

    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: adState,
      ad_user_data: adState,
      ad_personalization: adState
    });

    window.gtag('js', new Date());

    const gtagScript = document.createElement('script');
    gtagScript.async = true;
    gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(gtagScript);

    window.gtag('config', GA_MEASUREMENT_ID, {
      anonymize_ip: true
    });
  }

  function ensureAds(consent) {
    const adContainers = document.querySelectorAll('[data-rp-ad-slot]');
    if (!consent || !consent.ads) {
      adContainers.forEach(function (el) {
        el.classList.add('rp-ad-slot--inactive');
      });
      return;
    }

    adContainers.forEach(function (el) {
      el.classList.remove('rp-ad-slot--inactive');
    });
  }

  function injectStyles() {
    if (document.getElementById('rp-cookie-banner-style')) {
      return;
    }
    const style = document.createElement('style');
    style.id = 'rp-cookie-banner-style';
    style.textContent = `
      #rp-cookie-banner {
        position: fixed;
        left: 20px;
        bottom: 20px;
        z-index: 9999;
        width: min(440px, calc(100vw - 32px));
      }
      .rp-cookie-banner__card {
        background: #0f172a;
        color: #e2e8f0;
        border: 1px solid rgba(148, 163, 184, 0.24);
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(2, 6, 23, 0.42);
        padding: 20px;
        font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      }
      .rp-cookie-banner__card h2 {
        color: #f8fafc;
        font-size: 1.12rem;
        font-weight: 700;
        margin: 0 0 0.5rem 0;
      }
      .rp-cookie-banner__card p {
        color: #cbd5e1;
        font-size: 0.9rem;
        margin: 0 0 0.75rem 0;
        line-height: 1.55;
      }
      .rp-cookie-banner__eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.14em;
        font-size: 0.7rem;
        color: #f2b489;
        font-weight: 700;
        margin-bottom: 0.35rem !important;
      }
      .rp-cookie-toggles {
        display: grid;
        gap: 8px;
        margin: 0.75rem 0;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(148, 163, 184, 0.14);
      }
      .rp-cookie-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.86rem;
        color: #e2e8f0;
        margin: 0;
        cursor: pointer;
      }
      .rp-cookie-toggle input {
        accent-color: #ef4444;
        width: 16px;
        height: 16px;
        cursor: pointer;
      }
      .rp-cookie-banner__links {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        font-size: 0.82rem;
      }
      .rp-cookie-banner__links a {
        color: #f2b489;
        font-weight: 600;
        text-decoration: none;
      }
      .rp-cookie-banner__links a:hover {
        text-decoration: underline;
      }
      .rp-cookie-banner__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 0.9rem;
      }
      .rp-cookie-btn {
        border: 0;
        border-radius: 999px;
        cursor: pointer;
        font-size: 0.86rem;
        font-weight: 700;
        padding: 0.65rem 1.05rem;
        transition: opacity 0.15s ease;
      }
      .rp-cookie-btn:hover {
        opacity: 0.92;
      }
      .rp-cookie-btn--primary {
        background: #ef4444;
        color: #fff;
      }
      .rp-cookie-btn--secondary {
        background: #e2e8f0;
        color: #0f172a;
      }
      .rp-cookie-btn--ghost {
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
      }
      #rp-cookie-settings-button {
        position: fixed;
        left: 20px;
        bottom: 20px;
        z-index: 9998;
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 999px;
        background: #0f172a;
        color: #f8fafc;
        box-shadow: 0 12px 28px rgba(2, 6, 23, 0.25);
        cursor: pointer;
        font-size: 0.82rem;
        font-weight: 600;
        padding: 0.55rem 0.95rem;
      }
      #rp-cookie-settings-button.is-hidden {
        display: none;
      }
      .rp-ad-slot--inactive {
        display: none !important;
      }
      @media (max-width: 767px) {
        #rp-cookie-banner {
          left: 14px;
          right: 14px;
          bottom: 14px;
          width: auto;
        }
        #rp-cookie-settings-button {
          left: 14px;
          bottom: 14px;
        }
        .rp-cookie-btn {
          flex: 1 1 auto;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function buildBanner(currentConsent) {
    if (document.getElementById('rp-cookie-banner')) {
      return;
    }

    injectStyles();
    const analyticsChecked = currentConsent ? currentConsent.analytics : true;
    const adsChecked = currentConsent ? currentConsent.ads : true;

    const banner = document.createElement('div');
    banner.id = 'rp-cookie-banner';
    banner.innerHTML = `
      <div class="rp-cookie-banner__card" role="dialog" aria-live="polite" aria-label="Cookie preferences">
        <p class="rp-cookie-banner__eyebrow">Privacy Choices</p>
        <h2>Cookies &amp; Privacy Preferences</h2>
        <p>Essential storage keeps the calculator working. Analytics and sponsored ads stay off unless you choose to enable them.</p>
        <div class="rp-cookie-toggles">
          <label class="rp-cookie-toggle">
            <span>Essential Storage (Always Active)</span>
            <input type="checkbox" checked disabled>
          </label>
          <label class="rp-cookie-toggle">
            <span>Analytics (Google Analytics)</span>
            <input type="checkbox" id="rp-consent-analytics" ${analyticsChecked ? 'checked' : ''}>
          </label>
          <label class="rp-cookie-toggle">
            <span>Advertising &amp; Partner Sponsors</span>
            <input type="checkbox" id="rp-consent-ads" ${adsChecked ? 'checked' : ''}>
          </label>
        </div>
        <p class="rp-cookie-banner__links">
          <a href="${getPagePrefix()}privacy.html">Privacy Policy</a>
          <a href="${getPagePrefix()}cookie-policy.html">Cookie Policy</a>
        </p>
        <div class="rp-cookie-banner__actions">
          <button type="button" class="rp-cookie-btn rp-cookie-btn--primary" data-cookie-action="accept-all">Accept All</button>
          <button type="button" class="rp-cookie-btn rp-cookie-btn--ghost" data-cookie-action="save">Save Choices</button>
          <button type="button" class="rp-cookie-btn rp-cookie-btn--secondary" data-cookie-action="essential">Essential Only</button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    banner.addEventListener('click', function (event) {
      const button = event.target.closest('[data-cookie-action]');
      if (!button) {
        return;
      }

      const action = button.getAttribute('data-cookie-action');
      if (action === 'accept-all') {
        applyConsent({ analytics: true, ads: true });
      } else if (action === 'essential') {
        applyConsent({ analytics: false, ads: false });
      } else if (action === 'save') {
        const analyticsBox = document.getElementById('rp-consent-analytics');
        const adsBox = document.getElementById('rp-consent-ads');
        applyConsent({
          analytics: analyticsBox ? analyticsBox.checked : false,
          ads: adsBox ? adsBox.checked : false
        });
      }
    });
  }

  function removeBanner() {
    const banner = document.getElementById('rp-cookie-banner');
    if (banner) {
      banner.remove();
    }
  }

  function ensureSettingsButton() {
    injectStyles();
    if (document.getElementById('rp-cookie-settings-button')) {
      return;
    }

    const button = document.createElement('button');
    button.id = 'rp-cookie-settings-button';
    button.type = 'button';
    button.textContent = 'Cookie Settings';
    button.addEventListener('click', function () {
      removeBanner();
      buildBanner(getStoredConsent());
      button.classList.add('is-hidden');
    });

    document.body.appendChild(button);
  }

  function syncSettingsButton() {
    const button = document.getElementById('rp-cookie-settings-button');
    const banner = document.getElementById('rp-cookie-banner');
    if (!button) {
      return;
    }

    button.classList.toggle('is-hidden', Boolean(banner));
  }

  function applyConsent(consent) {
    storeConsent(consent);
    removeBanner();
    ensureAnalytics(consent);
    ensureAds(consent);
    syncSettingsButton();
  }

  function initCookieConsent() {
    ensureSettingsButton();

    const consent = getStoredConsent();
    if (consent) {
      ensureAnalytics(consent);
      ensureAds(consent);
    } else {
      ensureAds(null);
      buildBanner(null);
    }

    syncSettingsButton();
  }

  window.openCookiePreferences = function () {
    removeBanner();
    buildBanner(getStoredConsent());
    syncSettingsButton();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCookieConsent);
  } else {
    initCookieConsent();
  }
})();
