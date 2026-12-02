// Små hjelpere som brukes av alle sidene.
// Som replaceChildren, men hopper over null/false (ellers vises teksten "null").
function show(el, ...kids) { el.replaceChildren(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); }
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const $ = (sel, root = document) => root.querySelector(sel);
const LETTERS = ['A', 'B', 'C', 'D'];

// Nedtellingslinje som går fra full til tom.
function startTimerBar(el, remainingMs, totalMs) {
  const bar = el.firstElementChild || el.appendChild(document.createElement('div'));
  bar.style.transition = 'none';
  bar.style.transform = `scaleX(${Math.max(0, remainingMs / totalMs)})`;
  void bar.offsetWidth;
  bar.style.transition = `transform ${remainingMs}ms linear`;
  bar.style.transform = 'scaleX(0)';
}

// Kartfliser uten stedsnavn til spillerne, så navnene ikke avslører svaret.
const TILES_NOLABELS = 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png';
const TILES_LABELS = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const TILE_ATTR = '&copy; OpenStreetMap &copy; CARTO';
function makeMap(el, { labels = false, center = [54, 10], zoom = 3 } = {}) {
  const map = L.map(el, { worldCopyJump: true }).setView(center, zoom);
  L.tileLayer(labels ? TILES_LABELS : TILES_NOLABELS, { attribution: TILE_ATTR, subdomains: 'abcd', maxZoom: 18 }).addTo(map);
  return map;
}
function dot(color) {
  return L.divIcon({ className: '', html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
}

// ---------- Lagring i nettleseren (IndexedDB): quizer + bilder/musikk ----------
const DBP = new Promise((res, rej) => {
  const r = indexedDB.open('festquiz', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('quizzes', { keyPath: 'id' }); r.result.createObjectStore('media'); };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
function idb(store, mode, fn) {
  return DBP.then((db) => new Promise((res, rej) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req ? req.result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || new Error('Lagring avbrutt (er disken full?)'));
  }));
}
const rid = (n = 10) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, n);
const Store = {
  list: () => idb('quizzes', 'readonly', (s) => s.getAll()),
  get: (id) => idb('quizzes', 'readonly', (s) => s.get(id)),
  put: (q) => idb('quizzes', 'readwrite', (s) => s.put(q)),
  del: (id) => idb('quizzes', 'readwrite', (s) => s.delete(id)),
  putMedia: async (blob, id = 'm' + rid(12)) => { await idb('media', 'readwrite', (s) => s.put(blob, id)); return id; },
  getMedia: (id) => idb('media', 'readonly', (s) => s.get(id)),
  delMedia: (id) => idb('media', 'readwrite', (s) => s.delete(id)),
  mediaKeys: () => idb('media', 'readonly', (s) => s.getAllKeys()),
};
const _urls = new Map();
async function mediaUrl(id) {
  if (!id) return null;
  if (_urls.has(id)) return _urls.get(id);
  const blob = await Store.getMedia(id);
  if (!blob) return null;
  const u = URL.createObjectURL(blob);
  _urls.set(id, u);
  return u;
}

// ---------- Tilkobling mellom storskjerm og mobiler (WebRTC via PeerJS) ----------
// Standard: PeerJS sin gratis server. For testing kan localStorage 'festquiz-peer' = {"host":"localhost","port":9000,"path":"/","secure":false}.
function peerOptions() {
  try { return JSON.parse(localStorage.getItem('festquiz-peer')) || {}; } catch { return {}; }
}
const PEER_PREFIX = 'festquiz-v1-';
