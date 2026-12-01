// Finding competitors we do not track yet:
//  1) OpenStreetMap: every named play / trampoline / arcade / theme / water park in the UAE and Bahrain.
//     Anything that is not one of ours or a tracked competitor is a "candidate"; a candidate that
//     appears on the map after the first run becomes a "new venue" event.
//  2) Google News: market-wide searches (new play areas, trampoline parks, edutainment) and news
//     about the malls where our parks stand (new tenants next door).

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const BOX = '(22.6,50.3,26.4,56.4)';
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];

const KIND = {
  indoor_play: ['Indoor play', 'Детская игровая'], trampoline_park: ['Trampoline park', 'Батутный парк'],
  amusement_arcade: ['Arcade / game zone', 'Игровые автоматы'], water_park: ['Water park', 'Аквапарк'],
  escape_game: ['Escape room', 'Квест-комната'], theme_park: ['Theme park', 'Парк развлечений'],
  playground: ['Indoor playground', 'Крытая площадка'], kids_area: ['Kids area', 'Детская зона'],
};

const MALLS = ['Dubai Festival City Mall', 'Yas Mall', 'Dalma Mall', 'The Avenues Bahrain', 'Ibn Battuta Mall'];
const MARKET_Q = [
  '"soft play" OR "indoor playground" OR "play area" Dubai OR "Abu Dhabi"',
  '"trampoline park" OR "kids entertainment" OR "edutainment" UAE',
  '"family entertainment centre" OR "family entertainment center" UAE OR Dubai OR "Abu Dhabi"',
  '"kids" "play" Bahrain mall',
  '"theme park" OR "adventure park" kids Dubai OR "Abu Dhabi" new',
];
const KID_RE = /(kid|child|famil|play|trampolin|edutain|entertainment|theme park|water ?park|arcade|adventure|jump|bounce|toddler|little ones)/i;
const PLACE_RE = /(dubai|abu dhabi|uae|emirat|sharjah|ajman|al ain|ras al khaimah|bahrain|manama|yas|saadiyat)/i;
const NOISE_RE = /(brunch|restaurant|dining|recipe|itinerary|travel guide|hotel|long weekend|things to do|days out|where to celebrate)/i;
const MALL_NEWS_RE = /(open|new|launch|debut|arriv|unveil|add|welcome|brand|store|entertainment|kid|famil|play|attraction|expan)/i;

const norm = s => (s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9؀-ۿ]+/g, ' ').trim();
const country = (lat, lon) => (lon < 50.9 && lat > 25.6 ? 'Bahrain' : lon >= 51.55 || lat < 24.4 ? 'UAE' : null);

async function overpass() {
  const q = `[out:json][timeout:90];
(nwr["leisure"~"^(indoor_play|trampoline_park|amusement_arcade|water_park|escape_game)$"]["name"]${BOX};
 nwr["tourism"="theme_park"]["name"]${BOX};
 nwr["leisure"="playground"]["indoor"="yes"]["name"]${BOX};
 nwr["amenity"="kids_area"]["name"]${BOX};);
out center tags;`;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'radar-parks-bot' }, signal: AbortSignal.timeout(100000) });
      if (!r.ok) { console.warn("  overpass", url, r.status); continue; }
      const j = await r.json();
      if (j.elements?.length) return j.elements;
    } catch (err) { console.warn("  overpass failed", url, err.message); }
  }
  return null;
}

