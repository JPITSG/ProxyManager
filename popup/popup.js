'use strict';

const TYPE_LABELS = { http: 'HTTP', https: 'HTTPS', socks: 'SOCKS5', socks4: 'SOCKS4' };

// Identity colors assignable to proxies; shown as the card's side bar, used
// by the background script to recolor the toolbar icon, and adopted by the
// popup theme while the proxy is active.
const PALETTE = ['#f5a524', '#f97316', '#ef4444', '#ec4899', '#8b5cf6',
                 '#3b82f6', '#06b6d4', '#14b8a6', '#22c55e', '#84cc16'];

// Direct mode starts neutral, but its identity color can be changed from
// the direct-connection editor. Keep neutral available alongside the proxy
// palette so the default is always selectable again.
const DEFAULT_DIRECT_COLOR = '#7f8ea6';
const DIRECT_PALETTE = [DEFAULT_DIRECT_COLOR, ...PALETTE];
const DEFAULT_DIRECT = { color: DEFAULT_DIRECT_COLOR, showCountry: false, showIp: false };

const TRASH_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>';

const EDIT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>';

const GLOBE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18"/><path d="M12 3a14.5 14.5 0 0 0 0 18"/></svg>';

const ZAP_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>';

const CHECK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';

const X_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>';

const FLAG_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>';

const PIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M15 10.8V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8z"/></svg>';

const TIMER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

const SHUFFLE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>';

const $ = id => document.getElementById(id);

const listView = $('listView');
const formView = $('formView');
const formScroll = $('formScroll');
const directFormView = $('directFormView');
const directFormScroll = $('directFormScroll');
const settingsView = $('settingsView');
const settingsScroll = $('settingsScroll');
const proxyList = $('proxyList');
const statusLine = $('statusLine');
const statusText = $('statusText');
const statusDot = $('statusDot');
const addBtn = $('addBtn');
const settingsBtn = $('settingsBtn');
const settingsBackBtn = $('settingsBackBtn');
const backBtn = $('backBtn');
const cancelBtn = $('cancelBtn');
const proxyForm = $('proxyForm');
const directBackBtn = $('directBackBtn');
const directCancelBtn = $('directCancelBtn');
const directForm = $('directForm');
const formTitle = $('formTitle');
const saveBtn = $('saveBtn');
const connectBtn = $('connectBtn');
const cloneBtn = $('cloneBtn');
const typeSeg = $('typeSeg');
const colorRow = $('colorRow');
const directColorRow = $('directColorRow');
const dnsRow = $('dnsRow');
const authToggle = $('fAuth');
const authFields = $('authFields');
const formError = $('formError');
const testBtn = $('testBtn');
const testResult = $('testResult');
const exportBtn = $('exportBtn');
const importBtn = $('importBtn');
const importFile = $('importFile');
const dropZone = $('dropZone');
const settingsMsg = $('settingsMsg');
const themeSeg = $('themeSeg');
const revertDelaySeg = $('revertDelaySeg');

const fName = $('fName');
const fHost = $('fHost');
const fPort = $('fPort');
const fUser = $('fUser');
const fPass = $('fPass');
const fDns = $('fDns');
const fBypassLan = $('fBypassLan');
const fPersistent = $('fPersistent');
const fRandom = $('fRandom');
const fShowCountry = $('fShowCountry');
const fShowIp = $('fShowIp');
const fDirectShowCountry = $('fDirectShowCountry');
const fDirectShowIp = $('fDirectShowIp');

const bypassHeader = $('bypassHeader');
const bypassChevron = $('bypassChevron');
const bypassFields = $('bypassFields');
const bypassRules = $('bypassRules');
const bypassHint = $('bypassHint');
const bypassEmpty = $('bypassEmpty');
const addRuleBtn = $('addRuleBtn');

let state = { proxies: [], selectedId: 'direct', direct: { ...DEFAULT_DIRECT }, revertAt: null, revertDelayMin: 5 };
let currentType = 'http';
let selectedColor = PALETTE[0];
let selectedDirectColor = DEFAULT_DIRECT_COLOR;
let editingId = null; // null = adding a new proxy, otherwise id being edited

// Color scheme preference: 'system' | 'light' | 'dark'. 'system' is
// resolved through the OS preference and followed live.
let themePreference = 'system';
const themeMedia = window.matchMedia('(prefers-color-scheme: light)');

function applyThemeMode() {
  const resolved = themePreference === 'system'
    ? (themeMedia.matches ? 'light' : 'dark')
    : themePreference;
  document.documentElement.dataset.theme = resolved;
  updateStatus(); // recompute accent colors against the new base theme
}

const uid = () => 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const plural = (n, word) => n + ' ' + (n === 1 ? word : word.replace(/y$/, 'ie') + 's');

const isSocks = type => type === 'socks' || type === 'socks4';

// host:port for display; an IPv6 host needs brackets there.
const hostPort = p => (p.host.includes(':') && !p.host.startsWith('[') ? '[' + p.host + ']' : p.host) + ':' + p.port;

// True when both entries reach the same proxy the same way — the background's
// test for whether a cached exit IP or country still applies.
const sameRoute = (a, b) =>
  ['type', 'host', 'port', 'username', 'password'].every(k => String(a[k] || '') === String(b[k] || ''));

function h(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Parses a static, trusted SVG string into a node. Used instead of innerHTML
// so no markup is ever assigned from a string at runtime.
function svgNode(markup) {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  return document.importNode(doc.documentElement, true);
}

init();

async function init() {
  state = await browser.storage.local.get({
    proxies: [],
    selectedId: 'direct',
    direct: DEFAULT_DIRECT,
    theme: 'system',
    revertAt: null,
    revertDelayMin: 5,
  });
  if (!Array.isArray(state.proxies)) state.proxies = [];
  state.direct = sanitizeDirect(state.direct);

  // Restore the saved color scheme preference.
  themePreference = ['system', 'light', 'dark'].includes(state.theme) ? state.theme : 'system';
  themeSeg.querySelectorAll('button').forEach(b => {
    b.classList.toggle('active', b.dataset.theme === themePreference);
  });

  // Reflect the saved switch-back delay; a hand-edited value that matches no
  // preset shows the default instead of leaving the row blank.
  const delayButtons = [...revertDelaySeg.querySelectorAll('button')];
  const delayMatch = delayButtons.find(b => Number(b.dataset.min) === Number(state.revertDelayMin))
    || delayButtons.find(b => b.dataset.min === '5');
  delayButtons.forEach(b => b.classList.toggle('active', b === delayMatch));

  // One-time migration: assign identity colors to proxies saved before
  // colors existed.
  let migrated = false;
  state.proxies.forEach((p, i) => {
    if (!p.color) { p.color = PALETTE[i % PALETTE.length]; migrated = true; }
  });
  if (migrated) await browser.storage.local.set({ proxies: state.proxies });

  applyThemeMode();
  renderList();
  bindEvents();
  if (revertPending()) startRevertTick(); // opened mid-countdown
}

function bindEvents() {
  $('aboutVersion').textContent = browser.runtime.getManifest().version;

  addBtn.addEventListener('click', () => { resetForm(); showView(formView); fName.focus(); });
  settingsBtn.addEventListener('click', () => {
    showSettingsMsg('', ''); // the last visit's outcome is old news
    showView(settingsView);
  });
  settingsBackBtn.addEventListener('click', () => showView(listView));
  backBtn.addEventListener('click', () => showView(listView));
  cancelBtn.addEventListener('click', () => showView(listView));
  directBackBtn.addEventListener('click', () => showView(listView));
  directCancelBtn.addEventListener('click', () => showView(listView));
  // Enter in a field submits, which stands for the primary button: Connect
  // when adding, Save when editing. Save next to Connect is a plain button.
  proxyForm.addEventListener('submit', e => { e.preventDefault(); saveForm(!editingId); });
  saveBtn.addEventListener('click', () => saveForm(false));
  directForm.addEventListener('submit', onDirectSubmit);
  testBtn.addEventListener('click', onTest);
  cloneBtn.addEventListener('click', onClone);

  typeSeg.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => setType(btn.dataset.type));
  });

  themeSeg.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async () => {
      themePreference = btn.dataset.theme;
      themeSeg.querySelectorAll('button').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      await browser.storage.local.set({ theme: themePreference });
      applyThemeMode();
    });
  });

  // Switch-back delay presets. The background echoes a fresh revertAt when
  // the setting changes, so a countdown already running restarts at the new
  // pace on its own.
  revertDelaySeg.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async () => {
      const min = Number(btn.dataset.min);
      revertDelaySeg.querySelectorAll('button').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      state.revertDelayMin = min;
      await browser.storage.local.set({ revertDelayMin: min });
      repaintPersistChip(); // the idle tooltip names the delay
    });
  });

  // Follow the OS color scheme while the preference is 'system'.
  themeMedia.addEventListener('change', () => {
    if (themePreference === 'system') applyThemeMode();
  });

  authToggle.addEventListener('change', () => {
    authFields.classList.toggle('open', authToggle.checked);
    updateScrollLanes();
  });

  bypassHeader.addEventListener('click', () => setBypassOpen(!isBypassOpen()));
  bypassHeader.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setBypassOpen(!isBypassOpen());
    }
  });
  addRuleBtn.addEventListener('click', () => {
    addRuleRow('').focus();
    updateScrollLanes();
  });

  exportBtn.addEventListener('click', onExport);
  importBtn.addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', onImportFile);

  ['dragenter', 'dragover'].forEach(ev => dropZone.addEventListener(ev, e => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  }));
  ['dragleave', 'drop'].forEach(ev => dropZone.addEventListener(ev, e => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
  }));
  dropZone.addEventListener('drop', e => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) importBackup(file);
  });
}

