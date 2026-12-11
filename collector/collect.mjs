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
const MAX_PAGES = Number(process.env.MAX_PAGES || 40);
const SITE_BUDGET_MS = Number(process.env.SITE_BUDGET_S || 240) * 1000;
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
// Runs inside the page: clicks every tab, accordion, FAQ and "show more", then returns the text that was
// hidden (closed tabs, collapsed panels) so prices for weekdays/weekends, packages and FAQs are read too.
const EXPAND = async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const BLOCK = /^(P|DIV|LI|H[1-6]|TR|BR|SECTION|ARTICLE|UL|OL|TD|TH|DT|DD|TABLE|HEADER|FOOTER)$/;
  const txt = el => { let s = ''; for (const n of el.childNodes) { if (n.nodeType === 3) s += n.textContent; else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|NOSCRIPT|SVG)$/.test(n.tagName)) { const b = BLOCK.test(n.tagName); s += (b ? '\n' : '') + txt(n) + (b ? '\n' : ' '); } } return s; };
  document.querySelectorAll('details:not([open])').forEach(d => { d.open = true; });
  const WORD = /^(read more|view more|see more|show more|load more|more|view all|see all|show all|details|more info|learn more|faq|prices?|tickets?|packages?|weekdays?|weekends?|kids?|adults?|toddlers?|members?|annual|monthly|day pass|birthday|parties|offers?|deals?|timings?|opening hours|\+)$/i;
  const NO = /(book|buy|add to|cart|checkout|sign|log ?in|register|subscribe|submit|send|pay|close|accept|reject|cookie|whatsapp|call|chat|enquir|inquir|apply|download|menu|search|language|english|عربي)/i;
  const seen = new Set();
  let clicks = 0;
  const cands = [...document.querySelectorAll('[role=tab],[aria-expanded="false"],[aria-controls],summary,[data-toggle],[data-bs-toggle],.accordion-button,.accordion-header,.accordion-title,.elementor-tab-title,.e-n-tab-title,.faq-question,.tab,.tabs li,button')];
  for (const el of cands) {
    if (clicks >= 45) break;
    if (el.closest('header, nav, footer, form, [role=dialog]')) continue;
    const a = el.closest('a[href]');
    if (a && !/^(#|javascript:)/.test(a.getAttribute('href') || '')) continue;
    const t = (el.innerText || '').trim().replace(/\s+/g, ' ');
    if (!t || t.length > 60 || NO.test(t)) continue;
    const cls = String(el.className || '');
    const toggle = el.matches('[role=tab],[aria-expanded],[aria-controls],summary,[data-toggle],[data-bs-toggle]') || /(accord|tab|toggle|collaps|faq|expand|more)/i.test(cls) || WORD.test(t);
    if (!toggle) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const key = el.tagName + t;
    if (seen.has(key)) continue;
    seen.add(key);
    try { el.click(); clicks++; await sleep(160); } catch {}
  }
  await sleep(400);
  const hidden = [...document.querySelectorAll('[role=tabpanel],.tab-pane,.tab-content > *,.accordion-collapse,.accordion-content,.accordion-body,.elementor-tab-content,.e-n-tabs-content > *,.collapse,[hidden],details,.faq-answer')]
    .filter(e => !e.offsetParent).map(e => txt(e).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim()).filter(Boolean);
  return [...new Set(hidden)].join('\n').slice(0, 60000);
};
let browser = null;
let browserP = null;
function getBrowser() {
  if (!browserP) browserP = (async () => {
    try {
      const { chromium } = await import('playwright');
      // Real Google Chrome first: some sites (Magic Planet, Snow Abu Dhabi) refuse the bundled test browser.
      try { browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-blink-features=AutomationControlled'] }); }
      catch { browser = await chromium.launch({ headless: true, args: ['--disable-blink-features=AutomationControlled'] }); }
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
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  // Sub-pages only need text: skip pictures, video and fonts so they load fast.
  if (opts.light) await page.route('**/*', r => (['image', 'media', 'font'].includes(r.request().resourceType()) ? r.abort() : r.continue()));
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: opts.light ? 30000 : 40000 });
    await page.addStyleTag({ content: '*{animation-duration:0s!important;transition:none!important}' }).catch(() => {});
    await page.waitForTimeout(opts.light ? 1500 : 2500);
    // Scroll down in steps so lazy blocks render.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 900) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } }).catch(() => {});
    await page.waitForTimeout(opts.light ? 300 : 700);
    // Open everything that hides content: tabs, accordions, FAQ, "show more", weekday/weekend price switches.
    // Clicks that would leave the page (links, booking, forms) are skipped.
    const startUrl = page.url();
    let expanded = '';
    try {
      expanded = await page.evaluate(EXPAND);
    } catch { /* a click navigated away; keep what we have */ }
    if (page.url() !== startUrl) { await page.goto(startUrl, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}); expanded = ''; }
    const data = await page.evaluate(() => {
      const q = s => Array.from(document.querySelectorAll(s));
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || '',
        text: document.body ? document.body.innerText : '',
        html: document.documentElement.outerHTML,
        h1: (document.querySelector('h1')?.innerText || '').trim().slice(0, 140),
        headings: q('h1,h2,h3').map(h => h.innerText).filter(Boolean),
        links: q('a[href]').map(a => ({ href: a.href, text: a.innerText })),
        ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
        icon: (document.querySelector('link[rel="apple-touch-icon"]') || document.querySelector('link[rel~="icon"]'))?.href || '',
        logo: (q('header img, img').find(i => /logo/i.test((i.src || '') + ' ' + (i.alt || '') + ' ' + (i.className || '') + ' ' + (i.parentElement?.className || '')))?.currentSrc) || '',
        images: q('img').filter(i => i.naturalWidth >= 500 && i.naturalHeight >= 250 && /^https?:/.test(i.currentSrc || i.src) && !/logo|icon|sprite|pixel/i.test(i.currentSrc || i.src))
          .map(i => ({ src: i.currentSrc || i.src, alt: (i.alt || '').trim().slice(0, 120), w: i.naturalWidth })),
      };
    });
    if (expanded) data.text = (data.text || '') + '\n' + expanded;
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
export function extractPrices(text) {
  const lines = text.split('\n').map(clean).filter(Boolean);
  const out = {};
  let prevLabel = '';
  for (const line of lines) {
    const found = [...line.matchAll(PRICE_RE)].map(m => parseFloat((m[1] || m[2]).replace(',', '.'))).filter(n => n > 0 && n < 20000);
    if (!found.length) {
      if (line.length < 90) prevLabel = line;
      continue;
    }
    let label = clean(line.replace(PRICE_RE, ' ').replace(/^[|•·:\-–\s]+|[|•·:\-–\s]+$/g, ''));
    // "PAY 350", "From 200", "/Per player 30": the name of the thing is on the line above
    const generic = /^(\/?\s*per\b|pay|from|only|now|price|starting|starts|was|save|for|each|total|\/)/i.test(label) || label.replace(/[^\p{L}]/gu, '').length < 4;
    if (generic && prevLabel) label = clean(prevLabel + (label.replace(/[^\p{L}]/gu, '').length ? ' — ' + label.replace(/^\/\s*/, '') : ''));
    else if (generic) label = '';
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

// Lines that carry a date or a date range: "27 Nov – 3 Dec", "until 31 December", "from 1st Dec", "12.12–14.12".
const MON = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\b\\.?';
const DATE_RE = new RegExp([
  `\\b\\d{1,2}(?:st|nd|rd|th)?(?:\\s*(?:-|–|—|to|&|and)\\s*\\d{1,2}(?:st|nd|rd|th)?)?\\s+(?:of\\s+)?${MON}(?:\\s*(?:-|–|—|to)\\s*\\d{1,2}(?:st|nd|rd|th)?\\s+${MON})?(?:,?\\s+20\\d\\d)?`,
  `\\b${MON}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:\\s*(?:-|–|—|to)\\s*(?:${MON}\\s+)?\\d{1,2}(?:st|nd|rd|th)?)?(?:,?\\s+20\\d\\d)?`,
  `\\b\\d{1,2}[./]\\d{1,2}(?:[./]20\\d\\d)?\\s*(?:-|–|—|to)\\s*\\d{1,2}[./]\\d{1,2}(?:[./]20\\d\\d)?`,
].join('|'), 'gi');
const DATE_SKIP = /(©|copyright|all rights|posted on|published|terms|privacy|cookie|opening hours|open daily|\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\s*(-|–|to)\s*(mon|tue|wed|thu|fri|sat|sun))/i;
export function extractDates(text) {
  const out = {};
  let prev = '';
  for (const raw of text.split('\n')) {
    const line = clean(raw);
    if (!line) continue;
    const m = line.length < 260 && !DATE_SKIP.test(line) ? line.match(DATE_RE) : null;
    if (!m) { if (line.length > 6 && line.length < 120) prev = line; continue; }
    const when = clean(m[0]);
    let what = clean(line.replace(DATE_RE, ' ').replace(/^[\s:|•·,\-–]+|[\s:|•·,\-–]+$/g, ''));
    if (what.replace(/[^\p{L}]/gu, '').length < 6) what = prev;
    if (!what || what.length < 6) continue;
    const k = norm(what + ' ' + when);
    if (!out[k]) out[k] = { what: what.slice(0, 160), when };
    if (Object.keys(out).length >= 40) break;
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

const okLabel = l => l && l.length >= 4 && l.length <= 80 && /\p{L}{3}/u.test(l) && !/^(see|view|select|choose|available|store|stores|from|starting|price|prices|total|subtotal|vat|tax|qty|quantity)\b/i.test(l);
const okPriceVal = n => n >= 15 && n <= 5000;
const LOC_RE = /(location|branch|mall|opening|new-park|venue|abu-dhabi|sharjah|ajman|al-ain|ras-al-khaimah|riyadh|jeddah|doha|bahrain|kuwait|muscat)/i;
const LOC_SKIP = /(product|collection|shop|cart|hour|contact|faq|privacy|terms|career|blog|news|tag|category|author)/i;

function diffPages(comp, prev, cur) {
  // Everything ever seen on this site, so content that flickers between runs is not "new" twice.
  const mem = { prices: new Set(prev.seen?.prices || []), offers: new Set(prev.seen?.offers || []), dates: new Set(prev.seen?.dates || []) };
  for (const p of Object.values(prev.pages || {})) if (p.ok) {
    Object.keys(p.prices || {}).forEach(k => mem.prices.add(k));
    Object.keys(p.offers || {}).forEach(k => mem.offers.add(k));
    Object.keys(p.dates || {}).forEach(k => mem.dates.add(k));
  }
  // knownUrls exists only after the first full-site run; before that this run is the baseline.
  const knownUrls = new Set(prev.knownUrls || []);
  const events = [];
  const first = !prev.checkedAt;
  if (!first) for (const [url, page] of Object.entries(cur.pages)) {
    if (!page.ok) continue;
    const where = pageName(page);
    const old = prev.pages?.[url];
    const prices = Object.entries(page.prices || {}).filter(([, v]) => okLabel(v.label) && okPriceVal(v.prices[0]));
    const dates = Object.entries(page.dates || {});
    // A page we have never seen: tell what is on it (prices, dates), not just that it exists.
    if (!old && knownUrls.size && !knownUrls.has(url) && !/error|not found|404/i.test(page.title || '')) {
      const useful = SUBPAGE_RE.test(url) || prices.length || dates.length;
      if (useful) {
        const head = page.h1 || where;
        const det = [prices.slice(0, 3).map(([, v]) => `${v.label} ${fmt(v.prices[0])} AED`).join(', '), dates.slice(0, 2).map(([, d]) => `${d.what}: ${d.when}`).join('; ')].filter(Boolean).join(' · ');
        events.push(ev(comp, 'new_page', 65,
          `${comp.name} published a new page: ${head}${det ? ' — ' + det : ''}`,
          `${comp.name} выложил новую страницу «${head}»${det ? ' — ' + det : ''}`,
          { url, key: url, where, when: dates[0]?.[1].when, items: prices.slice(0, 6).map(([, v]) => v) }));
      }
    }
    // Prices that changed (same item, different number)
    if (old?.ok) {
      const changes = [];
      for (const [k, v] of prices) {
        const o = old.prices?.[k];
        if (o && okPriceVal(o.prices[0]) && o.prices[0] !== v.prices[0] && Math.abs(o.prices[0] - v.prices[0]) / o.prices[0] < 3) changes.push({ label: v.label, from: o.prices[0], to: v.prices[0] });
      }
      if (changes.length) {
        const up = changes.filter(c => c.to > c.from).length;
        const verbEn = up === changes.length ? 'raised' : up === 0 ? 'cut' : 'changed';
        const verbRu = up === changes.length ? 'поднял' : up === 0 ? 'снизил' : 'поменял';
        const c0 = changes[0];
        events.push(ev(comp, 'price_change', 100,
          `${comp.name} ${verbEn} a price: ${c0.label} AED ${fmt(c0.from)} → ${fmt(c0.to)}${changes.length > 1 ? ` and ${changes.length - 1} more` : ''}`,
          `${comp.name} ${verbRu} цену: ${c0.label} ${fmt(c0.from)} → ${fmt(c0.to)} AED${changes.length > 1 ? ` и ещё ${changes.length - 1}` : ''}`,
          { url, key: url + JSON.stringify(changes), changes, where }));
      }
      const added = prices.filter(([k]) => !old.prices?.[k] && !mem.prices.has(k));
      if (added.length && added.length <= 12) {
        const f = added[0][1];
        events.push(ev(comp, 'new_offer', 70,
          `${comp.name} added a price: ${f.label} — AED ${fmt(f.prices[0])}${added.length > 1 ? ` (+${added.length - 1} more)` : ''}`,
          `${comp.name}: новая цена — ${f.label}: ${fmt(f.prices[0])} AED${added.length > 1 ? ` (ещё ${added.length - 1})` : ''}`,
          { url, key: url + added.map(x => x[0]).join(), items: added.map(x => x[1]), where }));
      }
      // Promotions
      const nOff = old.offers ? Object.keys(page.offers || {}).filter(k => !old.offers[k] && !mem.offers.has(k)) : [];
      if (nOff.length && nOff.length <= 8) {
        const o = page.offers[nOff[0]];
        const d = extractDates(o);
        const when = Object.values(d)[0]?.when || dates[0]?.[1].when;
        events.push(ev(comp, 'promo', 80,
          `${comp.name} started a promotion: ${o}`,
          `${comp.name} запустил акцию: ${o}`,
          { url, key: url + 'promo' + nOff.join(), items: nOff.map(k => page.offers[k]), where, when }));
      }
      // Things announced for a date: camps, holiday tickets, shows, festivals.
      const nDates = old.dates ? dates.filter(([k]) => !old.dates[k] && !mem.dates.has(k)) : [];
      if (nDates.length && nDates.length <= 6) {
        for (const [k, d] of nDates.slice(0, 3)) {
          events.push(ev(comp, 'dated', 85,
            `${comp.name}: ${d.what} — ${d.when}`,
            `${comp.name}: ${d.what} — ${d.when}`,
            { url, key: url + k, where, when: d.when }));
        }
      }
    }
  }
  // New locations: new pages whose address says branch / mall / city.
  if (!first && knownUrls.size) {
    const fresh = Object.keys(cur.pages).filter(u => !knownUrls.has(u) && cur.pages[u].ok && LOC_RE.test(pathOf(u)) && !LOC_SKIP.test(pathOf(u)));
    if (fresh.length && fresh.length < 6) {
      const names = fresh.map(u => cur.pages[u].h1 || pageName(cur.pages[u]));
      events.push(ev(comp, 'new_location', 90,
        `${comp.name} may be opening somewhere new: ${names.join(', ')}`,
        `${comp.name}, похоже, открывает новое место: ${names.join(', ')}`,
        { url: fresh[0], key: fresh.join() }));
    }
  }
  for (const p of Object.values(cur.pages)) if (p.ok) {
    Object.keys(p.prices || {}).forEach(k => mem.prices.add(k));
    Object.keys(p.offers || {}).forEach(k => mem.offers.add(k));
    Object.keys(p.dates || {}).forEach(k => mem.dates.add(k));
  }
  const cap = set => [...set].slice(-4000);
  cur.seen = { prices: cap(mem.prices), offers: cap(mem.offers), dates: cap(mem.dates) };
  // One event per text: the same block on five URLs is one change.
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
  // Old noise is dropped: "added a heading", banners, sitemap edits, nonsense prices, shop products as "new places".
  const keepEvent = e => {
    if (['new_content', 'redesign', 'new_banner', 'site_pages', 'site_edit', 'offer_removed'].includes(e.type)) return false;
    const c = all.find(x => x.id === e.competitor);
    if (c?.noPrices && ['price_change', 'new_offer'].includes(e.type)) return false;
    if (e.type === 'price_change') return (e.changes || []).some(x => okLabel(x.label) && okPriceVal(x.from) && okPriceVal(x.to));
    if (e.type === 'new_offer') return (e.items || []).some(x => okLabel(x.label) && (x.prices || []).some(okPriceVal));
    if (e.type === 'new_location') return !/(product|collection|shop|hour|contact|faq)/i.test(e.title?.en || '');
    if (e.type === 'new_page') return !/(product|collection|cart|tag|author)/i.test(e.url || '');
    return true;
  };
  const existing = (await readJson(eventsFile, [])).filter(keepEvent);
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
        const base = home.finalUrl || comp.site;
        const host = new URL(base).host.replace(/^www\./, '');
        const inScope = u => {
          let x; try { x = new URL(u); } catch { return null; }
          if (x.host.replace(/^www\./, '') !== host) return null;
          x.hash = ''; x.search = ''; x.protocol = 'https:';
          const href = x.href.replace(/\/$/, '');
          if (SKIP_RE.test(href) || /\/(wp-json|feed|xmlrpc|wp-admin|wp-content|cdn-cgi)\b/.test(href)) return null;
          if (comp.scope && !comp.scope.some(p => x.pathname.startsWith(p))) return null;
          return href;
        };
        cur.social = extractSocial(home.html);
        cur.owner = extractCopyright(home.text);
        cur.home = base;
        cur.images = (home.images || []).filter((x, i, a) => a.findIndex(y => y.src === x.src) === i).slice(0, 12);
        cur.ogImage = home.ogImage || prev.ogImage || '';
        cur.logo = home.logo || prev.logo || '';
        cur.icon = home.icon || prev.icon || '';
        // The site's own list of pages first, so brand-new pages are always opened.
        cur.sitemap = comp.noCrawl ? null : (await readSitemap(base) || prev.sitemap || null);
        const known = new Set(prev.knownUrls || prev.allPaths || []);
        const prevWatched = new Set(Object.keys(prev.pages || {}));
        const queued = new Map(); // url -> priority (lower = sooner)
        const prio = u => (!known.has(u) && known.size ? 0 : prevWatched.has(u) ? 1 : SUBPAGE_RE.test(u) ? 2 : 3) + Math.min(3, pathOf(u).split('/').length - 2) * 0.1;
        const add = u => { const h = inScope(u); if (h && h !== base.replace(/\/$/, '') && !queued.has(h)) queued.set(h, prio(h)); };
        if (!comp.noCrawl) {
          (home.links || []).forEach(l => add(l.href));
          Object.keys(cur.sitemap || {}).forEach(add);
        }
        for (const extra of comp.pages || []) queued.set(extra.replace(/\/$/, ''), -1);
        const all = new Set([...known, ...queued.keys(), base.replace(/\/$/, '')]);
        const pagesData = new Map([[base.replace(/\/$/, ''), home]]);
        const started = Date.now();
        const take = () => { let best = null; for (const [u, p] of queued) if (!pagesData.has(u) && (best === null || p < queued.get(best))) best = u; if (best) queued.delete(best); return best; };
        await Promise.all(Array.from({ length: 3 }, async () => {
          while (pagesData.size < MAX_PAGES && Date.now() - started < SITE_BUDGET_MS) {
            const u = take();
            if (!u) break;
            pagesData.set(u, null);
            const d = await load(u, { light: true });
            pagesData.set(u, d);
            if (d.ok && !comp.noCrawl) (d.links || []).forEach(l => { const h = inScope(l.href); if (h) { all.add(h); add(l.href); } });
          }
        }));
        for (const [url, d] of pagesData) {
          if (!d) continue;
          // a block / rate-limit page is a failed load, not new content
          if (d.ok && /(access denied|error 10\d\d|you are being rate limited|attention required|just a moment\.\.\.)/i.test((d.title || '') + ' ' + (d.headings || []).slice(0, 3).join(' '))) { d.ok = false; d.error = 'blocked'; }
          cur.pages[url] = d.ok ? {
            ok: true, url, title: clean(d.title), h1: clean(d.h1 || ''), description: clean(d.description),
            prices: comp.noPrices ? {} : extractPrices(d.text || ''), offers: extractOffers(d.text || ''), dates: extractDates(d.text || ''),
            headings: [...new Set((d.headings || []).map(clean))].slice(0, 60),
          } : { ok: false, url, status: d.status, error: d.error || null };
          // keep the last good copy when a page fails, so a hiccup is not a "change"
          if (!d.ok && prev.pages?.[url]?.ok) cur.pages[url] = prev.pages[url];
        }
        // pages watched before but not reached this time: keep the old copy, so nothing "appears" next run
        for (const [u, p] of Object.entries(prev.pages || {})) if (!cur.pages[u] && p.ok && all.has(u)) cur.pages[u] = p;
        cur.allPaths = [...all].sort().slice(0, 3000);
        status.pagesWatched = [...pagesData.values()].filter(d => d && d.ok).length;
        status.pagesKnown = all.size;
        status.sitemapPages = cur.sitemap ? Object.keys(cur.sitemap).length : 0;
        cur.knownUrls = [...new Set([...known, ...Object.keys(cur.pages)])].slice(-5000);
        const evs = diffPages(comp, prev, cur);
        if (prev.checkedAt) fresh.push(...evs);
        // known = only pages actually opened, so a page first seen as a link is still reported once opened
        cur.knownUrls = [...new Set([...known, ...Object.keys(cur.pages)])].slice(-5000);
      } else {
        cur.pages = prev.pages || {};
        cur.allPaths = prev.allPaths || [];
        cur.knownUrls = prev.knownUrls || prev.allPaths || [];
        cur.seen = prev.seen;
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
    for (const p of Object.values(cur.pages)) if (p.ok) for (const v of Object.values(p.prices)) if (okLabel(v.label) && okPriceVal(v.prices[0])) prices.push({ ...v, url: p.url, page: pageName(p) });
    profiles[comp.id] = {
      ...status,
      owner: cur.owner || null,
      social: { ...(cur.social || {}), ...(comp.social || {}) },
      pages: Object.values(cur.pages).map(p => ({ url: p.url, title: p.title || '', ok: p.ok })),
      prices: prices.slice(0, 80),
      offers: [...new Set(Object.values(cur.pages).filter(p => p.ok).flatMap(p => Object.values(p.offers || {})))].slice(0, 20),
      dates: Object.values(Object.fromEntries(Object.values(cur.pages).filter(p => p.ok).flatMap(p => Object.entries(p.dates || {}).map(([k, d]) => [k, { ...d, url: p.url }])))).slice(0, 30),
      pagesKnown: status.pagesKnown || 0,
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
    lastRun: new Date().toISOString(), startedAt: NOW, newEvents: added.length, candidates: disc.candidates.length, discover: { map: disc.mapCount, news: disc.newsCount, newEvents: added.filter(e => e.competitor === '_market').length }, totalEvents: merged.length, durationSec: Math.round((Date.now() - started) / 1000),
    report: Object.fromEntries(Object.entries(report).map(([id, r]) => [id, { ...r, newEvents: added.filter(e => e.competitor === id).length }])),
  });
  await writeJson(path.join(SNAP, '_news_seen.json'), newsSeen);
  console.log(`Done: ${added.length} new events, ${merged.length} total.`);
}

if (!process.env.RADAR_NO_MAIN) main().catch(e => { console.error(e); process.exit(1); });
