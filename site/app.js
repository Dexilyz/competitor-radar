(() => {
  const T = {
    en: {
      nav_home: 'Today', nav_feed: 'All changes', nav_comp: 'Competitors', nav_prices: 'Prices',
      foot_note: 'Checked automatically every hour: public websites, site maps, OpenStreetMap and Google News.',
      top_story: 'Top story', latest: 'Latest changes', see_all: 'See all',
      s_comp: 'competitors watched', s_day: 'changes in 24 h', s_week: 'changes in 7 days', s_pages: 'pages checked',
      quiet: 'Radar is watching {n} competitors. Nothing big has happened yet — the first price change will appear here.',
      nothing: 'Nothing here yet.', active: 'Most active this week', cheapest: 'Entry price, AED',
      all_types: 'All types', all_comp: 'All competitors', search: 'Search…', with_own: 'Show our parks',
      last_run: 'Last check: {t}', never: 'not run yet', ago_m: '{n} min ago', ago_h: '{n} h ago', ago_d: '{n} d ago', now: 'just now',
      website: 'Website', founder: 'Founder on LinkedIn', news: 'Google News', locations: 'Locations', operator: 'Operator',
      from_price: 'Entry price', detected: 'Prices found on their site', page: 'Page', item: 'Item', price: 'AED',
      history: 'History', reachable: 'site online', unreachable: 'site not reachable', nosite: 'news only', pages: 'pages watched',
      no_prices: 'No prices found on the site yet. Some sites show prices only after choosing a date — those are covered by news and page changes.',
      compare: 'Entry ticket comparison', compare_note: 'Lowest advertised entry price. Purple bars are our parks.',
      back: '← All competitors', ours: 'ours', source: 'Source', open: 'Open',
      ty_price_change: 'Price change', ty_new_offer: 'New price', ty_offer_removed: 'Price removed', ty_new_content: 'New on site',
      ty_new_page: 'New page', ty_new_location: 'New location', ty_redesign: 'Redesign', ty_social: 'Social', ty_news: 'News', ty_market: 'Market', ty_mall_news: 'Our malls', ty_new_venue: 'New place', ty_site_pages: 'New pages', ty_site_edit: 'Page edited',
      upd_ago: 'Updated {t}', upd_running: 'Updating… {p}%', upd_next: 'Next check at {t}', upd_check: 'Check now',
      market: 'Market', cand: 'Not tracked yet', cand_note: 'Kids play, trampoline, arcade, theme and water parks on the map in the UAE and Bahrain that are not in our list. New ones appear in the feed.', cand_new: 'new', map: 'map', site: 'site', see_map: 'All untracked places',
      ty_news_price: 'News: prices', ty_news_opening: 'News: opening', c_UAE: 'United Arab Emirates', c_Bahrain: 'Bahrain',
      ty_promo: 'Promotion', ty_new_banner: 'New banner', wall: 'Their websites right now', offers: 'Promotions on their site now',
      on_site: 'What they show on the site', gallery: 'Photos from their site', shot_at: 'screenshot {t}',
      site_prices: 'Prices found on their websites', site_prices_note: 'Read automatically from each website every 2 hours; click a park to see everything.',
      no_offers: 'No promotions spotted on the site right now.',
      nav_robot: 'Robot', check_now: 'Check now', r_idle: 'Robot is resting', r_running: 'Robot is working now',
      r_last: 'Last check {t}, took {d} min', r_next: 'next automatic check at {t}', r_elapsed: '{m} min {s} s so far, usually about {d} min',
      r_started: 'Started. The robot is waking up…', r_busy: 'The robot is already working.', r_cool: 'Just checked. Try again in {n} min.',
      r_err: 'Could not start the robot.', r_nokey: 'The button cannot reach GitHub right now.', r_publish: 'Done — publishing to the site, about a minute…',
      r_fresh: 'New data loaded.', r_what: 'What the robot does', r_report: 'Last check, park by park',
      r_steps: ['Starts a free computer on GitHub', 'Takes the previous snapshot of every site', 'Every hour: opens every competitor website in a real browser (main page + up to 10 pages: prices, tickets, offers, parties, locations)', 'Reads prices in AED/BHD, promotions, headings, photos; takes a screenshot of the main page once a day', 'Compares with the previous check: new or changed prices, new promotions, new pages and locations, new banners', 'Searches Google News for every brand (UAE and Bahrain)', 'Looks for new competitors: new play places on the map, market news, news about the malls where our parks stand; reads every site map for new and edited pages', 'Saves everything; the site updates by itself about a minute later'],
      r_cols: ['Park', 'Pages', 'Prices', 'Promos', 'News', 'New', 'Time'], r_offline: 'site down', r_newsonly: 'news only',
      st_setup: 'Starting the computer', st_checkout: 'Loading previous data', st_tools: 'Preparing tools', st_browser: 'Preparing the browser', st_collect: 'Checking websites and news', st_save: 'Saving results', st_finish: 'Finishing',
    },
    ru: {
      nav_home: 'Сегодня', nav_feed: 'Все изменения', nav_comp: 'Конкуренты', nav_prices: 'Цены',
      foot_note: 'Проверяется автоматически каждый час: открытые сайты, карты сайтов, OpenStreetMap и Google News.',
      top_story: 'Главное', latest: 'Последние изменения', see_all: 'Все',
      s_comp: 'конкурентов под наблюдением', s_day: 'изменений за сутки', s_week: 'изменений за неделю', s_pages: 'страниц проверяется',
      quiet: 'Радар следит за {n} конкурентами. Пока ничего крупного — первое изменение цен появится здесь.',
      nothing: 'Пока пусто.', active: 'Самые активные за неделю', cheapest: 'Цена входа, AED',
      all_types: 'Все типы', all_comp: 'Все конкуренты', search: 'Поиск…', with_own: 'Показывать наши парки',
      last_run: 'Последняя проверка: {t}', never: 'ещё не было', ago_m: '{n} мин назад', ago_h: '{n} ч назад', ago_d: '{n} дн назад', now: 'только что',
      website: 'Сайт', founder: 'Основатель в LinkedIn', news: 'Google News', locations: 'Где находятся', operator: 'Владелец',
      from_price: 'Цена входа', detected: 'Цены с их сайта', page: 'Страница', item: 'Что', price: 'AED',
      history: 'История', reachable: 'сайт работает', unreachable: 'сайт недоступен', nosite: 'только новости', pages: 'страниц под наблюдением',
      no_prices: 'Цен на сайте пока не нашлось. Некоторые сайты показывают цены только после выбора даты — за ними следим по новостям и изменениям страниц.',
      compare: 'Сравнение входных билетов', compare_note: 'Самая низкая объявленная цена входа. Фиолетовые — наши парки.',
      back: '← Все конкуренты', ours: 'наш', source: 'Источник', open: 'Открыть',
      ty_price_change: 'Цены', ty_new_offer: 'Новая цена', ty_offer_removed: 'Цену убрали', ty_new_content: 'Новое на сайте',
      ty_new_page: 'Новая страница', ty_new_location: 'Новое место', ty_redesign: 'Редизайн', ty_social: 'Соцсети', ty_news: 'Новость', ty_market: 'Рынок', ty_mall_news: 'Наши ТЦ', ty_new_venue: 'Новое место', ty_site_pages: 'Новые страницы', ty_site_edit: 'Правка страницы',
      upd_ago: 'Обновлено {t}', upd_running: 'Обновляется… {p}%', upd_next: 'Следующая проверка в {t}', upd_check: 'Проверить сейчас',
      market: 'Рынок', cand: 'Ещё не отслеживаем', cand_note: 'Детские игровые, батуты, автоматы, парки развлечений и аквапарки на карте ОАЭ и Бахрейна, которых нет в нашем списке. Новые сразу попадают в ленту.', cand_new: 'новое', map: 'карта', site: 'сайт', see_map: 'Все неотслеживаемые места',
      ty_news_price: 'Новость: цены', ty_news_opening: 'Новость: открытие', c_UAE: 'ОАЭ', c_Bahrain: 'Бахрейн',
      ty_promo: 'Акция', ty_new_banner: 'Новый баннер', wall: 'Их сайты прямо сейчас', offers: 'Акции на их сайте сейчас',
      on_site: 'Что сейчас на их сайте', gallery: 'Фото с их сайта', shot_at: 'снимок {t}',
      site_prices: 'Цены с их сайтов', site_prices_note: 'Робот читает сайты каждые 2 часа; нажми на парк, чтобы увидеть всё.',
      no_offers: 'Акций на сайте сейчас не видно.',
      nav_robot: 'Робот', check_now: 'Проверить сейчас', r_idle: 'Робот отдыхает', r_running: 'Робот сейчас работает',
      r_last: 'Последняя проверка {t}, заняла {d} мин', r_next: 'следующая сама в {t}', r_elapsed: 'идёт {m} мин {s} с, обычно около {d} мин',
      r_started: 'Запустил. Робот просыпается…', r_busy: 'Робот уже работает.', r_cool: 'Только что проверял. Можно снова через {n} мин.',
      r_err: 'Не получилось запустить робота.', r_nokey: 'Кнопка сейчас не может связаться с GitHub.', r_publish: 'Готово — выкладываю на сайт, около минуты…',
      r_fresh: 'Новые данные загружены.', r_what: 'Что делает робот', r_report: 'Последняя проверка по каждому парку',
      r_steps: ['Включает бесплатный компьютер на GitHub', 'Берёт прошлый снимок каждого сайта', 'Каждый час: открывает сайт каждого конкурента в настоящем браузере (главная + до 10 страниц: цены, билеты, акции, праздники, адреса)', 'Читает цены в AED/BHD, акции, заголовки, фото; раз в сутки делает снимок главной страницы', 'Сравнивает с прошлой проверкой: новые и изменённые цены, новые акции, новые страницы и адреса, новые баннеры', 'Ищет каждый бренд в Google News (ОАЭ и Бахрейн)', 'Ищет новых конкурентов: новые игровые места на карте, новости рынка и наших торговых центров; читает карту каждого сайта — новые и изменённые страницы', 'Сохраняет всё; сайт обновляется сам примерно через минуту'],
      r_cols: ['Парк', 'Страниц', 'Цен', 'Акций', 'Новостей', 'Нового', 'Время'], r_offline: 'сайт лежит', r_newsonly: 'только новости',
      st_setup: 'Включаю компьютер', st_checkout: 'Загружаю прошлые данные', st_tools: 'Готовлю инструменты', st_browser: 'Готовлю браузер', st_collect: 'Проверяю сайты и новости', st_save: 'Сохраняю результаты', st_finish: 'Заканчиваю',
    },
  };
  const ICONS = {
    price: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h13v16H6a2 2 0 0 1-2-2Z"/><path d="M17 8h3v10a2 2 0 0 1-2 2"/><path d="M8 8h5M8 12h5M8 16h3"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6v18h12V7Z"/><path d="M14 3v4h4M12 11v6M9 14h6"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7l.3-3z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 2h-3.4v13.3a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.3 6.3 0 1 0 5.4 6.2V8.6a8 8 0 0 0 4.4 1.3V6.6a4.5 4.5 0 0 1-4.4-4.6z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8ZM10 15V9l5.2 3z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.2L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
  };
  ICONS.refresh = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>';
  const TYPE_ICON = { promo: 'price', new_banner: 'page', price_change: 'price', new_offer: 'price', offer_removed: 'price', news_price: 'price', new_location: 'pin', news_opening: 'pin', news: 'news', social: 'social', market: 'news', mall_news: 'pin', new_venue: 'pin', site_pages: 'page', site_edit: 'page' };
  const PALETTE = ['#ff5a36', '#2a6df4', '#13804a', '#a43ad6', '#d98a00', '#0e8f9a', '#c2185b', '#5d4037', '#3949ab', '#00897b'];

  let lang = localStorage.getItem('radar-lang') || 'en';
  let D = { events: [], profiles: {}, cfg: { competitors: [], own: [] }, meta: {} };
  const st = { type: '', comp: '', q: '', own: false };

  const t = (k, v = {}) => (T[lang][k] || T.en[k] || k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const allComps = () => [...D.cfg.competitors, ...D.cfg.own];
  const comp = id => allComps().find(c => c.id === id);
  const color = id => PALETTE[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
  const initials = n => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const host = u => { try { return new URL(u).host; } catch { return ''; } };
  const mono = c => {
    const logo = c.site ? `<img src="https://www.google.com/s2/favicons?domain=${esc(host(c.site))}&sz=128" alt="" loading="lazy" onload="if(this.naturalWidth<40)this.remove()" onerror="this.remove()">` : '';
    return `<span class="mono${logo ? ' logo' : ''}" style="background:${c.own ? '#5b4be0' : color(c.id)}">${esc(initials(c.name))}${logo}</span>`;
  };
  const cover = id => { const p = D.profiles[id] || {}; return p.shot || p.ogImage || p.images?.[0]?.src || ''; };
  const img = (src, cls = '') => src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  const evTitle = e => {
    let s = (e.title && (e.title[lang] || e.title.en)) || '';
    if (e.source && s.endsWith(' - ' + e.source)) s = s.slice(0, -(e.source.length + 3));
    return s;
  };

  function ago(iso) {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 2) return t('now');
    if (m < 60) return t('ago_m', { n: m });
    if (m < 60 * 36) return t('ago_h', { n: Math.round(m / 60) });
    return t('ago_d', { n: Math.round(m / 1440) });
  }
  const fullDate = iso => new Date(iso).toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function pickHeadline() {
    const ev = D.events.filter(e => !e.own);
    const week = Date.now() - 7 * 864e5;
    const recent = ev.filter(e => new Date(e.ts) > week);
    const pool = recent.length ? recent : ev;
    if (!pool.length) return null;
    return [...pool].sort((a, b) => (b.importance - a.importance) || b.ts.localeCompare(a.ts))[0];
  }

  function itemHtml(e) {
    const c = comp(e.competitor) || { name: e.competitor === '_market' ? t('market') : e.name, id: e.competitor };
    const icon = ICONS[TYPE_ICON[e.type] || 'page'];
    const det = [];
    if (e.changes) det.push(e.changes.slice(0, 4).map(x => `${esc(x.label)}: ${x.from} → <b style="color:${x.to > x.from ? 'var(--up)' : 'var(--down)'}">${x.to}</b>`).join(' · '));
    if (e.where) det.push(esc(e.where));
    if (e.source) det.push(esc(e.source));
    return `<div class="item t-${e.type}">
      <div class="ico">${c.site ? mono(c) : icon}</div>
      <div>
        <div class="who">${c.id === '_market' ? `<b>${esc(c.name)}</b>` : `<a href="#c/${esc(c.id)}"><b>${esc(c.name)}</b></a>`}${e.own ? `<span class="tag own">${t('ours')}</span>` : ''}<span class="tag">${t('ty_' + e.type)}</span><span title="${esc(fullDate(e.ts))}">${ago(e.ts)}</span></div>
        <div class="ttl">${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(evTitle(e))}</a>` : esc(evTitle(e))}</div>
        ${det.length ? `<div class="det">${det.join(' — ')}</div>` : ''}
      </div>${e.image ? img(e.image, 'thumb') : ''}</div>`;
  }
  const feedHtml = list => `<div class="feed">${list.length ? list.map(itemHtml).join('') : `<div class="empty">${t('nothing')}</div>`}</div>`;

  const priceRows = () => allComps().flatMap(c => [c, ...(c.extraPrices || []).map(x => ({ ...c, fromPrice: x.price, fromPriceNote: x.label, name: c.name + ' ' + x.label.split(',')[0] }))]).filter(c => c.fromPrice);
  function priceBars(n = 99) {
    const list = priceRows().sort((a, b) => a.fromPrice - b.fromPrice).slice(0, n);
    const max = Math.max(...list.map(c => c.fromPrice), 1);
    return list.map(c => `<div class="mini" style="display:block"><div style="display:flex;justify-content:space-between"><a href="#c/${c.id}">${esc(c.name)}</a><b>${c.fromPrice}</b></div><div class="bar"><i class="${c.own ? 'own' : ''}" style="width:${(c.fromPrice / max) * 100}%"></i></div></div>`).join('');
  }

  function viewHome() {
    const h = pickHeadline();
    const day = Date.now() - 864e5, week = Date.now() - 7 * 864e5;
    const nonOwn = D.events.filter(e => !e.own);
    const pages = Object.values(D.profiles).reduce((a, p) => a + (p.pagesWatched || 0), 0);
    const activity = {};
    nonOwn.filter(e => new Date(e.ts) > week).forEach(e => { activity[e.competitor] = (activity[e.competitor] || 0) + 1; });
    const top = Object.entries(activity).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const hero = h ? `
      <section class="hero ${cover(h.competitor) || h.image ? 'with-img' : ''}">
        ${img(h.image || cover(h.competitor), 'hero-img')}
        <div class="hero-txt"><span class="kicker"><span class="dot"></span>${t('top_story')} · ${esc(t('ty_' + h.type))} · ${ago(h.ts)}</span>
        <h1>${esc(evTitle(h))}</h1>
        ${h.changes ? `<div class="changes">${h.changes.slice(0, 6).map(x => `<span class="chg">${esc(x.label)}: ${x.from} → <b>${x.to}</b> AED</span>`).join('')}</div>` : ''}
        <div class="meta">${h.competitor === '_market' ? `<span>${t('market')}</span>` : `<a href="#c/${esc(h.competitor)}">${esc(h.name)}</a>`}${h.where ? `<span>${esc(h.where)}</span>` : ''}${h.source ? `<span>${esc(h.source)}</span>` : ''}${h.url ? `<a href="${esc(h.url)}" target="_blank" rel="noopener">${t('source')} ↗</a>` : ''}</div>
      </div></section>` : `<section class="hero"><span class="kicker"><span class="dot"></span>${t('top_story')}</span><h1>${esc(t('quiet', { n: D.cfg.competitors.length }))}</h1></section>`;
    return `${hero}
      <section class="stats">
        <div class="stat"><b>${D.cfg.competitors.length}</b><span>${t('s_comp')}</span></div>
        <div class="stat"><b>${nonOwn.filter(e => new Date(e.ts) > day).length}</b><span>${t('s_day')}</span></div>
        <div class="stat"><b>${nonOwn.filter(e => new Date(e.ts) > week).length}</b><span>${t('s_week')}</span></div>
        <div class="stat"><b>${pages}</b><span>${t('s_pages')}</span></div>
      </section>
      <div class="cols">
        <div><h2 class="sec">${t('latest')} <a href="#feed">${t('see_all')} →</a></h2>${feedHtml(nonOwn.filter(e => e !== h).slice(0, 30))}</div>
        <aside class="side">
          <h2 class="sec">&nbsp;</h2>
          ${top.length ? `<div class="box"><h3>${t('active')}</h3>${top.filter(([id]) => id !== '_market').map(([id, n]) => `<div class="mini"><a href="#c/${id}">${esc(comp(id)?.name || id)}</a><b>${n}</b></div>`).join('')}</div>` : ''}
          ${(D.cand || []).length ? `<div class="box"><h3>${t('cand')} · ${D.cand.length}</h3>${candMini(D.cand.slice(0, 7))}<a class="more" href="#competitors/cand">${t('see_map')} →</a></div>` : ''}
          <div class="box"><h3>${t('cheapest')}</h3>${priceBars(10)}<a class="more" href="#prices">${t('see_all')} →</a></div>
        </aside>
      </div>
      <h2 class="sec">${t('wall')} <a href="#competitors">${t('see_all')} →</a></h2>
      <div class="wall">${D.cfg.competitors.filter(c => D.profiles[c.id]?.shot).map(c => `<a class="shot" href="#c/${c.id}">${img(cover(c.id))}<span>${mono(c)}${esc(c.name)}</span></a>`).join('')}</div>`;
  }

  function viewFeed() {
    const types = [...new Set(D.events.map(e => e.type))];
    let list = D.events.filter(e => (st.own || !e.own) && (!st.type || e.type === st.type) && (!st.comp || e.competitor === st.comp));
    if (st.q) { const q = st.q.toLowerCase(); list = list.filter(e => (evTitle(e) + ' ' + e.name).toLowerCase().includes(q)); }
    return `<h2 class="sec">${t('nav_feed')}</h2>
      <div class="filters">
        <input id="fq" placeholder="${t('search')}" value="${esc(st.q)}">
        <select id="ft"><option value="">${t('all_types')}</option>${types.map(x => `<option value="${x}" ${st.type === x ? 'selected' : ''}>${t('ty_' + x)}</option>`).join('')}</select>
        <select id="fc"><option value="">${t('all_comp')}</option>${allComps().map(c => `<option value="${c.id}" ${st.comp === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <button class="pill ${st.own ? 'on' : ''}" id="fo">${t('with_own')}</button>
      </div>${feedHtml(list.slice(0, 300))}`;
  }

  function statusHtml(c) {
    const p = D.profiles[c.id] || {};
    if (!c.site) return `<span class="status"><i></i>${t('nosite')}</span>`;
    if (p.reachable === false) return `<span class="status bad"><i></i>${t('unreachable')}</span>`;
    if (p.reachable) return `<span class="status ok"><i></i>${t('reachable')}</span>`;
    return `<span class="status"><i></i>—</span>`;
  }

  function viewCompetitors() {
    const week = Date.now() - 7 * 864e5;
    const card = c => {
      const n = D.events.filter(e => e.competitor === c.id && new Date(e.ts) > week).length;
      return `<a class="card" href="#c/${c.id}">${cover(c.id) ? `<div class="cover">${img(cover(c.id))}</div>` : `<div class="cover empty" style="--c:${c.own ? '#5b4be0' : color(c.id)}"><span>${esc(c.name)}</span></div>`}<h3>${mono(c)}${esc(c.name)}</h3><div class="cat">${esc(c.category?.[lang] || '')}</div><div class="cat">${esc((c.locations || []).slice(0, 3).join(' · '))}</div>
        <div class="row">${statusHtml(c)}<span>${n} / 7d</span></div></a>`;
    };
    const groups = {};
    D.cfg.competitors.forEach(c => { const k = (c.country || 'UAE').split(',')[0].trim(); (groups[k] = groups[k] || []).push(c); });
    return `<h2 class="sec">${t('nav_comp')} · ${D.cfg.competitors.length}</h2>${Object.entries(groups).map(([k, list]) => `<div class="country">${esc(t('c_' + k))} · ${list.length}</div><div class="grid">${list.map(card).join('')}</div>`).join('')}
      <h2 class="sec">Leo &amp; Loona · Zamania</h2><div class="grid">${D.cfg.own.map(card).join('')}</div>
      ${(D.cand || []).length ? `<h2 class="sec" id="cand">${t('cand')} · ${D.cand.length}</h2><p class="note">${t('cand_note')}</p><div class="cand">${candMini(D.cand)}</div>` : ''}`;
  }

  const KIND = { indoor_play: ['Indoor play', 'Детская игровая'], trampoline_park: ['Trampoline park', 'Батутный парк'], amusement_arcade: ['Arcade / game zone', 'Игровые автоматы'], water_park: ['Water park', 'Аквапарк'], escape_game: ['Escape room', 'Квест'], theme_park: ['Theme park', 'Парк развлечений'], playground: ['Indoor playground', 'Крытая площадка'], kids_area: ['Kids area', 'Детская зона'] };
  const cName = c => c === 'UAE' ? (lang === 'ru' ? 'ОАЭ' : 'UAE') : c === 'Bahrain' ? (lang === 'ru' ? 'Бахрейн' : 'Bahrain') : c;
  function candMini(list) {
    const recent = Date.now() - 14 * 864e5;
    return list.map(c => `<div class="cmini"><div><b>${esc(c.name)}</b>${c.firstSeen > (D.candStart || '') && new Date(c.firstSeen) > recent ? ` <span class="tag new">${t('cand_new')}</span>` : ''}<div class="note">${esc((KIND[c.kind] || [c.kind, c.kind])[lang === 'ru' ? 1 : 0])} · ${esc([c.city, cName(c.country)].filter(Boolean).join(', '))}</div></div><span class="cl">${c.website ? `<a href="${esc(c.website)}" target="_blank" rel="noopener">${t('site')} ↗</a>` : ''}<a href="${esc(c.map)}" target="_blank" rel="noopener">${t('map')} ↗</a></span></div>`).join('');
  }

  function viewProfile(id) {
    const c = comp(id);
    if (!c) return `<p class="empty">${t('nothing')}</p>`;
    const p = D.profiles[id] || {};
    const social = { ...(p.social || {}), ...(c.social || {}) };
    const order = ['instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'x'];
    const label = { instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', x: 'X' };
    const links = [];
    if (c.site) links.push(`<a class="lnk" href="${esc(c.site)}" target="_blank" rel="noopener">${ICONS.globe}${t('website')}</a>`);
    order.forEach(k => social[k] && links.push(`<a class="lnk" href="${esc(social[k])}" target="_blank" rel="noopener">${ICONS[k]}${label[k]}</a>`));
    if (!social.instagram) links.push(`<a class="lnk search" href="https://www.google.com/search?q=${encodeURIComponent(c.name + ' UAE instagram')}" target="_blank" rel="noopener">${ICONS.instagram}Instagram?</a>`);
    links.push(`<a class="lnk search" href="https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent('founder ' + c.name)}" target="_blank" rel="noopener">${ICONS.linkedin}${t('founder')}</a>`);
    links.push(`<a class="lnk search" href="https://news.google.com/search?q=${encodeURIComponent(c.news || c.name)}&hl=en-AE&gl=AE&ceid=AE:en" target="_blank" rel="noopener">${ICONS.news}${t('news')}</a>`);
    const owner = c.operator || p.owner;
    const prices = p.prices || [];
    const evs = D.events.filter(e => e.competitor === id);
    return `<a class="back" href="#competitors">${t('back')}</a>
      <div class="prof-head">${mono(c)}<div><h1>${esc(c.name)}</h1><p>${esc(c.category?.[lang] || '')} · ${statusHtml(c)}</p></div></div>
      <div class="links">${links.join('')}</div>
      <div class="facts">
        <div class="fact"><span>${t('locations')}</span>${esc((c.locations || []).join(', ') || '—')}</div>
        ${owner ? `<div class="fact"><span>${t('operator')}</span>${esc(owner)}</div>` : ''}
        ${c.fromPrice ? `<div class="fact"><span>${t('from_price')}</span><b>AED ${c.fromPrice}</b><div class="note">${esc(c.fromPriceNote || '')}</div></div>` : ''}
        <div class="fact"><span>${t('pages')}</span>${p.pagesWatched || 0}${p.checkedAt ? `<div class="note">${ago(p.checkedAt)}</div>` : ''}</div>
      </div>
      ${p.shot ? `<a class="bigshot" href="${esc(c.site)}" target="_blank" rel="noopener">${img(p.shot)}<span>${esc(t('shot_at', { t: p.shotAt ? ago(p.shotAt) : '' }))}</span></a>` : ''}
      ${c.site ? `<h2 class="sec">${t('offers')}</h2>${(p.offers || []).length ? `<ul class="offers">${p.offers.map(o => `<li>${ICONS.price}<span>${esc(o)}</span></li>`).join('')}</ul>` : `<p class="note">${t('no_offers')}</p>`}` : ''}
      ${(p.images || []).length ? `<h2 class="sec">${t('gallery')}</h2><div class="gallery">${p.images.map(i => `<a href="${esc(i.src)}" target="_blank" rel="noopener" title="${esc(i.alt)}">${img(i.src)}</a>`).join('')}</div>` : ''}
      <h2 class="sec">${t('history')}</h2>${feedHtml(evs.slice(0, 100))}
      ${(p.headings || []).length ? `<h2 class="sec">${t('on_site')}</h2><div class="chips">${p.headings.map(h => `<span>${esc(h)}</span>`).join('')}</div>` : ''}
      <h2 class="sec">${t('detected')}</h2>
      ${prices.length ? `<table class="prices"><thead><tr><th>${t('item')}</th><th>${t('page')}</th><th style="text-align:right">${t('price')}</th></tr></thead><tbody>
        ${prices.map(x => `<tr><td>${esc(x.label)}</td><td><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.page)}</a></td><td class="n">${x.prices.join(' / ')}</td></tr>`).join('')}</tbody></table>`
        : `<p class="note">${t('no_prices')}</p>`}`;
  }

  const okPrice = x => x.prices[0] >= 15 && x.prices[0] <= 3000 && x.label && x.label.length < 90;
  function viewPrices() {
    const rows = priceRows().sort((a, b) => a.fromPrice - b.fromPrice);
    const max = Math.max(...rows.map(c => c.fromPrice));
    const changes = D.events.filter(e => ['price_change', 'news_price', 'new_offer', 'promo'].includes(e.type));
    return `<h2 class="sec">${t('compare')}</h2>
      <div class="side"><div class="box">${rows.map(c => `<div class="mini" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px"><a href="#c/${c.id}">${esc(c.name)}${c.own ? ` <span class="tag own">${t('ours')}</span>` : ''}</a><span><b>AED ${c.fromPrice}</b> <span class="note">${esc(c.fromPriceNote || '')}</span></span></div><div class="bar"><i class="${c.own ? 'own' : ''}" style="width:${(c.fromPrice / max) * 100}%"></i></div></div>`).join('')}</div></div>
      <p class="note">${t('compare_note')}</p>
      <h2 class="sec">${t('site_prices')}</h2><p class="note">${t('site_prices_note')}</p>
      <div class="pgrid">${allComps().filter(c => (D.profiles[c.id]?.prices || []).some(okPrice)).map(c => {
        const list = D.profiles[c.id].prices.filter(okPrice).slice(0, 8);
        return `<a class="pcard" href="#c/${c.id}"><h3>${mono(c)}${esc(c.name)}${c.own ? ` <span class="tag own">${t('ours')}</span>` : ''}</h3>${list.map(x => `<div class="pl"><span>${esc(x.label)}</span><b>${x.prices[0]}</b></div>`).join('')}</a>`;
      }).join('')}</div>
      <h2 class="sec">${t('history')}</h2>${feedHtml(changes.slice(0, 150))}`;
  }

  // ---------- updating (header pill + drop-down panel) ----------
  let R = null;          // last /api/status answer
  let rPoll = null;
  let note = '';
  let panelOpen = false;
  const stepKey = n => /set up/i.test(n) ? 'st_setup' : /checkout/i.test(n) ? 'st_checkout' : /setup-node|npm/i.test(n) ? 'st_tools'
    : /browser|playwright/i.test(n) ? 'st_browser' : /collect/i.test(n) ? 'st_collect' : /save/i.test(n) ? 'st_save' : 'st_finish';
  const nextCron = () => { const d = new Date(); d.setUTCMinutes(7, 0, 0); while (d <= new Date()) d.setUTCHours(d.getUTCHours() + 1); return d; };
  const hhmm = d => d.toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  const usualMin = () => Math.max(1, Math.round(((R && R.lastDurationSec) || (D.meta.durationSec || 240) + 60) / 60));
  const running = () => !!(R && R.state === 'running');
  const elapsed = () => Math.max(0, Math.round((Date.now() - new Date(R.startedAt)) / 1000));
  const pct = () => Math.min(96, Math.round(elapsed() / (usualMin() * 60) * 100));
  const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

  function pillHtml() {
    if (running()) return `<span class="spin"></span><span>${t('upd_running', { p: pct() })}</span>${CHEV}<i class="prog"><i style="width:${pct()}%"></i></i>`;
    return `<span class="dot ok"></span><span>${D.meta.lastRun ? t('upd_ago', { t: ago(D.meta.lastRun) }) : t('never')}</span>${CHEV}`;
  }

  function panelHtml() {
    const rep = D.meta.report || {};
    const rows = allComps().filter(c => rep[c.id]).sort((a, b) => (rep[b.id].newEvents - rep[a.id].newEvents) || a.name.localeCompare(b.name));
    const steps = running() && (R.steps || []).length
      ? `<ol class="rsteps">${R.steps.filter(x => !/^Post /.test(x.name)).map(x => `<li class="${x.status}">${esc(t(stepKey(x.name)))}<span>${x.status === 'completed' && x.startedAt && x.completedAt ? Math.round((new Date(x.completedAt) - new Date(x.startedAt)) / 1000) + ' s' : x.status === 'in_progress' ? '…' : ''}</span></li>`).join('')}</ol>` : '';
    const d = D.meta.durationSec ? Math.max(1, Math.round(D.meta.durationSec / 60)) : '?';
    const sub = running()
      ? t('r_elapsed', { m: Math.floor(elapsed() / 60), s: elapsed() % 60, d: usualMin() })
      : `${D.meta.lastRun ? t('r_last', { t: fullDate(D.meta.lastRun), d }) + ' · ' : ''}${t('upd_next', { t: hhmm(nextCron()) })}`;
    return `<div class="wrap upd-in">
      <div class="upd-row">
        <div><b>${running() ? t('upd_running', { p: pct() }) : D.meta.lastRun ? t('upd_ago', { t: ago(D.meta.lastRun) }) : t('never')}</b>
          <div class="note">${sub}</div>
          ${note ? `<div class="rnote">${esc(note)}</div>` : ''}${R && R.state === 'unknown' ? `<div class="note warn">${t('r_nokey')}</div>` : ''}</div>
        <button class="rbtn" data-refresh ${running() ? 'disabled' : ''}>${ICONS.refresh}${t('upd_check')}</button>
      </div>
      ${steps}
      <details class="more-d"><summary>${t('r_what')}</summary><ol class="rwhat">${T[lang].r_steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>
      <details class="more-d"><summary>${t('r_report')}</summary>
      <table class="prices rtable"><thead><tr>${T[lang].r_cols.map((h, i) => `<th${i ? ' style="text-align:right"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(c => { const r = rep[c.id]; return `<tr><td><a href="#c/${c.id}">${esc(c.name)}</a>${!r.site ? ` <span class="note">${t('r_newsonly')}</span>` : r.reachable === false ? ` <span class="note warn">${t('r_offline')}</span>` : ''}</td><td class="n">${r.pages}</td><td class="n">${r.prices}</td><td class="n">${r.offers}</td><td class="n">${r.news}</td><td class="n">${r.newEvents ? `<b class="hot">${r.newEvents}</b>` : 0}</td><td class="n">${Math.round(r.ms / 1000)} s</td></tr>`; }).join('')}
      </tbody></table></details>
    </div>`;
  }

  function paintRobot() {
    const pill = document.getElementById('updBtn');
    pill.innerHTML = pillHtml();
    pill.classList.toggle('on', running());
    pill.classList.toggle('open', panelOpen);
    pill.setAttribute('aria-expanded', panelOpen);
    const panel = document.getElementById('updPanel');
    panel.hidden = !panelOpen;
    if (panelOpen) {
      const open = [...panel.querySelectorAll('details')].map(x => x.open);
      panel.innerHTML = panelHtml();
      panel.querySelectorAll('details').forEach((x, i) => { x.open = !!open[i]; });
    }
  }
  async function loadStatus() {
    const wasRunning = running();
    try { R = await fetch('api/status', { cache: 'no-store' }).then(r => r.json()); } catch { R = { state: 'unknown' }; }
    if (wasRunning && !running()) { note = t('r_publish'); waitForData(); }
    clearTimeout(rPoll);
    rPoll = setTimeout(loadStatus, running() ? 8000 : 60000);
    paintRobot();
  }
  // Home: trim the feed so the two columns end at about the same height (no big empty block).
  function balanceHome() {
    const cols = document.querySelector('#app .cols');
    if (!cols || getComputedStyle(cols).gridTemplateColumns.split(' ').length < 2) return;
    const feed = cols.querySelector('.feed'), side = cols.querySelector('.side');
    if (!feed || !side) return;
    const items = [...feed.children];
    const run = () => { while (items.length > 6 && feed.getBoundingClientRect().bottom > side.lastElementChild.getBoundingClientRect().bottom + 40) items.pop().remove(); };
    run();
    cols.querySelectorAll('img').forEach(i => i.complete || i.addEventListener('load', run, { once: true }));
  }
  function waitForData(tries = 0) {
    const before = D.meta.lastRun;
    get('meta.json').then(m => {
      if (m && m.lastRun !== before) {
        Promise.all([get('events.json'), get('profiles.json'), get('candidates.json')]).then(([e, p, cd]) => { D.meta = m; if (e) D.events = e; if (p) D.profiles = p; if (cd) D.cand = cd; note = t('r_fresh'); render(); });
      } else if (tries < 20) setTimeout(() => waitForData(tries + 1), 15000);
    });
  }
  async function checkNow(btn) {
    btn.disabled = true;
    let a;
    try { a = await fetch('api/refresh', { method: 'POST' }).then(r => r.json()); } catch { a = { ok: false, reason: 'error' }; }
    note = a.ok ? t('r_started') : a.reason === 'running' ? t('r_busy') : a.reason === 'cooldown' ? t('r_cool', { n: a.waitMin }) : /401|Bad credentials|GH_TOKEN|undefined/i.test(a.error || '') ? t('r_nokey') : t('r_err');
    paintRobot();
    setTimeout(loadStatus, a.ok ? 4000 : 0);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-refresh]');
    if (b) { checkNow(b); return; }
    if (e.target.closest('#updBtn')) { panelOpen = !panelOpen; paintRobot(); return; }
    if (panelOpen && !e.target.closest('#updPanel')) { panelOpen = false; paintRobot(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panelOpen) { panelOpen = false; paintRobot(); } });
  setInterval(() => { if (running() || !panelOpen) paintRobot(); }, 15000);

  function render() {
    const hash = location.hash.slice(1);
    const [route, arg] = hash.split('/');
    let html, nav = 'home';
    if (route === 'feed') { html = viewFeed(); nav = 'feed'; }
    else if (route === 'competitors') { html = viewCompetitors(); nav = 'competitors'; }
    else if (route === 'prices') { html = viewPrices(); nav = 'prices'; }
    else if (route === 'c' && arg) { html = viewProfile(arg); nav = 'competitors'; }
    else if (route === 'robot') { panelOpen = true; history.replaceState(null, '', '#'); html = viewHome(); }
    else html = viewHome();
    document.getElementById('app').innerHTML = html;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === nav));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    document.documentElement.lang = lang;
    document.getElementById('lastRun').textContent = t('last_run', { t: D.meta.lastRun ? `${fullDate(D.meta.lastRun)} (${ago(D.meta.lastRun)})` : t('never') });
    bindFeed();
    balanceHome();
    if (route === 'competitors' && arg === 'cand') setTimeout(() => document.getElementById('cand')?.scrollIntoView({ behavior: 'smooth' }), 50);
    paintRobot();
  }

  function bindFeed() {
    const q = document.getElementById('fq');
    if (!q) return;
    q.oninput = () => { st.q = q.value; const pos = q.selectionStart; render(); const n = document.getElementById('fq'); n.focus(); n.setSelectionRange(pos, pos); };
    document.getElementById('ft').onchange = e => { st.type = e.target.value; render(); };
    document.getElementById('fc').onchange = e => { st.comp = e.target.value; render(); };
    document.getElementById('fo').onclick = () => { st.own = !st.own; render(); };
  }

  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
  const themeBtn = document.getElementById('themeBtn');
  const paintTheme = () => { themeBtn.innerHTML = document.documentElement.dataset.theme === 'dark' ? SUN : MOON; };
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next; localStorage.setItem('radar-theme', next); paintTheme();
  });
  paintTheme();

  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; localStorage.setItem('radar-lang', lang); render();
  }));
  window.addEventListener('hashchange', () => { panelOpen = false; render(); if (location.hash !== '#competitors/cand') window.scrollTo(0, 0); });

  const get = f => fetch(`data/${f}?v=${Date.now()}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all([get('events.json'), get('profiles.json'), get('competitors.json'), get('meta.json'), get('candidates.json')]).then(([e, p, c, m, cd]) => {
    D = { events: e || [], profiles: p || {}, cfg: c || D.cfg, meta: m || {}, cand: cd || [] };
    D.candStart = (cd || []).reduce((a, x) => (!a || x.firstSeen < a ? x.firstSeen : a), '');
    render();
    loadStatus();
  });
  // Refresh data every 10 minutes while the page is open.
  setInterval(() => Promise.all([get('events.json'), get('profiles.json'), get('meta.json'), get('candidates.json')]).then(([e, p, m, cd]) => {
    if (e) D.events = e; if (p) D.profiles = p; if (m) D.meta = m; if (cd) D.cand = cd; render();
  }), 600000);
})();
