(() => {
  'use strict';

  // Seguimiento de visitas de las demos (v2).
  // Inclusión, igual que antes:
  //   <script src="https://webs-negocios-kappa.vercel.app/shared/demo-tracking.js" data-lead="ID" defer></script>
  // Guía interna: docs/comercial/SEGUIMIENTO_VISITAS_DEMOS.md

  const SUPABASE_URL = 'https://rreagxqpptjikpcktsyo.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_7uaelDEpw4qr2mSP8jT16w_HY21gIB3';
  const ENDPOINT = `${SUPABASE_URL}/rest/v1/lead_demo_events`;
  const VERSION = 2;
  // Must match the insert policy on lead_demo_events.
  const ALLOWED_SOURCES = new Set(['instagram', 'email', 'facebook', 'direct', 'test']);
  const OWNER_KEY = 'avanttai_owner_device';

  const params = new URLSearchParams(window.location.search);
  const ua = navigator.userAgent || '';

  // ---------- Robots and link previews: send nothing at all ----------
  const BOT_UA = /bot\b|bot\/|crawl|spider|slurp|preview|bingpreview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|facebookexternalhit|facebot|whatsapp|telegram|skype|slack|discord|embedly|quora|vkshare|w3c_validator|outlook|ms office|microsoft office|teams\/|msnbot|adidxbot|yandex|baidu|duckduck|semrush|ahrefs|mj12|dotbot|petal|bytespider|gptbot|chatgpt|claude|anthropic|perplexity|python|curl|wget|httpclient|okhttp|java\/|go-http|node-fetch|axios|puppeteer|playwright|phantom|selenium|cypress/i;
  const isPrerender = document.prerendering === true || document.visibilityState === 'prerender';
  if (navigator.webdriver || BOT_UA.test(ua) || isPrerender) return;

  // ---------- Owner device (?soyjose / ?nosoyjose) ----------
  function storageGet(store, key) { try { return store.getItem(key); } catch (e) { return null; } }
  function storageSet(store, key, value) { try { value === null ? store.removeItem(key) : store.setItem(key, value); } catch (e) { /* storage blocked */ } }
  if (params.has('soyjose')) storageSet(localStorage, OWNER_KEY, '1');
  if (params.has('nosoyjose')) storageSet(localStorage, OWNER_KEY, null);
  const isOwner = storageGet(localStorage, OWNER_KEY) === '1';

  // ---------- Lead: utm_content=lead_<id> wins; otherwise the page's data-lead ----------
  const script = document.currentScript || document.querySelector('script[data-lead]');
  const content = params.get('utm_content') || '';
  const match = /^lead_(\d+)$/.exec(content);
  const leadId = Number(match ? match[1] : (script && script.getAttribute('data-lead')) || 0);
  if (!Number.isSafeInteger(leadId) || leadId <= 0) return;

  const referrer = (document.referrer || '').toLowerCase();

  function detectSource() {
    if (/Instagram/i.test(ua) || referrer.includes('instagram.com')) return 'instagram';
    if (/FBAN|FBAV|FB_IAB/i.test(ua) || referrer.includes('facebook.com')) return 'facebook';
    return 'direct';
  }

  let source = (params.get('utm_source') || '').toLowerCase();
  if (!ALLOWED_SOURCES.has(source) || source === 'direct') source = detectSource();
  if (isOwner) source = 'test';
  const campaign = isOwner ? 'jose' : ((params.get('utm_campaign') || '').slice(0, 80) || null);

  const sessionKey = 'wn_demo_tracking_session';
  let sessionId = storageGet(sessionStorage, sessionKey);
  if (!sessionId) {
    sessionId = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    storageSet(sessionStorage, sessionKey, sessionId);
  }

  // ---------- Browser and device ----------
  function deviceInfo() {
    let browser = 'otro';
    if (/Instagram/i.test(ua)) browser = 'Instagram';
    else if (/FBAN|FBAV|FB_IAB/i.test(ua)) browser = 'Facebook';
    else if (/SamsungBrowser/i.test(ua)) browser = 'Samsung Internet';
    else if (/Edg(e|A|iOS)?\//i.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
    else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
    else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
    else if (/Safari/i.test(ua)) browser = 'Safari';

    let os = 'otro';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) os = 'iOS';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
    else if (/CrOS/i.test(ua)) os = 'ChromeOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let device = 'desktop';
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (os === 'iOS' && /Macintosh/i.test(ua))) device = 'tablet';
    else if (/Mobi|iPhone|Android/i.test(ua)) device = 'mobile';

    let tz = null;
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { /* old browser */ }

    return {
      device,
      browser,
      os,
      screen: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      lang: (navigator.language || '').slice(0, 16),
      tz,
      touch: navigator.maxTouchPoints > 0,
    };
  }
  const info = deviceInfo();

  // ---------- Sending ----------
  const payloadBase = {
    lead_id: leadId,
    source,
    campaign,
    session_id: sessionId,
    path: `${location.pathname}${location.search}`.slice(0, 500),
    referrer: (document.referrer || '').slice(0, 500),
  };

  const sentOnce = new Set();
  let qualified = false; // nothing is sent until the visit looks human
  let clickCount = 0;
  const MAX_CLICKS = 40;

  function send(eventType, metadata = {}) {
    if (!qualified) return;
    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      keepalive: true,
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        ...payloadBase,
        event_type: eventType,
        metadata: {
          ...metadata,
          v: VERSION,
          owner: isOwner,
          lead_from: match ? 'link' : 'page',
          ...info,
        },
      }),
    }).catch(() => { /* network blocked: ignore */ });
  }

  function sendOnce(eventType, metadata) {
    if (sentOnce.has(eventType)) return;
    sentOnce.add(eventType);
    send(eventType, metadata);
  }

  // ---------- Time on page ----------
  const startedAt = Date.now();
  let activeMs = 0;
  let lastTick = Date.now();
  let lastInteraction = 0;
  const ACTIVE_WINDOW = 30000; // counts as active up to 30 s after the last interaction

  function tick() {
    const now = Date.now();
    if (document.visibilityState === 'visible' && lastInteraction && now - lastInteraction < ACTIVE_WINDOW) {
      activeMs += Math.min(now - lastTick, 5000);
    }
    lastTick = now;
  }
  window.setInterval(tick, 1000);

  // ---------- Scroll ----------
  let maxScroll = 0;
  function getScrollDepth() {
    const doc = document.documentElement;
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / scrollable));
  }

  // ---------- Sections ----------
  const sectionsSeen = [];
  function sectionName(el) {
    const named = el.getAttribute('data-section') || el.id;
    if (named) return named.slice(0, 60);
    const heading = el.querySelector('h1, h2, h3');
    const text = heading ? heading.textContent.trim().replace(/\s+/g, ' ') : '';
    return (text || el.tagName.toLowerCase()).slice(0, 60);
  }
  function sectionOf(node) {
    const el = node && node.closest ? node.closest('[data-section], section, header, footer') : null;
    return el ? sectionName(el) : null;
  }

  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    const els = Array.from(document.querySelectorAll('[data-section], main section, body > section, body > header, body > footer, main > header, main > footer'))
      .filter((el, i, all) => !all.some((other) => other !== el && other.contains(el)))
      // Sticky or fixed bars (menus) are always on screen: they say nothing.
      .filter((el) => !/^(fixed|sticky)$/.test(getComputedStyle(el).position));
    const timers = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        const coversViewport = entry.intersectionRect.height >= window.innerHeight * 0.5;
        const visible = entry.isIntersecting && (entry.intersectionRatio >= 0.5 || coversViewport);
        if (visible && !timers.has(el)) {
          timers.set(el, window.setTimeout(() => {
            observer.unobserve(el);
            const name = sectionName(el);
            if (sectionsSeen.includes(name)) return;
            sectionsSeen.push(name);
            send('section_view', { section: name, order: sectionsSeen.length });
          }, 1000));
        } else if (!visible && timers.has(el)) {
          window.clearTimeout(timers.get(el));
          timers.delete(el);
        }
      });
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    els.forEach((el) => observer.observe(el));
  }

  // ---------- Human check ----------
  // A visit counts once there is a real interaction (scroll, touch, mouse, key)
  // or 10 s with the page visible and focused. Link previews (Bing, Outlook,
  // Teams…) render the page for a moment and never interact, so they are dropped.
  const fromPreviewHost = /(^https?:\/\/)?([a-z0-9-]+\.)*(bing\.com|microsoft\.com|office\.com|live\.com|msn\.com)\//.test(referrer);

  function qualify(trigger) {
    if (qualified) return;
    qualified = true;
    maxScroll = Math.max(maxScroll, getScrollDepth());
    send('demo_view', {
      initial_scroll_depth: Number(maxScroll.toFixed(2)),
      trigger,
      seconds_to_qualify: Math.round((Date.now() - startedAt) / 1000),
    });
    watchSections();
  }

  function onInteraction(kind) {
    lastInteraction = Date.now();
    qualify(kind);
  }

  let focusTimer = null;
  function armFocusTimer() {
    if (fromPreviewHost || qualified || focusTimer) return;
    focusTimer = window.setTimeout(() => {
      focusTimer = null;
      if (document.visibilityState === 'visible' && document.hasFocus()) qualify('time');
      else armFocusTimer();
    }, 10000);
  }

  // ---------- Listeners ----------
  let moves = 0;
  document.addEventListener('mousemove', () => { if (++moves >= 3) onInteraction('mouse'); }, { passive: true });
  document.addEventListener('pointerdown', () => onInteraction('pointer'), { passive: true });
  document.addEventListener('touchstart', () => onInteraction('touch'), { passive: true });
  document.addEventListener('keydown', () => onInteraction('key'), { passive: true });
  document.addEventListener('wheel', () => onInteraction('wheel'), { passive: true });

  window.addEventListener('scroll', () => {
    lastInteraction = Date.now();
    maxScroll = Math.max(maxScroll, getScrollDepth());
    if (!qualified && maxScroll > 0.02) qualify('scroll');
    if (!qualified) return;
    if (maxScroll >= 0.25 && document.visibilityState === 'visible') {
      sendOnce('demo_engaged', { scroll_depth: Number(maxScroll.toFixed(2)) });
    }
    if (maxScroll >= 0.6) {
      sendOnce('deep_scroll', { scroll_depth: Number(maxScroll.toFixed(2)) });
    }
  }, { passive: true });

  function isCta(el) {
    if (el.matches('[data-track-cta]')) return true;
    if (!el.matches('a')) return false;
    const href = (el.getAttribute('href') || '').toLowerCase();
    return href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.includes('wa.me') ||
      href.includes('whatsapp') ||
      el.matches('.cta, .btn, .button, [class*="cta"], [class*="button"]');
  }

  document.addEventListener('click', (event) => {
    onInteraction('click');
    if (clickCount >= MAX_CLICKS) return;
    const target = event.target.closest('a, button, summary, label, [role="button"], [data-track-cta], [data-track]') || event.target;
    if (!target || target === document.documentElement || target === document.body) return;
    clickCount += 1;
    const label = [
      target.getAttribute('data-track-cta'),
      target.getAttribute('data-track'),
      target.getAttribute('aria-label'),
      target.getAttribute('alt'),
      target.textContent,
      target.tagName.toLowerCase(),
    ].map((t) => (t || '').trim().replace(/\s+/g, ' ')).find(Boolean).slice(0, 120);
    const meta = {
      label,
      tag: target.tagName.toLowerCase(),
      href: target.matches('a') ? (target.getAttribute('href') || '').slice(0, 300) : null,
      section: sectionOf(target),
    };
    send(target.matches('a, button, [data-track-cta]') && isCta(target) ? 'cta_click' : 'click', meta);
  });

  // Summary each time the visitor leaves or hides the page (cumulative values).
  let lastSummary = '';
  let summaries = 0;
  function sendSummary(reason) {
    tick();
    if (!qualified || summaries >= 10) return;
    const summary = {
      active_seconds: Math.round(activeMs / 1000),
      total_seconds: Math.round((Date.now() - startedAt) / 1000),
      max_scroll: Number(maxScroll.toFixed(2)),
      sections: sectionsSeen.slice(0, 30),
      clicks: clickCount,
    };
    const key = JSON.stringify(summary);
    if (key === lastSummary) return;
    lastSummary = key;
    summaries += 1;
    send('demo_leave', { ...summary, reason });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendSummary('hidden');
    else { lastTick = Date.now(); armFocusTimer(); }
  });
  window.addEventListener('pagehide', () => sendSummary('pagehide'));

  function start() {
    maxScroll = getScrollDepth();
    if (document.visibilityState === 'visible') armFocusTimer();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
