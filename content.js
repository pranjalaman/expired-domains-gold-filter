(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════
     0. GUARD — one instance per page
  ═══════════════════════════════════════════════════════════ */
  if (window.__edfInjected) return;
  window.__edfInjected = true;

  /* ═══════════════════════════════════════════════════════════
     1. CONSTANTS
  ═══════════════════════════════════════════════════════════ */
  const SS_KEY = 'edf_rotate';
  const SS_KW_KEY = 'edf_keywords_v1';  // persisted keyword list
  const LS_CRITERIA_KEY = 'edf_criteria_v1';
  const SCAN_DELAY_MS = 3500;
  const RETRY_MS = 2500;
  const MAX_RETRIES = 6;
  const NEXT_PAGE_MS = 1500;
  const NEXT_KW_MS = 1200;

  // FIX: was true — auto-starting on every search page is jarring / unexpected
  const AUTO_START_ON_RESULTS = false;

  // Empty by default — user adds keywords manually via the +KW input in the panel
  let KEYWORDS = [];

  // FIX: Raised defaults — original (TF:5, CF:5, BL:3, RD:1) produced too many false-positive golds
  const CRITERIA = {
    minTF: 10,
    minCF: 10,
    minBL: 10,
    minRD: 3,
    maxLen: 20,
    noHyphen: true,
    noNumbers: false,
    maxPages: 30,
    allowedTLDs: [],   // empty = allow ALL TLDs (no filter). Check boxes to restrict.
    customTLDs: [],
    hideSkipRows: false,
    isClosed: false,
  };

  const SVG_ICONS = {
    filter: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>`,
    soundOn: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`,
    soundOff: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"></line><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`,
    minimize: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    close: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    scan: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`,
    stop: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
    download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    logs: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`,
    prev: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`,
    next: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    plus: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
  };

  // FIX: How many gold domains to show per page in the panel list
  const GOLD_LIST_PAGE_SIZE = 80;

  /* ═══════════════════════════════════════════════════════════
     2. SESSION STORAGE  — survives full page reloads
     Shape: { active, kwIndex, pageNum, totalScanned, keywordScanned, criteria, panel }
  ═══════════════════════════════════════════════════════════ */
  const SS = {
    save: d => sessionStorage.setItem(SS_KEY, JSON.stringify(d)),
    load: () => { try { return JSON.parse(sessionStorage.getItem(SS_KEY)); } catch (e) { return null; } },
    clear: () => sessionStorage.removeItem(SS_KEY),
  };

  // Persist / restore the mutable keyword list so add/remove survives page reloads
  function saveKeywords() {
    try { sessionStorage.setItem(SS_KW_KEY, JSON.stringify(KEYWORDS)); } catch (e) { }
  }
  function loadKeywords() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SS_KW_KEY));
      if (Array.isArray(saved) && saved.length > 0) {
        KEYWORDS.length = 0;
        KEYWORDS.push(...saved.map(k => String(k).trim().toLowerCase()).filter(Boolean));
      }
    } catch (e) { }
  }

  /* ═══════════════════════════════════════════════════════════
     3. STATE
  ═══════════════════════════════════════════════════════════ */
  const state = {
    goldDomains: [],
    seenDomains: new Set(),
    autoRotate: false,
    kwIndex: 0,
    pageNum: 1,
    timer: null,
    soundEnabled: true,
    criteriaVersion: 1,
    lastScan: { total: 0, failed: 0 },
    domainsSeenTotal: 0,
    domainsParsedTotal: 0,
    debugLogs: [],
    hideSkipRows: false,
    isClosed: false,
    goldListPage: 0,  // FIX: pagination — 0 = most recent page
  };

  function logEvent(type, details) {
    const entry = { ts: new Date().toISOString(), type, details: details || {} };
    state.debugLogs.push(entry);
    if (state.debugLogs.length > 2000) state.debugLogs.shift();
  }

  function getCriteriaSnapshot() {
    return {
      minTF: CRITERIA.minTF,
      minCF: CRITERIA.minCF,
      minBL: CRITERIA.minBL,
      minRD: CRITERIA.minRD,
      maxLen: CRITERIA.maxLen,
      noHyphen: CRITERIA.noHyphen,
      noNumbers: CRITERIA.noNumbers,
      maxPages: CRITERIA.maxPages,
      allowedTLDs: Array.isArray(CRITERIA.allowedTLDs) ? [...CRITERIA.allowedTLDs] : [],
      customTLDs: Array.isArray(CRITERIA.customTLDs) ? [...CRITERIA.customTLDs] : [],
      hideSkipRows: !!CRITERIA.hideSkipRows,
      isClosed: !!CRITERIA.isClosed,
    };
  }

  function applyCriteriaSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    const defaults = getCriteriaSnapshot();
    CRITERIA.minTF = Number.isFinite(snapshot.minTF) ? snapshot.minTF : defaults.minTF;
    CRITERIA.minCF = Number.isFinite(snapshot.minCF) ? snapshot.minCF : defaults.minCF;
    CRITERIA.minBL = Number.isFinite(snapshot.minBL) ? snapshot.minBL : defaults.minBL;
    CRITERIA.minRD = Number.isFinite(snapshot.minRD) ? snapshot.minRD : defaults.minRD;
    CRITERIA.maxLen = Number.isFinite(snapshot.maxLen) ? snapshot.maxLen : defaults.maxLen;
    CRITERIA.noHyphen = typeof snapshot.noHyphen === 'boolean' ? snapshot.noHyphen : defaults.noHyphen;
    CRITERIA.noNumbers = typeof snapshot.noNumbers === 'boolean' ? snapshot.noNumbers : defaults.noNumbers;
    CRITERIA.maxPages = Number.isFinite(snapshot.maxPages) ? snapshot.maxPages : defaults.maxPages;
    CRITERIA.allowedTLDs = Array.isArray(snapshot.allowedTLDs)
      ? snapshot.allowedTLDs.map(t => String(t).toLowerCase())
      : [...defaults.allowedTLDs];
    CRITERIA.customTLDs = Array.isArray(snapshot.customTLDs)
      ? snapshot.customTLDs.map(t => String(t).toLowerCase())
      : [...defaults.customTLDs];
    CRITERIA.hideSkipRows = typeof snapshot.hideSkipRows === 'boolean' ? snapshot.hideSkipRows : defaults.hideSkipRows;
    CRITERIA.isClosed = typeof snapshot.isClosed === 'boolean' ? snapshot.isClosed : defaults.isClosed;
    state.hideSkipRows = CRITERIA.hideSkipRows;
    state.isClosed = CRITERIA.isClosed;
  }

  function saveSessionState(patch) {
    const prev = SS.load() || {};
    const criteria = getCriteriaSnapshot();
    SS.save(Object.assign({}, prev, patch, { criteria }));
    try { chrome.storage.local.set({ [LS_CRITERIA_KEY]: criteria }); } catch (e) { }
  }

  function saveGoldState() {
    const keep = 1000;
    const trimmedGold = state.goldDomains.slice(-keep);
    const trimmedSeen = [...state.seenDomains].slice(-keep);
    saveSessionState({ goldDomains: trimmedGold, seenDomains: trimmedSeen });
  }

  function loadCriteriaFromLocalStorage() {
    return new Promise(resolve => {
      try {
        chrome.storage.local.get([LS_CRITERIA_KEY], res => {
          const c = res && res[LS_CRITERIA_KEY];
          resolve(c && typeof c === 'object' ? c : null);
        });
      } catch (e) { resolve(null); }
    });
  }

  function updateCriteriaInputsFromState() {
    const byId = {
      'c-tf': CRITERIA.minTF,
      'c-cf': CRITERIA.minCF,
      'c-bl': CRITERIA.minBL,
      'c-rd': CRITERIA.minRD,
      'c-len': CRITERIA.maxLen,
      'c-maxpg': CRITERIA.maxPages,
    };
    Object.entries(byId).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = String(val);
    });
    const hyp = document.getElementById('c-hyp'); if (hyp) hyp.checked = !!CRITERIA.noHyphen;
    const nums = document.getElementById('c-num'); if (nums) nums.checked = !!CRITERIA.noNumbers;
    const skip = document.getElementById('c-skip'); if (skip) skip.checked = !!CRITERIA.hideSkipRows;
    document.querySelectorAll('.edf-tld-cb').forEach(cb => {
      cb.checked = CRITERIA.allowedTLDs.includes(cb.value);
    });
  }

  function getPanelStateSnapshot() {
    const panel = document.getElementById('edf-panel');
    const body = document.getElementById('edf-body');
    const list = document.getElementById('edf-gold-list');
    return {
      left: panel ? panel.style.left || '' : '',
      top: panel ? panel.style.top || '' : '',
      minimized: body ? body.style.display === 'none' : false,
      listScrollTop: list ? list.scrollTop : 0,
    };
  }

  function savePanelState() { saveSessionState({ panel: getPanelStateSnapshot() }); }

  let panelStateSaveTimer = null;
  function schedulePanelStateSave() {
    clearTimeout(panelStateSaveTimer);
    panelStateSaveTimer = setTimeout(savePanelState, 120);
  }

  // FIX: Only called ONCE at init — NOT from inside refreshPanel
  function applyPanelStateFromSession() {
    const saved = SS.load() || {};
    const p = saved.panel;
    if (!p || typeof p !== 'object') return;
    const panel = document.getElementById('edf-panel');
    const body = document.getElementById('edf-body');
    const list = document.getElementById('edf-gold-list');
    if (panel) {
      if (p.left) { panel.style.left = p.left; panel.style.right = 'auto'; }
      if (p.top) panel.style.top = p.top;
    }
    if (body && p.minimized) body.style.display = 'none';
    if (list && Number.isFinite(p.listScrollTop)) list.scrollTop = p.listScrollTop;
  }

  /* ═══════════════════════════════════════════════════════════
     4. PAGE-INFO HELPERS
  ═══════════════════════════════════════════════════════════ */
  function getTotalPages() {
    const el = document.querySelector('.listingpager .pageinfo, .pageinfo');
    if (!el) return null;
    const m = el.textContent.match(/of\s+([\d,]+)/i);
    if (!m) return null;
    return parseInt(m[1].replace(/,/g, ''), 10) || null;
  }

  function getCurrentPageFromUI() {
    const el = document.querySelector('.listingpager .pageinfo, .pageinfo');
    if (!el) return null;
    const m = el.textContent.match(/Page\s+([\d,]+)\s+of/i);
    if (!m) return null;
    return parseInt(m[1].replace(/,/g, ''), 10) || null;
  }

  function getURLKeyword() {
    return new URLSearchParams(window.location.search).get('q') || '';
  }

  function getURLStart() {
    return parseInt(new URLSearchParams(window.location.search).get('start') || '0', 10);
  }

  function isSearchPage() {
    return window.location.pathname.includes('/domain-name-search');
  }

  function getResultRows() {
    const selectors = [
      '#listtable tbody tr',
      'table.base1 tbody tr',
      '.domainslist tbody tr',
      '#searchcontent table tbody tr',
      '.domainlist tbody tr',
      'table[id*="list"] tbody tr',
      'table[class*="domain"] tbody tr',
    ];
    for (const s of selectors) {
      const rows = [...document.querySelectorAll(s)];
      if (rows.length) return rows;
    }
    return [...document.querySelectorAll('table tbody tr')].filter(tr => {
      const a = tr.querySelector('a[href]');
      return !!(a && /\.[a-z]{2,}$/i.test((a.textContent || '').trim()));
    });
  }

  function parseMetricValue(raw) {
    const cleaned = String(raw || '').replace(/,/g, '').replace(/[^0-9-]/g, '');
    const v = parseInt(cleaned, 10);
    return Number.isNaN(v) ? NaN : v;
  }

  function countRows() {
    const rows = getResultRows();
    if (rows.length > 0) console.log(`[EDF] ${rows.length} rows detected`);
    return rows.length;
  }

  function getNextURL() {
    const a = document.querySelector('a.next[href]');
    if (!a) return null;
    try {
      const u = new URL(a.href, window.location.origin);
      u.hash = '';
      return u.toString();
    } catch (e) { return null; }
  }

  /* ═══════════════════════════════════════════════════════════
     5. SOUND
  ═══════════════════════════════════════════════════════════ */
  function playGoldSound() {
    if (!state.soundEnabled) return;
    try { chrome.runtime.sendMessage({ type: 'PLAY_GOLD_SOUND' }); } catch (e) { }
  }

  /* ═══════════════════════════════════════════════════════════
     6. CSS
  ═══════════════════════════════════════════════════════════ */
  function injectCSS() {
    if (document.getElementById('edf-style')) return;
    const l = document.createElement('link');
    l.id = 'edf-style'; l.rel = 'stylesheet';
    l.href = chrome.runtime.getURL('content.css');
    document.head.appendChild(l);
  }

  /* ═══════════════════════════════════════════════════════════
     7. PARSE ROW  (class-based + header-position fallback)
  ═══════════════════════════════════════════════════════════ */
  const _hdrCache = new WeakMap();

  function getHeaders(tr) {
    const tbl = tr.closest('table');
    if (!tbl) return {};
    if (_hdrCache.has(tbl)) return _hdrCache.get(tbl);
    const map = {};
    tbl.querySelectorAll('thead th, thead td').forEach((th, i) => {
      const t = th.textContent.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      map[t] = i;
      if (t.includes('trustflow') || t === 'tf' || t === 'mjtf') map.tf = i;
      if (t.includes('citationflow') || t === 'cf' || t === 'mjcf') map.cf = i;
      if (t.includes('backlink') || t === 'bl' || t === 'links') map.bl = i;
      if (t.includes('refdomain') || t === 'rd' || t === 'refs') map.rd = i;
      if (t === 'dp' || t.includes('domainpop')) map.rd = i;
      if (t === 'tf') map.trustflow = i;
      if (t === 'cf') map.citationflow = i;
      if (t === 'bl') map.backlinks = i;
      if (t === 'rd') map.refdomains = i;
      if (t === 'dp') map.refdomains = i;
      if (t === 'ac' || t === 'age') map.age = i;
      if (t === 'reg') map.reg = i;
    });
    _hdrCache.set(tbl, map);
    return map;
  }

  function cellVal(tr, h, ...keys) {
    for (const k of keys) {
      if (h[k] != null) {
        const v = parseMetricValue((tr.querySelectorAll('td')[h[k]] || {}).textContent);
        if (!isNaN(v)) return v;
      }
    }
    return 0;
  }

  function parseRow(tr) {
    const el =
      tr.querySelector('.field_domain a, .field_domainname a') ||
      tr.querySelector('td:first-child a') ||
      tr.querySelector('td a');
    const raw = el ? el.textContent.trim().toLowerCase() : '';
    const domain = raw.replace(/^www\./, '');
    if (!domain || domain.length < 4 || !domain.includes('.')) return null;

    const h = getHeaders(tr);
    const n = (cls, ...hk) => {
      const c = tr.querySelector(cls);
      if (c) { const v = parseMetricValue(c.textContent.trim()); if (!isNaN(v)) return v; }
      return cellVal(tr, h, ...hk);
    };

    const tld = domain.split('.').pop();
    const name = domain.replace(/\..*$/, '');

    return {
      domain, tld: (tld || '').toLowerCase(), name,
      tf: n('.majestic_tf,.field_tf,.field_mjtf', 'tf', 'trustflow', 'mjtf'),
      cf: n('.majestic_cf,.field_cf,.field_mjcf', 'cf', 'citationflow', 'mjcf'),
      bl: n('.field_bl', 'bl', 'backlinks', 'links'),
      rd: n('.field_rd,.field_dp,.field_domainpop', 'rd', 'refdomains', 'refs', 'dp', 'domainpop'),
      len: name.length,
      hasHyphen: name.includes('-'),
      hasNumber: /\d/.test(name),
      age: n('.field_ac', 'ac', 'age', 'reg'),
    };
  }

  /* ═══════════════════════════════════════════════════════════
     8. CLASSIFY
  ═══════════════════════════════════════════════════════════ */
  function normalizeAgeYears(rawAge) {
    const n = parseInt(rawAge, 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    if (n > 1900 && n < 2100) { const y = new Date().getFullYear() - n; return y > 0 ? y : 0; }
    return n;
  }

  function ratioScore(value, target) {
    if (target <= 0) return value > 0 ? 1 : 0;
    return Math.min(1.6, Math.max(0, value / target));
  }

  function evaluateDomain(d) {
    if (!d) return { tier: 'skip', score: 0 };
    const c = CRITERIA;
    const minTF = Math.max(0, c.minTF);
    const minCF = Math.max(0, c.minCF);
    const minBL = Math.max(0, c.minBL);
    const minRD = Math.max(0, c.minRD);
    const maxLen = Math.max(1, c.maxLen);

    if (c.allowedTLDs.length > 0 && !c.allowedTLDs.includes(d.tld)) return { tier: 'skip', score: 0 };
    if (c.noHyphen && d.hasHyphen) return { tier: 'skip', score: 0 };
    if (c.noNumbers && d.hasNumber) return { tier: 'skip', score: 0 };
    if (d.len > maxLen + 6) return { tier: 'skip', score: 0 };
    if ((d.tf + d.cf + d.bl + d.rd) === 0) return { tier: 'skip', score: 0 };

    const tfCfMissing = d.tf === 0 && d.cf === 0;
    const tfWeight = tfCfMissing ? 0 : 22;
    const cfWeight = tfCfMissing ? 0 : 18;
    const blWeight = tfCfMissing ? 24 : 16;
    const rdWeight = tfCfMissing ? 38 : 26;

    const tfPart = ratioScore(d.tf, minTF) * tfWeight;
    const cfPart = ratioScore(d.cf, minCF) * cfWeight;
    const blPart = ratioScore(d.bl, minBL) * blWeight;
    const rdPart = ratioScore(d.rd, minRD) * rdWeight;

    const ageYears = normalizeAgeYears(d.age);
    const agePart = Math.min(12, ageYears * 1.2);
    const lenPenalty = d.len > maxLen ? Math.min(14, (d.len - maxLen) * 2.5) : 0;
    const hyphenPenalty = d.hasHyphen ? 8 : 0;
    const numberPenalty = d.hasNumber ? 8 : 0;

    const score = Math.max(
      0,
      Math.round(tfPart + cfPart + blPart + rdPart + agePart - lenPenalty - hyphenPenalty - numberPenalty)
    );

    const corePass = d.tf >= minTF && d.cf >= minCF && d.bl >= minBL && d.rd >= minRD && d.len <= maxLen;
    const nearCorePass =
      d.tf >= Math.floor(minTF * 0.7) && d.cf >= Math.floor(minCF * 0.7) &&
      d.bl >= Math.floor(minBL * 0.7) && d.rd >= Math.floor(minRD * 0.7) && d.len <= maxLen + 4;
    const fallbackCorePass =
      tfCfMissing &&
      d.bl >= Math.max(1, Math.floor(minBL * 0.8)) &&
      d.rd >= Math.max(1, Math.floor(minRD * 0.8)) &&
      d.len <= maxLen && ageYears >= 1;
    const fallbackNearPass =
      tfCfMissing &&
      d.bl >= Math.max(1, Math.floor(minBL * 0.6)) &&
      d.rd >= Math.max(1, Math.floor(minRD * 0.6)) &&
      d.len <= maxLen + 4;

    if (corePass && score >= 70) return { tier: 'gold', score };
    if (fallbackCorePass && score >= 62) return { tier: 'gold', score };
    if (nearCorePass && score >= 45) return { tier: 'good', score };
    if (fallbackNearPass && score >= 38) return { tier: 'good', score };
    return { tier: 'skip', score };
  }

  function classify(d) { return evaluateDomain(d).tier; }

  function revalidateGoldDomains() {
    state.goldDomains = state.goldDomains.filter(d => classify(d) === 'gold');
    state.seenDomains = new Set(state.goldDomains.map(d => d.domain));
    saveGoldState();
  }

  function criteriaSummary() {
    const tlds = CRITERIA.allowedTLDs.length ? CRITERIA.allowedTLDs.join('/') : 'all-tlds';
    return `SmartScore | TF>=${CRITERIA.minTF} CF>=${CRITERIA.minCF} BL>=${CRITERIA.minBL} RD>=${CRITERIA.minRD} LEN<=${CRITERIA.maxLen} ${CRITERIA.noHyphen ? 'no-hyphen' : 'hyphen-ok'} ${CRITERIA.noNumbers ? 'no-number' : 'number-ok'} TLD:${tlds}`;
  }

  /* ═══════════════════════════════════════════════════════════
     8b. CRITERIA CHANGE HANDLER
     FIX: Was defined inside attachEvents() — inaccessible to createReopenButton()
          and the close button handler, causing ReferenceError at runtime.
          Moved to module level so all callers can reach it.
  ═══════════════════════════════════════════════════════════ */
  function onCriteriaChanged() {
    state.criteriaVersion++;
    saveSessionState({ active: state.autoRotate, kwIndex: state.kwIndex, pageNum: state.pageNum });
    revalidateGoldDomains();
    const { total, newGold } = scanPage();
    logEvent('criteria_changed', { total, newGold, criteria: getCriteriaSnapshot() });
    updateStatusBar(`🔧 Re-scanned ${total} rows (${newGold} new) | ${criteriaSummary()}`);
  }

  /* ═══════════════════════════════════════════════════════════
     9. HIGHLIGHT
  ═══════════════════════════════════════════════════════════ */
  function highlight(tr, tier) {
    tr.classList.remove('edf-gold', 'edf-good', 'edf-skip');
    if (tier !== 'skip') tr.classList.add('edf-' + tier);
    const cell = tr.querySelector('.field_domain,.field_domainname,td:first-child');
    if (cell && !cell.querySelector('.edf-badge')) {
      const b = document.createElement('span');
      b.className = 'edf-badge edf-badge-' + tier;
      const goldSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>`;
      const goodSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      b.innerHTML = tier === 'gold' ? goldSvg : tier === 'good' ? goodSvg : '';
      if (b.innerHTML) cell.prepend(b);
    }
    const d = parseRow(tr);
    if (d && cell) injectTooltip(cell, d);
    if (tier === 'skip' && state.hideSkipRows) {
      tr.classList.add('edf-row-hidden');
    } else {
      tr.classList.remove('edf-row-hidden');
    }
  }

  function injectTooltip(target, d) {
    if (target._edfTooltip) return;
    target.style.position = 'relative';
    const tt = document.createElement('div');
    tt.className = 'edf-tooltip';
    tt.innerHTML = `
      <div><b>Domain:</b> ${d.domain}</div>
      <div><b>TF/CF:</b> ${d.tf} / ${d.cf}</div>
      <div><b>BL/RD:</b> ${d.bl} / ${d.rd}</div>
      <div><b>Age:</b> ${d.age || 'N/A'}</div>
      <div><b>Length:</b> ${d.len} chars</div>
    `;
    document.body.appendChild(tt);
    target._edfTooltip = tt;
    target.addEventListener('mouseenter', () => {
      const rect = target.getBoundingClientRect();
      tt.style.left = (rect.left + window.scrollX) + 'px';
      tt.style.top = (rect.top + window.scrollY - tt.offsetHeight - 5) + 'px';
      tt.classList.add('show');
    });
    target.addEventListener('mouseleave', () => tt.classList.remove('show'));
  }

  /* ═══════════════════════════════════════════════════════════
     10. SCAN PAGE
  ═══════════════════════════════════════════════════════════ */
  function scanPage() {
    const rows = getResultRows();
    let newGold = 0, failed = 0, tfPositive = 0, cfPositive = 0;

    // FIX: Remove orphaned tooltip elements from previous scans.
    // Without this, every scan appended new tooltip divs to <body> without
    // ever removing old ones, causing an unbounded memory leak.
    document.querySelectorAll('.edf-tooltip').forEach(el => el.remove());
    document.querySelectorAll('td, .field_domain, .field_domainname').forEach(cell => {
      cell._edfTooltip = null;
    });

    rows.forEach(tr => {
      tr.classList.remove('edf-gold', 'edf-good', 'edf-skip');
      tr.querySelectorAll('.edf-badge').forEach(b => b.remove());
    });

    rows.forEach(tr => {
      const d = parseRow(tr);
      if (!d) { failed++; return; }
      if (d.tf > 0) tfPositive++;
      if (d.cf > 0) cfPositive++;
      const evalRes = evaluateDomain(d);
      const tier = evalRes.tier;
      highlight(tr, tier);
      if (tier === 'gold' && !state.seenDomains.has(d.domain)) {
        state.seenDomains.add(d.domain);
        state.goldDomains.push(Object.assign({}, d, {
          qualityScore: evalRes.score,
          keyword: getURLKeyword(),
          scannedAt: new Date().toISOString(),
          criteriaVersion: state.criteriaVersion,
          criteriaSnapshot: getCriteriaSnapshot(),
        }));
        newGold++;
      }
    });

    const parsed = Math.max(0, rows.length - failed);
    const sv = SS.load() || {};
    const prevSeen = Number.isFinite(sv.domainsSeenTotal) ? sv.domainsSeenTotal : state.domainsSeenTotal;
    const prevParsed = Number.isFinite(sv.domainsParsedTotal) ? sv.domainsParsedTotal : state.domainsParsedTotal;
    state.domainsSeenTotal = prevSeen + rows.length;
    state.domainsParsedTotal = prevParsed + parsed;
    state.lastScan = { total: rows.length, failed };
    saveSessionState({ domainsSeenTotal: state.domainsSeenTotal, domainsParsedTotal: state.domainsParsedTotal });
    revalidateGoldDomains();
    saveGoldState();

    if (newGold > 0) {
      playGoldSound();
      showToast(`${SVG_ICONS.filter} ${newGold} GOLD domain${newGold > 1 ? 's' : ''} found!`);
    }
    if (rows.length > 0 && failed / rows.length > 0.15) {
      showToast(`⚠ Parse warning: ${failed}/${rows.length} rows could not be parsed`);
    }
    if (rows.length > 0 && tfPositive === 0 && cfPositive === 0) {
      showToast('ℹ TF/CF not available on this page — using BL/RD fallback scoring');
    }
    logEvent('scan_page', {
      page: state.pageNum, keyword: getURLKeyword(),
      totalRows: rows.length, parsedRows: parsed, failedRows: failed,
      newGold, totalGold: state.goldDomains.length, tfPositive, cfPositive,
    });
    refreshPanel();
    return { total: rows.length, newGold };
  }

  /* ═══════════════════════════════════════════════════════════
     11. AUTO-ROTATE ENGINE
     ─────────────────────────────────────────────────────────
     FLOW (full-page-reload model):
       startRotate()
         → if already on correct page: tryScan() immediately
         → else: navigate to keyword page → init() → resumeRotate()
       tryScan()
         → wait for table → scan → save SS → window.location = nextURL
         → new page: init() reads SS → resumeRotate() → tryScan()
         → when pages exhausted: navigate to next keyword → repeat
  ═══════════════════════════════════════════════════════════ */
  function startRotate() {
    state.autoRotate = true;
    saveSessionState({ pausedByUser: false });
    logEvent('rotate_start', { page: state.pageNum, keyword: getURLKeyword() });
    updateRotateBtn();

    const urlKw = getURLKeyword().toLowerCase();
    const urlStart = getURLStart();
    const kwIdx = KEYWORDS.findIndex(k => k.toLowerCase() === urlKw);
    const onSearch = isSearchPage();

    if (onSearch && kwIdx !== -1) {
      state.kwIndex = kwIdx;
      state.pageNum = Math.floor(urlStart / 25) + 1;
      saveSessionState({ active: true, kwIndex: kwIdx, pageNum: state.pageNum, totalScanned: 0, keywordScanned: 0 });
      setActiveKw(urlKw);
      showToast(`▶ "${urlKw}" — scanning from page ${state.pageNum}`);
      updateStatusBar(`▶ Starting page ${state.pageNum} of "${urlKw}"…`);
      state.timer = setTimeout(() => tryScan(urlKw, 0), SCAN_DELAY_MS);
    } else {
      state.kwIndex = 0;
      state.pageNum = 1;
      saveSessionState({ active: true, kwIndex: 0, pageNum: 1, totalScanned: 0, keywordScanned: 0 });
      showToast(`▶ Starting: "${KEYWORDS[0]}"`);
      state.timer = setTimeout(() => navToKeyword(0), 500);
    }
  }

  function stopRotate() {
    state.autoRotate = false;
    clearTimeout(state.timer);
    saveSessionState({ active: false, pausedByUser: true });
    logEvent('rotate_stop', { page: state.pageNum, keyword: getURLKeyword() });
    setActiveKw('');
    updateRotateBtn();
    updateStatusBar('⏹ Stopped');
    showToast('⏹ Auto-Rotate stopped');
  }

  function resumeRotate() {
    const kw = KEYWORDS[state.kwIndex % KEYWORDS.length];
    setActiveKw(kw);
    updateRotateBtn();
    showToast(`🔄 Pg ${state.pageNum} — "${kw}"`);
    updateStatusBar(`⏳ Loading page ${state.pageNum} of "${kw}"…`);
    state.timer = setTimeout(() => tryScan(kw, 0), SCAN_DELAY_MS);
  }

  function tryScan(kw, attempt) {
    if (!state.autoRotate) return;
    const rowCount = countRows();
    if (rowCount === 0 && attempt < MAX_RETRIES) {
      updateStatusBar(`⏳ Waiting for table… (${attempt + 1}/${MAX_RETRIES})`);
      state.timer = setTimeout(() => tryScan(kw, attempt + 1), RETRY_MS);
      return;
    }

    const { total, newGold } = scanPage();
    const svAfterScan = SS.load() || {};
    const totalScanned = Number.isFinite(svAfterScan.totalScanned) ? svAfterScan.totalScanned + 1 : 1;
    const keywordScanned = Number.isFinite(svAfterScan.keywordScanned) ? svAfterScan.keywordScanned + 1 : 1;
    saveSessionState({ totalScanned, keywordScanned });

    const totalPages = getTotalPages();
    const totalStr = totalPages ? `/${totalPages}` : '';
    updateStatusBar(`${SVG_ICONS.scan} Pg ${state.pageNum}${totalStr}: ${total} rows, ${newGold} gold | ${criteriaSummary()}`);

    const pgEl = document.getElementById('edf-page-count');
    if (pgEl && totalPages) {
      pgEl.textContent = `${state.pageNum}${totalStr} (kw scanned: ${keywordScanned}, total scanned: ${totalScanned})`;
    }

    const nextURL = getNextURL();
    const maxPg = CRITERIA.maxPages > 0
      ? Math.min(CRITERIA.maxPages, totalPages || CRITERIA.maxPages)
      : (totalPages || 999);
    const canNextPg = !!nextURL && state.pageNum < maxPg;

    if (canNextPg) {
      state.pageNum++;
      saveSessionState({ active: true, kwIndex: state.kwIndex, pageNum: state.pageNum, keywordScanned, totalScanned });
      showToast(`⏩ Page ${state.pageNum}${totalStr} of "${kw}"…`);
      updateStatusBar(`⏩ Navigating to page ${state.pageNum}…`);
      state.timer = setTimeout(() => {
        if (!state.autoRotate) return;
        console.log(`[EDF] → ${nextURL}`);
        window.location.href = nextURL;
      }, NEXT_PAGE_MS);
    } else {
      const nextIdx = state.kwIndex + 1;
      if (nextIdx >= KEYWORDS.length) {
        showToast('🏁 All keywords done! Auto-Rotate complete.');
        updateStatusBar('🏁 Done!');
        saveSessionState({ active: false });
        state.autoRotate = false;
        updateRotateBtn();
        return;
      }
      const nextKw = KEYWORDS[nextIdx];
      saveSessionState({ active: true, kwIndex: nextIdx, pageNum: 1, totalScanned, keywordScanned: 0 });
      showToast(`✅ "${kw}" done → next: "${nextKw}"`);
      updateStatusBar(`⏭ Loading "${nextKw}"…`);
      state.timer = setTimeout(() => {
        if (!state.autoRotate) return;
        navToKeyword(nextIdx);
      }, NEXT_KW_MS);
    }
  }

  function navToKeyword(kwIdx) {
    const kw = KEYWORDS[kwIdx % KEYWORDS.length];
    const url = new URL(window.location.origin + '/domain-name-search/');
    url.searchParams.set('q', kw);
    window.location.href = url.toString();
  }

  /* ═══════════════════════════════════════════════════════════
     12. KEYWORD PILL RENDERER
     FIX: Renders pills dynamically so add/remove changes are reflected.
          Each pill gets a ✕ button for keyword removal.
  ═══════════════════════════════════════════════════════════ */
  function renderKeywordPills() {
    const container = document.getElementById('edf-kw-pills');
    if (!container) return;
    const activeKw = getURLKeyword().toLowerCase();
    container.innerHTML = KEYWORDS.map(k => `
      <button class="edf-kw-pill${activeKw === k ? ' edf-kw-active' : ''}" data-kw="${k}">
        ${k}<span class="edf-kw-remove" data-kw="${k}" title="Remove keyword">${SVG_ICONS.close}</span>
      </button>`).join('');

    container.querySelectorAll('.edf-kw-pill').forEach(btn => {
      btn.addEventListener('click', e => {
        if (e.target.classList.contains('edf-kw-remove')) return; // handled below
        const kw = btn.dataset.kw;
        const idx = KEYWORDS.indexOf(kw);
        if (state.autoRotate && idx !== -1) {
          state.kwIndex = idx;
          saveSessionState({ kwIndex: idx, pageNum: 1 });
        }
        setActiveKw(kw);
        const url = new URL(window.location.origin + '/domain-name-search/');
        url.searchParams.set('q', kw);
        window.location.href = url.toString();
      });
    });

    container.querySelectorAll('.edf-kw-remove').forEach(x => {
      x.addEventListener('click', e => {
        e.stopPropagation();
        const kw = x.dataset.kw;
        const idx = KEYWORDS.indexOf(kw);
        if (idx !== -1) KEYWORDS.splice(idx, 1);
        saveKeywords(); // persist removal so it survives the next page reload
        renderKeywordPills();
        showToast(`Removed keyword: "${kw}"`);
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════
     13. PANEL BUILD
  ═══════════════════════════════════════════════════════════ */
  function buildPanel() {
    if (document.getElementById('edf-panel')) return;

    const tldList = [...new Set(['com', 'net', 'org', 'io', 'co', 'info', 'biz', 'eu', 'tn', 'fr', ...CRITERIA.customTLDs])];
    const tldOptions = tldList
      .map(t => `
        <label class="edf-check">
          <input type="checkbox" class="edf-tld-cb" value="${t}" ${CRITERIA.allowedTLDs.includes(t) ? 'checked' : ''}> .${t}
        </label>`).join('');

    const panel = document.createElement('div');
    panel.id = 'edf-panel';
    panel.innerHTML = `
      <div id="edf-header">
        <span>${SVG_ICONS.filter} Gold Filter</span>
        <div id="edf-header-btns">
          <button id="edf-sound-btn" title="Toggle sound">${state.soundEnabled ? SVG_ICONS.soundOn : SVG_ICONS.soundOff}</button>
          <button id="edf-min-btn"   title="Minimize">${SVG_ICONS.minimize}</button>
          <button id="edf-close-btn" title="Close Panel">${SVG_ICONS.close}</button>
        </div>
      </div>

      <div id="edf-body">

        <!-- CRITERIA -->
        <div class="edf-section">
          <div class="edf-section-title">Quality Criteria</div>
          <div class="edf-criteria-grid">
            <label>Min TF  <input class="edf-num" id="c-tf"    type="number" value="${CRITERIA.minTF}"    min="0"></label>
            <label>Min CF  <input class="edf-num" id="c-cf"    type="number" value="${CRITERIA.minCF}"    min="0"></label>
            <label>Min BL  <input class="edf-num" id="c-bl"    type="number" value="${CRITERIA.minBL}"    min="0"></label>
            <label>Min RD  <input class="edf-num" id="c-rd"    type="number" value="${CRITERIA.minRD}"    min="0"></label>
            <label>Max Len <input class="edf-num" id="c-len"   type="number" value="${CRITERIA.maxLen}"   min="0"></label>
            <label>Max Pgs <input class="edf-num" id="c-maxpg" type="number" value="${CRITERIA.maxPages}" min="0" title="0 = scan all pages"></label>
            <div style="grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 8px; margin-top: 4px;">
              <label class="edf-check">
                <input type="checkbox" id="c-hyp" ${CRITERIA.noHyphen ? 'checked' : ''}> No Hyphens
              </label>
              <label class="edf-check">
                <input type="checkbox" id="c-num" ${CRITERIA.noNumbers ? 'checked' : ''}> No Numbers
              </label>
              <label class="edf-check">
                <input type="checkbox" id="c-skip" ${CRITERIA.hideSkipRows ? 'checked' : ''}> Hide SKIP
              </label>
            </div>
          </div>
        </div>

        <!-- TLD FILTER -->
        <div class="edf-section">
          <div class="edf-section-title">Extensions (TLD)</div>
          <div id="edf-tld-grid">${tldOptions}</div>
          <div style="margin-top:4px;display:flex;gap:6px;">
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-tld-all">All</button>
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-tld-none">None</button>
          </div>
          <div style="margin-top:6px;display:flex;gap:6px;">
            <input class="edf-num" id="edf-tld-custom" type="text" placeholder="custom tld" />
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-tld-add">${SVG_ICONS.plus} TLD</button>
          </div>
        </div>

        <!-- KEYWORDS — FIX: added add/remove UI -->
        <div class="edf-section">
          <div class="edf-section-title">Keywords</div>
          <div id="edf-kw-pills"></div>
          <div style="margin-top:6px;display:flex;gap:6px;">
            <input class="edf-num" id="edf-kw-input" type="text" placeholder="add keyword…" />
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-kw-add">${SVG_ICONS.plus} KW</button>
          </div>
        </div>

        <!-- ACTIONS -->
        <div class="edf-section edf-actions">
          <button id="edf-scan-btn"   class="edf-btn edf-btn-primary">${SVG_ICONS.scan} Scan Page</button>
          <button id="edf-rotate-btn" class="edf-btn edf-btn-warning">${state.autoRotate ? SVG_ICONS.stop + ' Stop' : SVG_ICONS.play + ' Start'}</button>
          <button id="edf-clear-btn"  class="edf-btn edf-btn-ghost">${SVG_ICONS.trash} Clear</button>
        </div>

        <!-- STATUS -->
        <div class="edf-section">
          <div id="edf-status-bar">Ready</div>
          <div id="edf-stats">
            <span>Gold: <b id="edf-gold-count">0</b></span>
            <span>Page: <b id="edf-page-count">—</b></span>
            <span>Domains: <b id="edf-domain-count">—</b></span>
          </div>
        </div>

        <!-- GOLD LIST — FIX: pagination controls added -->
        <div class="edf-section">
          <div class="edf-section-title">
            Gold Domains
            <span id="edf-kw-label" style="color:#60a5fa;font-weight:400;font-size:11px;"></span>
          </div>
          <div id="edf-gold-list">
            <em style="opacity:.5;font-size:12px;">Results will appear here…</em>
          </div>
          <div id="edf-gold-pager" style="display:none;">
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-pg-prev">${SVG_ICONS.prev} Prev</button>
            <span id="edf-pg-label">1 / 1</span>
            <button class="edf-btn edf-btn-ghost edf-btn-xs" id="edf-pg-next">Next ${SVG_ICONS.next}</button>
          </div>
        </div>

        <!-- EXPORT -->
        <div class="edf-section edf-actions">
          <button id="edf-csv-btn"  class="edf-btn edf-btn-ghost">${SVG_ICONS.download} CSV</button>
          <button id="edf-copy-btn" class="edf-btn edf-btn-ghost">${SVG_ICONS.copy} Copy</button>
          <button id="edf-logs-btn" class="edf-btn edf-btn-ghost">${SVG_ICONS.logs} Logs</button>
        </div>

      </div>
    `;

    document.body.appendChild(panel);
    renderKeywordPills();
    makeDraggable(panel, panel.querySelector('#edf-header'));
    attachEvents();
  }

  /* ═══════════════════════════════════════════════════════════
     14. EVENTS
  ═══════════════════════════════════════════════════════════ */
  function attachEvents() {
    // Minimize
    document.getElementById('edf-min-btn').addEventListener('click', () => {
      const b = document.getElementById('edf-body');
      b.style.display = b.style.display === 'none' ? '' : 'none';
      schedulePanelStateSave();
    });

    // Close
    document.getElementById('edf-close-btn').addEventListener('click', () => {
      CRITERIA.isClosed = true;
      state.isClosed = true;
      togglePanelVisibility(false);
      onCriteriaChanged(); // FIX: now works — onCriteriaChanged is module-level
    });

    // Sound toggle
    const sndBtn = document.getElementById('edf-sound-btn');
    sndBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      sndBtn.innerHTML = state.soundEnabled ? SVG_ICONS.soundOn : SVG_ICONS.soundOff;
    });

    // NOTE: onCriteriaChanged() is now at module level — no local redefinition needed.

    // Criteria inputs
    const numMap = { tf: 'minTF', cf: 'minCF', bl: 'minBL', rd: 'minRD', len: 'maxLen', maxpg: 'maxPages' };
    Object.entries(numMap).forEach(([id, key]) => {
      document.getElementById('c-' + id).addEventListener('change', e => {
        CRITERIA[key] = parseInt(e.target.value, 10) || 0;
        onCriteriaChanged();
      });
    });
    document.getElementById('c-hyp').addEventListener('change', e => {
      CRITERIA.noHyphen = e.target.checked; onCriteriaChanged();
    });
    document.getElementById('c-num').addEventListener('change', e => {
      CRITERIA.noNumbers = e.target.checked; onCriteriaChanged();
    });
    document.getElementById('c-skip').addEventListener('change', e => {
      CRITERIA.hideSkipRows = e.target.checked;
      state.hideSkipRows = e.target.checked;
      onCriteriaChanged();
    });

    // TLD checkboxes
    function syncTLDs() {
      CRITERIA.allowedTLDs = [...document.querySelectorAll('.edf-tld-cb:checked')].map(cb => cb.value);
      onCriteriaChanged();
    }
    document.querySelectorAll('.edf-tld-cb').forEach(cb => cb.addEventListener('change', syncTLDs));
    document.getElementById('edf-tld-all').addEventListener('click', () => {
      document.querySelectorAll('.edf-tld-cb').forEach(cb => cb.checked = true); syncTLDs();
    });
    document.getElementById('edf-tld-none').addEventListener('click', () => {
      document.querySelectorAll('.edf-tld-cb').forEach(cb => cb.checked = false); syncTLDs();
    });
    document.getElementById('edf-tld-add').addEventListener('click', () => {
      const input = document.getElementById('edf-tld-custom');
      const raw = (input && input.value || '').trim().toLowerCase().replace(/^\./, '');
      const tld = raw.replace(/[^a-z0-9]/g, '');
      if (!tld) return;
      if (!CRITERIA.customTLDs.includes(tld)) CRITERIA.customTLDs.push(tld);
      if (!CRITERIA.allowedTLDs.includes(tld)) CRITERIA.allowedTLDs.push(tld);
      const grid = document.getElementById('edf-tld-grid');
      if (grid && !grid.querySelector(`input[value="${tld}"]`)) {
        const label = document.createElement('label');
        label.className = 'edf-check';
        label.innerHTML = `<input type="checkbox" class="edf-tld-cb" value="${tld}" checked> .${tld}`;
        label.querySelector('input').addEventListener('change', syncTLDs);
        grid.appendChild(label);
      }
      if (input) input.value = '';
      onCriteriaChanged();
    });

    // FIX: Keyword add button — adds new keywords to the KEYWORDS array + re-renders pills
    document.getElementById('edf-kw-add').addEventListener('click', () => {
      const input = document.getElementById('edf-kw-input');
      const kw = (input && input.value || '').trim().toLowerCase().replace(/\s+/g, '-');
      if (!kw || KEYWORDS.includes(kw)) { showToast(kw ? `"${kw}" already exists` : 'Enter a keyword'); return; }
      KEYWORDS.push(kw);
      saveKeywords(); // persist addition so it survives the next page reload
      renderKeywordPills();
      if (input) input.value = '';
      showToast(`✅ Added keyword: "${kw}"`);
    });
    document.getElementById('edf-kw-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('edf-kw-add').click();
    });

    // Scan current page manually
    document.getElementById('edf-scan-btn').addEventListener('click', () => {
      setActiveKw(getURLKeyword().toLowerCase());
      const { total, newGold } = scanPage();
      logEvent('manual_scan', { total, newGold, page: state.pageNum, keyword: getURLKeyword() });
      showToast(`Scanned ${total} rows — ${newGold} new gold`);
      updateStatusBar(`🔎 Manual scan complete | ${criteriaSummary()}`);
    });

    // Start / Stop rotate
    document.getElementById('edf-rotate-btn').addEventListener('click', () => {
      if (state.autoRotate) stopRotate(); else startRotate();
    });

    // Clear results
    document.getElementById('edf-clear-btn').addEventListener('click', () => {
      state.goldDomains = [];
      state.goldListPage = 0;
      state.seenDomains.clear();
      document.querySelectorAll('.edf-gold,.edf-good,.edf-skip')
        .forEach(r => r.classList.remove('edf-gold', 'edf-good', 'edf-skip'));
      document.querySelectorAll('.edf-badge').forEach(b => b.remove());
      saveGoldState();
      refreshPanel();
      schedulePanelStateSave();
      showToast('Cleared');
    });

    const list = document.getElementById('edf-gold-list');
    if (list) list.addEventListener('scroll', schedulePanelStateSave);

    document.getElementById('edf-csv-btn').addEventListener('click', exportCSV);
    document.getElementById('edf-copy-btn').addEventListener('click', copyClipboard);
    document.getElementById('edf-logs-btn').addEventListener('click', exportLogs);

    // FIX: Gold list pagination buttons
    document.getElementById('edf-pg-prev').addEventListener('click', () => {
      if (state.goldListPage > 0) { state.goldListPage--; refreshPanel(); }
    });
    document.getElementById('edf-pg-next').addEventListener('click', () => {
      const totalPgPages = Math.ceil(state.goldDomains.length / GOLD_LIST_PAGE_SIZE);
      if (state.goldListPage < totalPgPages - 1) { state.goldListPage++; refreshPanel(); }
    });
  }

  /* ═══════════════════════════════════════════════════════════
     15. PANEL REFRESH
  ═══════════════════════════════════════════════════════════ */
  function refreshPanel() {
    const goldEl = document.getElementById('edf-gold-count');
    const pgEl = document.getElementById('edf-page-count');
    const dmEl = document.getElementById('edf-domain-count');
    const list = document.getElementById('edf-gold-list');
    const pager = document.getElementById('edf-gold-pager');
    if (!goldEl || !list) return;

    goldEl.textContent = state.goldDomains.length;

    const sv = SS.load();
    const totalPages = getTotalPages();
    const totalScanned = (sv && Number.isFinite(sv.totalScanned)) ? sv.totalScanned : 0;
    const keywordScanned = (sv && Number.isFinite(sv.keywordScanned)) ? sv.keywordScanned : 0;
    const domainsSeen = (sv && Number.isFinite(sv.domainsSeenTotal)) ? sv.domainsSeenTotal : state.domainsSeenTotal;
    const domainsParsed = (sv && Number.isFinite(sv.domainsParsedTotal)) ? sv.domainsParsedTotal : state.domainsParsedTotal;
    const currentKeyword = KEYWORDS[state.kwIndex] || getURLKeyword() || '-';

    pgEl.textContent = totalPages
      ? `${state.pageNum} / ${totalPages} (kw: ${currentKeyword}, kw scanned: ${keywordScanned}, total: ${totalScanned})`
      : `kw: ${currentKeyword}, kw scanned: ${keywordScanned}, total: ${totalScanned}`;

    if (dmEl) {
      const parsedNow = Math.max(0, state.lastScan.total - state.lastScan.failed);
      dmEl.textContent = `${parsedNow}/${state.lastScan.total} (session: ${domainsParsed}/${domainsSeen})`;
    }

    if (!state.goldDomains.length) {
      list.innerHTML = '<em style="opacity:.5;font-size:12px;">No gold domains yet…</em>';
      if (pager) pager.style.display = 'none';
      return;
    }

    // FIX: Paginate gold list — was hard-coded to slice(-80) with no way to see older results.
    // Now supports ◀/▶ navigation across all stored gold domains (up to 1,000 in session).
    const totalPgPages = Math.ceil(state.goldDomains.length / GOLD_LIST_PAGE_SIZE);
    if (state.goldListPage >= totalPgPages) state.goldListPage = Math.max(0, totalPgPages - 1);

    // Page 0 = most recent entries; page N = oldest entries
    const endIdx = state.goldDomains.length - state.goldListPage * GOLD_LIST_PAGE_SIZE;
    const startIdx = Math.max(0, endIdx - GOLD_LIST_PAGE_SIZE);
    const visible = state.goldDomains.slice(startIdx, endIdx).reverse();

    list.innerHTML = visible.map(d => `
      <div class="edf-domain-row">
        <span class="edf-domain-name">${d.domain}</span>
        <span class="edf-domain-meta">QS:${d.qualityScore || 0} TF:${d.tf} CF:${d.cf} BL:${d.bl} RD:${d.rd}</span>
        <div class="edf-domain-actions">
          <a class="edf-quick-btn" href="https://web.archive.org/web/*/${d.domain}"                                       target="_blank">WB</a>
          <a class="edf-quick-btn" href="https://majestic.com/reports/site-explorer?oq=${d.domain}&q=${d.domain}"         target="_blank">MJ</a>
          <a class="edf-quick-btn" href="https://ahrefs.com/website-authority-checker/?input=${d.domain}" target="_blank">AH</a>
          <a class="edf-quick-btn" href="https://ahrefs.com/website-authority-checker/?input=${d.domain}" target="_blank">AH</a>
        </div>
      </div>`).join('');

    // Update/show pager
    if (pager) {
      pager.style.display = totalPgPages > 1 ? 'flex' : 'none';
      const pgLabel = document.getElementById('edf-pg-label');
      if (pgLabel) pgLabel.textContent = `Page ${state.goldListPage + 1} / ${totalPgPages}  (${state.goldDomains.length} total)`;
    }

    // FIX: applyPanelStateFromSession() is intentionally NOT called here.
    // It was previously called on every panel refresh, which reset scroll position
    // to the saved value on every scan — making it impossible to scroll freely.
    // It is now called exactly once in init().
  }

  function updateRotateBtn() {
    const btn = document.getElementById('edf-rotate-btn');
    if (!btn) return;
    btn.innerHTML = state.autoRotate ? `${SVG_ICONS.stop} Stop` : `${SVG_ICONS.play} Start`;
    btn.classList.toggle('edf-btn-danger', state.autoRotate);
    btn.classList.toggle('edf-btn-warning', !state.autoRotate);
  }

  function updateStatusBar(text) {
    const el = document.getElementById('edf-status-bar');
    if (el) el.innerHTML = text;
  }

  function setActiveKw(kw) {
    document.querySelectorAll('.edf-kw-pill').forEach(b =>
      b.classList.toggle('edf-kw-active', b.dataset.kw === kw));
    const lbl = document.getElementById('edf-kw-label');
    if (lbl) lbl.textContent = `— ${kw}`;
  }

  /* ═══════════════════════════════════════════════════════════
     16. EXPORT
  ═══════════════════════════════════════════════════════════ */
  function exportCSV() {
    if (!state.goldDomains.length) { showToast('No gold domains yet!'); return; }
    revalidateGoldDomains();
    const rows = state.goldDomains.map(d => {
      const tlds = (d.criteriaSnapshot && d.criteriaSnapshot.allowedTLDs)
        ? d.criteriaSnapshot.allowedTLDs.join('|') : '';
      return `${d.domain},${d.tf},${d.cf},${d.bl},${d.rd},${d.len},${d.tld},${d.keyword || ''},${d.scannedAt || ''},${d.criteriaVersion || ''},${tlds}`;
    }).join('\n');
    const blob = new Blob(['Domain,TF,CF,BL,RD,NameLen,TLD,Keyword,ScannedAt,CriteriaVersion,AllowedTLDs\n' + rows], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'gold-domains.csv' });
    a.click(); URL.revokeObjectURL(a.href);
  }

  function copyClipboard() {
    revalidateGoldDomains();
    if (!state.goldDomains.length) { showToast('No gold domains yet!'); return; }
    navigator.clipboard.writeText(state.goldDomains.map(d => d.domain).join('\n'))
      .then(() => showToast('✅ Copied!'));
  }

  function exportLogs() {
    const sv = SS.load() || {};
    const payload = {
      exportedAt: new Date().toISOString(),
      pageUrl: window.location.href,
      state: {
        autoRotate: state.autoRotate,
        kwIndex: state.kwIndex,
        pageNum: state.pageNum,
        goldCount: state.goldDomains.length,
        lastScan: state.lastScan,
        domainsSeenTotal: state.domainsSeenTotal,
        domainsParsedTotal: state.domainsParsedTotal,
      },
      criteria: getCriteriaSnapshot(),
      sessionState: sv,
      logs: state.debugLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `edf-logs-${ts}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('🧾 Logs downloaded');
  }

  function togglePanelVisibility(visible) {
    const p = document.getElementById('edf-panel');
    const r = document.getElementById('edf-reopen-btn');
    if (p) p.style.display = visible ? 'flex' : 'none';
    if (r) { if (visible) r.classList.add('edf-hidden'); else r.classList.remove('edf-hidden'); }
  }

  function createReopenButton() {
    if (document.getElementById('edf-reopen-btn')) return;
    const btn = document.createElement('div');
    btn.id = 'edf-reopen-btn';
    btn.className = state.isClosed ? '' : 'edf-hidden';
    btn.innerHTML = SVG_ICONS.filter;
    btn.title = 'Open Gold Filter';
    btn.addEventListener('click', () => {
      CRITERIA.isClosed = false;
      state.isClosed = false;
      togglePanelVisibility(true);
      onCriteriaChanged(); // FIX: now works — was a ReferenceError since onCriteriaChanged
      // was scoped inside attachEvents() in the original code.
    });
    document.body.appendChild(btn);
  }

  /* ═══════════════════════════════════════════════════════════
     17. DRAGGABLE
  ═══════════════════════════════════════════════════════════ */
  function makeDraggable(el, handle) {
    let ox = 0, oy = 0, mx = 0, my = 0;
    handle.style.cursor = 'move';
    handle.addEventListener('mousedown', e => {
      e.preventDefault(); mx = e.clientX; my = e.clientY;
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
    function onMove(e) {
      ox = mx - e.clientX; oy = my - e.clientY; mx = e.clientX; my = e.clientY;
      el.style.top = (el.offsetTop - oy) + 'px';
      el.style.right = 'auto';
      el.style.left = (el.offsetLeft - ox) + 'px';
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      schedulePanelStateSave();
    }
  }

  /* ═══════════════════════════════════════════════════════════
     18. TOAST
  ═══════════════════════════════════════════════════════════ */
  function showToast(msg) {
    let t = document.getElementById('edf-toast');
    if (!t) { t = document.createElement('div'); t.id = 'edf-toast'; document.body.appendChild(t); }
    t.innerHTML = msg;
    t.classList.add('edf-toast-show');
    clearTimeout(t.__tmr);
    t.__tmr = setTimeout(() => t.classList.remove('edf-toast-show'), 3500);
  }

  /* ═══════════════════════════════════════════════════════════
     19. PASSIVE OBSERVER (manual mode only — NOT during rotation)
  ═══════════════════════════════════════════════════════════ */
  function observeTable() {
    const t = document.querySelector('#searchcontent,#listtable') || document.body;
    const o = new MutationObserver(() => {
      clearTimeout(o._t);
      o._t = setTimeout(() => { if (!state.autoRotate) scanPage(); }, 1000);
    });
    o.observe(t, { childList: true, subtree: true });
  }

  /* ═══════════════════════════════════════════════════════════
     20. INIT
  ═══════════════════════════════════════════════════════════ */
  async function init() {
    injectCSS();
    loadKeywords(); // restore user's keyword list BEFORE building the panel
    const saved = SS.load();
    const localCriteria = await loadCriteriaFromLocalStorage();
    if (localCriteria) applyCriteriaSnapshot(localCriteria);
    if (saved && saved.criteria) applyCriteriaSnapshot(saved.criteria);
    buildPanel();
    createReopenButton();
    applyPanelStateFromSession(); // FIX: called exactly ONCE here — not inside refreshPanel()
    updateCriteriaInputsFromState();

    if (state.isClosed) togglePanelVisibility(false);

    state.domainsSeenTotal = Number.isFinite(saved && saved.domainsSeenTotal) ? saved.domainsSeenTotal : 0;
    state.domainsParsedTotal = Number.isFinite(saved && saved.domainsParsedTotal) ? saved.domainsParsedTotal : 0;
    state.goldDomains = Array.isArray(saved && saved.goldDomains) ? saved.goldDomains : [];
    state.seenDomains = new Set(Array.isArray(saved && saved.seenDomains)
      ? saved.seenDomains
      : state.goldDomains.map(d => d.domain));

    if (saved && saved.active) {
      // ── Resuming rotation after a page reload ──────────────
      state.autoRotate = true;
      state.kwIndex = typeof saved.kwIndex === 'number' ? saved.kwIndex : 0;
      state.pageNum = typeof saved.pageNum === 'number' ? saved.pageNum : 1;
      setActiveKw(KEYWORDS[state.kwIndex % KEYWORDS.length]);
      refreshPanel();
      resumeRotate();
    } else {
      // ── Normal browsing ────────────────────────────────────
      refreshPanel();
      const tp = getTotalPages();
      if (tp) updateStatusBar(`Page ${getCurrentPageFromUI() || '?'} of ${tp} — click Scan or Start`);
      setTimeout(() => scanPage(), 1800);
      observeTable();

      if (AUTO_START_ON_RESULTS && isSearchPage() && !(saved && saved.pausedByUser)) {
        setTimeout(() => {
          if (!state.autoRotate) { showToast('▶ Auto-search started'); startRotate(); }
        }, 1200);
      }
    }

    console.log('[EDF] v4.1 ready 🏆 (v0 — all bugs fixed)');
  }

  chrome.storage.local.get(['extensionActivated'], (res) => {
    if (res.extensionActivated === false) {
      console.log('[EDF] Extension is deactivated via popup.');
      return;
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => init());
    } else {
      init();
    }
  });

})();
