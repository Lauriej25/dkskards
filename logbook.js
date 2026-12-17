// Collector Town return features: the Collector's logbook and "what's new since your last visit".
// Everything lives in this browser's localStorage under one key. No account, no server, nothing to buy.
// Plan and reasoning: COLLECTOR_TOWN_RETURN_PLAN.md
import { forSale, change, fmtDate } from './config.js';

const KEY = 'dksKardsTown';
const NEWS_KEY = 'dksKardsTownNews'; // sessionStorage: this visit's news, so a refresh doesn't clear it
const HOUR = 36e5;
export const MOVER_PCT = 5;

// Each stamp is a buying skill, not a visit. Fixed set of eight.
export const STAMPS = [
  { id: 'walk', title: 'Walk the town', why: 'You know where everything is.', href: 'collector-town.html' },
  { id: 'back', title: 'Read a back label', why: 'The back of a slab shows the cert, population and recent sales.', href: 'shop.html' },
  { id: 'cert', title: 'Check a cert', why: 'Always match the cert number to the grader’s own record before you buy.', href: 'index.html#verify' },
  { id: 'ladder', title: 'Compare grades', why: 'The same card can be worth several times more one grade up.', href: 'index.html#ladderTitle' },
  { id: 'report', title: 'Read the sample report', why: 'See how a Card Hunt call is made before you ask for one.', href: 'index.html#reportTable' },
  { id: 'market', title: 'Read the Market board', why: 'Medians and 30-day moves tell you whether a price is fair.', href: 'market.html' },
  { id: 'brief', title: 'Set up a Card Hunt brief', why: 'Budget, card and hold time are what a good hunt starts from.', href: 'index.html#hunt' },
  { id: 'club', title: 'Visit the Collector Club', why: 'Membership, audits and how to reach DKsKards.', href: 'collector-town.html' }
];

export function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
function write(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: features just stay off */ }
}
const blank = () => ({ stamps: {}, seen: null, lastVisit: null, hunt: null });

// Record a stamp. Returns the stamp if it is new. Outside the town, stamps only count
// once someone has opened the town (so regular visitors never see a logbook they didn't start).
export function stamp(id, { start = false } = {}) {
  const s = read() || (start ? blank() : null);
  const def = STAMPS.find(x => x.id === id);
  if (!s || !def || s.stamps[id]) return null;
  s.stamps[id] = new Date().toISOString();
  write(s);
  if (!start) toast(def, Object.keys(s.stamps).length);
  return def;
}
export const stampCount = () => Object.keys(read()?.stamps || {}).length;

export function recordHunt(target) {
  const s = read();
  if (!s) return;
  s.hunt = { target: String(target).slice(0, 80), sentAt: new Date().toISOString() };
  write(s);
}

// What the town shows as lit: compares the published catalogue with what this browser saw last time.
function snapshot(cfg) {
  return {
    listings: forSale(cfg).filter(l => !l.sample).map(l => l.id),
    movers: (cfg.inventory || []).filter(i => Math.abs(change(i, 30) ?? 0) >= MOVER_PCT).map(i => i.id),
    drops: (cfg.drops || []).filter(d => Date.parse(d.date) > Date.now()).map(d => d.date + '|' + d.title)
  };
}

// Call once per page load of the town. Returns { first, news } where news is keyed by building.
export function visit(cfg) {
  let cached = null;
  try { cached = JSON.parse(sessionStorage.getItem(NEWS_KEY)); } catch { /* ignore */ }
  const s = read() || blank();
  if (cached) return { first: false, news: cached, state: s };

  const now = snapshot(cfg), before = s.seen, news = {};
  const first = !before;
  if (before) {
    const fresh = (a, b) => a.filter(x => !(b || []).includes(x));
    const listings = forSale(cfg).filter(l => fresh(now.listings, before.listings).includes(l.id));
    if (listings.length) news.buy = { count: listings.length, text: `${listings.length} new in the cases`, items: listings.map(l => l.title) };
    const movers = (cfg.inventory || []).filter(i => fresh(now.movers, before.movers).includes(i.id));
    if (movers.length) news.sell = { count: movers.length, text: `${movers.length} card${movers.length > 1 ? 's' : ''} moved ${MOVER_PCT}% or more`, items: movers.map(i => i.name) };
    const drops = (cfg.drops || []).filter(d => fresh(now.drops, before.drops).includes(d.date + '|' + d.title));
    if (drops.length) news.enquire = { count: drops.length, text: `New drop: ${drops[0].title}, ${fmtDate(drops[0].date, { day: 'numeric', month: 'short' })}`, items: drops.map(d => d.title) };
  }
  // The Lodge lights up once a sent brief's report is due (48 hours), until it's been seen.
  if (s.hunt && !s.hunt.seenDue && Date.now() - Date.parse(s.hunt.sentAt) >= 48 * HOUR) {
    news.trade = { count: 1, text: 'Your Card Hunt report is due', items: [s.hunt.target], hunt: true };
  }
  s.seen = now;
  s.lastVisit = new Date().toISOString();
  write(s);
  try { sessionStorage.setItem(NEWS_KEY, JSON.stringify(news)); } catch { /* ignore */ }
  return { first, news, state: s };
}

// Seeing a building's news turns its windows off for the rest of this visit.
export function clearNews(key) {
  try {
    const n = JSON.parse(sessionStorage.getItem(NEWS_KEY)) || {};
    delete n[key];
    sessionStorage.setItem(NEWS_KEY, JSON.stringify(n));
  } catch { /* ignore */ }
  if (key === 'trade') {
    const s = read();
    if (s?.hunt) { s.hunt.seenDue = true; write(s); }
  }
}

// A quiet note when a stamp is earned on a regular page.
function toast(def, n) {
  const t = document.createElement('div');
  t.className = 'logbook-toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `<b></b><span></span>`;
  t.querySelector('b').textContent = `Logbook stamp ${n} of ${STAMPS.length}: ${def.title}`;
  t.querySelector('span').textContent = def.why;
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('on'));
  setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, 4200);
}
