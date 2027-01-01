import { readFileSync, mkdirSync, writeFileSync as write } from 'node:fs'
import { config, langs, locale, paths, path, label, data, tr, t, img } from './js/travel.js'
const origin = config.origin.replace(/\/$/, '')
const urls = []
const world = JSON.parse(readFileSync('assets/data/world.geojson', 'utf8'))
world.features = world.features.filter((f) => data.some((d) => d.id === f.properties.id))
write('assets/data/destinations.geojson', JSON.stringify(world))
function page(p, d, lang, root = false) {
  locale(lang)
  const url = path(p, d, lang),
    error = p === 'error',
    name = d ? (p === 'hotels' ? d.hotel : p === 'offers' ? d.name + ' · ' + d.hotel : d.name) : label(p)
  const title =
    (p === 'home' ? t('Die Welt wartet auf Sie', 'The world awaits you', 'Світ чекає на вас') : name) +
    (d ? ' · ' + label(p) : '') +
    ' | TERRA VOYAGE · ' +
    (lang === 'uk' ? 'UA' : lang.toUpperCase()) +
    (root ? ' · Demo' : '')
  const snippets = {
    offers:
      'Filtern Sie Beispielreisen nach Gesamtpreis, Verpflegung, Reisestil und Hotelkategorie.|Filter sample trips by total price, meal plan, travel style and hotel category.|Відфільтруйте демонстраційні тури за загальною ціною, харчуванням, типом подорожі й категорією готелю.',
    hotels:
      'Vergleichen Sie Hotelkonzepte mit Bildergalerien, Ausstattung und Beispielpreisen.|Compare hotel concepts, photo galleries, amenities and example prices.|Порівняйте концепції готелів, фотогалереї, зручності та демонстраційні ціни.',
    plan: 'Erstellen Sie Ihren Reiseplan mit Budget, Notizen und Währungsrechner. Der Plan bleibt im Browser.|Plan your budget, take notes and convert currencies. Your plan stays in this browser.|Сплануйте бюджет, додайте нотатки та конвертуйте валюту. План залишається в браузері.',
    explore:
      'Drehen Sie den Globus und erkunden Sie simulierte Flugrouten von fünf deutschen Flughäfen.|Spin the globe to explore simulated routes from five German airports.|Обертайте глобус і досліджуйте симуляції маршрутів із п’яти аеропортів Німеччини.',
    privacy:
      'Lokale Speicherung, externe Dienste und Einstellungen für den Zugriff auf Wetterdaten.|Manage local storage, external services and weather access.|Керування локальними даними, зовнішніми сервісами й доступом до погоди.',
    contact:
      'Testen Sie die persönliche Reiseberatung im Demoformular ohne Datenversand.|Try the consultation form without sending any personal details.|Спробуйте форму консультації без надсилання особистих даних.',
    legal:
      'Hinweise zur Demo und Platzhalter für die künftigen Betreiberangaben.|Demo information and fields for the future site operator.|Дані демоверсії та поля для майбутнього власника сайту.',
    faq: 'Antworten zu Beispielpreisen, Testanfragen, Flugrouten und der lokalen Merkliste.|Answers about sample prices, simulated enquiries, flight paths and favourites.|Відповіді про ціни, тестові заявки, маршрути перельотів і збережені тури.',
  }
  const desc =
    snippets[p] && !d
      ? tr(snippets[p])
      : (root ? 'Demo · ' : '') +
        (d
          ? name + ' — ' + tr(d.desc)
          : name +
            ' · ' +
            t(
              'Reiseideen mit interaktivem Globus, Hotelbeispielen und persönlichem Reiseplaner entdecken.',
              'Discover travel ideas, sample hotels and a personal planner on an interactive globe.',
              'Відкрийте ідеї для відпочинку, приклади готелів та планувальник на інтерактивному глобусі.',
            ))
  const social = origin + (d ? img(d) : '/assets/travel/preview.webp')
  const noindex = error || ['thanks', 'compare', 'saved', 'book'].includes(p) || root
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: config.brand,
        inLanguage: lang,
        ...(origin ? { url: origin + '/' + lang + '/' } : {}),
      },
      {
        '@type': 'TravelAgency',
        name: config.brand,
        description: t('Demonstrationsprojekt', 'Demonstration project', 'Демонстраційний проєкт'),
        ...(config.phone ? { telephone: config.phone } : {}),
        ...(config.email ? { email: config.email } : {}),
      },
      ...(!error && p !== 'home'
        ? [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [['home'], [p], ...(d ? [[p, d]] : [])].map(([key, obj], i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: obj ? name : label(key),
                item: origin + path(key, obj, lang),
              })),
            },
          ]
        : []),
      ...(p === 'dest' && d
        ? [{ '@type': 'TouristDestination', name: d.name, image: social, description: tr(d.desc) }]
        : []),
    ],
  }
  const alt =
    origin && !error
      ? '<link rel="canonical" href="' +
        origin +
        url +
        '">' +
        langs
          .map((l) => '<link rel="alternate" hreflang="' + l + '" href="' + origin + path(p, d, l) + '">')
          .join('')
      : ''
  const content = d
    ? '<article><img loading="lazy" width="520" style="max-width:100%" src="' +
      img(d) +
      '" alt="' +
      d.name +
      '"><h2>' +
      d.hotel +
      '</h2><p>' +
      d.sites +
      ' · ' +
      d.price +
      ' € · Demo</p>' +
      ['dest', 'offers', 'hotels'].map((k) => '<a href="' + path(k, d) + '">' + label(k) + '</a>').join(' ') +
      '</article>'
    : ['dest', 'offers', 'hotels', 'finder', 'home'].includes(p)
      ? '<section>' +
        data
          .map(
            (x) =>
              '<a href="' +
              path(p === 'hotels' ? 'hotels' : p === 'offers' ? 'offers' : 'dest', x) +
              '">' +
              x.name +
              ' · ' +
              x.hotel +
              '</a>',
          )
          .join(' ') +
        '</section>'
      : ''
  const prefix = root || error ? './' : '../'.repeat(url.split('/').filter(Boolean).length)
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><base href="${prefix}"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#060f1b">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}${alt}
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${social}"><meta property="og:type" content="website">${origin ? '<meta property="og:url" content="' + origin + url + '">' : ''}
<link rel="icon" href="${prefix}assets/travel/mark.svg"><link rel="stylesheet" href="${prefix}css/main.css"><link rel="stylesheet" href="${prefix}css/motion.css"><link rel="stylesheet" href="${prefix}css/voyage.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
${['home', 'explore', 'error'].includes(p) ? '<link rel="modulepreload" href="' + prefix + 'js/vendor/three.js"><link rel="modulepreload" href="' + prefix + 'js/globe.js">' : ''}
<script defer src="${prefix}js/vendor/gsap.js"></script><script defer src="${prefix}js/vendor/ScrollTrigger.min.js"></script><script type="module" src="${prefix}js/main.js"></script></head>
<body data-page="${p}" data-id="${d?.id || ''}"><header></header><main><h1>${name}</h1><p>${desc}</p><nav>${['home', 'offers', 'contact', 'privacy'].map((k) => '<a href="' + path(k, null, lang) + '">' + label(k) + '</a>').join(' ')}</nav>${content}</main><footer></footer>
<dialog id="modal"></dialog><div id="toast" role="status"></div></body></html>`
  if (!root && !error) mkdirSync('.' + url, { recursive: true })
  write(root ? 'index.html' : error ? '404.html' : '.' + url + 'index.html', html)
  if (!noindex) urls.push(url)
}
for (const lang of langs)
  for (const p of Object.keys(paths)) {
    page(p, null, lang)
    if (['dest', 'hotels', 'offers'].includes(p)) for (const d of data) page(p, d, lang)
  }
page('home', null, 'de', true)
page('error', null, 'de')
write(
  'robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /runtime/\nDisallow: /.source/\n' +
    (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''),
)
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '<url><loc>' + (origin || 'http://127.0.0.1:8740') + u + '</loc></url>').join('\n') +
    '\n</urlset>',
)
