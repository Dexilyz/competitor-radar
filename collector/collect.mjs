// Competitor Radar collector.
// Visits every competitor site, pulls prices, headings, linked pages and
// social links, compares with the previous snapshot and writes events.
// Also reads Google News RSS for every brand.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { discover } from './discover.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'site', 'data');
const SNAP = path.join(ROOT, 'snapshots');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const NOW = new Date().toISOString();
const MAX_EVENTS = 1500;
const MAX_SUBPAGES = 10;
const NEWS_FIRST_RUN_DAYS = 60;

const SUBPAGE_RE = /(price|pricing|ticket|book|package|pass|offer|promo|deal|membership|location|branch|park|venue|attraction|ride|zone|birthday|party|news|blog|event|opening|camp|whats-on|what-s-on)/i;
const SKIP_RE = /\.(pdf|jpe?g|png|webp|gif|svg|mp4|zip)(\?|$)|\/(cart|login|account|signin|privacy|terms|cookie|career|jobs|collections|products|product-category|shop)/i;
const SOCIAL_RE = /https?:\/\/(?:www\.)?(instagram\.com|linkedin\.com|facebook\.com|tiktok\.com|youtube\.com|x\.com|twitter\.com)\/[^\s"'<>?#]+/gi;
const PRICE_RE = /(?:AED|Dhs?\.?|Dirhams?|د\.إ)\s?(\d{1,5}(?:[.,]\d{1,2})?)|(\d{1,5}(?:[.,]\d{1,2})?)\s?(?:AED|Dhs?\b|Dirhams?|د\.إ)/gi;

const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', ndash: '-', mdash: '-' };
const clean = s => (s || '').replace(/&(#\d+|[a-z]+);/gi, (m, x) => x[0] === '#' ? String.fromCharCode(+x.slice(1)) : (ENT[x.toLowerCase()] ?? m)).replace(/\s+/g, ' ').trim();
const norm = s => clean(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 90);

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return fallback; }
}
async function writeJson(file, obj) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(obj, null, 1));
}

// ---------- page loading ----------
let browser = null;
let browserP = null;
function getBrowser() {
  if (!browserP) browserP = (async () => {
    try {
      const { chromium } = await import('playwright');
      browser = await chromium.launch({ headless: true });
    } catch (e) {
      console.warn('Playwright unavailable, falling back to plain fetch:', e.message.split('\n')[0]);
      browser = false;
    }
    return browser;
  })();
  return browserP;
}

async function loadWithBrowser(url, opts = {}) {
  const b = await getBrowser();
  if (!b) return null;
  const ctx = await b.newContext({ userAgent: UA, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  // Sub-pages only need text: skip pictures, video and fonts so they load fast.
  if (opts.light) await page.route('**/*', r => (['image', 'media', 'font'].includes(r.request().resourceType()) ? r.abort() : r.continue()));
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: opts.light ? 25000 : 35000 });
    await page.addStyleTag({ content: '*{animation-duration:0s!important;transition:none!important}' }).catch(() => {});
    await page.waitForTimeout(opts.light ? 1200 : 2200);
    // Scroll once so lazy blocks render.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)).catch(() => {});
    await page.waitForTimeout(opts.light ? 300 : 700);
    const data = await page.evaluate(() => {
      const q = s => Array.from(document.querySelectorAll(s));
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || '',
        text: document.body ? document.body.innerText : '',
        html: document.documentElement.outerHTML,
        headings: q('h1,h2,h3').map(h => h.innerText).filter(Boolean),
        links: q('a[href]').map(a => ({ href: a.href, text: a.innerText })),
        ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
        icon: (document.querySelector('link[rel="apple-touch-icon"]') || document.querySelector('link[rel~="icon"]'))?.href || '',
        logo: (q('header img, img').find(i => /logo/i.test((i.src || '') + ' ' + (i.alt || '') + ' ' + (i.className || '') + ' ' + (i.parentElement?.className || '')))?.currentSrc) || '',
        images: q('img').filter(i => i.naturalWidth >= 500 && i.naturalHeight >= 250 && /^https?:/.test(i.currentSrc || i.src) && !/logo|icon|sprite|pixel/i.test(i.currentSrc || i.src))
          .map(i => ({ src: i.currentSrc || i.src, alt: (i.alt || '').trim().slice(0, 120), w: i.naturalWidth })),
      };
    });
    // No picture of a captcha, a block page or a page that has not painted yet.
    const badShot = (data.text || '').trim().length < 150 || /(captcha|verify you are human|are you a robot|access denied|just a moment|checking your browser|attention required)/i.test(data.title + ' ' + (data.text || '').slice(0, 600));
    if (opts.shot && !badShot) {
      await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
      await page.waitForTimeout(600);
      await fs.mkdir(path.dirname(opts.shot), { recursive: true });
      await page.screenshot({ path: opts.shot, type: 'jpeg', quality: 55 }).catch(e => console.warn('  shot failed', e.message));
      data.shotTaken = true;
    }
    return { ok: true, status: resp ? resp.status() : 0, finalUrl: page.url(), ...data };
  } finally {
    await ctx.close();
  }
}