// --- Views ------------------------------------------------------------------

function showView(view) {
  [listView, formView, directFormView, settingsView].forEach(v => {
    v.classList.toggle('hidden', v !== view);
  });
  closeTip(); // whatever it pointed at is on its way out
  updateScrollLanes();
}

// --- Scroll lanes & edge fades ------------------------------------------------
// Popup scrollbars float over content (overlay scrollbars), so regions that
// actually overflow get a padded right lane for the bar via .has-scroll.
// While a region is scrolled away from an edge, that edge gets a gradient
// fade (.fade-top / .fade-bottom) instead of a hard clip.

const scrollLaneEls = [proxyList, formScroll, directFormScroll, settingsScroll];

function updateScrollLanes() {
  scrollLaneEls.forEach(el => {
    const overflow = el.scrollHeight > el.clientHeight + 1;
    el.classList.toggle('has-scroll', overflow);
    el.classList.toggle('fade-top', overflow && el.scrollTop > 2);
    el.classList.toggle('fade-bottom', overflow && el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  });
}

scrollLaneEls.forEach(el => el.addEventListener('scroll', updateScrollLanes, { passive: true }));

if (typeof ResizeObserver !== 'undefined') {
  const laneObserver = new ResizeObserver(updateScrollLanes);
  scrollLaneEls.forEach(el => laneObserver.observe(el));
}

// --- Tooltips ---------------------------------------------------------------
// Styled stand-in for the browser's native title tooltips. Every element
// carrying data-tip shares one floating chip: it opens above the target,
// flips below when there is no room, and is clamped to the popup either way.
// A newline in the text starts a muted continuation line. The native title
// also gave icon-only buttons their accessible name, so setTip mirrors the
// text into aria-label.

const TIP_DELAY = 320;      // ms the pointer must rest on a target before it opens
const TIP_GAP = 8;          // px between target and chip
const TIP_EDGE = 8;         // px kept clear of the popup edges
const TIP_ARROW_INSET = 14; // px the arrow keeps away from the chip's corners

const tipEl = h('div', 'tooltip');
tipEl.setAttribute('role', 'tooltip');
tipEl.setAttribute('aria-hidden', 'true');
document.body.appendChild(tipEl);

let tipTarget = null; // element the chip is showing — or about to show — for
let tipTimer = 0;

function setTip(el, text) {
  el.dataset.tip = text;
  if (el.localName === 'button') el.setAttribute('aria-label', text);
  // Text changed under the open chip (the revert countdown re-tips its
  // targets every second): redraw so the tooltip never shows a stale value.
  if (el === tipTarget && tipEl.classList.contains('show')) drawTip();
}

// The counterpart: also closes the chip if it was open on this element.
function clearTip(el) {
  el.removeAttribute('data-tip');
  el.removeAttribute('aria-label');
  if (el === tipTarget) closeTip();
}

// Triggers declared in the markup get the same treatment as scripted ones.
document.querySelectorAll('[data-tip]').forEach(el => setTip(el, el.dataset.tip));

function openTip(target, instant) {
  if (target === tipTarget) return;
  // Moving on while a chip is already up skips the delay, so sweeping along
  // a row of icons doesn't stutter.
  const wasOpen = tipEl.classList.contains('show');
  closeTip();
  tipTarget = target;
  if (instant || wasOpen) drawTip();
  else tipTimer = setTimeout(drawTip, TIP_DELAY);
}

function closeTip() {
  clearTimeout(tipTimer);
  tipTimer = 0;
  tipTarget = null;
  tipEl.classList.remove('show');
}

function drawTip() {
  tipTimer = 0;
  const target = tipTarget;
  const text = target && target.isConnected ? target.dataset.tip : '';
  if (!text) return closeTip();

  tipEl.replaceChildren(...text.split('\n')
    .map((line, i) => h('div', i ? 'tip-note' : null, line)));

  // Measured from the popup's left edge: a fixed box shrinks to the space
  // left of the viewport edge, so a stale position would skew its width.
  // offset* sizes are pre-transform, unlike getBoundingClientRect.
  tipEl.style.left = '0px';
  tipEl.style.top = '0px';
  const width = tipEl.offsetWidth;
  const height = tipEl.offsetHeight;

  const r = target.getBoundingClientRect();
  const above = r.top - TIP_GAP - height >= TIP_EDGE;
  const top = above
    ? r.top - TIP_GAP - height
    : Math.min(r.bottom + TIP_GAP, window.innerHeight - height - TIP_EDGE);
  const center = r.left + r.width / 2;
  const left = Math.max(TIP_EDGE,
    Math.min(center - width / 2, window.innerWidth - width - TIP_EDGE));

  tipEl.classList.toggle('below', !above);
  tipEl.style.left = Math.round(left) + 'px';
  tipEl.style.top = Math.round(Math.max(TIP_EDGE, top)) + 'px';
  // The arrow tracks the target's center, short of the rounded corners.
  tipEl.style.setProperty('--tip-arrow', Math.round(Math.min(
    Math.max(center - left, TIP_ARROW_INSET), width - TIP_ARROW_INSET)) + 'px');
  tipEl.classList.add('show');
}

const tipTriggerAt = node =>
  node instanceof Element ? node.closest('[data-tip]') : null;

document.addEventListener('mouseover', e => {
  const target = tipTriggerAt(e.target);
  if (target) openTip(target);
  else closeTip();
});

// Keyboard focus shows the chip straight away; a click of any kind dismisses
// it, which also covers targets that a click removes from the page.
document.addEventListener('focusin', e => {
  const target = tipTriggerAt(e.target);
  if (target && target.matches(':focus-visible')) openTip(target, true);
});
document.addEventListener('focusout', closeTip);
document.addEventListener('click', closeTip, true);
document.documentElement.addEventListener('mouseleave', closeTip);
window.addEventListener('blur', closeTip);
scrollLaneEls.forEach(el => el.addEventListener('scroll', closeTip, { passive: true }));

// --- Dynamic theme -------------------------------------------------------------
// The whole accent (gradient, glows, focus rings, button text) derives from
// the active connection's identity color.

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let hue = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) hue = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
  }
  return { h: hue, s: s * 100, l: l * 100 };
}

function hslToHex(hue, sat, light) {
  const h = ((hue % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sat)) / 100;
  const l = Math.max(0, Math.min(100, light)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return '#' + toHex(rgb[0]) + toHex(rgb[1]) + toHex(rgb[2]);
}

function applyTheme(hex) {
  const [r, g, b] = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);

  const a1 = hslToHex(h, s, Math.min(l + 6, 74));
  const a2 = hslToHex(h - 12, s, Math.max(l - 9, 28));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  const root = document.documentElement.style;
  root.setProperty('--accent1', a1);
  root.setProperty('--accent2', a2);
  root.setProperty('--grad', 'linear-gradient(135deg, ' + a1 + ', ' + a2 + ')');
  root.setProperty('--accent-glow', 'rgba(' + r + ',' + g + ',' + b + ',0.25)');
  root.setProperty('--accent-glow-strong', 'rgba(' + r + ',' + g + ',' + b + ',0.38)');
  root.setProperty('--accent-faint', 'rgba(' + r + ',' + g + ',' + b + ',0.14)');
  root.setProperty('--accent-soft', 'rgba(' + r + ',' + g + ',' + b + ',0.13)');
  root.setProperty('--accent-softer', 'rgba(' + r + ',' + g + ',' + b + ',0.07)');
  root.setProperty('--accent-border', 'rgba(' + r + ',' + g + ',' + b + ',0.32)');
  root.setProperty('--accent-ring', 'rgba(' + r + ',' + g + ',' + b + ',0.16)');
  // Accent-colored text must stay readable on the base theme: bright on
  // dark surfaces, deep on light ones.
  const lightMode = document.documentElement.dataset.theme === 'light';
  root.setProperty('--accent-text', hslToHex(h, Math.min(s, 85), lightMode ? 38 : 74));
  root.setProperty('--on-accent', luminance > 150 ? '#221d10' : '#ffffff');
}

