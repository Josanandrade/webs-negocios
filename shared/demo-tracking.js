(() => {
  'use strict';

  const SUPABASE_URL = 'https://rreagxqpptjikpcktsyo.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_7uaelDEpw4qr2mSP8jT16w_HY21gIB3';
  const ENDPOINT = `${SUPABASE_URL}/rest/v1/lead_demo_events`;
  // Must match the insert policy on lead_demo_events.
  const ALLOWED_SOURCES = new Set(['instagram', 'email', 'facebook', 'direct', 'test']);
  const OWNER_KEY = 'avanttai_owner_device';

  const params = new URLSearchParams(window.location.search);

  // Owner device: open any demo once with ?soyjose to mark this browser,
  // ?nosoyjose to unmark it. Owner visits are stored as source "test".
  function storageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function storageSet(key, value) { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } }
  if (params.has('soyjose')) storageSet(OWNER_KEY, '1');
  if (params.has('nosoyjose')) storageSet(OWNER_KEY, null);
  const isOwner = storageGet(OWNER_KEY) === '1';

  // Lead: utm_content=lead_<id> wins; otherwise the page's own data-lead.
  const script = document.currentScript || document.querySelector('script[data-lead]');
  const content = params.get('utm_content') || '';
  const match = /^lead_(\d+)$/.exec(content);
  const leadId = Number(match ? match[1] : (script && script.getAttribute('data-lead')) || 0);
  if (!Number.isSafeInteger(leadId) || leadId <= 0) return;

  function detectSource() {
    const ua = navigator.userAgent || '';
    const ref = (document.referrer || '').toLowerCase();
    if (/Instagram/i.test(ua) || ref.includes('instagram.com')) return 'instagram';
    if (/FBAN|FBAV|FB_IAB/i.test(ua) || ref.includes('facebook.com')) return 'facebook';
    return 'direct';
  }

  let source = (params.get('utm_source') || '').toLowerCase();
  if (!ALLOWED_SOURCES.has(source) || source === 'direct') source = detectSource();
  if (isOwner) source = 'test';

  const campaign = isOwner ? 'jose' : ((params.get('utm_campaign') || '').slice(0, 80) || null);
  const sessionKey = 'wn_demo_tracking_session';
  let sessionId = null;
  try { sessionId = sessionStorage.getItem(sessionKey); } catch (e) { /* storage blocked */ }
  if (!sessionId) {
    sessionId = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    try { sessionStorage.setItem(sessionKey, sessionId); } catch (e) { /* storage blocked */ }
  }

  const sent = new Set();
  let maxScroll = 0;
  let hadInteraction = false;
  let engagedTimer = null;

  const payloadBase = {
    lead_id: leadId,
    source,
    campaign,
    session_id: sessionId,
    path: `${location.pathname}${location.search}`.slice(0, 500),
    referrer: (document.referrer || '').slice(0, 500),
  };

  function send(eventType, metadata = {}) {
    if (sent.has(eventType) && eventType !== 'cta_click') return;
    if (navigator.webdriver) return;

    if (eventType !== 'cta_click') sent.add(eventType);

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
          owner: isOwner,
          lead_from: match ? 'link' : 'page',
          device: /Mobi|Android|iPhone/i.test(navigator.userAgent || '') ? 'mobile' : 'desktop',
        },
      }),
    }).catch(() => {
      if (eventType !== 'cta_click') sent.delete(eventType);
    });
  }

  function getScrollDepth() {
    const doc = document.documentElement;
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / scrollable));
  }

  function noteInteraction() {
    hadInteraction = true;
  }

  function maybeEngaged() {
    if (sent.has('demo_engaged')) return;
    if (document.visibilityState !== 'visible') return;
    if (!hadInteraction) return;
    if (maxScroll >= 0.25) {
      send('demo_engaged', { scroll_depth: Number(maxScroll.toFixed(2)) });
    }
  }

  function onScroll() {
    hadInteraction = true;
    maxScroll = Math.max(maxScroll, getScrollDepth());

    if (maxScroll >= 0.6 && !sent.has('deep_scroll')) {
      send('deep_scroll', { scroll_depth: Number(maxScroll.toFixed(2)) });
    }
  }

  function isTrackableCta(el) {
    if (!el) return false;
    if (el.matches('[data-track-cta]')) return true;
    if (!el.matches('a')) return false;
    const href = (el.getAttribute('href') || '').toLowerCase();
    return href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.includes('wa.me') ||
      href.includes('whatsapp') ||
      el.matches('.cta, .btn, .button, [class*="cta"], [class*="button"]');
  }

  document.addEventListener('pointerdown', noteInteraction, { passive: true });
  document.addEventListener('touchstart', noteInteraction, { passive: true });
  document.addEventListener('keydown', noteInteraction, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  document.addEventListener('click', (event) => {
    const target = event.target.closest('a, button, [data-track-cta]');
    if (!target || !isTrackableCta(target)) return;

    hadInteraction = true;
    const label = (
      target.getAttribute('data-track-cta') ||
      target.getAttribute('aria-label') ||
      target.textContent ||
      'cta'
    ).trim().replace(/\s+/g, ' ').slice(0, 120);

    send('cta_click', {
      label,
      href: target.matches('a') ? (target.getAttribute('href') || '').slice(0, 300) : null,
    });
  });

  function start() {
    if (document.visibilityState !== 'visible') return;
    maxScroll = getScrollDepth();

    window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        send('demo_view', { initial_scroll_depth: Number(maxScroll.toFixed(2)) });
      }
    }, 1200);

    engagedTimer = window.setInterval(maybeEngaged, 2500);
    window.setTimeout(() => {
      if (engagedTimer) window.clearInterval(engagedTimer);
    }, 120000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