async function loadWithFetch(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
  const html = await r.text();
  const strip = s => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ');
  const body = strip(html);
  const text = body.replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  const headings = [...body.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map(m => clean(m[1].replace(/<[^>]+>/g, ' ')));
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map(m => {
    let href; try { href = new URL(m[1], r.url).href; } catch { href = ''; }
    return { href, text: clean(m[2].replace(/<[^>]+>/g, ' ')) };
  }).filter(l => l.href);
  return {
    ok: r.ok, status: r.status, finalUrl: r.url,
    title: clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]),
    description: (html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i) || [])[1] || '',
    text, html, headings, links,
  };
}

async function load(url, opts) {
  try {
    const r = await loadWithBrowser(url, opts);
    if (r && r.text && r.text.length > 200) return r;
  } catch (e) {
    console.warn('  browser failed', url, e.message.split('\n')[0]);
  }
  try { return await loadWithFetch(url); } catch (e) {
    return { ok: false, status: 0, error: e.message };
  }
}

// ---------- extraction ----------
function extractPrices(text) {
  const lines = text.split('\n').map(clean).filter(Boolean);
  const out = {};
  let prevLabel = '';
  for (const line of lines) {
    const found = [...line.matchAll(PRICE_RE)].map(m => parseFloat((m[1] || m[2]).replace(',', '.'))).filter(n => n > 0 && n < 20000);
    if (!found.length) {
      if (line.length < 90) prevLabel = line;
      continue;
    }
    let label = clean(line.replace(PRICE_RE, ' ').replace(/[|•·:\-–]+$/g, ''));
    if (label.length < 4) label = prevLabel;
    if (!label) continue;
    if (label.length > 110) label = label.slice(0, 110) + '…';
    const key = norm(label);
    if (!key || out[key] || label.length > 80) continue;
    out[key] = { label, prices: [...new Set(found)].slice(0, 4) };
  }
  return out;
}

const OFFER_RE = /(\d{1,2}\s?% off|% discount|buy one get one|bogo|1\s?\+\s?1|free entry|kids go free|special offer|limited time|promo code|flash sale|happy hour|annual pass|season pass|summer pass|unlimited)/i;
function extractOffers(text) {
  const out = {};
  for (const line of text.split('\n').map(clean)) {
    if (line.length < 8 || line.length > 220 || !OFFER_RE.test(line)) continue;
    const k = norm(line);
    if (k && !out[k]) out[k] = line;
    if (Object.keys(out).length >= 25) break;
  }
  return out;
}

function extractSocial(html) {
  const out = {};
  for (const m of (html || '').matchAll(SOCIAL_RE)) {
    const url = m[0].replace(/\/+$/, '');
    const host = m[1].replace('twitter.com', 'x.com');
    const key = host.split('.')[0];
    if (/\/(tr|sharer|share|intent|plugins|dialog)\b/i.test(url)) continue;
    if (key === 'youtube' && /\/(watch|embed)/.test(url)) continue;
    if (!out[key]) out[key] = url;
  }
  return out;
}