// --- Exit country flags -------------------------------------------------------
// A connection with showCountry enabled carries a flag chip next to its type
// badge. The two-letter code is cached on that connection — the background
// service resolves it over the matching route and stores it — so the lookup
// happens once. Clicking the flag re-fetches; while a lookup is running the
// chip pulses, and after a failed one it turns into a gray flag that retries.

const countryFetches = new Set(); // connection ids with a lookup in flight
const countryFailed = new Set();  // ids whose last lookup failed (this popup)

let regionNames = null;
try {
  regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
} catch (err) { /* older engine — the bare code is shown instead */ }

// 'PL' → 🇵🇱 (regional indicator pair)
const flagEmoji = cc => String.fromCodePoint(...[...cc].map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65));

function countryLabel(cc) {
  try {
    const name = regionNames && regionNames.of(cc);
    return name && name !== cc ? name + ' (' + cc + ')' : cc;
  } catch (err) {
    return cc;
  }
}

function getConnection(id) {
  return id === 'direct'
    ? { id: 'direct', ...state.direct }
    : state.proxies.find(x => x.id === id);
}

function makeFlag(p) {
  const btn = h('button', 'country-flag');
  btn.type = 'button';
  const fetching = countryFetches.has(p.id);
  const direct = p.id === 'direct';
  const kind = direct ? 'Connection country' : 'Exit country';
  if (fetching) btn.classList.add('loading');
  if (p.country) {
    btn.textContent = flagEmoji(p.country);
    setTip(btn, kind + ': ' + countryLabel(p.country) + '\nClick to refresh');
  } else {
    btn.classList.add('unknown');
    btn.appendChild(svgNode(FLAG_SVG));
    setTip(btn, fetching ? 'Looking up the ' + (direct ? 'connection' : 'exit') + ' country…'
      : 'Country unknown — the lookup failed\nClick to retry');
  }
  btn.addEventListener('click', e => {
    e.stopPropagation(); // a card click would switch the connection
    refreshCountry(p.id);
  });
  return btn;
}

// Redraws one card's flag in place, so lookups never rebuild the list.
function repaintFlag(id) {
  const card = proxyList.querySelector('.proxy-card[data-id="' + id + '"]');
  const old = card && card.querySelector('.country-flag');
  const p = getConnection(id);
  if (old && p && p.showCountry) old.replaceWith(makeFlag(p));
}

async function refreshCountry(id) {
  const p = getConnection(id);
  if (!p || countryFetches.has(id)) return;
  countryFetches.add(id);
  countryFailed.delete(id);
  repaintFlag(id);

  let res = null;
  try {
    res = await browser.runtime.sendMessage(id === 'direct'
      ? { type: 'fetchCountry', connectionId: 'direct' }
      : { type: 'fetchCountry', proxy: p });
  } catch (err) { /* background unreachable — treated as a failed lookup */ }

  countryFetches.delete(id);
  const now = getConnection(id);
  if (!now) return; // deleted meanwhile
  if (!sameRoute(p, now)) { // edited meanwhile: the answer is about the old address
    if (now.showCountry) refreshCountry(id);
    return;
  }
  if (res && res.ok) {
    // The background service already persisted the code; mirror it locally.
    (id === 'direct' ? state.direct : now).country = res.country;
  } else {
    countryFailed.add(id);
  }
  repaintFlag(id);
}

// --- Real-IP display ---------------------------------------------------------
// With "Show IP Address" on, a connection's card names its real public IP:
// the direct card shows it where it otherwise says "No proxy — use your real
// IP"; a proxy card cycles its address line between the configured host:port
// and the resolved exit IP — a slow fade and a dwell on each line, every
// card marching to one shared timetable. Hovering a line holds its cycle
// still; on release it waits for the loop to come back around, so all lines
// fade together again. The background service resolves addresses
// with the same race the connection test runs and caches each answer with a
// timestamp; the popup re-resolves once every 24 hours. A resolved line
// behaves like the country flag: hover names the address, click re-resolves
// it.

const IP_TTL_MS = 24 * 60 * 60 * 1000;
const ADDR_FADE_MS = 800;   // the cross-fade between host:port and the real IP
const ADDR_DWELL_MS = 3000; // the pause on each line once it has faded in
const ADDR_HALF_MS = ADDR_DWELL_MS + ADDR_FADE_MS; // one host:port or real-IP stint
const ADDR_LOOP_MS = 2 * ADDR_HALF_MS;             // a full there-and-back loop

// Every cycling line runs on one shared timetable, so all cards fade
// together: fades start at the loop's 0 and HALF marks, the text swaps a
// fade later (F and HALF+F). A line held under the cursor skips its turns
// and rejoins when the loop comes back around to the state it paused in.
const ADDR_STEP_AT = {
  addr: 0,
  'addr-fading': ADDR_FADE_MS,
  ip: ADDR_HALF_MS,
  'ip-fading': ADDR_HALF_MS + ADDR_FADE_MS,
};

// The next moment the shared loop reaches `state`'s step, at or after `now`.
function addrStepTime(state, now) {
  return now + (ADDR_STEP_AT[state] - (now % ADDR_LOOP_MS) + ADDR_LOOP_MS) % ADDR_LOOP_MS;
}

const ipFetches = new Set();  // connection ids with a lookup in flight
const ipFailed = new Set();   // ids whose last lookup failed (this popup)
const addrCycles = new Map(); // proxy id -> { el, state, hovered, nextAt }
let addrCycleTimer = 0;

function ipFresh(p) {
  return Boolean(p.ip) && Number.isFinite(p.ipFetchedAt) &&
    Date.now() - p.ipFetchedAt < IP_TTL_MS;
}

// The real-IP half of the line: the cached address, a progress note while
// the lookup runs, or the failure fallback — same wording on every card.
function ipLineText(p) {
  if (ipFresh(p)) return p.ip;
  if (ipFetches.has(p.id)) return p.ip || 'Looking up your IP address…';
  if (ipFailed.has(p.id)) return p.ip || 'IP address lookup failed';
  return p.ip || 'Looking up your IP address…';
}

// Same wording as the country flag's tooltip: the value with a refresh hint,
// a progress note while looking up, a retry hint after a failure.
function ipTipText(p) {
  const direct = p.id === 'direct';
  if (p.ip) return (direct ? 'Connection IP' : 'Exit IP') + ': ' + p.ip + '\nClick to refresh';
  if (ipFetches.has(p.id)) return 'Looking up the ' + (direct ? 'connection' : 'exit') + ' IP…';
  return 'IP unknown — the lookup failed\nClick to retry';
}

// Shows the real-IP half on an address line; like the country flag, it pulses
// while a lookup runs.
function paintIp(el, p) {
  el.textContent = ipLineText(p);
  setTip(el, ipTipText(p));
  el.classList.toggle('loading', ipFetches.has(p.id));
}

// The direct card's address line: a plain note while the setting is off,
// otherwise a flag-style button showing the machine's real address.
function makeDirectAddr(direct) {
  if (!direct.showIp) return h('span', 'proxy-addr', 'No proxy — use your real IP');
  const el = h('button', 'proxy-addr actionable'); // always refreshable
  el.type = 'button';
  paintIp(el, direct);
  el.addEventListener('click', e => {
    e.stopPropagation(); // a card click would switch the connection
    refreshIp('direct');
  });
  return el;
}

// A showIp proxy's address line cycles host:port ↔ exit IP. While the exit IP
// is up a click re-resolves it, like the flag; over host:port the click falls
// through to the card, the same as on a card without the cycle.
function makeCyclingAddr(p) {
  const el = h('button', 'proxy-addr', hostPort(p));
  el.type = 'button';
  el.addEventListener('click', e => {
    if (!el.classList.contains('actionable')) return;
    e.stopPropagation(); // a card click would switch the connection
    refreshIp(p.id);
  });
  startAddrCycle(p, el);
  return el;
}

