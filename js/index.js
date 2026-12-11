/* RegionalPrice calculator
   Depends on js/data.js (wageData, isoMap). Vanilla JS, no other dependencies. */
(function () {
  'use strict';

  var DEFAULT_MODE = 'wage';
  var DEFAULT_SHOWN = 15;
  var HIDDEN_COUNTRIES = ['Israel'];
  var DEFAULT_COUNTRY = 'Indonesia';
  var EXAMPLE = { price: '19.99', currency: 'USD', country: DEFAULT_COUNTRY };

  var DISPLAY_NAMES = { USA: 'United States', UK: 'United Kingdom', Cyprus: 'South Cyprus' };
  var COUNTRY_ALIASES = {
    'United States': 'USA',
    'United States of America': 'USA',
    'United Kingdom': 'UK',
    'Korea, Republic of': 'South Korea',
    'Republic of Korea': 'South Korea',
    'Türkiye': 'Turkey',
    'Turkiye': 'Turkey',
    'Viet Nam': 'Vietnam',
    'Russian Federation': 'Russia'
  };

  var VAT_RATES = {
    'Indonesia': 0.11, 'Philippines': 0.12, 'India': 0.18, 'UK': 0.20,
    'Germany': 0.19, 'France': 0.20, 'Spain': 0.21, 'Netherlands': 0.21,
    'Poland': 0.23, 'Turkey': 0.20, 'Japan': 0.10, 'South Korea': 0.10,
    'Australia': 0.10, 'Vietnam': 0.10, 'Thailand': 0.07, 'Mexico': 0.16,
    'Argentina': 0.21, 'Brazil': 0.10, 'Canada': 0.05, 'Malaysia': 0.08,
    'Singapore': 0.09, 'Switzerland': 0.081, 'Norway': 0.25, 'Sweden': 0.25,
    'Denmark': 0.25, 'Finland': 0.255, 'Ireland': 0.23, 'Belgium': 0.21,
    'Austria': 0.20, 'Portugal': 0.23, 'Greece': 0.24, 'New Zealand': 0.15
  };

  // Major markets are listed first when sorting by "popularity".
  var POPULAR = [
    'USA', 'UK', 'Germany', 'France', 'Japan', 'South Korea', 'Canada', 'Australia', 'Brazil', 'Mexico',
    'India', 'Indonesia', 'Philippines', 'Vietnam', 'Thailand', 'Turkey', 'Russia', 'Poland', 'China',
    'Malaysia', 'South Africa', 'Argentina', 'Chile', 'Colombia', 'Spain', 'Netherlands', 'Ukraine'
  ];

  var REGION_CHIPS = ['Indonesia', 'Philippines', 'Brazil', 'Vietnam', 'India', 'Turkey', 'Thailand', 'United States'];

  var CURRENCY_BY_COUNTRY = {
    'Turkey': 'TRY', 'UK': 'GBP', 'Switzerland': 'CHF', 'Australia': 'AUD', 'New Zealand': 'NZD', 'Luxembourg': 'EUR',
    'Belgium': 'EUR', 'Ireland': 'EUR', 'Netherlands': 'EUR', 'Germany': 'EUR', 'France': 'EUR', 'San Marino': 'EUR',
    'Israel': 'ILS', 'South Korea': 'KRW', 'Japan': 'JPY', 'USA': 'USD', 'Spain': 'EUR', 'Slovenia': 'EUR', 'Cyprus': 'EUR',
    'The Bahamas': 'BSD', 'Greece': 'EUR', 'Portugal': 'EUR', 'Oman': 'OMR', 'Malta': 'EUR', 'Lithuania': 'EUR',
    'Barbados': 'BBD', 'Palau': 'USD', 'Estonia': 'EUR', 'Slovakia': 'EUR', 'Iran': 'IRR', 'Antigua and Barbuda': 'XCD',
    'Marshall Islands': 'USD', 'Dominica': 'XCD', 'Saint Kitts and Nevis': 'XCD', 'Montenegro': 'EUR',
    'Trinidad and Tobago': 'TTD', 'Latvia': 'EUR', 'Argentina': 'ARS', 'Seychelles': 'SCR', 'Serbia': 'RSD',
    'Saint Vincent and the Grenadines': 'XCD', 'Jordan': 'JOD', 'Guatemala': 'GTQ', 'Grenada': 'XCD', 'Fiji': 'FJD',
    'Libya': 'LYD', 'Belize': 'BZD', 'Morocco': 'MAD', 'Albania': 'ALL', 'Qatar': 'QAR', 'Gabon': 'XAF', 'Thailand': 'THB',
    'Kuwait': 'KWD', 'Iraq': 'IQD', 'Peru': 'PEN', 'Ukraine': 'UAH', 'Russia': 'RUB', 'Guyana': 'GYD',
    'Equatorial Guinea': 'XAF', 'Papua New Guinea': 'PGK', 'Solomon Islands': 'SBD', 'Kiribati': 'AUD', 'Cambodia': 'KHR',
    'Suriname': 'SRD', 'Belarus': 'BYN', 'Azerbaijan': 'AZN', 'Indonesia': 'IDR', 'Vietnam': 'VND', 'Armenia': 'AMD',
    'Philippines': 'PHP', 'Mongolia': 'MNT', 'Haiti': 'HTG', 'Algeria': 'DZD', 'Cape Verde': 'CVE', 'Comoros': 'KMF',
    'Kenya': 'KES', 'Nepal': 'NPR', 'Pakistan': 'PKR', 'East Timor': 'USD', 'Mozambique': 'MZN', 'Lesotho': 'LSL',
    'Chad': 'XAF', 'Kazakhstan': 'KZT', 'Democratic Republic of the Congo': 'CDF', 'Myanmar': 'MMK', 'Senegal': 'XOF',
    'Uzbekistan': 'UZS', 'Afghanistan': 'AFN', 'Angola': 'AOA', 'Sierra Leone': 'SLE', 'Central African Republic': 'XAF',
    'Bhutan': 'BTN', 'India': 'INR', 'Tanzania': 'TZS', 'Togo': 'XOF', 'Ghana': 'GHS', 'Niger': 'XOF', 'Tajikistan': 'TJS',
    'Malawi': 'MWK', 'Sri Lanka': 'LKR', 'Guinea-Bissau': 'XOF', 'Eswatini': 'SZL', 'The Gambia': 'GMD', 'Kyrgyzstan': 'KGS',
    'Bangladesh': 'BDT', 'Georgia': 'GEL', 'Rwanda': 'RWF', 'Uganda': 'UGX',
    'Canada': 'CAD', 'Hong Kong': 'HKD', 'Taiwan': 'TWD', 'Poland': 'PLN', 'Croatia': 'EUR', 'Czech Republic': 'CZK',
    'Romania': 'RON', 'Hungary': 'HUF', 'Costa Rica': 'CRC', 'Panama': 'USD', 'Bulgaria': 'BGN', 'Uruguay': 'UYU',
    'Chile': 'CLP', 'Ecuador': 'USD', 'Honduras': 'HNL', 'Mexico': 'MXN', 'Malaysia': 'MYR', 'El Salvador': 'USD',
    'Bolivia': 'BOB', 'Paraguay': 'PYG', 'Colombia': 'COP', 'China': 'CNY', 'Dominican Republic': 'DOP',
    'South Africa': 'ZAR', 'Brazil': 'BRL', 'Tunisia': 'TND', 'Egypt': 'EGP', 'Nigeria': 'NGN'
  };

  // Reference data used by the optional "PPP" / "GDP" / "Hybrid" modes.
  // Only a handful of markets are covered; other countries fall back to the wage ratio.
  // PRICE_LEVEL = general price level relative to the US (US = 1). Approximate values.
  var PRICE_LEVEL = { USA: 1, UK: 0.92, Germany: 0.95, France: 0.93, Japan: 0.65, Russia: 0.35, Turkey: 0.3 };
  var GDP_PER_CAPITA = { USA: 70000, UK: 47000, Germany: 50000, France: 45000, Japan: 40000, Russia: 13000, Turkey: 11000 };

  var MODE_WEIGHTS = {
    wage: { wage: 1 },
    ppp: { level: 1 },
    gdp: { gdp: 1 },
    hybrid: { wage: 0.4, level: 0.3, gdp: 0.3 }
  };

  function displayName(country) { return DISPLAY_NAMES[country] || country; }

  /* ---------------- Calculation ---------------- */

  function calculateRelativePrices(userPrice, userCountry, limitPercent, options) {
    options = options || {};
    var home = wageData.find(function (w) { return w.country === userCountry; });
    if (!home) return [];

    var limit = Math.abs(Number(limitPercent)) || 80;
    var minPrice = options.minPrice === '' || options.minPrice == null ? NaN : Number(options.minPrice);
    var maxPrice = options.maxPrice === '' || options.maxPrice == null ? NaN : Number(options.maxPrice);
    var rounding = options.rounding || 'none';
    var enableCapping = options.enableCapping !== false;
    var weights = MODE_WEIGHTS[options.calculationMode] || MODE_WEIGHTS[DEFAULT_MODE];

    return wageData
      .filter(function (w) { return HIDDEN_COUNTRIES.indexOf(w.country) === -1; })
      .map(function (w) {
        var total = 0;
        var weightSum = 0;

        if (weights.wage && home.wage > 0) {
          total += weights.wage * (w.wage / home.wage);
          weightSum += weights.wage;
        }
        if (weights.level && PRICE_LEVEL[userCountry] && PRICE_LEVEL[w.country]) {
          total += weights.level * (PRICE_LEVEL[w.country] / PRICE_LEVEL[userCountry]);
          weightSum += weights.level;
        }
        if (weights.gdp && GDP_PER_CAPITA[userCountry] && GDP_PER_CAPITA[w.country]) {
          total += weights.gdp * (GDP_PER_CAPITA[w.country] / GDP_PER_CAPITA[userCountry]);
          weightSum += weights.gdp;
        }
        // Missing reference data: fall back to the wage ratio so every country gets a result.
        var ratio = weightSum > 0 ? total / weightSum : w.wage / home.wage;
        var price = userPrice * ratio;

        var capped = false;
        if (enableCapping) {
          var low = userPrice * (1 - limit / 100);
          var high = userPrice * (1 + limit / 100);
          if (price < low) { price = low; capped = true; }
          else if (price > high) { price = high; capped = true; }
        }
        if (!isNaN(minPrice)) price = Math.max(minPrice, price);
        if (!isNaN(maxPrice)) price = Math.min(maxPrice, price);

        // Rounding
        price = applySmartRounding(price, options.currency, rounding);

        return { country: w.country, price: Math.round(price * 100) / 100, capped: capped };
      });
  }

  /* ---------------- Exchange rates (one request per base currency) ---------------- */

  var rateCache = {};

  function fetchJson(url, ms) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, ms || 6000) : null;
    return fetch(url, controller ? { signal: controller.signal } : undefined)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  function loadRates(base) {
    if (rateCache[base]) return rateCache[base];
    var request = fetchJson('https://open.er-api.com/v6/latest/' + encodeURIComponent(base))
      .then(function (data) {
        if (data && data.rates) return data.rates;
        throw new Error('No rates');
      })
      .catch(function () {
        return fetchJson('https://api.frankfurter.app/latest?from=' + encodeURIComponent(base))
          .then(function (data) {
            var rates = (data && data.rates) || {};
            rates[base] = 1;
            return rates;
          });
      })
      .catch(function () {
        delete rateCache[base];
        return null;
      });
    rateCache[base] = request;
    return request;
  }

  /* ---------------- Formatting ---------------- */

  var ZERO_DECIMAL_CURRENCIES = ['IDR', 'VND', 'JPY', 'KRW', 'HUF', 'CLP', 'PYG', 'ISK'];
  var HIGH_DENOM_CURRENCIES = ['IDR', 'VND', 'JPY', 'KRW', 'HUF', 'CLP', 'PYG', 'ISK', 'TRY', 'INR'];
  var STRIPE_ZERO_DECIMAL = ['JPY', 'KRW', 'VND', 'CLP', 'PYG', 'RWF', 'UGX'];

  function applySmartRounding(value, currency, rounding) {
    if (!rounding || rounding === 'none' || isNaN(value) || value <= 0) {
      return Math.round(value * 100) / 100;
    }
    var cur = (currency || 'USD').toUpperCase();
    var isHighDenom = HIGH_DENOM_CURRENCIES.indexOf(cur) !== -1;

    if (rounding === 'down') return Math.floor(value);
    if (rounding === 'up') return Math.ceil(value);

    if (isHighDenom) {
      if (cur === 'IDR' || cur === 'VND') {
        var stepIdr = value >= 5000 ? 1000 : 100;
        if (rounding === 'charm') {
          var baseIdr = Math.max(stepIdr, Math.round(value / stepIdr) * stepIdr);
          return baseIdr >= 2000 ? baseIdr - 100 : baseIdr;
        }
        return Math.max(stepIdr, Math.round(value / stepIdr) * stepIdr);
      }
      if (cur === 'TRY' || cur === 'INR') {
        if (rounding === 'charm') {
          var stepTen = value >= 100 ? 50 : 10;
          return Math.max(9, Math.round(value / stepTen) * stepTen - 1);
        }
        var stepWhole = value >= 200 ? 50 : 10;
        return Math.max(10, Math.round(value / stepWhole) * stepWhole);
      }
      // JPY, KRW, HUF, CLP, PYG, ISK
      var step = value >= 500 ? 100 : 50;
      if (rounding === 'charm') {
        var rounded = Math.max(100, Math.round(value / 100) * 100);
        return rounded >= 500 ? rounded - 10 : Math.max(10, Math.round(value / 10) * 10);
      }
      return Math.max(50, Math.round(value / step) * step);
    }

    // Standard decimal currencies (USD, EUR, GBP, etc.)
    if (rounding === 'charm') {
      return Math.max(0.99, Math.floor(value) + 0.99);
    }
    // 'nearest' -> Clean Whole Numbers
    return Math.max(1, Math.round(value));
  }

  function formatMoney(value, currency) {
    var noDecimals = ZERO_DECIMAL_CURRENCIES.indexOf(currency) !== -1;
    try {
      return new Intl.NumberFormat('en', {
        style: 'currency',
        currency: currency,
        currencyDisplay: 'code',
        minimumFractionDigits: noDecimals ? 0 : 2,
        maximumFractionDigits: noDecimals ? 0 : 2
      }).format(value).replace(/\u00a0/g, ' ');
    } catch (e) {
      return (noDecimals ? Math.round(value) : value.toFixed(2)) + ' ' + currency;
    }
  }

  function formatChange(pct) {
    if (Math.abs(pct) < 0.05) return { text: '0%', cls: 'rp-zero' };
    var text = (pct > 0 ? '+' : '') + pct.toFixed(1) + '%';
    return { text: text, cls: pct > 0 ? 'rp-up' : 'rp-down' };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- UI state ---------------- */

  var state = null;

  function popularityIndex(country) {
    var i = POPULAR.indexOf(country);
    return i === -1 ? 999 : i;
  }

  function sortedRows() {
    var rows = state.rows.slice();
    var dir = state.sort.asc ? 1 : -1;
    var by = state.sort.by;
    rows.sort(function (a, b) {
      if (by === 'price') return (a.price - b.price) * dir || a.name.localeCompare(b.name);
      if (by === 'change') return (a.change - b.change) * dir || a.name.localeCompare(b.name);
      if (by === 'country') return a.name.localeCompare(b.name) * dir;
      var pa = popularityIndex(a.country);
      var pb = popularityIndex(b.country);
      if (pa !== pb) return (pa - pb) * dir;
      return a.name.localeCompare(b.name);
    });
    return rows;
  }

  function filteredRows() {
    var term = state.search.trim().toLowerCase();
    var rows = sortedRows();
    if (!term) return rows;
    return rows.filter(function (r) {
      return r.name.toLowerCase().indexOf(term) !== -1 || r.country.toLowerCase().indexOf(term) !== -1;
    });
  }

  function computeLocalAmount(row) {
    if (!state.rates) return null;
    var rate = state.rates[row.currency];
    if (!rate) return null;
    return applySmartRounding(row.price * rate, row.currency, state.rounding);
  }

  function localPriceText(row) {
    var amt = computeLocalAmount(row);
    if (amt === null) return '\u2013';
    return formatMoney(amt, row.currency);
  }

  function computeNetPayout(row) {
    var vat = state.deductVat ? (VAT_RATES[row.country] || 0) : 0;
    var afterVat = vat > 0 ? row.price / (1 + vat) : row.price;
    var net = afterVat * (1 - (state.platformFee || 0));
    return { net: Math.round(net * 100) / 100, vatPct: Math.round(vat * 100) };
  }

  function formatWorkHours(row) {
    if (!row.wage || row.wage <= 0) return '';
    var usdFactor = state.currency === 'USD' ? 1 : (state.rates && state.rates.USD ? state.rates.USD : null);
    if (!usdFactor) return '';
    var priceUsd = row.price * usdFactor;
    var hourlyUsd = row.wage / 160;
    var hours = priceUsd / hourlyUsd;
    if (hours >= 16) {
      return '~' + (hours / 8).toFixed(1) + ' days work';
    }
    return '~' + hours.toFixed(1) + ' hrs work';
  }

  function renderRows() {
    var tbody = document.getElementById('rp-tbody');
    var more = document.getElementById('rp-more');
    var count = document.getElementById('rp-count');
    if (!tbody) return;

    var rows = filteredRows();
    var searching = state.search.trim() !== '';
    var visible = searching ? rows : rows.slice(0, state.shown);
    var sustOn = Boolean(state.sustainable && state.sustainable.enabled);
    var netOn = Boolean(state.platformFee > 0 || state.deductVat);
    var colCount = 4 + (netOn ? 1 : 0) + (sustOn ? 2 : 0);

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="' + colCount + '" class="rp-empty">No country matches \u201c' + escapeHtml(state.search) + '\u201d.</td></tr>';
    } else {
      tbody.innerHTML = visible.map(function (row) {
        var change = formatChange(row.change);
        var code = isoMap[row.country];
        var flag = code
          ? '<img class="rp-flag" src="https://flagcdn.com/w40/' + code + '.png" width="24" height="18" alt="" loading="lazy" decoding="async">'
          : '<span class="rp-flag"></span>';
        var isHome = row.country === state.homeCountry;
        var workText = formatWorkHours(row);
        var workLine = '<div class="rp-hint" data-work-hours="' + escapeHtml(row.country) + '" style="margin:2px 0 0;font-size:0.75rem;">' + escapeHtml(workText) + '</div>';
        var gridBadge = sustOn && row.sust
          ? '<div class="rp-sust-meta"><span class="rp-badge rp-grid-' + row.sust.grid.level + '" title="' + escapeHtml(row.sust.grid.note) + '">' + escapeHtml(row.sust.grid.label) + '</span></div>'
          : '';
        var netCol = '';
        if (netOn) {
          var netData = computeNetPayout(row);
          var vatNote = netData.vatPct > 0 ? '<div class="rp-hint" style="margin:0;font-size:0.72rem;">incl. -' + netData.vatPct + '% VAT</div>' : '';
          netCol = '<td class="rp-num rp-price">' + escapeHtml(formatMoney(netData.net, state.currency)) + vatNote + '</td>';
        }
        var sustCols = sustOn && row.sust
          ? '<td class="rp-num rp-price">' + escapeHtml(formatMoney(row.sust.adjustedPrice, state.currency)) +
              (row.sust.isTier1 && row.sust.greenDelta > 0 ? '<div class="rp-hint" style="margin:0;">+' + escapeHtml(formatMoney(row.sust.greenDelta, state.currency)) + '</div>' : '') + '</td>' +
            '<td class="rp-num"><span class="rp-badge ' + row.sust.equity.cls + '" title="' + escapeHtml(row.sust.equity.label) + '">' + row.sust.equity.score + '/100 &middot; ' + escapeHtml(row.sust.equity.label) + '</span></td>'
          : '';
        return '<tr' + (isHome ? ' class="is-home"' : '') + '>' +
          '<td><div class="rp-country">' + flag + '<div><div class="rp-country__name">' + escapeHtml(row.name) +
            (isHome ? ' <small>(your country)</small>' : '') + '</div>' +
            '<div class="rp-country__sub" data-local-sub="' + escapeHtml(row.country) + '">' + escapeHtml(localPriceText(row)) + '</div>' +
            workLine + gridBadge + '</div></div></td>' +
          '<td class="rp-num rp-price">' + escapeHtml(formatMoney(row.price, state.currency)) + '</td>' +
          netCol +
          '<td class="rp-num rp-col-local" data-local="' + escapeHtml(row.country) + '">' + escapeHtml(localPriceText(row)) + '</td>' +
          '<td class="rp-num ' + change.cls + '">' + change.text + '</td>' +
          sustCols +
          '</tr>';
      }).join('');
    }

    if (count) {
      count.textContent = searching
        ? rows.length + ' of ' + state.rows.length + ' countries'
        : 'Showing ' + visible.length + ' of ' + rows.length + ' countries';
    }

    if (more) {
      var remaining = rows.length - visible.length;
      more.hidden = searching || remaining <= 0;
      var moreBtn = document.getElementById('rp-show-more');
      if (moreBtn) moreBtn.textContent = 'Show ' + Math.min(20, remaining) + ' more';
    }

    var ths = document.querySelectorAll('#rp-table th[data-sort]');
    for (var i = 0; i < ths.length; i++) {
      var th = ths[i];
      if (th.getAttribute('data-sort') === state.sort.by) {
        th.setAttribute('aria-sort', state.sort.asc ? 'ascending' : 'descending');
      } else {
        th.removeAttribute('aria-sort');
      }
    }

    var chips = document.querySelectorAll('.rp-regions .rp-chip');
    for (var j = 0; j < chips.length; j++) {
      var region = chips[j].getAttribute('data-region') || '';
      chips[j].classList.toggle('is-active', region.toLowerCase() === state.search.trim().toLowerCase());
    }
  }

  function applyLocalPrices() {
    if (!state) return;
    var cells = document.querySelectorAll('[data-local], [data-local-sub]');
    var byCountry = {};
    state.rows.forEach(function (r) { byCountry[r.country] = r; });
    for (var i = 0; i < cells.length; i++) {
      var key = cells[i].getAttribute('data-local') || cells[i].getAttribute('data-local-sub');
      if (byCountry[key]) cells[i].textContent = localPriceText(byCountry[key]);
    }
    var workCells = document.querySelectorAll('[data-work-hours]');
    for (var j = 0; j < workCells.length; j++) {
      var wk = workCells[j].getAttribute('data-work-hours');
      if (byCountry[wk]) workCells[j].textContent = formatWorkHours(byCountry[wk]);
    }
  }

  function median(values) {
    var s = values.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function renderResults() {
    var container = document.getElementById('result-table-container');
    if (!container) return;

    var prices = state.rows.map(function (r) { return r.price; });
    var lowest = state.rows.reduce(function (a, b) { return b.price < a.price ? b : a; });
    var med = median(prices);
    var cappedCount = state.rows.filter(function (r) { return r.capped; }).length;
    var cappedNote = cappedCount && state.limit
      ? '<p class="rp-hint">' + cappedCount + ' countries are held at the \u00b1' + state.limit + '% limit. Change it under Advanced options.</p>'
      : '';

    var regionChips = ['<button type="button" class="rp-chip" data-region="">All countries</button>']
      .concat(REGION_CHIPS.map(function (r) {
        return '<button type="button" class="rp-chip" data-region="' + escapeHtml(r) + '">' + escapeHtml(r) + '</button>';
      })).join('');

    var sustBanner = '';
    var sustOn = Boolean(state.sustainable && state.sustainable.enabled);
    if (sustOn) {
      var sSum = state.sustainable.summary;
      sustBanner =
        '<div class="rp-sust-banner">' +
          '<div class="rp-stat"><span class="rp-stat__label">Global Fair Access Score</span><span class="rp-stat__value">' + sSum.avgScore + ' / 100</span><span class="rp-stat__sub">' + escapeHtml(sSum.avgLabel) + ' (if flat price charged)</span></div>' +
          '<div class="rp-stat"><span class="rp-stat__label">Tier-1 Green Contribution</span><span class="rp-stat__value">+' + state.sustainable.greenPct + '%</span><span class="rp-stat__sub">Applied to ' + sSum.tier1Count + ' high-PPP markets</span></div>' +
          '<div class="rp-stat"><span class="rp-stat__label">Equity / Carbon Pool</span><span class="rp-stat__value">' + escapeHtml(formatMoney(sSum.greenPoolPer100, state.currency)) + '</span><span class="rp-stat__sub">Est. fund per 100 Tier-1 sales</span></div>' +
        '</div>';
    }

    var netOn = Boolean(state.platformFee > 0 || state.deductVat);
    var netHeader = netOn ? '<th scope="col" class="rp-num">Net payout</th>' : '';
    var sustHeaders = sustOn
      ? '<th scope="col" class="rp-num">Sustainable (' + escapeHtml(state.currency) + ')</th><th scope="col" class="rp-num">Fair Access</th>'
      : '';

    container.innerHTML =
      '<div class="rp-results" id="rp-results" tabindex="-1">' +
        '<div class="rp-summary">' +
          '<div class="rp-stat"><span class="rp-stat__label">Your price</span><span class="rp-stat__value">' + escapeHtml(formatMoney(state.userPrice, state.currency)) + '</span><span class="rp-stat__sub">' + escapeHtml(displayName(state.homeCountry)) + '</span></div>' +
          '<div class="rp-stat"><span class="rp-stat__label">Lowest suggested</span><span class="rp-stat__value">' + escapeHtml(formatMoney(lowest.price, state.currency)) + '</span><span class="rp-stat__sub">' + escapeHtml(lowest.name) + '</span></div>' +
          '<div class="rp-stat"><span class="rp-stat__label">Median across ' + state.rows.length + ' countries</span><span class="rp-stat__value">' + escapeHtml(formatMoney(med, state.currency)) + '</span><span class="rp-stat__sub">' + escapeHtml(formatChange((med - state.userPrice) / state.userPrice * 100).text) + ' vs your price</span></div>' +
        '</div>' +
        sustBanner +
        '<div class="rp-toolbar">' +
          '<div class="rp-toolbar__search"><label class="sr-only" for="rp-search" style="position:absolute;left:-9999px;">Search country</label>' +
            '<input id="rp-search" class="form-control" type="search" placeholder="Search a country\u2026" autocomplete="off" value="' + escapeHtml(state.search) + '"></div>' +
          '<div class="rp-toolbar__actions">' +
            '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-share">Copy share link</button>' +
            '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-snippet-btn">Get Embed Snippet</button>' +
            '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-export-stripe">Stripe CSV</button>' +
            '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-export-json">JSON</button>' +
            '<button type="button" class="rp-btn rp-btn--sm" id="rp-export">Download CSV</button>' +
          '</div>' +
        '</div>' +
        '<div class="rp-regions"><span class="rp-regions__label">Quick filter:</span>' + regionChips + '</div>' +
        '<div class="rp-table-wrap"><table class="rp-table" id="rp-table">' +
          '<thead><tr>' +
            '<th scope="col" data-sort="country"><button type="button">Country</button></th>' +
            '<th scope="col" class="rp-num" data-sort="price"><button type="button">Suggested (' + escapeHtml(state.currency) + ')</button></th>' +
            netHeader +
            '<th scope="col" class="rp-num rp-col-local">Local price</th>' +
            '<th scope="col" class="rp-num" data-sort="change"><button type="button">Change</button></th>' +
            sustHeaders +
          '</tr></thead><tbody id="rp-tbody"></tbody></table></div>' +
        '<p class="rp-hint" id="rp-count" aria-live="polite"></p>' +
        cappedNote +
        '<div class="rp-more" id="rp-more">' +
          '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-show-more">Show more</button>' +
          '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-show-all">Show all</button>' +
        '</div>' +
        '<p class="rp-method">Method: ' + escapeHtml(state.modeLabel) + '. Local prices use today\u2019s exchange rates and are for reference only; check each store\u2019s own price tiers and taxes before publishing.</p>' +
      '</div>';

    var search = document.getElementById('rp-search');
    search.addEventListener('input', function () {
      state.search = search.value;
      renderRows();
    });

    var tbody = document.getElementById('rp-tbody');
    tbody.addEventListener('error', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('rp-flag')) e.target.style.visibility = 'hidden';
    }, true);

    container.classList.remove('d-none');
    renderRows();

    loadRates(state.currency).then(function (rates) {
      if (!state || !rates) return;
      state.rates = rates;
      applyLocalPrices();
    });
  }

  function csvCell(value) {
    var s = String(value);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportCsv() {
    if (!state) return;
    var sustOn = Boolean(state.sustainable && state.sustainable.enabled);
    var netOn = Boolean(state.platformFee > 0 || state.deductVat);
    var header = ['Country', 'Suggested price', 'Currency', 'Change vs your price (%)', 'Local currency', 'Local price', 'Work Hours Equivalent'];
    if (netOn) header.push('Net Payout');
    if (sustOn) {
      header.push('Adjusted Sustainable Price', 'Fair Access Score', 'Equity Label', 'Grid Carbon Intensity');
    }
    var lines = [header.join(',')];
    sortedRows().forEach(function (row) {
      var localAmt = computeLocalAmount(row);
      var cols = [
        csvCell(row.name), row.price.toFixed(2), state.currency, row.change.toFixed(1),
        row.currency, localAmt !== null ? localAmt.toFixed(ZERO_DECIMAL_CURRENCIES.indexOf(row.currency) !== -1 ? 0 : 2) : '',
        csvCell(formatWorkHours(row))
      ];
      if (netOn) cols.push(computeNetPayout(row).net.toFixed(2));
      if (sustOn && row.sust) {
        cols.push(row.sust.adjustedPrice.toFixed(2), row.sust.equity.score, csvCell(row.sust.equity.label), csvCell(row.sust.grid.label));
      }
      lines.push(cols.join(','));
    });
    downloadFile('\ufeff' + lines.join('\n'), 'regional-prices-' + state.currency.toLowerCase() + '-' + state.userPrice + '.csv', 'text/csv;charset=utf-8;');
  }

  function exportStripeCsv() {
    if (!state) return;
    var header = ['product_id', 'currency', 'unit_amount', 'nickname'];
    var lines = [header.join(',')];
    sortedRows().forEach(function (row) {
      var localAmt = computeLocalAmount(row);
      var cur = localAmt !== null ? row.currency : state.currency;
      var amt = localAmt !== null ? localAmt : row.price;
      var unitAmount = STRIPE_ZERO_DECIMAL.indexOf(cur) !== -1 ? Math.round(amt) : Math.round(amt * 100);
      lines.push([
        'prod_regional_default',
        cur.toLowerCase(),
        unitAmount,
        csvCell(row.name + ' (' + cur + ')')
      ].join(','));
    });
    downloadFile('\ufeff' + lines.join('\n'), 'stripe-regional-prices-' + state.userPrice + '.csv', 'text/csv;charset=utf-8;');
  }

  function exportJson() {
    if (!state) return;
    var prices = {};
    sortedRows().forEach(function (row) {
      var iso = (isoMap[row.country] || row.country).toUpperCase();
      var localAmt = computeLocalAmount(row);
      prices[iso] = {
        country: row.name,
        base_price: row.price,
        base_currency: state.currency,
        local_currency: row.currency,
        local_price: localAmt
      };
    });
    var payload = {
      base_price: state.userPrice,
      base_currency: state.currency,
      rounding: state.rounding,
      generated_at: new Date().toISOString(),
      prices: prices
    };
    downloadFile(JSON.stringify(payload, null, 2), 'regional-prices-' + state.currency.toLowerCase() + '.json', 'application/json;charset=utf-8;');
  }

  function downloadFile(content, filename, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function buildSnippetText() {
    if (!state) return '';
    var map = {};
    sortedRows().forEach(function (row) {
      var iso = (isoMap[row.country] || '').toUpperCase();
      if (iso) map[iso] = row.price;
    });
    var entries = Object.keys(map).slice(0, 30).map(function (k) {
      return '  ' + k + ': ' + map[k];
    }).join(',\n');
    return '// Currency: ' + state.currency + ' (rounding: ' + state.rounding + ')\n' +
      'const REGIONAL_PRICES = {\n' + entries + '\n};\n\n' +
      'export function getLocalizedPrice(countryCode, fallback = ' + state.userPrice + ') {\n' +
      '  const code = String(countryCode || "").toUpperCase();\n' +
      '  return REGIONAL_PRICES[code] ?? fallback;\n' +
      '}';
  }

  function openSnippetModal() {
    var existing = document.getElementById('rp-snippet-modal');
    if (existing) existing.remove();
    var code = buildSnippetText();
    var backdrop = document.createElement('div');
    backdrop.id = 'rp-snippet-modal';
    backdrop.className = 'rp-modal-backdrop';
    backdrop.innerHTML =
      '<div class="rp-modal" role="dialog" aria-modal="true" aria-labelledby="rp-modal-title">' +
        '<div class="rp-modal__head">' +
          '<h3 id="rp-modal-title">Embed / Logic Snippet (' + escapeHtml(state.currency) + ')</h3>' +
          '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-modal-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="rp-modal__body">' +
          '<p class="rp-hint" style="margin:0 0 10px;">Drop this TypeScript/JavaScript lookup directly into your checkout or pricing page (top 30 markets shown; use JSON export for all 135).</p>' +
          '<pre><code>' + escapeHtml(code) + '</code></pre>' +
        '</div>' +
        '<div class="rp-modal__foot">' +
          '<button type="button" class="rp-btn rp-btn--ghost rp-btn--sm" id="rp-modal-close-2">Close</button>' +
          '<button type="button" class="rp-btn rp-btn--sm" id="rp-modal-copy">Copy Snippet</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    var closeModal = function () { backdrop.remove(); };
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop || e.target.id === 'rp-modal-close' || e.target.id === 'rp-modal-close-2') closeModal();
    });
    document.getElementById('rp-modal-copy').addEventListener('click', function () {
      var btn = this;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          btn.textContent = 'Copied!';
          setTimeout(function () { btn.textContent = 'Copy Snippet'; }, 1800);
        });
      }
    });
  }

  function updateRevenueSimulator() {
    if (!state) return;
    var slider = document.getElementById('sim-traffic-share');
    var shareVal = document.getElementById('sim-traffic-share-val');
    var liftEl = document.getElementById('sim-lift');
    var custEl = document.getElementById('sim-customers');
    var flatRevEl = document.getElementById('sim-flat-rev');
    var pppRevEl = document.getElementById('sim-ppp-rev');
    var flatBar = document.getElementById('sim-flat-bar');
    var pppBar = document.getElementById('sim-ppp-bar');
    if (!slider || !liftEl) return;

    var sharePct = parseFloat(slider.value) || 30;
    if (shareVal) shareVal.textContent = sharePct + '%';

    var totalVisitors = 10000;
    var emVisitors = totalVisitors * (sharePct / 100);
    var coreVisitors = totalVisitors - emVisitors;
    var basePrice = state.userPrice;

    // Average emerging-market discounted price from current calculation
    var discountedRows = state.rows.filter(function (r) { return r.price < basePrice * 0.85; });
    var avgPppPrice = discountedRows.length
      ? discountedRows.reduce(function (sum, r) { return sum + r.price; }, 0) / discountedRows.length
      : basePrice * 0.42;

    var coreRev = coreVisitors * 0.02 * basePrice;
    var flatEmCust = emVisitors * 0.003;
    var pppEmCust = emVisitors * 0.018;

    var flatTotalRev = coreRev + flatEmCust * basePrice;
    var pppTotalRev = coreRev + pppEmCust * avgPppPrice;

    var liftPct = flatTotalRev > 0 ? ((pppTotalRev - flatTotalRev) / flatTotalRev) * 100 : 0;
    var extraCust = Math.max(0, Math.round(pppEmCust - flatEmCust));

    liftEl.textContent = (liftPct >= 0 ? '+' : '') + liftPct.toFixed(1) + '%';
    liftEl.className = 'rp-stat__value ' + (liftPct >= 0 ? 'rp-up' : 'rp-down');
    if (custEl) custEl.textContent = '+' + extraCust;
    if (flatRevEl) flatRevEl.textContent = formatMoney(flatTotalRev, state.currency);
    if (pppRevEl) pppRevEl.textContent = formatMoney(pppTotalRev, state.currency);

    var maxRev = Math.max(flatTotalRev, pppTotalRev, 1);
    if (flatBar) flatBar.style.width = Math.round((flatTotalRev / maxRev) * 100) + '%';
    if (pppBar) pppBar.style.width = Math.round((pppTotalRev / maxRev) * 100) + '%';
  }

  function buildShareableUrl() {
    var params = new URLSearchParams();
    var map = { price: 'price', currency: 'currency', 'home-country': 'country', 'calculation-mode': 'mode' };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.value) params.set(map[id], el.value);
    });
    var sustToggle = document.getElementById('sustainability-mode');
    var greenSlider = document.getElementById('green-contribution');
    if (sustToggle && sustToggle.checked) {
      params.set('sustainable', '1');
      if (greenSlider) params.set('green', greenSlider.value);
    }
    return window.location.origin + window.location.pathname + '?' + params.toString() + '#calculate-section';
  }

  function copyShareLink(button) {
    var url = buildShareableUrl();
    var done = function () {
      var original = button.textContent;
      button.textContent = 'Link copied';
      setTimeout(function () { button.textContent = original; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
    } else {
      window.prompt('Copy this link:', url);
    }
  }

  /* ---------------- Form wiring ---------------- */

  function setError(message) {
    var el = document.getElementById('form-error');
    if (el) el.textContent = message || '';
  }

  function readNumber(id) {
    var el = document.getElementById(id);
    if (!el || el.value === '') return '';
    var n = parseFloat(el.value);
    return isNaN(n) ? '' : n;
  }

  function runCalculation(options) {
    options = options || {};
    var priceEl = document.getElementById('price');
    var price = parseFloat(priceEl.value);
    var currency = document.getElementById('currency').value;
    var homeCountry = document.getElementById('home-country').value;

    if (isNaN(price) || price <= 0) {
      setError('Enter a price greater than 0.');
      priceEl.focus();
      return;
    }
    if (!homeCountry) {
      setError('Choose your country.');
      return;
    }
    setError('');

    var modeEl = document.getElementById('calculation-mode');
    var mode = modeEl ? modeEl.value : DEFAULT_MODE;
    var limitEl = document.getElementById('limit-percent');
    var limit = limitEl && limitEl.value !== '' ? parseFloat(limitEl.value) : 80;
    var roundingEl = document.getElementById('rounding');
    var cappingEl = document.getElementById('enable-capping');

    var results = calculateRelativePrices(price, homeCountry, limit, {
      minPrice: readNumber('min-price'),
      maxPrice: readNumber('max-price'),
      rounding: roundingEl ? roundingEl.value : 'none',
      enableCapping: cappingEl ? cappingEl.checked : true,
      calculationMode: mode,
      currency: currency
    });

    if (!results.length) {
      setError('No wage data for the selected country.');
      return;
    }

    var sustEl = document.getElementById('sustainability-mode');
    var greenEl = document.getElementById('green-contribution');
    var feeEl = document.getElementById('platform-fee');
    var vatEl = document.getElementById('deduct-vat');
    var sustEnabled = Boolean(sustEl && sustEl.checked && typeof globalThis.RP_SUSTAINABILITY !== 'undefined');
    var greenPct = greenEl ? parseFloat(greenEl.value) : 2;
    var platformFee = feeEl ? parseFloat(feeEl.value) || 0 : 0;
    var deductVat = Boolean(vatEl && vatEl.checked);

    var wageByCountry = {};
    wageData.forEach(function (w) { wageByCountry[w.country] = w.wage; });

    var mappedRows = results.map(function (r) {
      var row = {
        country: r.country,
        name: displayName(r.country),
        price: r.price,
        wage: wageByCountry[r.country] || 0,
        change: (r.price - price) / price * 100,
        capped: r.capped,
        currency: CURRENCY_BY_COUNTRY[r.country] || currency,
        sust: null
      };
      if (sustEnabled) {
        row.sust = globalThis.RP_SUSTAINABILITY.enrichRow(row, price, greenPct);
      }
      return row;
    });

    var sustState = sustEnabled
      ? {
          enabled: true,
          greenPct: greenPct,
          summary: globalThis.RP_SUSTAINABILITY.summarize(mappedRows.map(function (r) { return r.sust; }))
        }
      : { enabled: false, greenPct: greenPct, summary: null };

    var previous = state;
    state = {
      userPrice: price,
      currency: currency,
      homeCountry: homeCountry,
      rounding: roundingEl ? roundingEl.value : 'none',
      platformFee: platformFee,
      deductVat: deductVat,
      limit: cappingEl && !cappingEl.checked ? null : limit,
      modeLabel: modeEl ? modeEl.options[modeEl.selectedIndex].text : 'Minimum wage ratio',
      rows: mappedRows,
      sustainable: sustState,
      rates: null,
      search: previous ? previous.search : '',
      shown: DEFAULT_SHOWN,
      sort: previous ? previous.sort : { by: 'popularity', asc: true }
    };

    renderResults();
    updateRevenueSimulator();

    try {
      window.history.replaceState({}, document.title, buildShareableUrl());
    } catch (e) { /* history not available (file://) */ }

    var note = document.getElementById('example-note');
    if (note) note.hidden = !options.isExample;

    if (options.scroll && window.innerWidth < 768) {
      var target = document.getElementById('rp-results');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function populateSelects() {
    var countrySelect = document.getElementById('home-country');
    if (countrySelect) {
      var names = wageData
        .map(function (w) { return w.country; })
        .filter(function (c) { return HIDDEN_COUNTRIES.indexOf(c) === -1; })
        .sort(function (a, b) { return displayName(a).localeCompare(displayName(b)); });
      countrySelect.innerHTML = names.map(function (c) {
        return '<option value="' + escapeHtml(c) + '">' + escapeHtml(displayName(c)) + '</option>';
      }).join('');
      countrySelect.value = DEFAULT_COUNTRY;
    }
  }

  function detectUserCountry(callback) {
    fetchJson('https://ipapi.co/json/', 2500)
      .then(function (data) {
        if (!data || !data.country_name) {
          callback(DEFAULT_COUNTRY);
          return;
        }
        var normalized = COUNTRY_ALIASES[data.country_name] || data.country_name;
        var exists = wageData.some(function (w) {
          return w.country === normalized && HIDDEN_COUNTRIES.indexOf(w.country) === -1;
        });
        callback(exists ? normalized : DEFAULT_COUNTRY);
      })
      .catch(function () {
        callback(DEFAULT_COUNTRY);
      });
  }

  function findOption(select, value) {
    if (!select || !value) return null;
    var wanted = String(value).toLowerCase();
    var options = select.options;
    for (var i = 0; i < options.length; i++) {
      if (options[i].value.toLowerCase() === wanted || options[i].textContent.toLowerCase() === wanted) return options[i];
    }
    return null;
  }

  function initForm() {
    var form = document.getElementById('price-form');
    if (!form || typeof wageData === 'undefined') return;

    populateSelects();

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      runCalculation({ scroll: true });
    });

    document.addEventListener('click', function (event) {
      var preset = event.target.closest('.rp-preset');
      if (preset) {
        document.getElementById('price').value = preset.getAttribute('data-price');
        var cur = findOption(document.getElementById('currency'), preset.getAttribute('data-currency'));
        if (cur) cur.selected = true;
        var ctry = findOption(document.getElementById('home-country'), preset.getAttribute('data-country'));
        if (ctry) ctry.selected = true;
        runCalculation({ scroll: true });
        return;
      }

      var region = event.target.closest('.rp-regions .rp-chip');
      if (region && state) {
        state.search = region.getAttribute('data-region') || '';
        var box = document.getElementById('rp-search');
        if (box) box.value = state.search;
        renderRows();
        return;
      }

      var marketLink = event.target.closest('[data-focus-country]');
      if (marketLink && state) {
        event.preventDefault();
        state.search = marketLink.getAttribute('data-focus-country') || '';
        var searchBox = document.getElementById('rp-search');
        if (searchBox) searchBox.value = state.search;
        renderRows();
        var resultsEl = document.getElementById('rp-results');
        if (resultsEl) resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      var th = event.target.closest('#rp-table th[data-sort] button');
      if (th && state) {
        var by = th.parentNode.getAttribute('data-sort');
        if (state.sort.by === by) state.sort.asc = !state.sort.asc;
        else state.sort = { by: by, asc: true };
        renderRows();
        return;
      }

      if (event.target.closest('#rp-show-more') && state) { state.shown += 20; renderRows(); return; }
      if (event.target.closest('#rp-show-all') && state) { state.shown = state.rows.length; renderRows(); return; }
      if (event.target.closest('#rp-export')) { exportCsv(); return; }
      if (event.target.closest('#rp-export-stripe')) { exportStripeCsv(); return; }
      if (event.target.closest('#rp-export-json')) { exportJson(); return; }
      if (event.target.closest('#rp-snippet-btn')) { openSnippetModal(); return; }
      var share = event.target.closest('#rp-share');
      if (share) copyShareLink(share);
    });

    // Pre-fill from the URL (?price=19.99&currency=USD&country=USA&mode=wage) or show an example.
    var params = new URLSearchParams(window.location.search);
    var urlPrice = parseFloat(params.get('price'));
    var hasUrlPrice = !isNaN(urlPrice) && urlPrice > 0;

    document.getElementById('price').value = hasUrlPrice ? String(urlPrice) : EXAMPLE.price;
    var currencyOption = findOption(document.getElementById('currency'), hasUrlPrice ? params.get('currency') : EXAMPLE.currency);
    if (currencyOption) currencyOption.selected = true;
    var countryOption = findOption(document.getElementById('home-country'), hasUrlPrice ? params.get('country') : EXAMPLE.country);
    if (countryOption) countryOption.selected = true;
    var modeOption = findOption(document.getElementById('calculation-mode'), params.get('mode'));
    if (modeOption) modeOption.selected = true;

    var sustToggle = document.getElementById('sustainability-mode');
    var greenSlider = document.getElementById('green-contribution');
    var greenVal = document.getElementById('green-contribution-val');
    var sustPanel = document.getElementById('rp-sustainability-panel');

    if (params.get('green') !== null && greenSlider) {
      greenSlider.value = params.get('green');
    }
    if (greenSlider && greenVal) {
      greenVal.textContent = greenSlider.value + '%';
      greenSlider.addEventListener('input', function () {
        greenVal.textContent = greenSlider.value + '%';
        if (sustToggle && sustToggle.checked) runCalculation();
      });
    }
    if (sustToggle) {
      if (params.get('sustainable') === '1') {
        sustToggle.checked = true;
        if (sustPanel) sustPanel.open = true;
      }
      sustToggle.addEventListener('change', function () {
        runCalculation();
      });
    }

    var roundingSelect = document.getElementById('rounding');
    if (roundingSelect) {
      if (params.get('rounding')) {
        var rOpt = findOption(roundingSelect, params.get('rounding'));
        if (rOpt) rOpt.selected = true;
      }
      roundingSelect.addEventListener('change', function () {
        runCalculation();
      });
    }

    var simSlider = document.getElementById('sim-traffic-share');
    if (simSlider) {
      simSlider.addEventListener('input', updateRevenueSimulator);
    }

    var feeSelect = document.getElementById('platform-fee');
    if (feeSelect) {
      feeSelect.addEventListener('change', function () {
        runCalculation();
      });
    }

    var vatCheckbox = document.getElementById('deduct-vat');
    if (vatCheckbox) {
      vatCheckbox.addEventListener('change', function () {
        runCalculation();
      });
    }

    runCalculation({ isExample: !hasUrlPrice });

    if (!hasUrlPrice && !params.get('country')) {
      detectUserCountry(function (detectedCountry) {
        var cSelect = document.getElementById('home-country');
        if (!cSelect || cSelect.value === detectedCountry) return;
        var matched = findOption(cSelect, detectedCountry);
        if (matched) {
          matched.selected = true;
          runCalculation({ isExample: true });
        }
      });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initForm);
    else initForm();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { calculateRelativePrices: calculateRelativePrices, CURRENCY_BY_COUNTRY: CURRENCY_BY_COUNTRY };
  }
})();