function extractCopyright(text) {
  const m = (text || '').match(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]?\s*\d{0,4})?\s*([^\n|]{3,80})/i);
  if (!m) return '';
  const v = clean(m[1]).replace(/all rights reserved\.?/i, '').replace(/\b20\d\d\b/g, '').replace(/^[©\s,.]+|[\s,.]+$/g, '');
  return /(L\.?L\.?C|Inc\b|Ltd|Limited|Group|Holding|Leisure|Club|Company|FZ|Games|Entertainment)/i.test(v) ? v : '';
}

function pickSubpages(home, baseUrl) {
  const host = new URL(baseUrl).host.replace(/^www\./, '');
  const seen = new Set();
  const picked = [];
  for (const l of home.links || []) {
    let u; try { u = new URL(l.href); } catch { continue; }
    if (u.host.replace(/^www\./, '') !== host) continue;
    u.hash = '';
    u.search = '';
    u.protocol = 'https:';
    const href = u.href.replace(/\/$/, '');
    if (seen.has(href) || href === baseUrl.replace(/\/$/, '')) continue;
    seen.add(href);
    if (SKIP_RE.test(href)) continue;
    if (SUBPAGE_RE.test(u.pathname) || SUBPAGE_RE.test(l.text || '')) picked.push({ url: href, text: clean(l.text).slice(0, 80) });
  }
  return { picked: picked.slice(0, MAX_SUBPAGES), allPaths: [...seen].sort() };
}

// ---------- events ----------
function ev(comp, type, importance, en, ru, extra = {}) {
  const id = sha(comp.id + type + en + (extra.key || ''));
  return { id, ts: NOW, competitor: comp.id, name: comp.name, own: !!comp.own, type, importance, title: { en, ru }, ...extra };
}

const fmt = n => (Number.isInteger(n) ? String(n) : n.toFixed(2));
const pageName = p => clean(p.title || '').split(/[|\-–]/)[0].trim() || new URL(p.url).pathname;