function startAddrCycle(p, el) {
  // Join the shared timetable on whichever stint the loop is currently in:
  // show the matching half right away, then take every following turn
  // together with the other cards.
  const inIpStint = (Date.now() % ADDR_LOOP_MS) < ADDR_HALF_MS;
  const c = { el, state: inIpStint ? 'ip' : 'addr', hovered: false, nextAt: 0 };
  if (inIpStint) {
    paintIp(el, p);
    el.classList.add('actionable');
  }
  c.nextAt = addrStepTime(c.state, Date.now());
  addrCycles.set(p.id, c);
  el.addEventListener('mouseenter', () => {
    const cur = addrCycles.get(p.id);
    if (cur) cur.hovered = true;
  });
  el.addEventListener('mouseleave', () => {
    const cur = addrCycles.get(p.id);
    if (cur) cur.hovered = false;
  });
  if (!addrCycleTimer) addrCycleTimer = setInterval(tickAddrCycles, 200);
}

function stopAddrCycles() {
  addrCycles.clear(); // the tick then stops its own timer
}

function tickAddrCycles() {
  const now = Date.now();
  addrCycles.forEach((c, id) => {
    if (!c.el.isConnected) { addrCycles.delete(id); return; } // card went away
    if (now < c.nextAt) return;
    if (c.hovered && !c.state.endsWith('-fading')) {
      // Held under the cursor: skip this turn and wait for the loop to come
      // back around to this state, so the line rejoins the others in sync.
      c.nextAt = addrStepTime(c.state, now);
      return;
    }
    advanceAddrCycle(id, c);
  });
  if (addrCycles.size === 0) {
    clearInterval(addrCycleTimer);
    addrCycleTimer = 0;
  }
}

function advanceAddrCycle(id, c) {
  const p = state.proxies.find(x => x.id === id);
  if (!p || !p.showIp) { addrCycles.delete(id); return; }
  if (c.state === 'addr' || c.state === 'ip') {
    c.el.classList.remove('loading'); // its pulse would override the fade
    c.el.classList.add('fading'); // fade out; the text swaps when it ends
    c.state += '-fading';
  } else if (c.state === 'addr-fading') {
    c.state = 'ip';
    paintIp(c.el, p);
    c.el.classList.add('actionable');
    c.el.classList.remove('fading');
  } else { // 'ip-fading'
    c.state = 'addr';
    c.el.textContent = hostPort(p);
    clearTip(c.el); // no tooltip over the configured address
    c.el.classList.remove('actionable');
    c.el.classList.remove('fading');
  }
  c.nextAt = addrStepTime(c.state, Date.now());
}

// Rewrites one card's address line in place, so lookups never rebuild the
// list. On a cycling line only the exit-IP half is refreshed; the host:port
// half never changes.
function repaintAddr(id) {
  if (id === 'direct') {
    const card = proxyList.querySelector('.proxy-card[data-id="direct"]');
    const addr = card && card.querySelector('.proxy-addr');
    if (addr && state.direct.showIp) paintIp(addr, getConnection('direct'));
    return;
  }
  const c = addrCycles.get(id);
  const p = state.proxies.find(x => x.id === id);
  if (c && p && c.state === 'ip') paintIp(c.el, p);
}

async function refreshIp(id) {
  const p = getConnection(id);
  if (!p || ipFetches.has(id)) return;
  ipFetches.add(id);
  ipFailed.delete(id);
  repaintAddr(id);

  let res = null;
  try {
    res = await browser.runtime.sendMessage(id === 'direct'
      ? { type: 'fetchIp', connectionId: 'direct' }
      : { type: 'fetchIp', proxy: p });
  } catch (err) { /* background unreachable — treated as a failed lookup */ }

  ipFetches.delete(id);
  const now = getConnection(id);
  if (!now) return; // deleted meanwhile
  if (!sameRoute(p, now)) { // edited meanwhile: the answer is about the old address
    if (now.showIp) refreshIp(id);
    return;
  }
  if (res && res.ok) {
    // The background service already persisted the address; mirror it locally.
    Object.assign(id === 'direct' ? state.direct : now, { ip: res.ip, ipFetchedAt: res.fetchedAt });
  } else {
    ipFailed.add(id);
  }
  repaintAddr(id);
}

// --- Persistent-proxy revert countdown ---------------------------------------
// The persistent proxy takes the connection back revertDelayMin minutes after
// the user switches away; the background owns the timer and stores the
// deadline as revertAt. The popup is only a view over it: while a revert is
// pending, the header status line shows "4:32 → Work VPN" and the persistent
// card's pin chip becomes a countdown. One 1s tick drives both and dies with
// the popup.

const persistentProxy = () => state.proxies.find(x => x.persistent) || null;

// The Random connection routes each request through one of the proxies
// flagged `random`, drawn fresh per request by the background — there is no
// sticky pick to mirror. The card is shown exactly while the pool has at
// least one member.
const randomPool = () => state.proxies.filter(p => p.random);

function revertPending() {
  const p = persistentProxy();
  return Boolean(p && state.revertAt && state.selectedId !== p.id);
}

const revertMsLeft = () => Math.max(0, state.revertAt - Date.now());

// "1 minute" / "15 minutes" / "1 hour" — how the idle chip's tooltip
// describes the configured switch-back delay.
function revertDelayLabel() {
  const min = Number(state.revertDelayMin);
  if (!Number.isFinite(min) || min <= 0) return '5 minutes';
  return min % 60 === 0 ? plural(min / 60, 'hour') : plural(min, 'minute');
}

// Under a minute: bare seconds ("42s"); otherwise m:ss ("4:32").
function fmtCountdown(ms) {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return s + 's';
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

// The persistent card's chip: a plain pin while idle, a countdown while a
// revert is pending. Informational only — the tooltip carries the meaning.
function makePersistChip(p) {
  const counting = revertPending();
  const chip = h('span', 'persist-chip' + (counting ? ' counting' : ''));
  chip.appendChild(svgNode(counting ? TIMER_SVG : PIN_SVG));
  if (counting) chip.appendChild(h('span', 'persist-time', fmtCountdown(revertMsLeft())));
  setTip(chip, counting
    ? 'Reverts to this proxy in ' + fmtCountdown(revertMsLeft())
    : 'Persistent proxy\nConnects on startup, and takes the connection back ' +
      revertDelayLabel() + ' after you switch away');
  return chip;
}

// The Random-pool chip marks the proxies Random can pick — same spot and
// footprint as the persistent pin. Informational only, like the pin.
function makeRandomChip() {
  const chip = h('span', 'random-chip');
  chip.appendChild(svgNode(SHUFFLE_SVG));
  setTip(chip, 'In the Random pool\nRandom sends each request through one of these proxies');
  return chip;
}

// Swaps one card's chip in place, so a countdown starting or ending never
// rebuilds the list.
function repaintPersistChip() {
  const p = persistentProxy();
  const card = p && proxyList.querySelector('.proxy-card[data-id="' + p.id + '"]');
  const old = card && card.querySelector('.persist-chip');
  if (old) old.replaceWith(makePersistChip(p));
}

let revertTick = 0;

function startRevertTick() {
  if (!revertTick) revertTick = setInterval(onRevertTick, 1000);
}

function stopRevertTick() {
  clearInterval(revertTick);
  revertTick = 0;
}

function onRevertTick() {
  if (!revertPending()) { stopRevertTick(); renderStatusLine(); return; }
  renderStatusLine();
  const chip = proxyList.querySelector('.persist-chip.counting');
  if (chip) {
    const time = chip.querySelector('.persist-time');
    if (time) time.textContent = fmtCountdown(revertMsLeft());
    setTip(chip, 'Reverts to this proxy in ' + fmtCountdown(revertMsLeft()));
  }
}

// The background owns selection reverts and the revertAt deadline, and both
// can change while the popup is open — the revert fires underneath it, or a
// second window's popup switches — so follow them live.
browser.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.selectedId) {
    state.selectedId = changes.selectedId.newValue || 'direct';
    markSelected(); // re-marks the cards and refreshes the status line
  }
  if (changes.revertAt) {
    state.revertAt = Number.isFinite(changes.revertAt.newValue) ? changes.revertAt.newValue : null;
    repaintPersistChip();
    renderStatusLine();
    if (revertPending()) startRevertTick();
    else stopRevertTick();
  }
});

// --- Rendering --------------------------------------------------------------

// Ids currently on screen. Cards already in this set skip the entry
// animation on the next render, so an edit, a delete or a reorder doesn't
// replay the whole list and read as a rebuild.
let shownIds = new Set();

