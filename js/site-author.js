(function () {
  'use strict';

  var siteAuthor = {
    name: 'M.***Y',
    initials: 'MY',
    bio: 'Founder of Regional Price Calculator, focused on global pricing strategy, monetization, and regional market expansion.'
  };

  window.SITE_AUTHOR = siteAuthor;

  function renderAuthorMonogram(imgEl) {
    var badge = document.createElement('div');
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = siteAuthor.initials;
    badge.style.cssText = 'width:64px;height:64px;border-radius:50%;background:#0f172a;color:#ffffff;display:flex;align-items:center;justify-content:center;font-family:Plus Jakarta Sans,sans-serif;font-weight:700;font-size:1.1rem;letter-spacing:0.04em;flex:0 0 64px;';
    imgEl.parentNode.replaceChild(badge, imgEl);
  }

  function ensureBreadcrumbs() {
    var path = (window.location.pathname || '').replace(/\\/g, '/');
    if (!/\/blog\/.+\.html$/i.test(path)) return;

    var h1 = document.querySelector('.rp-article h1');
    var pageTitle = h1 ? h1.textContent.trim() : document.title.split('|')[0].split('–')[0].trim();

    // Ensure visible breadcrumb above h1 if missing
    var article = document.querySelector('.rp-article');
    if (article && h1 && !article.querySelector('nav[aria-label="Breadcrumb"], a[href="../blog.html"]')) {
      var nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Breadcrumb');
      nav.className = 'mb-3';
      nav.innerHTML = '<small><a href="../index.html">Home</a> / <a href="../blog.html">Guides</a> / <span>' + pageTitle.replace(/</g, '&lt;') + '</span></small>';
      article.insertBefore(nav, h1);
    }

    // Ensure BreadcrumbList JSON-LD exists for Google
    var hasBreadcrumbSchema = Array.prototype.some.call(
      document.querySelectorAll('script[type="application/ld+json"]'),
      function (s) { return s.textContent.indexOf('BreadcrumbList') !== -1; }
    );
    if (!hasBreadcrumbSchema) {
      var ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://regionalpricecalculator.com/' },
          { '@type': 'ListItem', 'position': 2, 'name': 'Guides', 'item': 'https://regionalpricecalculator.com/blog.html' },
          { '@type': 'ListItem', 'position': 3, 'name': pageTitle, 'item': window.location.href.split('#')[0].split('?')[0] }
        ]
      });
      document.head.appendChild(ld);
    }
  }

  var ALL_GUIDES = [
    { href: 'digital-vat-store-commissions-net-payout-guide.html', title: 'Digital VAT & Store Commissions Guide' },
    { href: 'how-regional-price-calculator-works.html', title: 'How Regional Price Calculator Works' },
    { href: 'sustainable-regional-pricing-esg.html', title: 'Sustainable Regional Pricing & ESG' },
    { href: 'indonesia-regional-pricing-guide.html', title: 'Indonesia Regional Pricing (IDR)' },
    { href: 'southeast-asia-latam-regional-pricing-guide.html', title: 'Southeast Asia & LATAM Guide' },
    { href: 'apple-app-store-regional-pricing-guide.html', title: 'Apple App Store Pricing Guide' },
    { href: 'saas-regional-pricing-ppp-guide.html', title: 'SaaS Regional Pricing & PPP' },
    { href: 'steam-regional-pricing-guide.html', title: 'Steam Regional Pricing Guide' },
    { href: 'google-play-pricing-strategy.html', title: 'Google Play Pricing Strategy' },
    { href: 'roblox-regional-pricing.html', title: 'Roblox Regional Pricing Guide' },
    { href: 'understanding-purchasing-power-parity.html', title: 'Understanding Purchasing Power Parity' },
    { href: 'case-studies-regional-pricing-success.html', title: 'Regional Pricing Case Studies' },
    { href: 'regional-price-importance.html', title: 'Why Regional Pricing Matters' },
    { href: 'research-behind-regional-pricing.html', title: 'Research Behind Regional Pricing' },
    { href: 'pros-cons-regional-pricing.html', title: 'Pros and Cons of Regional Pricing' }
  ];

  var COUNTRY_BENCHMARKS = [
    { slug: 'indonesia', label: 'Indonesia (IDR)' },
    { slug: 'philippines', label: 'Philippines (PHP)' },
    { slug: 'brazil', label: 'Brazil (BRL)' },
    { slug: 'india', label: 'India (INR)' },
    { slug: 'vietnam', label: 'Vietnam (VND)' },
    { slug: 'turkey', label: 'Turkey (TRY)' },
    { slug: 'thailand', label: 'Thailand (THB)' },
    { slug: 'united-kingdom', label: 'UK (GBP)' },
    { slug: 'germany', label: 'Germany (EUR)' }
  ];

  function injectRelatedDiscovery() {
    var path = (window.location.pathname || '').replace(/\\/g, '/');
    if (!/\/blog\/.+\.html$/i.test(path)) return;
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar || sidebar.querySelector('[data-rp-all-guides]')) return;

    var currentFile = path.split('/').pop().toLowerCase();
    var otherGuides = ALL_GUIDES.filter(function (g) {
      return g.href.toLowerCase() !== currentFile;
    });

    var guidesBox = document.createElement('div');
    guidesBox.className = 'sidebar-box';
    guidesBox.setAttribute('data-rp-all-guides', 'true');
    guidesBox.innerHTML =
      '<h3>Explore All Guides</h3>' +
      '<ul class="rp-link-list">' +
        otherGuides.map(function (g) {
          return '<li><a href="' + g.href + '">' + g.title + '</a></li>';
        }).join('') +
      '</ul>';

    var countriesBox = document.createElement('div');
    countriesBox.className = 'sidebar-box';
    countriesBox.innerHTML =
      '<h3>Country Benchmarks</h3>' +
      '<div class="d-flex flex-wrap" style="gap:6px;">' +
        COUNTRY_BENCHMARKS.map(function (c) {
          return '<a class="rp-chip" href="../pricing/' + c.slug + '.html" style="font-size:0.78rem;min-height:28px;padding:3px 9px;">' + c.label + '</a>';
        }).join('') +
      '</div>';

    var adSlot = sidebar.querySelector('[data-rp-ad-slot]');
    if (adSlot) {
      sidebar.insertBefore(guidesBox, adSlot);
      sidebar.insertBefore(countriesBox, adSlot);
    } else {
      sidebar.appendChild(guidesBox);
      sidebar.appendChild(countriesBox);
    }
  }

  function applyAuthorProfile() {
    document.querySelectorAll('meta[name="author"], meta[property="article:author"]').forEach(function (meta) {
      meta.setAttribute('content', siteAuthor.name);
    });

    document.querySelectorAll('[data-site-author-name]').forEach(function (node) {
      node.textContent = siteAuthor.name;
    });

    document.querySelectorAll('[data-site-author-bio]').forEach(function (node) {
      node.textContent = siteAuthor.bio;
    });

    document.querySelectorAll('[data-site-author-image]').forEach(function (img) {
      renderAuthorMonogram(img);
    });

    document.querySelectorAll('[data-site-author-card]').forEach(function (card) {
      card.innerHTML =
        '<div style="width:64px;height:64px;border-radius:50%;background:#0f172a;color:#ffffff;display:flex;align-items:center;justify-content:center;font-family:Plus Jakarta Sans,sans-serif;font-weight:700;font-size:1.1rem;flex:0 0 64px;" aria-hidden="true">' + siteAuthor.initials + '</div>' +
        '<div class="desc"><h3>' + siteAuthor.name + '</h3><p class="mb-0">' + siteAuthor.bio + '</p></div>';
    });

    document.querySelectorAll('script[type="application/ld+json"][data-site-author-schema]').forEach(function (script) {
      var content = script.textContent;
      content = content.replace(/__SITE_AUTHOR_NAME__/g, siteAuthor.name);
      content = content.replace(/__SITE_AUTHOR_BIO__/g, siteAuthor.bio);
      script.textContent = content;
    });

    ensureBreadcrumbs();
    injectRelatedDiscovery();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAuthorProfile);
  } else {
    applyAuthorProfile();
  }
})();