function diffPages(comp, prev, cur) {
  // Everything ever seen on this site, so content that flickers between runs is not "new" twice.
  const mem = { prices: new Set(prev.seen?.prices || []), offers: new Set(prev.seen?.offers || []), headings: new Set(prev.seen?.headings || []) };
  for (const p of Object.values(prev.pages || {})) if (p.ok) {
    Object.keys(p.prices || {}).forEach(k => mem.prices.add(k));
    Object.keys(p.offers || {}).forEach(k => mem.offers.add(k));
    (p.headings || []).forEach(h => mem.headings.add(norm(h)));
  }
  const seenTitles = new Set();
  const events = [];
  for (const [url, page] of Object.entries(cur.pages)) {
    const old = prev.pages?.[url];
    if (!page.ok) continue;
    if (!old) {
      const known = new Set((prev.allPaths || []).map(u => u.replace(/^http:/, "https:")));
      const ttl = pageName(page);
      if (known.size && !known.has(url) && !/error|not found|404/i.test(ttl) && !seenTitles.has(ttl)) {
        seenTitles.add(ttl);
        events.push(ev(comp, 'new_page', 60,
          `${comp.name} added a new page: ${pageName(page)}`,
          `${comp.name} добавил новую страницу: ${pageName(page)}`, { url, key: url }));
      }
      continue;
    }
    if (!old.ok) continue;
    // Prices
    const changes = [];
    for (const [k, p] of Object.entries(page.prices)) {
      const o = old.prices[k];
      if (o && o.prices[0] !== p.prices[0]) changes.push({ label: p.label, from: o.prices[0], to: p.prices[0] });
    }
    const added = Object.keys(page.prices).filter(k => !old.prices[k] && !mem.prices.has(k));
    const removed = Object.keys(old.prices).filter(k => !page.prices[k]);
    const where = pageName(page);
    if (changes.length) {
      const up = changes.filter(c => c.to > c.from).length;
      const verbEn = up === changes.length ? 'raised' : up === 0 ? 'cut' : 'changed';
      const verbRu = up === changes.length ? 'поднял' : up === 0 ? 'снизил' : 'поменял';
      const c0 = changes[0];
      events.push(ev(comp, 'price_change', 100,
        `${comp.name} ${verbEn} ticket prices: ${c0.label} AED ${fmt(c0.from)} → ${fmt(c0.to)}${changes.length > 1 ? ` and ${changes.length - 1} more` : ''}`,
        `${comp.name} ${verbRu} цены на билеты: ${c0.label} ${fmt(c0.from)} → ${fmt(c0.to)} AED${changes.length > 1 ? ` и ещё ${changes.length - 1}` : ''}`,
        { url, key: url + JSON.stringify(changes), changes, where }));
    }
    if (added.length && added.length <= 12) {
      const first = page.prices[added[0]];
      events.push(ev(comp, 'new_offer', 70,
        `${comp.name} listed a new price: ${first.label} AED ${fmt(first.prices[0])}${added.length > 1 ? ` (+${added.length - 1} more)` : ''}`,
        `${comp.name}: новая цена — ${first.label} ${fmt(first.prices[0])} AED${added.length > 1 ? ` (ещё ${added.length - 1})` : ''}`,
        { url, key: url + added.join(), items: added.map(k => page.prices[k]), where }));
    }
    if (false && removed.length) { // removals are mostly page hiccups — not reported
      const first = old.prices[removed[0]];
      events.push(ev(comp, 'offer_removed', 40,
        `${comp.name} removed a price: ${first.label}${removed.length > 1 ? ` (+${removed.length - 1} more)` : ''}`,
        `${comp.name} убрал цену: ${first.label}${removed.length > 1 ? ` (ещё ${removed.length - 1})` : ''}`,
        { url, key: url + 'rm' + removed.join(), items: removed.map(k => old.prices[k]), where }));
    }
    // Promotions
    if (old.offers) {
      const nOff = Object.keys(page.offers || {}).filter(k => !old.offers[k] && !mem.offers.has(k));
      if (nOff.length && nOff.length <= 8) {
        const first = page.offers[nOff[0]];
        events.push(ev(comp, 'promo', 75,
          `${comp.name} started a promotion: ${first}`,
          `${comp.name} запустил акцию: ${first}`,
          { url, key: url + 'promo' + nOff.join(), items: nOff.map(k => page.offers[k]), where }));
      }
    }
    // Headings = new attractions, zones, promos
    const oldH = new Set([...old.headings.map(norm), ...mem.headings]);
    const JUNK = /^(access denied|error \d|attention required|just a moment|you are being rate limited|403 forbidden|page not found|leave a reply|related posts?|recent posts?|comments?|share this|categories|tags|search|menu|cart|newsletter|subscribe|follow us|contact us|get in touch|connect with us|get a call back)/i;
    const newH = page.headings.filter(h => h.length > 3 && h.length < 120 && !JUNK.test(h.trim()) && !oldH.has(norm(h)));
    if (newH.length > 15) {
      events.push(ev(comp, 'redesign', 50,
        `${comp.name} redesigned ${where}`,
        `${comp.name} переделал страницу «${where}»`, { url, key: url + 'redesign' + newH.length }));
    } else if (newH.length) {
      events.push(ev(comp, 'new_content', 55,
        `${comp.name} added on ${where}: ${newH.slice(0, 3).join(', ')}`,
        `${comp.name} добавил на «${where}»: ${newH.slice(0, 3).join(', ')}`,
        { url, key: url + newH.join(), items: newH }));
    }
  }
  // New banners / photos on the home page
  if (prev.images?.length && cur.images?.length) {
    const before = new Set(prev.images.map(i => i.src.split('?')[0]));
    const nImg = cur.images.filter(i => !before.has(i.src.split('?')[0]));
    if (nImg.length && nImg.length <= 4) {
      const alt = nImg.find(i => i.alt)?.alt;
      events.push(ev(comp, 'new_banner', 45,
        `${comp.name} put up a new banner${alt ? ': ' + alt : ''}`,
        `${comp.name} повесил новый баннер${alt ? ': ' + alt : ''}`,
        { url: cur.home, key: 'img' + nImg.map(i => i.src).join(), image: nImg[0].src }));
    }
  }
  // New site sections (new park / location pages show up as new links)
  if (prev.allPaths?.length && cur.allPaths?.length) {
    const before = new Set(prev.allPaths);
    const fresh = cur.allPaths.filter(p => !before.has(p) && /(location|branch|park|mall|opening|new|venue|city|abu-dhabi|sharjah|riyadh|jeddah|doha|bahrain|kuwait|muscat)/i.test(p));
    if (fresh.length && fresh.length < 10) {
      events.push(ev(comp, 'new_location', 90,
        `${comp.name} may be opening somewhere new: ${fresh.map(u => new URL(u).pathname).join(', ')}`,
        `${comp.name}, похоже, открывает новое место: ${fresh.map(u => new URL(u).pathname).join(', ')}`,
        { url: fresh[0], key: fresh.join() }));
    }
  }
  for (const p of Object.values(cur.pages)) if (p.ok) {
    Object.keys(p.prices || {}).forEach(k => mem.prices.add(k));
    Object.keys(p.offers || {}).forEach(k => mem.offers.add(k));
    (p.headings || []).forEach(h => mem.headings.add(norm(h)));
  }
  const cap = set => [...set].slice(-3000);
  cur.seen = { prices: cap(mem.prices), offers: cap(mem.offers), headings: cap(mem.headings) };
  // One event per text: the same form on five URLs is one change.
  const uniq = new Set();
  return events.filter(e => !uniq.has(e.title.en) && uniq.add(e.title.en));
}