function renderList() {
  const wasShown = shownIds;
  shownIds = new Set(['direct', 'random', ...state.proxies.map(p => p.id)]);

  stopAddrCycles(); // the old cards' fade timers die with their elements
  proxyList.replaceChildren();
  proxyList.appendChild(makeDirectCard(wasShown));

  // The Random card exists exactly while at least one proxy is flagged for
  // the pool — right under Direct, above the user's own proxies.
  const pool = randomPool();
  if (pool.length) proxyList.appendChild(makeRandomCard(pool, wasShown));

  if (state.proxies.length === 0) {
    const empty = h('div', 'empty');
    empty.appendChild(svgNode(GLOBE_SVG));
    empty.appendChild(h('p', null, 'No proxies yet'));
    empty.appendChild(h('p', 'empty-hint', 'Add your first proxy to route traffic through it.'));
    proxyList.appendChild(empty);
  }

  state.proxies.forEach((p, i) => proxyList.appendChild(makeCard(p, i, wasShown)));

  updateStatus();
  updateScrollLanes();
  equalizeBadgeWidths();
}

// Every type badge gets the width of the widest one currently shown, so the
// HTTP / HTTPS / SOCKS5 / SOCKS4 / DIRECT chips all render at the same size.
function equalizeBadgeWidths() {
  const badges = [...proxyList.querySelectorAll('.type-badge')];
  const max = Math.max(0, ...badges.map(b => b.offsetWidth));
  badges.forEach(b => { b.style.width = max + 'px'; });
}

function makeDirectCard(wasShown) {
  const direct = getConnection('direct');
  const card = h('div', 'proxy-card');
  card.tabIndex = 0;
  card.dataset.id = 'direct';
  if (wasShown.has('direct')) card.style.animation = 'none';
  card.style.setProperty('--pc', direct.color);
  if (state.selectedId === 'direct') card.classList.add('selected');
  card.appendChild(h('div', 'radio'));

  const info = h('div', 'proxy-info');
  info.appendChild(h('div', 'proxy-name', 'Direct Connection'));
  const meta = h('div', 'proxy-meta');
  meta.appendChild(h('span', 'type-badge direct', 'DIRECT'));
  if (direct.showCountry) {
    if (!direct.country && !countryFailed.has('direct')) refreshCountry('direct');
    meta.appendChild(makeFlag(direct));
  }
  if (direct.showIp && !ipFresh(direct) && !ipFailed.has('direct')) refreshIp('direct');
  meta.appendChild(makeDirectAddr(direct));
  info.appendChild(meta);
  card.appendChild(info);

  const actions = h('div', 'card-actions');
  const edit = h('button', 'edit-btn');
  edit.type = 'button';
  setTip(edit, 'Edit direct connection');
  edit.appendChild(svgNode(EDIT_SVG));
  edit.addEventListener('click', e => { e.stopPropagation(); startDirectEdit(); });
  actions.appendChild(edit);
  card.appendChild(actions);

  card.addEventListener('click', () => selectProxy('direct'));
  card.addEventListener('keydown', e => {
    if (e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectProxy('direct'); }
  });
  return card;
}

// The Random card: a fixed entry like Direct Connection, shown only while
// the pool has members. Selecting it routes every request through a pool
// member drawn at random, so there is no pick to show or re-roll — a click
// while active just re-selects. It has no edit/delete actions and is not
// part of drag-to-reorder (no data-index), mirroring the Direct card.
function makeRandomCard(pool, wasShown) {
  const card = h('div', 'proxy-card');
  card.tabIndex = 0;
  card.dataset.id = 'random';
  if (wasShown.has('random')) card.style.animation = 'none';
  card.style.setProperty('--pc', DEFAULT_DIRECT_COLOR);
  if (state.selectedId === 'random') card.classList.add('selected');
  card.appendChild(h('div', 'radio'));

  const info = h('div', 'proxy-info');
  info.appendChild(h('div', 'proxy-name', 'Random'));
  const meta = h('div', 'proxy-meta');
  meta.appendChild(h('span', 'type-badge random', 'RANDOM'));
  meta.appendChild(h('span', 'proxy-addr', randomAddrText(pool)));
  info.appendChild(meta);
  card.appendChild(info);

  card.addEventListener('click', () => selectProxy('random'));
  card.addEventListener('keydown', e => {
    if (e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectProxy('random'); }
  });
  return card;
}

// The card's address line: the pool size and what Random does with it. The
// count leads, so an ellipsis can never eat it.
function randomAddrText(pool) {
  return plural(pool.length, 'proxy') + ' · one per request';
}

function makeCard(p, index, wasShown) {
  const card = h('div', 'proxy-card');
  card.tabIndex = 0;
  card.dataset.id = p.id;
  card.dataset.index = index;
  if (wasShown.has(p.id)) card.style.animation = 'none';
  else card.style.animationDelay = (index * 30) + 'ms';
  card.style.setProperty('--pc', p.color || PALETTE[0]);
  if (p.id === state.selectedId) card.classList.add('selected');
  card.appendChild(h('div', 'radio'));

  const info = h('div', 'proxy-info');
  info.appendChild(h('div', 'proxy-name', p.name));
  const meta = h('div', 'proxy-meta');
  meta.appendChild(h('span', 'type-badge ' + p.type, TYPE_LABELS[p.type] || String(p.type).toUpperCase()));
  if (p.persistent) meta.appendChild(makePersistChip(p));
  if (p.random) meta.appendChild(makeRandomChip());
  if (p.showCountry) {
    if (!p.country && !countryFailed.has(p.id)) refreshCountry(p.id);
    meta.appendChild(makeFlag(p));
  }
  if (p.showIp) {
    if (!ipFresh(p) && !ipFailed.has(p.id)) refreshIp(p.id);
    meta.appendChild(makeCyclingAddr(p));
  } else {
    meta.appendChild(h('span', 'proxy-addr', hostPort(p)));
  }
  info.appendChild(meta);
  card.appendChild(info);

  const actions = h('div', 'card-actions');

  const edit = h('button', 'edit-btn');
  edit.type = 'button';
  setTip(edit, 'Edit proxy');
  edit.appendChild(svgNode(EDIT_SVG));
  edit.addEventListener('click', e => { e.stopPropagation(); startEdit(p.id); });
  actions.appendChild(edit);

  const del = h('button', 'delete-btn');
  del.type = 'button';
  setTip(del, 'Remove proxy');
  del.appendChild(svgNode(TRASH_SVG));
  del.addEventListener('click', e => { e.stopPropagation(); removeProxy(p.id); });
  actions.appendChild(del);

  card.appendChild(actions);

  card.addEventListener('click', () => { if (!suppressClick) selectProxy(p.id); });
  card.addEventListener('pointerdown', e => onCardPointerDown(e, card, index));
  card.addEventListener('keydown', e => {
    if (e.target !== card) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); selectProxy(p.id);
    } else if ((e.ctrlKey || e.altKey) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      moveProxy(index, index + (e.key === 'ArrowDown' ? 1 : -1), { refocus: true });
    }
  });
  return card;
}

// Switching proxies only moves the highlight: the cards stay put and play
// their own transitions (background, border, the radio's pop) instead of
// being thrown away and rebuilt.
function markSelected() {
  proxyList.querySelectorAll('.proxy-card').forEach(card => {
    card.classList.toggle('selected', card.dataset.id === state.selectedId);
  });
  updateStatus();
}

function updateStatus() {
  const p = state.proxies.find(x => x.id === state.selectedId);
  const randomActive = state.selectedId === 'random' && randomPool().length > 0;
  const active = Boolean(p) || randomActive;
  statusDot.classList.toggle('on', active);
  statusText.textContent = active ? 'Active' : 'Direct';
  statusText.classList.toggle('on', active);
  renderStatusLine();
  applyTheme(p ? (p.color || PALETTE[0])
    : randomActive ? DEFAULT_DIRECT_COLOR
    : state.direct.color);
}

// While a revert to the persistent proxy is counting down, the status line
// appends "4:32 → Work VPN". The countdown leads the suffix so an ellipsis
// truncation eats the expendable proxy name, never the time.
function statusLineText() {
  const p = state.proxies.find(x => x.id === state.selectedId);
  let base;
  if (p) {
    base = p.name + ' · ' + hostPort(p);
  } else if (state.selectedId === 'random') {
    base = 'Random · ' + plural(randomPool().length, 'proxy');
  } else {
    base = 'Direct connection';
  }
  if (!revertPending()) return base;
  return base + ' · ' + fmtCountdown(revertMsLeft()) + ' → ' + persistentProxy().name;
}

// The countdown can make the line wider than the header; while one is
// pending, a hover tooltip spells out the full sentence.
function renderStatusLine() {
  statusLine.textContent = statusLineText();
  if (revertPending()) {
    setTip(statusLine, 'Reverts to ' + persistentProxy().name + ' in ' + fmtCountdown(revertMsLeft()));
  } else {
    clearTip(statusLine);
  }
}

// --- Actions ----------------------------------------------------------------

async function selectProxy(id) {
  state.selectedId = id;
  markSelected(); // highlight first, so the click lands without waiting on storage
  await browser.storage.local.set({ selectedId: id });
}

