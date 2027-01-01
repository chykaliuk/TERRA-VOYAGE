import { nights } from './travel.js'
import {
  lang,
  label,
  t,
  tr,
  data,
  by,
  types,
  meals,
  path,
  asset,
  img,
  money,
  airports,
  dayCount,
  estimate,
  config,
} from './travel.js'
export const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)]
export const params = new URLSearchParams(location.search)
export const page = document.body.dataset.page,
  current = by(document.body.dataset.id)
export const get = (k, def = []) => {
  try {
    return JSON.parse(localStorage['tv-' + k]) ?? def
  } catch {
    return def
  }
}
export const set = (k, v) => (localStorage['tv-' + k] = JSON.stringify(v))
export const esc = (x) => String(x ?? '').replace(/[<>&"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const icon = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="' +
  asset('assets/travel/icons.svg#' + i) +
  '"/></svg>'
export const link = (p, txt = label(p), cls = '', d, q = '') =>
  '<a class="' + cls + '" href="' + path(p, d) + q + '">' + txt + '</a>'
export const button = (a, i, text = '', cls = '', title = text) =>
  '<button type="button" class="' +
  cls +
  '" data-action="' +
  a +
  '" aria-label="' +
  esc(title) +
  '" title="' +
  esc(title) +
  '">' +
  (i ? icon(i) : '') +
  text +
  '</button>'
export const demo = () =>
  t(
    'Demoangebot · Keine echte Buchung',
    'Demo offer · No real booking',
    'Демопропозиція · Без реального бронювання',
  )
export const price = (d) => t('ab ', 'from ', 'від ') + money(d.price) + t(' p. P.', ' pp', ' / особу')
export const duration = (d) => nights(d.days)
export const city = (d) =>
  ({
    JP: ['Kyoto', 'Kyoto', 'Кіото'],
    AE: ['Dubai', 'Dubai', 'Дубай'],
    GR: ['Santorini', 'Santorini', 'Санторіні'],
    MV: ['Malé', 'Malé', 'Мале'],
    TH: ['Krabi', 'Krabi', 'Крабі'],
    IT: ['Manarola', 'Manarola', 'Манарола'],
    US: ['New York', 'New York', 'Нью-Йорк'],
    TR: ['Göreme', 'Göreme', 'Ґьореме'],
    FR: ['Paris', 'Paris', 'Париж'],
    CH: ['Lauterbrunnen', 'Lauterbrunnen', 'Лаутербруннен'],
    ID: ['Bali', 'Bali', 'Балі'],
    PT: ['Porto', 'Porto', 'Порту'],
    EG: ['Gizeh', 'Giza', 'Гіза'],
    ES: ['Madrid', 'Madrid', 'Мадрид'],
    MU: ['Le Morne', 'Le Morne', 'Ле-Морн'],
  })[d.id][['de', 'en', 'uk'].indexOf(lang)]
export function select(k, txt, list, def = '', blank = t('Alle', 'Any', 'Усі'), ic = '') {
  let options = blank ? [['', blank], ...list] : list
  return field(
    txt,
    ic,
    '<select name="' +
      k +
      '" aria-label="' +
      txt +
      '">' +
      options
        .map(
          ([v, n]) =>
            '<option value="' +
            esc(v) +
            '" ' +
            (String(def) === String(v) ? 'selected' : '') +
            '>' +
            n +
            '</option>',
        )
        .join('') +
      '</select>',
  )
}
export const field = (txt, ic, control) =>
  '<label>' + (ic ? icon(ic) : '') + '<span>' + txt + '</span>' + control + '</label>'
export const input = (key, txt, type = 'text', value = '', props = '', ic = '') =>
  field(txt, ic, '<input name="' + key + '" type="' + type + '" value="' + esc(value) + '" ' + props + '>')
export const countries = () => data.map((d) => [d.id, d.name]).sort((a, b) => a[1].localeCompare(b[1], lang))
export const airport = (v = 'FRA') =>
  select(
    'airport',
    t('Abflughafen', 'Departure airport', 'Аеропорт вильоту'),
    Object.keys(airports).map((k) => [
      k,
      k + ' · ' + { FRA: 'Frankfurt', MUC: 'München', BER: 'Berlin', DUS: 'Düsseldorf', HAM: 'Hamburg' }[k],
    ]),
    v,
    null,
  )
export const destination = (v = '', blank) =>
  select('id', t('Reiseziel', 'Destination', 'Напрямок'), countries(), v, blank, 'map-pin')
export const today = () => {
  let date = new Date()
  return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const dates = (v = {}, required = false) =>
  ['start', 'end']
    .map((k, i) =>
      input(
        k,
        i ? t('Rückreise', 'Return', 'Повернення') : t('Hinreise', 'Departure', 'Відправлення'),
        'date',
        v[k],
        'min="' + today() + '" ' + (required ? 'required' : ''),
        'calendar-days',
      ),
    )
    .join('')
export const people = (v = 2) =>
  select(
    'people',
    t('Reisende', 'Travellers', 'Туристи'),
    Array.from({ length: 12 }, (_, i) => [
      i + 1,
      i + 1 + ' ' + (i ? t('Personen', 'people', i < 4 ? 'особи' : 'осіб') : t('Person', 'person', 'особа')),
    ]),
    v,
    null,
    'users',
  )
export const budget = (v = '', req = false) =>
  input(
    'budget',
    t('Budget gesamt', 'Total budget', 'Загальний бюджет') + ' (€)',
    'number',
    v,
    'min="1" max="1000000" placeholder="' +
      t('Offen', 'Flexible', 'Гнучкий') +
      '" ' +
      (req ? 'required' : ''),
    'wallet',
  )
export const saved = (d, hotel = false) =>
  button(
    (hotel ? 'hotel:' : 'fav:') + d.id,
    'heart',
    '',
    'save ' + (get(hotel ? 'hotels' : 'fav').includes(d.id) ? 'on' : ''),
    label('saved') + ' · ' + (hotel ? d.hotel : d.name),
  )
export const compare = (d) =>
  button(
    'compare:' + d.id,
    'scale',
    '',
    'save ' + (get('compare').includes(d.id) ? 'on' : ''),
    label('compare') + ' · ' + d.name,
  )
export function card(d, kind = 'offers', total) {
  const hotel = kind === 'hotels'
  return (
    '<article class="card"><a href="' +
    path(kind, d) +
    '"><img loading="lazy" src="' +
    (hotel ? asset('assets/travel/' + d.photo + '.webp') : img(d)) +
    '" alt="' +
    (hotel
      ? t('Hotelbeispiel', 'Hotel illustration', 'Приклад готелю') + ' · ' + d.hotel
      : city(d) + ' · ' + d.name) +
    '"><div><small>' +
    (hotel ? d.name + ' · ' + d.stars + ' ★' : city(d) + ' · ' + duration(d)) +
    '</small><h3>' +
    (hotel ? d.hotel : d.name) +
    '</h3><span>' +
    price(d) +
    ' · Demo</span>' +
    (total ? '<strong>' + t('Gesamt ', 'Total ', 'Разом ') + money(total) + '</strong>' : '') +
    (page === 'home'
      ? '<div class="peek">' + d.hotel + ' · ' + tr(meals[d.meal]) + '<br>' + d.sites + '</div>'
      : '') +
    icon('arrow-up-right') +
    '</div></a><aside>' +
    saved(d, hotel) +
    compare(d) +
    '</aside></article>'
  )
}
export const cards = (list, kind) => '<div class="grid">' + list.map((d) => card(d, kind)).join('') + '</div>'
export const heading = (name, action = '') =>
  '<div class="section-title"><h2>' + name + '</h2>' + action + '</div>'
export const seek = () =>
  '<button class="gold" type="submit">' +
  t('Reisen entdecken', 'Find trips', 'Знайти тури') +
  icon('arrow-right') +
  '</button>'
export function search(v = {}, full = false) {
  return (
    '<form class="' +
    (full ? 'form filters' : 'bar') +
    '" id="' +
    (full ? 'filter' : 'quick') +
    '" action="' +
    path('offers') +
    '">' +
    destination(v.id, t('Wohin geht’s?', 'Where to?', 'Куди вирушаємо?')) +
    dates(v) +
    people(v.people) +
    budget(v.budget) +
    (full
      ? airport(v.airport) +
        select(
          'length',
          t('Dauer', 'Duration', 'Тривалість'),
          [
            ['4', '1–5'],
            ['7', '6–8'],
            ['10', '9+'],
          ],
          v.length,
        ) +
        select(
          'stars',
          t('Hotelkategorie', 'Hotel category', 'Категорія готелю'),
          [3, 4, 5].map((n) => [n, '★'.repeat(n)]),
          v.stars,
        ) +
        select(
          'meal',
          t('Verpflegung', 'Meals', 'Харчування'),
          meals.map((m, i) => [i, tr(m)]),
          v.meal,
        ) +
        select(
          'temp',
          t('Wunschtemperatur', 'Preferred temperature', 'Бажана температура'),
          [
            ['cool', '< 20 °C'],
            ['warm', '20–26 °C'],
            ['hot', '27+ °C'],
          ],
          v.temp,
        ) +
        select(
          'type',
          t('Reiseart', 'Trip type', 'Тип подорожі'),
          types.map((m, i) => [i, tr(m)]),
          v.type,
        ) +
        select(
          'sort',
          t('Sortierung', 'Sort by', 'Сортування'),
          [
            ['price', t('Preis ↑', 'Price ↑', 'Ціна ↑')],
            ['desc', t('Preis ↓', 'Price ↓', 'Ціна ↓')],
            ['nights', t('Dauer', 'Duration', 'Тривалість')],
            ['name', 'A – Z'],
          ],
          v.sort,
          t('Empfohlen', 'Recommended', 'Рекомендовані'),
        ) +
        link(page, t('Zurücksetzen', 'Reset', 'Скинути'), 'ghost')
      : '') +
    seek() +
    '</form>'
  )
}
export const values = (form) => Object.fromEntries(new FormData(form))
export function validateDates(form, report = false) {
  const { start, end } = form.elements
  if (!start || !end) return true
  let a = start.value,
    b = end.value
  const error = Boolean(a) !== Boolean(b) || (a && b && (dayCount(a, b) < 1 || dayCount(a, b) > 90))
  end.setCustomValidity(
    error
      ? t(
          'Bitte beide Daten für 1 bis 90 Nächte wählen.',
          'Select both dates for 1 to 90 nights.',
          'Виберіть обидві дати на 1–90 ночей.',
        )
      : '',
  )
  return report ? form.reportValidity() : form.checkValidity()
}
export function catalog() {
  const kind = page === 'hotels' ? 'hotels' : page === 'dest' || page === 'popular' ? 'dest' : 'offers'
  const initial = Object.fromEntries(params)
  return (
    '<p>' +
    demo() +
    ' · ' +
    t(
      'Temperaturen sind saisonale Beispiele. Die Reisedaten bestimmen den Gesamtpreis.',
      'Temperatures are seasonal examples. Travel dates determine the total price.',
      'Температури є сезонними прикладами. Дати визначають загальну вартість.',
    ) +
    '</p>' +
    search(initial, true) +
    '<div class="between"><b id="count" aria-live="polite"></b>' +
    link('compare', label('compare') + ' <span class="count"></span>', 'ghost') +
    '</div><div class="grid" id="results" data-kind="' +
    kind +
    '"></div>'
  )
}
export function filter(form) {
  if (!validateDates(form, true)) return
  const v = values(form),
    days = dayCount(v.start, v.end)
  const total = (d) => estimate(d, +v.people, days || d.days, v.airport)
  let list = data.filter(
    (d) =>
      (page !== 'last' || d.last) &&
      (page !== 'family' || d.tags.includes('1')) &&
      (page !== 'luxury' || d.tags.includes('4')) &&
      (page !== 'popular' || d.i < 6) &&
      (!v.id || v.id === d.id) &&
      (!v.budget || total(d) <= +v.budget) &&
      (!v.length || +v.length === (d.days < 6 ? 4 : d.days < 9 ? 7 : 10)) &&
      (!v.stars || +v.stars === d.stars) &&
      (!v.meal || +v.meal === d.meal) &&
      (!v.type || d.tags.includes(v.type)) &&
      (!v.temp || v.temp === (d.temp < 20 ? 'cool' : d.temp < 27 ? 'warm' : 'hot')),
  )
  list.sort(
    (a, b) =>
      ({
        price: total(a) - total(b),
        desc: total(b) - total(a),
        nights: a.days - b.days,
        name: a.name.localeCompare(b.name, lang),
      })[v.sort] || 0,
  )
  $('#count').textContent =
    list.length + ' ' + t('Ergebnisse', 'results', 'результатів') + (days ? ' · ' + nights(days) : '')
  const out = $('#results')
  out.innerHTML =
    list.map((d) => card(d, out.dataset.kind, total(d))).join('') ||
    '<p>' +
      t(
        'Keine Treffer. Erweitern Sie Ihre Auswahl.',
        'No matches. Broaden your filters.',
        'Збігів немає. Змініть фільтри.',
      ) +
      '</p>'
  const q = new URLSearchParams(Object.entries(v).filter(([, value]) => value !== ''))
  history.replaceState(null, '', location.pathname + '?' + q)
  for (const a of out.querySelectorAll('a')) a.search = q
}
let timer
export function toast(text) {
  $('#toast').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('#toast').textContent = ''), 3500)
}
export const choice = (d) => '<option value="' + d.id + '">' + d.hotel + '</option>'
export function bookLink(d) {
  let q = new URLSearchParams(params)
  q.set('id', d.id)
  return link('book', label('book') + icon('arrow-up-right'), 'gold', null, '?' + q)
}
export function consent() {
  return (
    '<label class="check"><input type="checkbox" id="external" ' +
    (get('external', false) ? 'checked' : '') +
    '>' +
    t(
      'Externe Dienste erlauben (Open-Meteo und ggf. Google Maps). Dabei wird Ihre IP-Adresse übertragen.',
      'Allow external services (Open-Meteo and, if configured, Google Maps). Your IP address is transmitted.',
      'Дозволити зовнішні сервіси Open-Meteo та, за наявності адреси, Google Maps. Їм передається IP-адреса.',
    ) +
    '</label>'
  )
}
