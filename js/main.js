import { sequence, landscapes, finale } from './voyage.js'
import {
  lang,
  langs,
  locale,
  config,
  t,
  tr,
  label,
  data,
  by,
  airports,
  path,
  img,
  asset,
  siteRoot,
} from './travel.js'
import {
  $,
  $$,
  get,
  set,
  page,
  current,
  params,
  icon,
  link,
  button,
  search,
  heading,
  cards,
  card,
  catalog,
  filter,
  validateDates,
  toast,
  airport,
  destination,
  bookLink,
  demo,
  city,
  price,
  esc,
} from './ui.js'
import {
  sections,
  why,
  faq,
  legal,
  comparison,
  favourites,
  detail,
  photo,
  alt,
  localInfo,
  airportsSafe,
} from './content.js'
import { setupForms, tripForm, consultation } from './forms.js'
const preferred = get('lang', 'de')
if (
  (location.pathname === siteRoot.pathname || location.pathname === siteRoot.pathname + 'index.html') &&
  preferred !== 'de' &&
  langs.includes(preferred)
)
  location.assign(path('home', null, preferred))
locale(page === 'error' ? preferred : document.documentElement.lang)
document.body.classList.toggle('still', get('paused', false))
const modal = $('#modal'),
  main = $('main')
const logo = () =>
  link(
    'home',
    '<img src="' + asset('assets/travel/mark.svg') + '" alt=""><span translate="no">TERRA VOYAGE</span>',
    'brand',
  )
const nav = ['dest', 'offers', 'hotels', 'explore', 'plan']
function links(keys) {
  return keys.map((k) => link(k, label(k), page === k ? 'active' : '')).join('')
}
function layout() {
  $('header').innerHTML =
    logo() +
    '<nav>' +
    links(nav) +
    '</nav><div class="actions">' +
    link('saved', icon('heart') + '<span class="sr">' + label('saved') + '</span>', 'hearts') +
    button(
      'language',
      'globe',
      (lang === 'uk' ? 'UA' : lang.toUpperCase()) + icon('chevron-down'),
      'language',
      t('Sprache', 'Language', 'Мова'),
    ) +
    link('book', label('book') + icon('arrow-up-right'), 'outline ask') +
    button('menu', 'menu', '', 'hamb', t('Menü', 'Menu', 'Меню')) +
    '</div>'
  $('footer').innerHTML =
    '<div>' +
    logo() +
    '<p>' +
    demo() +
    '</p></div><nav>' +
    links(nav) +
    '</nav><nav>' +
    links(['finder', 'saved', 'compare', 'book', 'contact']) +
    '</nav><nav>' +
    links(['about', 'faq', 'legal', 'privacy']) +
    '</nav><div class="signature" translate="no" aria-hidden="true">TERRA VOYAGE</div>' +
    (page === 'book' || page === 'thanks'
      ? ''
      : link('book', label('book') + icon('arrow-up-right'), 'gold sticky'))
}
const stage = () =>
  '<div id="stage"><canvas id="stars" aria-hidden="true"></canvas><canvas id="view" aria-label="' +
  label('explore') +
  '" tabindex="0"></canvas><div id="halo"></div><div id="flare"></div><div id="markers"></div><div id="controls"></div></div>'
