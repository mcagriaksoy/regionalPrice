(function () {
  'use strict';

  var path = (window.location.pathname || '').replace(/\\/g, '/');
  var inSubDir = (/\/blog(\/|$)/i.test(path) && !/\/blog\.html$/i.test(path)) || /\/pricing\//i.test(path);
  var prefix = inSubDir ? '../' : '';
  var isHome = /(^|\/)(index\.html)?$/i.test(path);
  var home = isHome ? '' : prefix + 'index.html';

  var BRAND_MARK = '<svg class="rp-brand-icon" width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" style="vertical-align:-4px;margin-right:8px;"><rect width="32" height="32" rx="7" fill="#0f172a"/><circle cx="16" cy="16" r="9.5" fill="none" stroke="#94a3b8" stroke-width="1.5"/><path d="M19.5 11.8c-0.8-0.7-1.9-1.1-3.1-1.1-2.6 0-4.4 1.9-4.4 5.3s1.8 5.3 4.4 5.3c1.2 0 2.3-0.4 3.1-1.1" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><line x1="10.2" y1="14.5" x2="17.2" y2="14.5" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/><line x1="10.2" y1="17.5" x2="16.4" y2="17.5" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/></svg>';

  function buildHeader() {
    var links = [
      { href: home + '#calculate-section', label: 'Calculator', key: 'calc' },
      { href: prefix + 'blog.html', label: 'Guides', key: 'blog' },
      { href: prefix + 'about.html', label: 'About', key: 'about' },
      { href: prefix + 'api-docs.html', label: 'API', key: 'api' },
      { href: home + '#contact-section', label: 'Contact', key: 'contact' }
    ];

    var current = '';
    if (/blog(\/|\.html)/i.test(path)) current = 'blog';
    else if (/about\.html/i.test(path)) current = 'about';
    else if (/api-docs/i.test(path)) current = 'api';

    var items = links.map(function (l) {
      var active = l.key === current ? ' class="is-active" aria-current="page"' : '';
      return '<a href="' + l.href + '"' + active + '>' + l.label + '</a>';
    }).join('');

    return '' +
      '<header class="rp-header" id="rp-header">' +
        '<div class="container rp-header__inner">' +
          '<a class="rp-brand" href="' + (isHome ? '#top' : prefix + 'index.html') + '">' + BRAND_MARK + 'R&euro;gionalPrice</a>' +
          '<button class="rp-nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="rp-nav">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
          '<nav class="rp-nav" id="rp-nav" aria-label="Primary">' + items + '</nav>' +
        '</div>' +
      '</header>';
  }

  var FOOTER_SKETCH = '<svg width="38" height="44" viewBox="0 0 38 44" aria-hidden="true" style="display:block;margin-bottom:10px;"><circle cx="19" cy="12" r="5.5" fill="none" stroke="#ffffff" stroke-width="1.7"/><path d="M16.8 13.5 Q19 15.5 21.2 13.5" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/><line x1="19" y1="17.5" x2="19" y2="30" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/><path d="M11 23 L19 20 L28 16" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/><path d="M13 40 L19 30 L25 40" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function buildFooter() {
    return '' +
      '<footer class="rp-footer">' +
        '<div class="container">' +
          '<div class="rp-footer__grid">' +
            '<div>' +
              FOOTER_SKETCH +
              '<a class="rp-brand" href="' + prefix + 'index.html">R&euro;gionalPrice</a>' +
              '<p>Country-level pricing guidance for app, game and SaaS teams, based on local wages and market data.</p>' +
              '<p><a href="mailto:regionalprice@zohomail.eu">regionalprice@zohomail.eu</a></p>' +
            '</div>' +
            '<div>' +
              '<h4>Product</h4>' +
              '<ul>' +
                '<li><a href="' + home + '#calculate-section">Calculator</a></li>' +
                '<li><a href="' + home + '#about-section">Methodology</a></li>' +
                '<li><a href="' + prefix + 'api-docs.html">API</a></li>' +
                '<li><a href="' + home + '#contact-section">Pricing audit</a></li>' +
              '</ul>' +
              '<h4 style="margin-top:18px;">More Tools</h4>' +
              '<ul>' +
                '<li><a href="https://safepdf.de" target="_blank" rel="noopener">SafePDF</a></li>' +
                '<li><a href="https://diffanydoc.com" target="_blank" rel="noopener">DiffAnyDoc</a></li>' +
                '<li><a href="https://github.com/mcagriaksoy/Serial-Communication-GUI-Program" target="_blank" rel="noopener">AFCOM Serial Terminal</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h4>Guides</h4>' +
              '<ul>' +
                '<li><a href="' + prefix + 'blog.html">All guides</a></li>' +
                '<li><a href="' + prefix + 'blog/steam-regional-pricing-guide.html">Steam</a></li>' +
                '<li><a href="' + prefix + 'blog/roblox-regional-pricing.html">Roblox</a></li>' +
                '<li><a href="' + prefix + 'blog/google-play-pricing-strategy.html">Google Play</a></li>' +
                '<li><a href="' + prefix + 'blog/apple-app-store-regional-pricing-guide.html">Apple App Store</a></li>' +
                '<li><a href="' + prefix + 'blog/saas-regional-pricing-ppp-guide.html">SaaS &amp; PPP</a></li>' +
              '</ul>' +
            '</div>' +
            '<div>' +
              '<h4>Company</h4>' +
              '<ul>' +
                '<li><a href="' + prefix + 'about.html">About &amp; Methodology</a></li>' +
                '<li><a href="' + prefix + 'sponsor.html">Sponsor / Partner</a></li>' +
                '<li><a href="' + prefix + 'terms-and-conditions.html">Terms</a></li>' +
                '<li><a href="' + prefix + 'privacy.html">Privacy</a></li>' +
                '<li><a href="' + prefix + 'cookie-policy.html">Cookies</a></li>' +
                '<li><button type="button" class="rp-linkbtn" data-open-cookie-settings>Cookie settings</button></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="rp-footer__bottom">' +
            '<span>&copy; <span data-current-year></span> Regional Price Calculator</span>' +
            '<span>Prices are guidance, not financial advice.</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function mount(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function closeNav() {
    var nav = document.getElementById('rp-nav');
    var toggle = document.querySelector('.rp-nav-toggle');
    if (nav) nav.classList.remove('is-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function bindEvents() {
    document.addEventListener('click', function (event) {
      var toggle = event.target.closest('.rp-nav-toggle');
      if (toggle) {
        var nav = document.getElementById('rp-nav');
        if (!nav) return;
        var open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }

      if (event.target.closest('#rp-nav a')) {
        closeNav();
        return;
      }

      var cookieBtn = event.target.closest('[data-open-cookie-settings]');
      if (cookieBtn && typeof window.openCookiePreferences === 'function') {
        window.openCookiePreferences();
        return;
      }

      var nav2 = document.getElementById('rp-nav');
      if (nav2 && nav2.classList.contains('is-open') && !event.target.closest('#rp-header')) {
        closeNav();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeNav();
    });

    var header = document.getElementById('rp-header');
    if (header) {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          header.classList.toggle('is-scrolled', window.scrollY > 8);
          ticking = false;
        });
      }, { passive: true });
    }
  }

  function loadCookieConsent() {
    var src = prefix + 'js/cookie-consent.js';
    var exists = Array.prototype.some.call(document.scripts, function (s) {
      return s.src && s.src.indexOf('cookie-consent.js') !== -1;
    });
    if (exists) return;
    var script = document.createElement('script');
    script.src = src;
    script.defer = true;
    document.body.appendChild(script);
  }

  function ensureSvgFavicon() {
    if (document.querySelector('link[rel="icon"][type="image/svg+xml"]')) return;
    var link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = prefix + 'favicon.svg';
    document.head.appendChild(link);
  }

  function init() {
    ensureSvgFavicon();
    mount('header-placeholder', buildHeader());
    mount('footer-placeholder', buildFooter());

    var years = document.querySelectorAll('[data-current-year]');
    for (var i = 0; i < years.length; i++) years[i].textContent = new Date().getFullYear();

    bindEvents();
    loadCookieConsent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