async function removeProxy(id) {
  state.proxies = state.proxies.filter(p => p.id !== id);
  const update = { proxies: state.proxies };
  // The selection goes back to direct when its target disappears — the
  // proxy itself, or the Random pool's last member.
  if (state.selectedId === id ||
      (state.selectedId === 'random' && !randomPool().length)) {
    state.selectedId = 'direct';
    update.selectedId = 'direct';
  }
  renderList();
  await browser.storage.local.set(update);
}

// Moves the proxy at `from` to position `to` and stores the new order. The
// list is redrawn before the write: cards carry their index, and a held-down
// shortcut fires again before storage answers.
async function moveProxy(from, to, opts) {
  if (to === from || to < 0 || to >= state.proxies.length) return;
  const [moved] = state.proxies.splice(from, 1);
  state.proxies.splice(to, 0, moved);
  renderList();
  if (opts && opts.refocus) {
    const el = proxyList.querySelector('.proxy-card[data-index="' + to + '"]');
    if (el) el.focus();
  }
  await browser.storage.local.set({ proxies: state.proxies });
}

// --- Drag to reorder ---------------------------------------------------------
// Proxy cards are reordered by press-hold-drag: once a pointer that went down
// on a card travels a few pixels vertically, the card lifts and follows the
// pointer while the other cards slide out of the way; the new order is stored
// on drop. Geometry measured at lift stays valid for the whole drag because
// layout is frozen — cards only move via transforms. The Direct Connection
// card is not part of the stored list and stays fixed at the top.

const DRAG_THRESHOLD = 6;    // px of vertical travel that turns a press into a drag
const AUTOSCROLL_ZONE = 32;  // px from the list edge where auto-scroll kicks in
const AUTOSCROLL_MAX = 9;    // px per frame at full tilt

let drag = null;             // active drag session; null when idle
let suppressClick = false;   // swallows the click a finished drag fires

function onCardPointerDown(e, card, index) {
  if (drag || e.button !== 0 || state.proxies.length < 2) return;
  if (e.target.closest('.card-actions, .country-flag, .proxy-addr.actionable')) return; // buttons on the card
  drag = {
    card,
    index,
    toIndex: index,
    pointerId: e.pointerId,
    startY: e.clientY,
    lastY: e.clientY,
    startScrollTop: proxyList.scrollTop,
    items: null, // per-card geometry, measured at lift
    slot: 0,     // distance between consecutive card tops
    minDy: 0,
    maxDy: 0,
    active: false,
    raf: 0,
  };
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', onDragEnd);
  window.addEventListener('pointercancel', onDragCancel);
}

function liftCard() {
  const d = drag;
  d.active = true;
  try { d.card.setPointerCapture(d.pointerId); } catch (err) { /* drag still works */ }

  // Content-coordinate box of every proxy card (scroll-independent).
  const listRect = proxyList.getBoundingClientRect();
  d.items = [...proxyList.querySelectorAll('.proxy-card[data-index]')].map(el => {
    const r = el.getBoundingClientRect();
    return { el, top: r.top - listRect.top + proxyList.scrollTop, height: r.height };
  });
  const me = d.items[d.index];
  d.slot = d.items.length > 1 ? d.items[1].top - d.items[0].top : me.height;
  d.minDy = d.items[0].top - me.top;
  d.maxDy = d.items[d.items.length - 1].top - me.top;

  proxyList.classList.add('reordering');
  d.card.classList.add('dragging');
  d.raf = requestAnimationFrame(dragFrame);
}

function onDragMove(e) {
  const d = drag;
  if (!d || e.pointerId !== d.pointerId) return;
  d.lastY = e.clientY;
  if (!d.active) {
    if (Math.abs(e.clientY - d.startY) < DRAG_THRESHOLD) return;
    liftCard();
  }
  updateDrag();
}

function updateDrag() {
  const d = drag;
  const scrolled = proxyList.scrollTop - d.startScrollTop;
  const dy = Math.min(d.maxDy, Math.max(d.minDy, (d.lastY - d.startY) + scrolled));
  d.card.style.transform = 'translateY(' + dy + 'px)';

  const me = d.items[d.index];

  // Landing index = the slot nearest to the card's current position, so
  // cards swap as soon as the drag crosses a slot boundary (half a slot).
  const to = Math.max(0, Math.min(d.items.length - 1,
    Math.round((me.top + dy - d.items[0].top) / d.slot)));
  d.toIndex = to;

  // Cards between the old and new position step one slot toward the hole.
  d.items.forEach((it, i) => {
    if (i === d.index) return;
    let shift = 0;
    if (i > d.index && i <= to) shift = -d.slot;
    else if (i < d.index && i >= to) shift = d.slot;
    it.el.style.transform = shift ? 'translateY(' + shift + 'px)' : '';
  });
}

// Scrolls the list while the pointer sits near its top/bottom edge, so long
// lists can be reordered end to end in a single drag.
function dragFrame() {
  const d = drag;
  if (!d || !d.active) return;
  const rect = proxyList.getBoundingClientRect();
  let v = 0;
  if (d.lastY < rect.top + AUTOSCROLL_ZONE) {
    v = -Math.min(AUTOSCROLL_MAX, Math.ceil((rect.top + AUTOSCROLL_ZONE - d.lastY) / 6));
  } else if (d.lastY > rect.bottom - AUTOSCROLL_ZONE) {
    v = Math.min(AUTOSCROLL_MAX, Math.ceil((d.lastY - (rect.bottom - AUTOSCROLL_ZONE)) / 6));
  }
  if (v) {
    const before = proxyList.scrollTop;
    proxyList.scrollTop = before + v;
    if (proxyList.scrollTop !== before) updateDrag();
  }
  d.raf = requestAnimationFrame(dragFrame);
}

function removeDragListeners() {
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', onDragEnd);
  window.removeEventListener('pointercancel', onDragCancel);
}

function onDragEnd(e) {
  const d = drag;
  if (!d || e.pointerId !== d.pointerId) return;
  removeDragListeners();
  if (!d.active) { drag = null; return; } // plain click — let it through

  cancelAnimationFrame(d.raf);
  suppressClick = true; // a click on the card follows this pointerup

  // Snap into the landing slot, then persist and re-render.
  d.card.classList.add('drop-anim');
  d.card.style.transform = 'translateY(' + ((d.toIndex - d.index) * d.slot) + 'px)';
  setTimeout(() => commitDrag(d), 200);
}

function onDragCancel(e) {
  const d = drag;
  if (!d || e.pointerId !== d.pointerId) return;
  removeDragListeners();
  if (!d.active) { drag = null; return; }

  cancelAnimationFrame(d.raf);
  d.toIndex = d.index; // aborted: snap back to where it came from
  d.card.classList.add('drop-anim');
  d.card.style.transform = '';
  setTimeout(() => commitDrag(d), 200);
}

async function commitDrag(d) {
  proxyList.classList.remove('reordering');
  if (d.toIndex !== d.index) await moveProxy(d.index, d.toIndex);
  else renderList();
  drag = null;
  suppressClick = false;
}

// --- Form -------------------------------------------------------------------

function setType(type) {
  currentType = Object.hasOwn(TYPE_LABELS, type) ? type : 'http';
  typeSeg.querySelectorAll('button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === currentType);
  });
  dnsRow.hidden = !isSocks(currentType);
  updateScrollLanes();
}

function fillSwatches(row, colors, selected, onSelect) {
  row.replaceChildren();
  colors.forEach(color => {
    const sw = h('button', 'swatch' + (color === selected ? ' active' : ''));
    sw.type = 'button';
    sw.style.background = color;
    setTip(sw, color);
    sw.addEventListener('click', () => {
      onSelect(color);
      row.querySelectorAll('.swatch').forEach(x => {
        x.classList.toggle('active', x === sw);
      });
    });
    row.appendChild(sw);
  });
}

function renderSwatches() {
  fillSwatches(colorRow, PALETTE, selectedColor, color => { selectedColor = color; });
}

function renderDirectSwatches() {
  fillSwatches(directColorRow, DIRECT_PALETTE, selectedDirectColor,
    color => { selectedDirectColor = color; });
}

// --- Bypass rules -------------------------------------------------------------
// Per-proxy list of URL patterns that connect directly (grammar in
// bypass.js, shared with the background router). The section header expands
// like the Authentication collapsible. An invalid pattern is tinted but
// saved anyway — it simply never matches anything.

const isBypassOpen = () => bypassFields.classList.contains('open');

function setBypassOpen(open) {
  bypassFields.classList.toggle('open', open);
  bypassChevron.classList.toggle('open', open);
  bypassHeader.setAttribute('aria-expanded', String(open));
  updateScrollLanes();
}