function home() {
  return (
    '<section id="voyage"><div class="hero">' +
    landscapes() +
    '<div id="origin">' +
    stage() +
    '</div><aside id="postcard" hidden></aside>' +
    '<div class="intro"><div class="eyebrow"><i></i>' +
    t('Reisen nach Maß', 'Tailor-made journeys', 'Індивідуальні подорожі') +
    '</div><h1>' +
    t('Die Welt wartet', 'The world', 'Світ чекає') +
    '<br><em>' +
    t('auf Sie.', 'awaits you.', 'на вас.') +
    '</em></h1><p>' +
    t(
      'Entdecken Sie außergewöhnliche Reiseziele und unvergessliche Erlebnisse.',
      'Discover extraordinary destinations and unforgettable experiences.',
      'Відкрийте дивовижні напрямки й незабутні враження.',
    ) +
    '</p><div class="actions">' +
    link(
      'finder',
      t('Jetzt Reise entdecken', 'Discover your trip', 'Знайти подорож') + icon('arrow-right'),
      'gold',
    ) +
    link('explore', icon('compass') + label('explore'), 'explink') +
    '</div></div>' +
    sequence() +
    '</div></section><div class="wrap homebody" id="selection">' +
    search() +
    '<section class="block">' +
    heading(
      label('popular'),
      link('dest', t('Alle Reiseziele', 'All destinations', 'Усі напрямки') + icon('arrow-right')),
    ) +
    '<div class="collection">' +
    ['0', '1', '2', '3', '4']
      .map(
        (k, i) =>
          '<button data-collection="' +
          k +
          '">' +
          [
            label('popular'),
            label('family'),
            label('luxury'),
            t('Strand', 'Beach', 'Пляж'),
            t('Abenteuer', 'Adventure', 'Пригоди'),
          ][i] +
          '</button>',
      )
      .join('') +
    '</div><div id="showcase">' +
    cards(data.slice(0, 4), 'dest') +
    '</div>' +
    sections() +
    '</section>' +
    why() +
    faq() +
    '</div>' +
    finale()
  )
}
function explorer() {
  return (
    '<section class="viewer">' +
    stage() +
    '<div class="flight"><h1>' +
    label('explore') +
    '</h1><p>' +
    t('Flugroute · Simulation', 'Flight path · Simulation', 'Маршрут · Симуляція') +
    '</p>' +
    airport(airportsSafe()) +
    destination(by(params.get('id'))?.id || '', t('Weltansicht', 'World view', 'Увесь світ')) +
    '<div id="preview"></div>' +
    link('offers', icon('list') + t('Zum Katalog', 'View catalog', 'До каталогу'), 'ghost') +
    '</div></section>'
  )
}
function content() {
  if (current) return detail(current)
  switch (page) {
    case 'faq':
      return faq()
    case 'about':
      return (
        '<p>' +
        t(
          'TERRA VOYAGE ist das digitale Konzept eines Reisebüros für individuelle Reisen ab Deutschland. Erkunden Sie Reiseideen am Globus und planen Sie Ihre eigene Route.',
          'TERRA VOYAGE is a digital agency concept for individual trips from Germany. Explore the globe and plan your route.',
          'TERRA VOYAGE — концепція туристичної агенції для індивідуальних подорожей з Німеччини. Дослідіть глобус і сплануйте свій маршрут.',
        ) +
        '</p>' +
        link('contact', label('contact'), 'gold') +
        why()
      )
    case 'contact':
      return consultation()
    case 'legal':
    case 'privacy':
      return legal()
    case 'compare':
      return comparison()
    case 'saved':
      return favourites()
    case 'book':
    case 'plan':
      return tripForm(page === 'plan')
    case 'thanks':
      return (
        '<p>' +
        t(
          'Die Testanfrage wurde nur im Browser simuliert. Keine Daten wurden versendet. Es gibt keine Buchung oder Zahlung.',
          'The test request was simulated locally. No information was sent and no booking or payment was made.',
          'Тестова заявка змодельована лише в браузері. Дані не надіслано. Бронювання й оплати немає.',
        ) +
        '</p>' +
        link('home', label('home'), 'gold')
      )
    case 'error':
      return (
        '<div class="hero">' +
        stage() +
        '<div class="intro"><h1>404</h1><p>' +
        label('error') +
        '</p>' +
        link('home', label('home'), 'gold') +
        '</div></div>'
      )
    default:
      return sections() + catalog()
  }
}
if (
  page === 'home' &&
  !sessionStorage.tvArrival &&
  !get('paused', false) &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !scrollY
) {
  document.body.classList.add('arriving')
  setTimeout(() => document.body.classList.remove('arriving'), 5300)
}
layout()
const title = current ? (page === 'hotels' ? current.hotel : current.name) : label(page)
const crumbs =
  '<nav class="crumb">' +
  link('home') +
  icon('chevron-right') +
  (current ? link(page) + icon('chevron-right') : '') +
  title +
  '</nav>'
const banner =
  current && page !== 'hotels'
    ? '<section class="panorama"><img fetchpriority="high" src="' +
      img(current) +
      '" alt="' +
      current.name +
      ' · ' +
      city(current) +
      '"><div><small>' +
      label(page) +
      ' / ' +
      city(current) +
      '</small><h1>' +
      title +
      '</h1></div></section>'
    : '<h1>' + title + '</h1>'
main.innerHTML =
  page === 'home'
    ? home()
    : page === 'explore'
      ? '<div class="wrap">' + crumbs + '</div>' + explorer()
      : page === 'error'
        ? content()
        : '<div class="wrap inner">' + crumbs + banner + content() + '</div>'
if (page === 'home') {
  const tabs = $$('[data-collection]')
  tabs[0].setAttribute('aria-pressed', 'true')
  for (const [i, tab] of tabs.entries())
    tab.onclick = () => {
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b === tab)))
      const group = i ? data.filter((d) => d.tags.includes(['', '1', '4', '0', '3'][i])) : data.slice(0, 4)
      $('#showcase').innerHTML = cards(group, 'dest')
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !get('paused', false))
        gsap.from('#showcase .card', {
          scale: 0.92,
          opacity: 0.2,
          stagger: 0.05,
          duration: 0.45,
          clearProps: 'transform,opacity',
        })
    }
}
if (current) localInfo(current)
setupForms()
const filters = $('#filter'),
  quick = $('#quick')