// ---------- news ----------
function decode(s) {
  return (s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
export async function fetchNews(query, window = '1y') {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query + ' when:' + window)}&hl=en-AE&gl=AE&ceid=AE:en`;
  const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
  const xml = await r.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
    const g = t => decode((m[1].match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1]);
    return { title: clean(g('title')), link: g('link'), date: new Date(g('pubDate')).toISOString(), source: clean(g('source')) };
  }).filter(n => n.title && n.link);
}

const UAE_RE = /(dubai|abu dhabi|uae|emirat|sharjah|ajman|al ain|mall|gulf|khaleej|the national|zawya|arabian|riyadh|saudi|bahrain|qatar|doha|kuwait|oman)/i;
function relevant(comp, n) {
  const hay = (n.title + ' ' + n.source).toLowerCase();
  const names = comp.match || [comp.name];
  const hit = names.some(x => n.title.toLowerCase().includes(x.toLowerCase()));
  if (!hit) return false;
  return comp.distinct ? true : UAE_RE.test(hay);
}

function classifyNews(title) {
  const t = title.toLowerCase();
  if (/(price|ticket|discount|offer|deal|% off|free entry|promo)/.test(t)) return ['news_price', 85];
  if (/(open|launch|debut|new|expan|coming|arrive|unveil)/.test(t)) return ['news_opening', 80];
  return ['news', 60];
}

// ---------- sitemap ----------
// The site's own list of pages: new pages and recently edited pages, cheaply, without opening them.
const SM_SKIP = /(product|image|video|tag|author|category|attachment|wp-sitemap-users|post_tag)/i;
async function fetchText(url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000), redirect: 'follow' });
    if (!r.ok) return '';
    const t = await r.text();
    return /<(urlset|sitemapindex)/i.test(t) ? t : '';
  } catch { return ''; }
}
export async function readSitemap(site) {
  let origin;
  try { origin = new URL(site).origin; } catch { return null; }
  let xml = '';
  let robots = '';
  try { const r = await fetch(origin + '/robots.txt', { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10000) }); if (r.ok) robots = await r.text(); } catch {}
  const listed = [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map(m => m[1]);
  for (const u of [...listed, origin + '/sitemap.xml', origin + '/sitemap_index.xml', origin + '/wp-sitemap.xml']) { xml = await fetchText(u); if (xml) break; }
  if (!xml) return null;
  const out = {};
  const addUrls = x => { for (const m of x.matchAll(/<url>([\s\S]*?)<\/url>/g)) { const loc = (m[1].match(/<loc>\s*([^<\s]+)/) || [])[1]; if (!loc) continue; out[decode(loc)] = (m[1].match(/<lastmod>\s*([^<\s]+)/) || [])[1] || ''; } };
  if (/<sitemapindex/i.test(xml)) {
    const kids = [...xml.matchAll(/<loc>\s*([^<\s]+)/g)].map(m => decode(m[1])).filter(u => !SM_SKIP.test(u)).slice(0, 6);
    for (const k of kids) addUrls(await fetchText(k));
  } else addUrls(xml);
  const keys = Object.keys(out);
  if (!keys.length) return null;
  return Object.fromEntries(keys.slice(0, 2500).map(k => [k, out[k]]));
}
const pathOf = u => { try { return decodeURIComponent(new URL(u).pathname).replace(/\/$/, '') || '/'; } catch { return u; } };
const niceSlug = u => pathOf(u).split('/').filter(Boolean).pop()?.replace(/[-_]+/g, ' ').replace(/\.\w+$/, '') || '/';
function diffSitemap(comp, prev, cur) {
  const out = [];
  if (!prev || !cur) return out;
  const added = Object.keys(cur).filter(u => !(u in prev) && !SKIP_RE.test(u));
  if (added.length && added.length <= 60) {
    const names = added.slice(0, 6).map(niceSlug);
    out.push(ev(comp, 'site_pages', 55 + Math.min(15, added.length * 2),
      `${added.length} new page${added.length > 1 ? 's' : ''} on ${comp.name}'s site: ${names.join(', ')}`,
      `На сайте ${comp.name} ${added.length} нов. страниц: ${names.join(', ')}`,
      { url: added[0], key: added.slice(0, 6).join('|'), pages: added.slice(0, 12) }));
  }
  const edited = Object.keys(cur).filter(u => u in prev && cur[u] && prev[u] && cur[u] !== prev[u] && SUBPAGE_RE.test(u) && !SKIP_RE.test(u));
  if (edited.length && edited.length <= 40) {
    const names = edited.slice(0, 6).map(niceSlug);
    out.push(ev(comp, 'site_edit', 45,
      `${comp.name} edited ${edited.length} page${edited.length > 1 ? 's' : ''}: ${names.join(', ')}`,
      `${comp.name} обновил ${edited.length} стр.: ${names.join(', ')}`,
      { url: edited[0], key: edited.map(u => u + cur[u]).slice(0, 6).join('|'), pages: edited.slice(0, 12) }));
  }
  return out;
}

