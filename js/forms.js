import { nights } from './travel.js'
import {
  t,
  tr,
  data,
  by,
  estimate,
  dayCount,
  label,
  config,
  index,
  meals,
  money,
  path,
  airports,
  lang,
} from './travel.js'
import {
  $,
  $$,
  get,
  set,
  esc,
  icon,
  link,
  button,
  field,
  input,
  select,
  destination,
  dates,
  people,
  budget,
  airport,
  values,
  validateDates,
  choice,
  params,
  toast,
  demo,
  bookLink,
  heading,
} from './ui.js'

const notice = () =>
  '<p class="note">' +
  t(
    'Testanfrage. Ihre Kontaktdaten werden weder gespeichert noch versendet. Es entsteht keine Buchung.',
    'Test request. Contact details are neither saved nor sent. No booking is made.',
    'Тестова заявка. Контактні дані не зберігаються й не надсилаються. Бронювання не створюється.',
  ) +
  '</p>'
function contactFields() {
  return (
    input(
      'name',
      t('Ihr Name', 'Full name', 'Ім’я'),
      'text',
      '',
      'required minlength="2" maxlength="80" autocomplete="name"',
    ) +
    input('email', 'E-Mail', 'email', '', 'required maxlength="150" autocomplete="email"') +
    input(
      'phone',
      t('Telefon (optional)', 'Telephone (optional)', 'Телефон (необов’язково)'),
      'tel',
      '',
      'pattern="[0-9+ ]{7,20}" autocomplete="tel"',
    ) +
    field(
      t('Ihre Wünsche', 'Your wishes', 'Ваші побажання'),
      '',
      '<textarea name="notes" rows="3" maxlength="1000"></textarea>',
    )
  )
}
function submit() {
  return (
    notice() +
    '<button class="gold">' +
    t('Testanfrage senden', 'Submit test request', 'Подати тестову заявку') +
    icon('send') +
    '</button>'
  )
}
export function consultation() {
  return (
    '<div class="split"><div><h2>' +
    t('Persönliche Beratung', 'Personal consultation', 'Персональна консультація') +
    '</h2><p>' +
    config.reply[index] +
    ' · Demo</p><p>' +
    t(
      'Wir planen individuelle Reisen ab Deutschland. Die Agentur ist ein Demonstrationsprojekt.',
      'We design custom trips from Germany. This agency is a demonstration project.',
      'Ми плануємо індивідуальні подорожі з Німеччини. Агенція є демонстраційним проєктом.',
    ) +
    '</p>' +
    [
      [icon('phone') + t('Telefon', 'Phone', 'Телефон'), config.phone],
      [icon('mail') + 'E-Mail', config.email],
      [icon('clock') + t('Öffnungszeiten', 'Opening hours', 'Години роботи'), config.hours],
      [icon('map-pin') + t('Büro', 'Office', 'Офіс'), config.office],
    ]
      .map(
        ([k, v]) =>
          '<p class="line">' +
          k +
          ' · ' +
          esc(v || t('noch nicht hinterlegt', 'not configured', 'ще не вказано')) +
          '</p>',
      )
      .join('') +
    (config.office
      ? get('external', false)
        ? '<iframe title="Google Maps" loading="lazy" src="https://maps.google.com/maps?q=' +
          encodeURIComponent(config.office) +
          '&output=embed"></iframe><a href="https://www.google.com/maps/dir/?api=1&destination=' +
          encodeURIComponent(config.office) +
          '">Google Maps ↗</a>'
        : link('privacy')
      : '') +
    '</div><form class="form panel lead">' +
    destination('', t('Noch offen', 'Undecided', 'Ще не визначено')) +
    contactFields() +
    submit() +
    '</form></div>'
  )
}
export function tripForm(plan = false) {
  const v = { ...(plan ? get('plan', {}) : {}), ...Object.fromEntries(params) }
  const d = by(v.id) || data[0]
  return (
    '<form id="trip" class="form panel ' +
    (plan ? '' : 'lead') +
    '">' +
    destination(d.id, null) +
    field(label('hotels'), '', '<select name="hotel">' + data.map(choice).join('') + '</select>') +
    airport(v.airport) +
    people(v.people) +
    dates(v, !plan) +
    budget(v.budget, !plan) +
    input(
      'extra',
      t('Extras gesamt (€)', 'Total extras (€)', 'Додаткові витрати (€)'),
      'number',
      v.extra || 0,
      'min="0" max="100000" required',
    ) +
    '<output id="summary"></output>' +
    (plan
      ? field(
          t('Meine Reiseideen', 'My trip notes', 'Мої плани'),
          '',
          '<textarea maxlength="1500" name="notes" rows="4">' + esc(v.notes) + '</textarea>',
        ) +
        '<button class="gold">' +
        t('Plan lokal speichern', 'Save plan locally', 'Зберегти план локально') +
        icon('check') +
        '</button>' +
        button('clear', 'trash-2', t('Plan löschen', 'Delete plan', 'Видалити план'), 'ghost') +
        '<div id="continue"></div>'
      : contactFields() + submit()) +
    '</form>' +
    (plan
      ? '<section class="block">' +
        heading(t('Währungsrechner', 'Currency converter', 'Конвертер валют')) +
        '<div class="form panel" id="fx">' +
        input('amount', 'EUR', 'number', 100, 'min="0"') +
        select(
          'currency',
          t('Zielwährung', 'To currency', 'Цільова валюта'),
          Object.keys(config.rates).map((k) => [k, k]),
          'USD',
          null,
        ) +
        '<output></output><p>' +
        t(
          'Feste Beispielkurse, keine Live-Kurse.',
          'Fixed demo rates, not live.',
          'Фіксовані демонстраційні курси.',
        ) +
        '</p></div></section>'
      : '')
  )
}
function calculate(f) {
  const v = values(f),
    d = by(v.id),
    n = dayCount(v.start, v.end) || d.days,
    total = estimate(d, +v.people, n, v.airport) + Number(v.extra)
  const gap = v.budget - total
  $('#summary').innerHTML =
    validateDatesOnly(f) && n > 0
      ? '<b>' +
        money(total) +
        ' · ' +
        t('Schätzung', 'Estimate', 'Оцінка') +
        '</b><p>' +
        d.name +
        ' · ' +
        nights(n) +
        ' · ' +
        tr(meals[d.meal]) +
        ' · ' +
        demo() +
        '</p>' +
        (v.budget
          ? '<p>' +
            (gap < 0
              ? t('Über Budget', 'Over budget', 'Понад бюджет')
              : t('Restbudget', 'Budget left', 'Залишок')) +
            ' ' +
            money(Math.abs(gap)) +
            '</p>'
          : '') +
        link('explore', v.airport + ' → ' + d.city + ' ↗', '', null, '?id=' + d.id + '&airport=' + v.airport)
      : t('Reisedaten prüfen', 'Check travel dates', 'Перевірте дати')
  if ($('#continue')) {
    const q = new URLSearchParams(v)
    q.delete('notes')
    $('#continue').innerHTML = link('book', label('book') + ' ↗', 'ghost', null, '?' + q)
  }
}
function validateDatesOnly(f) {
  validateDates(f)
  return f.elements.start.validity.valid && f.elements.end.validity.valid
}
export function setupForms() {
  const f = $('#trip')
  if (f) {
    f.elements.hotel.value = f.elements.id.value
    calculate(f)
    f.oninput = (e) => {
      if (e.target.name === 'hotel') f.elements.id.value = f.elements.hotel.value
      if (e.target.name === 'id') f.elements.hotel.value = f.elements.id.value
      calculate(f)
    }
    if ($('#continue'))
      f.onsubmit = (e) => {
        e.preventDefault()
        if (!validateDates(f, true)) return
        set('plan', values(f))
        toast(
          t(
            'Plan auf diesem Gerät gespeichert',
            'Plan saved on this device',
            'План збережено на цьому пристрої',
          ),
        )
      }
  }
  for (const form of $$('.lead')) {
    form.elements.name.oninput = (e) =>
      e.target.setCustomValidity(
        e.target.value.trim().length < 2 ? t('Namen eingeben', 'Enter your name', 'Введіть ім’я') : '',
      )
    form.onsubmit = (e) => {
      e.preventDefault()
      if (!validateDates(form, true)) return
      sessionStorage.tvDemo = 'yes'
      location.assign(path('thanks'))
    }
  }
  const fx = $('#fx')
  if (fx) {
    fx.oninput = () => {
      const currency = $('#fx select').value
      $('#fx output').textContent = new Intl.NumberFormat(lang, { style: 'currency', currency }).format(
        Math.max(0, +$('#fx input').value) * config.rates[currency],
      )
    }
    fx.oninput()
  }
}