if (filters) {
  filter(filters)
  filters.onsubmit = (e) => {
    e.preventDefault()
    filter(filters)
    $('#count').scrollIntoView({ block: 'center' })
  }
  filters.oninput = () => {
    if (validateDates(filters)) filter(filters)
  }
}
if (quick) {
  quick.oninput = () => validateDates(quick)
  quick.onsubmit = (e) => {
    if (!validateDates(quick, true)) e.preventDefault()
  }
}
function count() {
  $$('.count').forEach((el) => (el.textContent = '(' + get('compare').length + '/3)'))
  $('.hearts').classList.toggle('on', get('fav').length + get('hotels').length > 0)
}
count()
function show(html, cls = '') {
  modal.className = cls
  modal.innerHTML = button('close', 'x', '', 'close', t('Schließen', 'Close', 'Закрити')) + html
  if (!modal.open) modal.showModal()
}
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
  }
}
let slide = 0
function gallery(i) {
  slide = (i + 3) % 3
  show(
    '<img src="' +
      photo(current.gallery[slide]) +
      '" alt="' +
      alt(current, slide) +
      '"><div class="actions">' +
      button('prev', 'chevron-left', '', '', t('Zurück', 'Back', 'Назад')) +
      (slide + 1) +
      ' / 3' +
      button('next', 'chevron-right', '', '', t('Weiter', 'Next', 'Далі')) +
      '</div>',
    'lightbox',
  )
}
document.addEventListener('keydown', (e) => {
  if (modal.open && modal.classList.contains('lightbox') && e.key.startsWith('Arrow'))
    gallery(slide + (e.key === 'ArrowLeft' ? -1 : 1))
})
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-action]')
  if (!b) return
  const [a, id] = b.dataset.action.split(':')
  if (['hotel', 'fav', 'compare'].includes(a)) {
    let key = a === 'hotel' ? 'hotels' : a,
      list = get(key)
    if (list.includes(id)) list = list.filter((x) => x !== id)
    else if (a === 'compare' && list.length >= 3)
      return show(
        '<p>' +
          t(
            'Bis zu drei Angebote vergleichen.',
            'Compare up to three offers.',
            'Порівнюйте до трьох пропозицій.',
          ) +
          '</p>' +
          link('compare', label('compare'), 'gold'),
      )
    else list.push(id)
    set(key, list)
    if (page === 'compare' || (page === 'saved' && a !== 'compare')) location.reload()
    else {
      $$('[data-action="' + b.dataset.action + '"]').forEach((x) => {
        x.classList.toggle('on', list.includes(id))
        x.setAttribute('aria-pressed', list.includes(id))
      })
      count()
      if (a === 'compare') toast(label('compare') + ' · ' + list.length + '/3')
    }
  }
  if (a === 'clear') {
    localStorage.removeItem('tv-plan')
    location.assign(path('plan'))
  }
  if (a === 'erase') {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('tv-'))
      .forEach((k) => localStorage.removeItem(k))
    sessionStorage.removeItem('tvDemo')
    location.reload()
  }
  if (a === 'language')
    show(
      '<nav>' +
        langs
          .map(
            (l, i) =>
              '<a data-lang="' +
              l +
              '" href="' +
              path(page === 'error' ? 'home' : page, current, l) +
              esc(location.search) +
              '">' +
              ['DE — Deutsch', 'EN — English', 'UA — Українська'][i] +
              '</a>',
          )
          .join('') +
        '</nav>',
    )
  if (a === 'menu')
    show(
      '<nav>' + links([...nav, 'finder', 'saved', 'compare', 'about', 'faq', 'contact', 'book']) + '</nav>',
    )
  if (a === 'close') modal.close()
  if (a === 'photo') gallery(+id)
  if (a === 'next' || a === 'prev') gallery(slide + (a === 'next' ? 1 : -1))
  if (a === 'share') {
    try {
      await navigator.clipboard.writeText(location.href)
      toast(t('Link kopiert', 'Link copied', 'Посилання скопійовано'))
    } catch {
      show('<input readonly value="' + esc(location.href) + '">')
      $('#modal input').select()
    }
  }
})
modal.addEventListener('click', (e) => {
  if (e.target.dataset.lang) set('lang', e.target.dataset.lang)
})
if ($('#external')) $('#external').onchange = (e) => set('external', e.target.checked)
if ($('#stage')) import('./globe.js')
import { motion } from './motion.js'
motion()