// ---------- main ----------
async function main() {
  const cfg = await readJson(path.join(ROOT, 'config', 'competitors.json'), null);
  const all = [...cfg.competitors, ...cfg.own];
  const eventsFile = path.join(DATA, 'events.json');
  const existing = await readJson(eventsFile, []);
  const known = new Set(existing.map(e => e.id));
  const newsSeen = await readJson(path.join(SNAP, '_news_seen.json'), {});
  const firstNews = Object.keys(newsSeen).length === 0;
  const profiles = {};
  const fresh = [];
  const only = process.argv[2];
  const report = {};
  const started = Date.now();

  const queue = all.filter(c => !only || c.id === only);
  async function work(comp) {
    const log = [];
    console.log('>', comp.name);
    const t0 = Date.now();
    const snapFile = path.join(SNAP, comp.id + '.json');
    const prev = await readJson(snapFile, {});
    const cur = { checkedAt: NOW, pages: {}, social: {}, allPaths: [] };
    const status = { checkedAt: NOW, site: comp.site || null, reachable: null, pagesWatched: 0 };

    const shotFile = path.join(ROOT, 'site', 'shots', comp.id + '.jpg');
    let shotAge = Infinity;
    try { shotAge = Date.now() - (await fs.stat(shotFile)).mtimeMs; } catch {}
    if (comp.site) {
      const home = await load(comp.site, { shot: shotAge > 20 * 3600e3 ? shotFile : null });
      status.reachable = !!home.ok;
      if (home.ok) {
        const sub = pickSubpages(home, home.finalUrl || comp.site);
        const allPaths = sub.allPaths;
        // shops with a kids zone: watch only the pages we list, not the whole catalogue
        const picked = comp.noCrawl ? [] : sub.picked;
        cur.allPaths = allPaths;
        cur.social = extractSocial(home.html);
        cur.owner = extractCopyright(home.text);
        cur.home = home.finalUrl || comp.site;
        cur.images = (home.images || []).filter((x, i, a) => a.findIndex(y => y.src === x.src) === i).slice(0, 12);
        cur.ogImage = home.ogImage || prev.ogImage || '';
        cur.logo = home.logo || prev.logo || '';
        cur.icon = home.icon || prev.icon || '';
        const targets = [{ url: home.finalUrl || comp.site, data: home }, ...picked.map(p => ({ url: p.url }))];
        for (const extra of comp.pages || []) if (!targets.find(t => t.url.replace(/\/$/, '') === extra.replace(/\/$/, ''))) targets.push({ url: extra });
        // Sub-pages three at a time.
        const loaded = new Map();
        const rest = targets.filter(t => !t.data);
        await Promise.all(Array.from({ length: 3 }, async () => {
          while (rest.length) { const t = rest.shift(); loaded.set(t.url, await load(t.url, { light: true })); }
        }));
        for (const t of targets) {
          const d = t.data || loaded.get(t.url);
          // a block / rate-limit page is a failed load, not new content
          if (d.ok && /(access denied|error 10\d\d|you are being rate limited|attention required|just a moment\.\.\.)/i.test((d.title || '') + ' ' + (d.headings || []).slice(0, 3).join(' '))) { d.ok = false; d.error = 'blocked'; }
          cur.pages[t.url] = d.ok ? {
            ok: true, url: t.url, title: clean(d.title), description: clean(d.description),
            prices: extractPrices(d.text || ''), offers: extractOffers(d.text || ''), headings: [...new Set((d.headings || []).map(clean))].slice(0, 120),
          } : { ok: false, url: t.url, status: d.status, error: d.error || null };
          // keep the last good copy when a page fails, so a hiccup is not a "change"
          if (!d.ok && prev.pages?.[t.url]?.ok) cur.pages[t.url] = prev.pages[t.url];
        }
        status.pagesWatched = Object.keys(cur.pages).length;
        cur.sitemap = comp.noCrawl ? null : (await readSitemap(home.finalUrl || comp.site) || prev.sitemap || null);
        if (prev.sitemap) fresh.push(...diffSitemap(comp, prev.sitemap, cur.sitemap));
        status.sitemapPages = cur.sitemap ? Object.keys(cur.sitemap).length : 0;
        if (prev.checkedAt) fresh.push(...diffPages(comp, prev, cur));
        else diffPages(comp, {}, cur);
      } else {
        cur.pages = prev.pages || {};
        cur.allPaths = prev.allPaths || [];
        cur.social = prev.social || {};
        for (const k of ['images', 'ogImage', 'logo', 'icon', 'home', 'sitemap']) cur[k] = prev[k];
      }
    }

    // News
    if (comp.news) {
      try {
        const items = await fetchNews(comp.news);
        for (const n of items) {
          const id = sha(n.link);
          if (newsSeen[id]) continue;
          if (!relevant(comp, n)) continue;
          newsSeen[id] = NOW;
          const [type, imp] = classifyNews(n.title);
          const e = ev(comp, type, imp, n.title, n.title, { url: n.link, key: n.link, source: n.source });
          e.ts = n.date;
          e.lang = 'en';
          fresh.push(e);
        }
        status.news = items.length;
      } catch (e) {
        console.warn('  news failed', e.message);
      }
    }

    await writeJson(snapFile, cur);
    const prices = [];
    for (const p of Object.values(cur.pages)) if (p.ok) for (const v of Object.values(p.prices)) prices.push({ ...v, url: p.url, page: pageName(p) });
    profiles[comp.id] = {
      ...status,
      owner: cur.owner || null,
      social: { ...(cur.social || {}), ...(comp.social || {}) },
      pages: Object.values(cur.pages).map(p => ({ url: p.url, title: p.title || '', ok: p.ok })),
      prices: prices.slice(0, 80),
      offers: [...new Set(Object.values(cur.pages).filter(p => p.ok).flatMap(p => Object.values(p.offers || {})))].slice(0, 20),
      headings: [...new Set(Object.values(cur.pages).filter(p => p.ok).flatMap(p => p.headings || []))].filter(h => h.length > 3 && h.length < 80).slice(0, 40),
      images: (cur.images || []).slice(0, 8),
      ogImage: cur.ogImage || null,
      logo: cur.logo || null,
      icon: cur.icon || null,
      shot: (await fs.stat(shotFile).catch(() => null)) ? `shots/${comp.id}.jpg` : null,
      shotAt: (await fs.stat(shotFile).catch(() => null))?.mtime?.toISOString() || null,
    };
    report[comp.id] = {
      ms: Date.now() - t0, site: !!comp.site, reachable: status.reachable, pages: status.pagesWatched,
      prices: prices.length, offers: profiles[comp.id].offers.length, news: status.news || 0, sitemap: status.sitemapPages || 0,
      shot: !!(cur.home && shotAge > 20 * 3600e3),
    };
    console.log('  done', comp.name, status.pagesWatched, 'pages');
  }
  const workers = Array.from({ length: Number(process.env.WORKERS || 6) }, async () => { while (queue.length) await work(queue.shift()); });
  await Promise.all(workers);

  if (browser) await browser.close();

  // New competitors: map + market and mall news
  const discFile = path.join(SNAP, '_discover.json');
  const disc = await discover({ all, prev: await readJson(discFile, {}), now: NOW, ev, fetchNews, newsSeen, sha });
  fresh.push(...disc.fresh);
  await writeJson(discFile, disc.state);
  await writeJson(path.join(DATA, 'candidates.json'), disc.candidates);
  console.log(`Discover: ${disc.mapCount} map places, ${disc.candidates.length} untracked, ${disc.newsCount} news, ${disc.fresh.length} new`);

  const added = fresh.filter(e => !known.has(e.id));
  const merged = [...added, ...existing].sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, MAX_EVENTS);
  const oldProfiles = await readJson(path.join(DATA, 'profiles.json'), {});
  await writeJson(eventsFile, merged);
  await writeJson(path.join(DATA, 'profiles.json'), { ...oldProfiles, ...profiles });
  await writeJson(path.join(DATA, 'competitors.json'), cfg);
  await writeJson(path.join(DATA, 'meta.json'), {
    lastRun: NOW, newEvents: added.length, candidates: disc.candidates.length, discover: { map: disc.mapCount, news: disc.newsCount, newEvents: added.filter(e => e.competitor === '_market').length }, totalEvents: merged.length, durationSec: Math.round((Date.now() - started) / 1000),
    report: Object.fromEntries(Object.entries(report).map(([id, r]) => [id, { ...r, newEvents: added.filter(e => e.competitor === id).length }])),
  });
  await writeJson(path.join(SNAP, '_news_seen.json'), newsSeen);
  console.log(`Done: ${added.length} new events, ${merged.length} total.`);
}

if (!process.env.RADAR_NO_MAIN) main().catch(e => { console.error(e); process.exit(1); });