// The rule count shows in the collapsed header, so a configured proxy is
// recognizable without opening the section.
function updateBypassHint() {
  const n = readRuleInputs().length;
  bypassHint.textContent = n
    ? plural(n, 'rule') + ' — matching URLs connect directly'
    : 'Matching URLs connect directly';
}

// While the rule list is empty, an example block stands in for it.
function updateBypassEmpty() {
  bypassEmpty.hidden = bypassRules.children.length > 0;
}

function readRuleInputs() {
  return [...bypassRules.querySelectorAll('input')]
    .map(el => el.value.trim())
    .filter(Boolean);
}

function validateRuleInput(input) {
  const v = input.value.trim();
  input.classList.toggle('invalid', Boolean(v) && !Bypass.compileRule(v));
}

function addRuleRow(value) {
  const row = h('div', 'bypass-rule');

  const input = h('input');
  input.type = 'text';
  input.placeholder = '*.example.com';
  input.spellcheck = false;
  input.value = value || '';
  input.addEventListener('input', () => {
    validateRuleInput(input);
    updateBypassHint();
  });

  const remove = h('button', 'rule-remove');
  remove.type = 'button';
  setTip(remove, 'Remove rule');
  remove.appendChild(svgNode(X_SVG));
  remove.addEventListener('click', () => {
    row.remove();
    updateBypassHint();
    updateBypassEmpty();
    updateScrollLanes();
  });

  row.appendChild(input);
  row.appendChild(remove);
  bypassRules.appendChild(row);
  updateBypassEmpty();
  validateRuleInput(input);
  return input;
}

function resetForm() {
  editingId = null;
  proxyForm.reset();
  formScroll.scrollTop = 0;
  formError.textContent = '';
  resetTestState();
  formTitle.textContent = 'Add Proxy';
  saveBtn.textContent = 'Save';
  saveBtn.className = 'btn-ghost';
  connectBtn.hidden = false;
  cloneBtn.hidden = true;
  setType('http');
  selectedColor = PALETTE[state.proxies.length % PALETTE.length];
  renderSwatches();
  authFields.classList.remove('open');
  fDns.checked = true;
  fShowCountry.checked = false;
  fShowIp.checked = false;
  fRandom.checked = false;
  bypassRules.replaceChildren();
  setBypassOpen(false);
  updateBypassHint();
  updateBypassEmpty();
}

function startEdit(id) {
  const p = state.proxies.find(x => x.id === id);
  if (!p) return;
  editingId = id;

  proxyForm.reset();
  formScroll.scrollTop = 0;
  formError.textContent = '';
  resetTestState();
  formTitle.textContent = 'Edit Proxy';
  saveBtn.textContent = 'Save';
  saveBtn.className = 'btn-primary';
  connectBtn.hidden = true;
  cloneBtn.hidden = false;

  fName.value = p.name;
  setType(p.type);
  selectedColor = p.color || PALETTE[0];
  renderSwatches();
  fHost.value = p.host;
  fPort.value = p.port;
  authToggle.checked = Boolean(p.username);
  authFields.classList.toggle('open', authToggle.checked);
  fUser.value = p.username || '';
  fPass.value = p.password || '';
  // Stored as off for HTTP proxies, where it has no meaning; switching such a
  // profile to SOCKS starts from the default a new SOCKS profile gets.
  fDns.checked = isSocks(p.type) ? Boolean(p.proxyDNS) : true;
  fBypassLan.checked = Boolean(p.bypassLan);
  fPersistent.checked = Boolean(p.persistent);
  fRandom.checked = Boolean(p.random);
  fShowCountry.checked = Boolean(p.showCountry);
  fShowIp.checked = Boolean(p.showIp);

  bypassRules.replaceChildren();
  (Array.isArray(p.bypass) ? p.bypass : []).forEach(rule => addRuleRow(rule));
  setBypassOpen(bypassRules.children.length > 0);
  updateBypassHint();
  updateBypassEmpty();

  showView(formView);
  fName.focus();
}

function startDirectEdit() {
  directForm.reset();
  directFormScroll.scrollTop = 0;
  selectedDirectColor = state.direct.color;
  fDirectShowCountry.checked = state.direct.showCountry;
  fDirectShowIp.checked = state.direct.showIp;
  renderDirectSwatches();
  showView(directFormView);
  const activeSwatch = directColorRow.querySelector('.swatch.active');
  if (activeSwatch) activeSwatch.focus();
  closeTip(); // the view opens with the swatch focused, not with its tooltip up
}

async function onDirectSubmit(e) {
  e.preventDefault();
  state.direct = {
    ...state.direct,
    color: selectedDirectColor,
    showCountry: fDirectShowCountry.checked,
    showIp: fDirectShowIp.checked,
  };
  showView(listView);
  renderList();
  await browser.storage.local.set({ direct: state.direct });
}

// Reduces whatever was pasted into the host field — a URL, user:pass@host,
// host:port — to the host alone. IPv6 addresses are kept whole, without
// brackets, as Firefox's proxy API expects them.
function parseHost(raw) {
  const s = raw.trim()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/^.*@/, '');
  const bracketed = /^\[([^\]]*)\]/.exec(s);
  if (bracketed) return bracketed[1];
  return s.split(':').length > 2 ? s : s.replace(/:.*$/, '');
}

function isValidHost(host) {
  try {
    return Boolean(new URL('http://' + (host.includes(':') ? '[' + host + ']' : host)).hostname);
  } catch (err) {
    return false;
  }
}

// Reads and validates the form. Returns { proxy } or { error }.
// The proxy object has no id; callers attach one as needed.
function readForm() {
  const name = fName.value.trim();
  const host = parseHost(fHost.value);
  const portText = fPort.value.trim();
  const port = /^\d+$/.test(portText) ? Number(portText) : 0;
  const username = fUser.value.trim();

  if (!host) return { error: 'Host is required.' };
  if (!isValidHost(host)) return { error: 'Host is not a valid name or IP address.' };
  if (port < 1 || port > 65535) {
    return { error: 'Port must be a number between 1 and 65535.' };
  }
  if (authToggle.checked && !username) {
    return { error: 'Username is required while Authentication is on.' };
  }

  const proxy = {
    name: name || host,
    type: currentType,
    host,
    port,
    color: selectedColor,
    proxyDNS: isSocks(currentType) && fDns.checked,
    bypassLan: fBypassLan.checked,
    bypass: readRuleInputs(),
    persistent: fPersistent.checked,
    random: fRandom.checked,
    showCountry: fShowCountry.checked,
    showIp: fShowIp.checked,
  };

  if (authToggle.checked) {
    proxy.username = username;
    proxy.password = fPass.value;
  }

  return { proxy };
}

function showError(msg) {
  formError.textContent = msg;
  formError.classList.remove('shake');
  void formError.offsetWidth; // restart animation
  formError.classList.add('shake');
  updateScrollLanes();
}

// Saves the form; `connect` also makes a newly added proxy the active one.
async function saveForm(connect) {
  if (formView.classList.contains('hidden')) return; // second half of a double click

  const { proxy, error } = readForm();
  if (error) return showError(error);

  // Only one proxy may be persistent; enabling it here clears the rest.
  if (proxy.persistent) {
    state.proxies.forEach(p => { if (p.id !== editingId) p.persistent = false; });
  }

  let selectionChanged = false;
  if (editingId) {
    const idx = state.proxies.findIndex(x => x.id === editingId);
    if (idx === -1) return showError('This proxy no longer exists.');
    const old = state.proxies[idx];
    const entry = { ...proxy, id: editingId };
    // The cached exit country and IP belong to the address they were looked
    // up over; a proxy that now points elsewhere starts without them.
    if (sameRoute(old, entry)) {
      ['country', 'ip', 'ipFetchedAt'].forEach(k => { if (k in old) entry[k] = old[k]; });
    }
    state.proxies[idx] = entry;
    countryFailed.delete(editingId); // saving is a fresh start for failed lookups
    ipFailed.delete(editingId);
  } else {
    const entry = { ...proxy, id: uid() };
    state.proxies.push(entry);
    if (connect) {
      state.selectedId = entry.id;
      selectionChanged = true;
    }
  }

  // An edit can drain the Random pool; a Random selection then falls back
  // to direct, the same as deleting the pool's last member does.
  if (state.selectedId === 'random' && !randomPool().length) {
    state.selectedId = 'direct';
    selectionChanged = true;
  }

  const update = { proxies: state.proxies };
  if (selectionChanged) update.selectedId = state.selectedId;
  showView(listView);
  renderList();
  await browser.storage.local.set(update);
}

