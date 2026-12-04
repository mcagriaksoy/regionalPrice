/* Sustainability & Fair Access module for RegionalPrice
   Provides Fair Access Score (0-100), Tier-1 Green & Equity Contribution,
   and static regional grid carbon intensity metadata. */
(function (global) {
  'use strict';

  var TIER1_COUNTRIES = [
    'USA', 'UK', 'Switzerland', 'Norway', 'Luxembourg', 'Denmark', 'Sweden',
    'Finland', 'Iceland', 'Netherlands', 'Germany', 'France', 'Belgium',
    'Ireland', 'Austria', 'Australia', 'New Zealand', 'Canada', 'Singapore',
    'Japan', 'South Korea'
  ];

  // Static regional grid carbon intensity lookup (gCO2eq/kWh approximate tiers)
  var LOW_CARBON_COUNTRIES = [
    'Norway', 'Sweden', 'France', 'Switzerland', 'Iceland', 'Finland',
    'Brazil', 'Canada', 'New Zealand', 'Austria', 'Costa Rica', 'Uruguay',
    'Albania', 'Paraguay', 'Kenya'
  ];

  var HIGH_CARBON_COUNTRIES = [
    'India', 'China', 'Indonesia', 'South Africa', 'Poland', 'Australia',
    'Turkey', 'Kazakhstan', 'Vietnam', 'Philippines', 'Thailand', 'Malaysia',
    'Bangladesh', 'Pakistan', 'Nigeria', 'Egypt', 'Morocco', 'Mongolia'
  ];

  function isTier1Country(country) {
    return TIER1_COUNTRIES.indexOf(country) !== -1;
  }

  function getGridCarbonIntensity(country) {
    if (LOW_CARBON_COUNTRIES.indexOf(country) !== -1) {
      return {
        level: 'low',
        label: 'Low Carbon Grid',
        note: 'High share of hydro, nuclear, or renewables'
      };
    }
    if (HIGH_CARBON_COUNTRIES.indexOf(country) !== -1) {
      return {
        level: 'high',
        label: 'High Carbon Grid',
        note: 'Higher fossil-fuel share in regional electricity mix'
      };
    }
    return {
      level: 'medium',
      label: 'Moderate Grid',
      note: 'Mixed renewable and fossil generation'
    };
  }

  function computeFairAccessScore(targetPrice, pppPrice) {
    if (!pppPrice || pppPrice <= 0 || !targetPrice || targetPrice <= 0) {
      return { score: 0, label: 'N/A', cls: 'rp-eq-low' };
    }
    var ratio = targetPrice / pppPrice;
    var score;
    if (ratio <= 1.0) {
      score = Math.min(100, Math.round(90 + 10 * Math.min(1, (1 - ratio) / 0.5)));
      return { score: score, label: 'High Digital Equity', cls: 'rp-eq-high' };
    }
    if (ratio <= 1.5) {
      score = Math.round(89 - ((ratio - 1.0) / 0.5) * 29);
      return { score: score, label: 'Moderate Access', cls: 'rp-eq-mod' };
    }
    score = Math.max(10, Math.round(59 - Math.min(49, (ratio - 1.5) * 14)));
    return { score: score, label: 'Low Affordability', cls: 'rp-eq-low' };
  }

  function enrichRow(row, targetPrice, greenPct) {
    var pct = Math.max(0, Math.min(10, Number(greenPct) || 0));
    var tier1 = isTier1Country(row.country);
    var adjustedPrice = tier1 && pct > 0
      ? Math.round(row.price * (1 + pct / 100) * 100) / 100
      : row.price;

    return {
      isTier1: tier1,
      adjustedPrice: adjustedPrice,
      greenDelta: Math.round((adjustedPrice - row.price) * 100) / 100,
      equity: computeFairAccessScore(targetPrice, row.price),
      grid: getGridCarbonIntensity(row.country)
    };
  }

  function summarize(enrichedRows) {
    if (!enrichedRows || !enrichedRows.length) {
      return { avgScore: 0, avgLabel: 'N/A', tier1Count: 0, greenPoolPer100: 0 };
    }
    var totalScore = 0;
    var tier1Count = 0;
    var tier1DeltaSum = 0;

    for (var i = 0; i < enrichedRows.length; i++) {
      var item = enrichedRows[i];
      totalScore += item.equity.score;
      if (item.isTier1) {
        tier1Count++;
        tier1DeltaSum += item.greenDelta;
      }
    }

    var avgScore = Math.round(totalScore / enrichedRows.length);
    var avgLabel = avgScore >= 90 ? 'High Digital Equity' : (avgScore >= 60 ? 'Moderate Access' : 'Low Affordability');
    var avgTier1Delta = tier1Count > 0 ? tier1DeltaSum / tier1Count : 0;

    return {
      avgScore: avgScore,
      avgLabel: avgLabel,
      tier1Count: tier1Count,
      greenPoolPer100: Math.round(avgTier1Delta * 100 * 100) / 100
    };
  }

  global.RP_SUSTAINABILITY = {
    isTier1Country: isTier1Country,
    getGridCarbonIntensity: getGridCarbonIntensity,
    computeFairAccessScore: computeFairAccessScore,
    enrichRow: enrichRow,
    summarize: summarize
  };
})(typeof window !== 'undefined' ? window : globalThis);