export async function discover({ all, prev, now, ev, fetchNews, newsSeen, sha }) {
  const fresh = [];
  const known = all.flatMap(c => [c.name, ...(c.match || [])]).map(norm).filter(x => x.length > 3);
  const isKnown = name => { const n = norm(name); return known.some(k => n.includes(k) || (n.length > 4 && k.includes(n))); };
  const mkt = { id: '_market', name: 'Market', own: false };

  // 1) map
  const seen = prev.seen || {};
  const firstMap = !Object.keys(seen).length;
  const els = await overpass();
  let candidates = prev.candidates || [];
  if (els) {
    candidates = [];
    for (const e of els) {
      const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
      const cc = lat != null && country(lat, lon);
      if (!cc) continue;
      const tg = e.tags || {};
      const name = tg['name:en'] || tg.name;
      const kind = tg.leisure === 'playground' ? 'playground' : tg.leisure || tg.tourism || tg.amenity;
      if (!name || !KIND[kind]) continue;
      const key = e.type + '/' + e.id;
      const isNew = !firstMap && !seen[key];
      seen[key] = seen[key] || now;
      if (isKnown(name) || isKnown(tg.name || '')) continue;
      const c = {
        key, name, nameLocal: tg.name !== name ? tg.name : undefined, kind, country: cc,
        city: tg['addr:city'] || '', mall: tg['addr:place'] || tg['addr:housename'] || '',
        website: tg.website || tg['contact:website'] || '', lat, lon, firstSeen: seen[key],
        map: `https://www.openstreetmap.org/${e.type}/${e.id}`,
      };
      candidates.push(c);
      if (isNew) {
        const [en, ru] = KIND[kind];
        fresh.push(ev(mkt, 'new_venue', 78, `New on the map: ${name} (${en}, ${cc})`, `Новое место на карте: ${name} (${ru}, ${cc === 'UAE' ? 'ОАЭ' : 'Бахрейн'})`, { url: c.website || c.map, key, where: c.city || cc }));
      }
    }
    // Rides inside big parks (Legoland, Motiongate...) are tagged as separate places; drop them,
    // and drop nameless generic labels.
    const parks = candidates.filter(c => c.kind === 'theme_park' || c.kind === 'water_park');
    const near = (a, b) => Math.abs(a.lat - b.lat) < 0.006 && Math.abs(a.lon - b.lon) < 0.006;
    const GENERIC = /^(arcade|arcades|trampoline|kids? ?zone|kids? area|entertainment zone|play ?area|playground|game ?zone|games|amusement|rides?)$/i;
    const byName = new Set();
    candidates = candidates.filter(c => {
      if (GENERIC.test(c.name.trim())) return false;
      if (!c.website && c.kind !== 'theme_park' && c.kind !== 'water_park' && parks.some(p => p !== c && near(p, c))) return false;
      const k = norm(c.name);
      if (byName.has(k)) return false;
      byName.add(k);
      return true;
    });
    const keep = new Set(candidates.map(c => c.key));
    for (let i = fresh.length - 1; i >= 0; i--) if (fresh[i].type === 'new_venue' && !keep.has(fresh[i].key)) fresh.splice(i, 1);
    const ORDER = ['indoor_play', 'playground', 'kids_area', 'trampoline_park', 'amusement_arcade', 'escape_game', 'theme_park', 'water_park'];
    candidates.sort((a, b) => b.firstSeen.localeCompare(a.firstSeen) || ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.name.localeCompare(b.name));
  }

  // 2) news
  const titles = new Set();
  const take = async (q, filter, type, imp) => {
    try {
      const items = await fetchNews(q, '60d');
      for (const n of items) {
        const id = sha(n.link);
        const tk = norm(n.title.replace(/ - [^-]+$/, ''));
        if (newsSeen[id] || titles.has(tk) || !filter(n)) continue;
        titles.add(tk);
        newsSeen[id] = now;
        const e = ev(mkt, type, imp, n.title, n.title, { url: n.link, key: n.link, source: n.source });
        e.ts = n.date; e.lang = 'en';
        fresh.push(e);
      }
      return items.length;
    } catch (err) { console.warn("  market news failed", q, err.message); return 0; }
  };
  let newsCount = 0;
  for (const q of MARKET_Q) newsCount += await take(q, n => KID_RE.test(n.title) && PLACE_RE.test(n.title + ' ' + n.source) && !isKnownTitle(n.title) && !NOISE_RE.test(n.title), 'market', 72);
  for (const m of MALLS) newsCount += await take(`"${m}"`, n => n.title.toLowerCase().includes(m.toLowerCase().replace(/^the /, '')) && MALL_NEWS_RE.test(n.title), 'mall_news', 70);

  function isKnownTitle(t) { const n = norm(t); return known.some(k => k.length > 5 && n.includes(k)); }

  return { fresh, state: { seen, candidates, newsDone: true, checkedAt: now }, candidates, mapCount: els ? els.length : null, newsCount };
}