// Duplicates the proxy being edited as a new entry. The clone never
// inherits the persistent flag — it always starts disabled.
// Stays in the form; the button flashes a checkmark as confirmation.
async function onClone() {
  const { proxy, error } = readForm();
  if (error) return showError(error);
  formError.textContent = '';

  const entry = { ...proxy, id: uid(), name: proxy.name + ' (copy)', persistent: false };
  state.proxies.push(entry);
  renderList();

  cloneBtn.disabled = true;
  cloneBtn.classList.add('cloned');
  cloneBtn.replaceChildren(svgNode(CHECK_SVG));
  setTimeout(() => {
    cloneBtn.disabled = false;
    cloneBtn.classList.remove('cloned');
    cloneBtn.textContent = 'Clone';
  }, 1200);
  await browser.storage.local.set({ proxies: state.proxies });
}

// --- Connection test --------------------------------------------------------

let testRun = 0; // bumped by every test and form reset, so late answers are dropped

async function onTest() {
  const { proxy, error } = readForm();
  if (error) return showError(error);
  formError.textContent = '';

  const run = ++testRun;
  setTestState('testing');
  let res;
  try {
    res = await browser.runtime.sendMessage({ type: 'testProxy', proxy });
  } catch (err) {
    res = { ok: false, error: 'No response from background script' };
  }
  if (run !== testRun) return; // the form has moved on to another proxy
  setTestState(res && res.ok ? 'ok' : 'fail', res);
}

function setTestState(phase, res) {
  testBtn.disabled = phase === 'testing';
  if (phase === 'testing') {
    testBtn.replaceChildren(h('span', 'spinner'), document.createTextNode(' Testing…'));
  } else {
    testBtn.replaceChildren(svgNode(ZAP_SVG), document.createTextNode(' Test Connection'));
  }

  testResult.className = 'test-result' + (phase === 'testing' || phase === 'ok' || phase === 'fail' ? ' ' + phase : '');
  if (phase === 'testing') {
    testResult.textContent = 'Sending test requests through this proxy…';
  } else if (phase === 'ok') {
    testResult.textContent = 'Working — exit IP ' + res.ip + ' · ' + res.ms + ' ms';
  } else if (phase === 'fail') {
    testResult.textContent = 'Failed — ' + ((res && res.error) || 'could not connect');
  } else {
    testResult.textContent = '';
  }
  updateScrollLanes();
}

function resetTestState() {
  testRun++;
  setTestState('idle');
}

// --- Backup & restore ---------------------------------------------------------

function showSettingsMsg(kind, text) {
  settingsMsg.textContent = text;
  settingsMsg.className = 'settings-message ' + kind;
  updateScrollLanes();
}

async function onExport() {
  try {
    const payload = {
      app: 'proxy-manager',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        proxies: state.proxies,
        selectedId: state.selectedId,
        direct: state.direct,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = 'proxy-manager-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    await browser.downloads.download({ url, filename, saveAs: false });
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showSettingsMsg('ok', 'Exported ' + plural(state.proxies.length, 'proxy') + ' to your downloads folder.');
  } catch (err) {
    showSettingsMsg('fail', 'Export failed — ' + ((err && err.message) || 'unknown error'));
  }
}

function onImportFile() {
  const file = importFile.files && importFile.files[0];
  importFile.value = ''; // allow re-importing the same file
  if (file) importBackup(file);
}

async function importBackup(file) {
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch (err) {
    showSettingsMsg('fail', 'Import failed — the file is not valid JSON.');
    return;
  }

  const result = validateBackup(parsed);
  if (result.error) {
    showSettingsMsg('fail', result.error);
    return;
  }

  state.proxies = result.proxies;
  state.selectedId = result.selectedId;
  if (result.direct) state.direct = result.direct;
  countryFailed.clear();
  ipFailed.clear();
  renderList();
  await browser.storage.local.set({
    proxies: state.proxies,
    selectedId: state.selectedId,
    direct: state.direct,
  });

  let msg = 'Imported ' + plural(result.proxies.length, 'proxy') + '.';
  if (result.skipped) msg += ' Skipped ' + result.skipped + ' invalid.';
  showSettingsMsg('ok', msg);
}

// Accepts our own export format ({ data: {...} }) or a bare
// { proxies, selectedId, direct? } object. Returns
// { proxies, selectedId, direct, skipped } or { error }; direct is null when
// the backup carries none, which leaves the current settings alone.
function validateBackup(parsed) {
  const data = parsed && typeof parsed === 'object'
    ? (parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed)
    : null;
  if (!data || !Array.isArray(data.proxies)) {
    return { error: 'Import failed — not a Proxy Manager backup file.' };
  }

  const proxies = [];
  const seenIds = new Set();
  let skipped = 0;

  data.proxies.forEach(raw => {
    const p = sanitizeProxy(raw);
    if (!p) { skipped++; return; }
    if (seenIds.has(p.id)) p.id = uid();
    seenIds.add(p.id);
    p.color = p.color || PALETTE[proxies.length % PALETTE.length];
    proxies.push(p);
  });

  // At most one proxy may be persistent; first one wins.
  let persistentSeen = false;
  proxies.forEach(p => {
    if (p.persistent) {
      if (persistentSeen) p.persistent = false;
      persistentSeen = true;
    }
  });

  const selectedId = typeof data.selectedId === 'string' &&
    (data.selectedId === 'direct' || seenIds.has(data.selectedId) ||
     (data.selectedId === 'random' && proxies.some(p => p.random)))
    ? data.selectedId
    : 'direct';
  const direct = data.direct ? sanitizeDirect(data.direct) : null;

  return { proxies, selectedId, direct, skipped };
}

// Same acceptance as the background's normalizeIp: IPv4 or IPv6 literals only.
const isIpLiteral = s =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(s) || (s.includes(':') && /^[0-9a-fA-F:.]{2,45}$/.test(s));

function sanitizeDirect(raw) {
  const direct = { ...DEFAULT_DIRECT };
  if (!raw || typeof raw !== 'object') return direct;
  if (typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color)) {
    direct.color = raw.color;
  }
  direct.showCountry = Boolean(raw.showCountry);
  const cc = typeof raw.country === 'string' ? raw.country.trim().toUpperCase() : '';
  if (/^[A-Z]{2}$/.test(cc)) direct.country = cc;
  direct.showIp = Boolean(raw.showIp);
  const ip = typeof raw.ip === 'string' ? raw.ip.trim() : '';
  if (isIpLiteral(ip)) {
    direct.ip = ip; // keep the cached address and its age, so imports stay fresh
    if (Number.isFinite(raw.ipFetchedAt) && raw.ipFetchedAt > 0) {
      direct.ipFetchedAt = raw.ipFetchedAt;
    }
  }
  return direct;
}

// Normalizes one raw proxy entry; returns null when mandatory fields are bad.
function sanitizeProxy(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const host = typeof raw.host === 'string' ? parseHost(raw.host) : '';
  const port = Number(raw.port);
  if (!Object.hasOwn(TYPE_LABELS, raw.type) || !host || !isValidHost(host) ||
      !Number.isInteger(port) || port < 1 || port > 65535) return null;

  const p = {
    // 'direct' and 'random' are the built-in connections' own ids
    id: typeof raw.id === 'string' && /^[\w-]+$/.test(raw.id) &&
      raw.id !== 'direct' && raw.id !== 'random' ? raw.id : uid(),
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : host,
    type: raw.type,
    host,
    port,
    color: typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : null,
    // absent (not ours, or hand-written) means the default, not off
    proxyDNS: isSocks(raw.type) && (raw.proxyDNS === undefined || Boolean(raw.proxyDNS)),
    bypassLan: Boolean(raw.bypassLan),
    bypass: Array.isArray(raw.bypass)
      ? raw.bypass.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim())
      : [],
    persistent: Boolean(raw.persistent),
    random: Boolean(raw.random),
    showCountry: Boolean(raw.showCountry),
    showIp: Boolean(raw.showIp),
  };
  const cc = typeof raw.country === 'string' ? raw.country.trim().toUpperCase() : '';
  if (/^[A-Z]{2}$/.test(cc)) p.country = cc; // keep the cached exit country
  const ip = typeof raw.ip === 'string' ? raw.ip.trim() : '';
  if (isIpLiteral(ip)) {
    p.ip = ip; // keep the cached exit address and its age, so imports stay fresh
    if (Number.isFinite(raw.ipFetchedAt) && raw.ipFetchedAt > 0) {
      p.ipFetchedAt = raw.ipFetchedAt;
    }
  }
  if (typeof raw.username === 'string' && raw.username) {
    p.username = raw.username;
    p.password = typeof raw.password === 'string' ? raw.password : '';
  }
  return p;
}
