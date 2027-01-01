import { t, tr, data, by, types, meals, label, lang, money, img, asset, config, path } from './travel.js'
import {
  $,
  $$,
  get,
  set,
  esc,
  link,
  icon,
  heading,
  field,
  button,
  cards,
  saved,
  compare,
  price,
  demo,
  city,
  duration,
  bookLink,
  consent,
  page,
  params,
} from './ui.js'

export const sections = () =>
  '<div class="chips">' +
  ['popular', 'last', 'family', 'luxury', 'finder'].map((k) => link(k)).join('') +
  '</div>'
export function why() {
  const list = [
    [
      'compass',
      t('Die Welt in 3D', 'Explore in 3D', 'Світ у 3D'),
      t(
        'Verfolgen Sie den Flug vom Abflughafen bis zum Ziel auf der Erde.',
        'Trace your flight from the departure airport to your destination.',
        'Простежте шлях від аеропорту до місця відпочинку на глобусі.',
      ),
      'explore',
    ],
    [
      'scale',
      t('Direkter Vergleich', 'Side-by-side comparison', 'Порівняння турів'),
      t(
        'Vergleichen Sie bis zu drei Reisen nach Preis, Dauer und Verpflegung.',
        'Compare up to three trips by cost, length and meal plan.',
        'Порівняйте до трьох турів за ціною, тривалістю та харчуванням.',
      ),
      'offers',
    ],
    [
      'wallet',
      t('Ihr eigenes Budget', 'Your own budget', 'Ваш бюджет'),
      t(
        'Planen Sie die Reisekosten mit eigenen Extras und speichern Sie Ihre Ideen lokal.',
        'Add your own extras and save your ideas on your device.',
        'Додайте власні витрати й збережіть ідеї на своєму пристрої.',
      ),
      'plan',
    ],
  ]
  return (
    '<section class="block">' +
    heading(t('Warum TERRA VOYAGE?', 'Why TERRA VOYAGE?', 'Чому TERRA VOYAGE?')) +
    '<div class="studio"><div class="portfolio">' +
    ['PT', 'ID', 'CH']
      .map(
        (id, i) =>
          '<img loading="lazy" src="' + img(by(id)) + '" alt="' + by(id).name + '" data-slide="' + i + '">',
      )
      .join('') +
    '</div><div>' +
    list
      .map(
        ([ic, h, p, k], i) =>
          '<div class="step"><button aria-expanded="' +
          (i === 0) +
          '" aria-controls="phase' +
          i +
          '"><small>0' +
          (i + 1) +
          '</small>' +
          h +
          icon(ic) +
          '</button><div id="phase' +
          i +
          '" ' +
          (i ? 'hidden' : '') +
          '><p>' +
          p +
          '</p>' +
          link(k, label(k) + icon('arrow-right')) +
          '</div></div>',
      )
      .join('') +
    '</div></div></section><section class="block routes">' +
    heading(t('Beispielrouten', 'Sample routes', 'Приклади маршрутів')) +
    '<div class="itineraries"><svg class="thread" aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none"><path pathLength="1" d="M56 178 Q225 -80 480 112 T941 86" fill="none" stroke="#f4d197" stroke-width="1.25"/></svg>' +
    ['IT', 'TH', 'FR']
      .map((id) => {
        const d = by(id)
        return link(
          'explore',
          '<img loading="lazy" src="' +
            img(d) +
            '" alt="' +
            d.name +
            '"><div><small>FRA ' +
            icon('plane') +
            ' ' +
            city(d) +
            '</small><h3>' +
            d.name +
            icon('arrow-up-right') +
            '</h3><span>' +
            d.sites +
            '</span></div>',
          'itinerary',
          null,
          '?id=' + id,
        )
      })
      .join('') +
    '</div></section>'
  )
}
export function faq() {
  return (
    '<section class="block">' +
    (page === 'faq' ? '' : heading(label('faq'))) +
    [
      [
        'Kann ich hier eine Reise buchen?|Can I book here?|Чи можна тут забронювати тур?',
        'Nein. Alle Reisen und Hotels sind Beispiele. Es erfolgen weder Buchungen noch Zahlungen.|No. All trips and hotels are examples. No bookings or payments are processed.|Ні. Усі тури й готелі демонстраційні. Бронювання та оплати не здійснюються.',
      ],
      [
        'Wie berechnet sich der Preis?|How is the price calculated?|Як розраховується ціна?',
        '35 % des Beispielpreises sind fix. 65 % richten sich nach den Nächten. Flughafenzuschläge gelten pro Person, Extras einmal pro Reise.|35% of the example price is fixed and 65% varies by nights. Airport supplements apply per person, extras once per trip.|35 % ціни фіксовані, а 65 % залежать від кількості ночей. Доплату за аеропорт враховано на кожного, додаткові витрати — один раз.',
      ],
      [
        'Wie finde ich Familienreisen?|How do I find family trips?|Як знайти сімейні тури?',
        'Wählen Sie im Reise-Finder die Reiseart Familie. Für Kinder gilt in der Demo derselbe Richtpreis.|Choose Family in the trip finder. Children use the same demo rate.|Оберіть сімейні подорожі в підборі туру. Для дітей діє та сама демонстраційна ціна.',
      ],
      [
        'Wo bleiben meine Favoriten?|Where are favourites kept?|Де зберігається обране?',
        'Ihre Merkliste liegt nur in diesem Browser. Ein Konto ist nicht erforderlich.|Your favourites stay in this browser. You do not need an account.|Обране зберігається тільки в цьому браузері. Акаунт не потрібен.',
      ],
      [
        'Sind die Flugrouten aktuell?|Are these live flights?|Це реальні авіарейси?',
        'Die Linien illustrieren mögliche Wege. Sie enthalten keine Flugdaten und keine Verfügbarkeiten.|The routes illustrate possible journeys without live schedules or availability.|Лінії показують можливі маршрути без актуального розкладу та наявності місць.',
      ],
    ]
      .map(([q, a]) => '<details><summary>' + tr(q) + '</summary><p>' + tr(a) + '</p></details>')
      .join('') +
    '</section>'
  )
}
export function comparison() {
  const list = get('compare').map(by).filter(Boolean)
  if (!list.length)
    return (
      '<p>' +
      t(
        'Mit dem Waagensymbol wählen Sie bis zu drei Angebote aus.',
        'Use the scales to select up to three offers.',
        'Оберіть до трьох пропозицій кнопкою з терезами.',
      ) +
      '</p>' +
      link('offers', label('offers'), 'gold')
    )
  return (
    '<div class="grid">' +
    list
      .map(
        (d) =>
          '<article class="panel"><h2>' +
          d.name +
          '</h2><p>' +
          d.hotel +
          ' · ' +
          d.stars +
          ' ★</p><p>' +
          duration(d) +
          ' · ' +
          tr(meals[d.meal]) +
          '</p><p>' +
          price(d) +
          ' · Demo</p><p>' +
          d.season +
          ' · ~' +
          d.temp +
          ' °C</p>' +
          link('offers', label('offers'), 'ghost', d) +
          compare(d) +
          '</article>',
      )
      .join('') +
    '</div>'
  )
}
export function favourites() {
  return ['fav', 'hotels']
    .map((k) => {
      const kind = k === 'fav' ? 'offers' : 'hotels',
        list = get(k).map(by).filter(Boolean)
      return (
        '<section class="block">' +
        heading(label(kind) + ' · ' + list.length, link(kind, label(kind) + ' ↗')) +
        (list.length
          ? cards(list, kind)
          : '<p>' +
            t('Mit dem Herz speichern.', 'Select the heart to save.', 'Натисніть серце, щоб зберегти.') +
            '</p>') +
        '</section>'
      )
    })
    .join('')
}
export function legal() {
  const fill = t(
    'Vom Betreiber vor Veröffentlichung auszufüllen',
    'Owner to complete before publication',
    'Власник заповнює перед публікацією',
  )
  if (page === 'legal')
    return (
      '<div class="panel"><h2>' +
      fill +
      '</h2><p>' +
      demo() +
      '</p>' +
      [
        'Unternehmen, Rechtsform und Anschrift|Company, legal form and address|Компанія, правова форма та адреса',
        'Vertretung und Kontakt|Representation and contact|Представник та контакти',
        'Register, Aufsicht und Steuerangaben, soweit einschlägig|Registration, supervisory and tax details where applicable|Реєстрація, нагляд і податкові відомості за потреби',
        'Inhaltlich verantwortlich|Responsible editor|Відповідальний за зміст',
      ]
        .map((k) => '<p>' + tr(k) + ' — ' + fill + '</p>')
        .join('') +
      '<a href="CREDITS.md">' +
      t('Bildnachweise', 'Image credits', 'Авторство фото') +
      ' ↗</a></div>'
    )
  return (
    '<div class="panel"><h2>' +
    label('privacy') +
    ' · Demo</h2><p>' +
    t(
      'Sprache, Merkliste, Vergleich, Reiseplan und Ihre Auswahl externer Dienste bleiben im Browser. Testformulare senden keine Kontaktdaten. Ein Sitzungsmerkmal steuert die Dankeseite.',
      'Language, saved trips, comparisons, plan and service preferences stay in your browser. Test forms do not send contact details. A session flag controls the thank-you page.',
      'Мова, обране, порівняння, план і налаштування сервісів зберігаються у браузері. Тестові форми не надсилають контактні дані. Сторінка подяки використовує ознаку сеансу.',
    ) +
    '</p>' +
    consent() +
    '<p>' +
    t(
      'Bei Zustimmung erhält der Wetterdienst die Koordinaten des Reiseziels. Sie können Ihre Zustimmung hier widerrufen.',
      'With consent the weather service receives the destination coordinates. You can withdraw consent here.',
      'За згодою погодний сервіс отримує координати напрямку. Згоду можна відкликати тут.',
    ) +
    '</p>' +
    button(
      'erase',
      'trash-2',
      t('Lokale Daten löschen', 'Clear local data', 'Видалити локальні дані'),
      'ghost',
    ) +
    '<p>' +
    fill +
    ' · ' +
    t(
      'Verantwortliche, Hosting und Protokolle, Zwecke, Rechtsgrundlagen, Empfänger, Speicherfristen, Rechte und Beschwerdestelle.',
      'Controller, hosting and logs, purposes, legal bases, recipients, retention, rights and complaints contact.',
      'Відповідальні, хостинг і журнали, мета, правові підстави, отримувачі, строки зберігання, права та звернення.',
    ) +
    '</p></div>'
  )
}
export const photo = (id) => asset('assets/travel/' + id + '.webp')
export const alt = (d, i) =>
  t('Hotelbeispiel', 'Sample hotel', 'Умовний готель') +
  ' · ' +
  d.hotel +
  ' · ' +
  tr(
    {
      260922: 'Restaurant|Restaurant|Ресторан',
      261045: 'Hallenbad|Indoor pool|Критий басейн',
      1579253: 'Zimmer mit Blumen|Room with flowers|Кімната з квітами',
      271639: 'Zimmertür|Room door|Двері номера',
      271624: 'Doppelzimmer|Double room|Двомісний номер',
      164595: 'Schlafzimmer|Bedroom|Спальня',
      271618: 'Gästezimmer|Guest room|Гостьова кімната',
      2034335: 'Terrasse am Abend|Evening terrace|Вечірня тераса',
    }[d.gallery[i]] || 'Poolbereich|Pool area|Зона басейну',
  )
export function detail(d) {
  const hotel = page === 'hotels',
    route = '?id=' + d.id + '&airport=' + airportsSafe()
  const gallery = hotel
    ? '<div class="gallery">' +
      d.gallery
        .map(
          (v, i) =>
            '<button data-action="photo:' +
            i +
            '"><img src="' +
            photo(v) +
            '" alt="' +
            alt(d, i) +
            '">' +
            icon('maximize') +
            '</button>',
        )
        .join('') +
      '</div>'
    : link(
        'hotels',
        '<img class="cover" src="' + photo(d.photo) + '" alt="' + alt(d, 0) + '">',
        '',
        d,
        location.search,
      )
  const q = location.search
  const details =
    '<p>' +
    tr(d.desc) +
    '</p><p>' +
    d.sites +
    '</p><p>' +
    t('Beste Reisemonate', 'Best months', 'Рекомендовані місяці') +
    ' · ' +
    d.season +
    ' / ~' +
    d.temp +
    ' °C</p><p id="clock"></p><div id="weather"></div>'
  return (
    '<div class="split"><div>' +
    gallery +
    '<p class="note">' +
    t(
      'Fiktives Hotel, Symbolbilder und Beispielkategorie. Keine Verfügbarkeitsangabe.',
      'Fictional hotel, illustrative photos and sample category. No availability data.',
      'Вигаданий готель, ілюстративні фото й умовна категорія. Наявність місць не перевіряється.',
    ) +
    '</p></div><div><div class="actions">' +
    saved(d, hotel) +
    compare(d) +
    button('share', 'share-2', t('Teilen', 'Share', 'Поділитися')) +
    '</div><h2>' +
    (hotel ? city(d) : d.hotel) +
    '</h2><p>' +
    d.stars +
    ' ★ · ' +
    tr(meals[d.meal]) +
    ' · ' +
    duration(d) +
    '</p><h3>' +
    price(d) +
    ' · Demo</h3>' +
    details +
    '<div class="actions">' +
    bookLink(d) +
    link('explore', icon('plane') + label('explore'), 'ghost', null, route) +
    '</div></div></div>' +
    '<section class="block">' +
    heading(d.hotel, link('hotels', label('hotels') + ' ↗', '', d, q)) +
    '<div class="split"><div><p>' +
    t('Ein Hotelkonzept in der Region', 'A hotel concept in the area of', 'Приклад готелю в регіоні') +
    ' ' +
    city(d) +
    '. ' +
    (d.tags.includes('0')
      ? t(
          'Helle Zimmer und ein Pool für entspannte Badetage.',
          'Bright rooms and a pool for leisurely days.',
          'Світлі номери й басейн для спокійного відпочинку.',
        )
      : t(
          'Ein ruhiger Ausgangspunkt für Ausflüge mit Frühstück im Haus.',
          'A quiet base for day trips with breakfast on site.',
          'Тихий готель зі сніданком, звідки зручно вирушати на екскурсії.',
        )) +
    '</p><p>Wi-Fi · ' +
    t('Restaurant', 'Restaurant', 'Ресторан') +
    ' · ' +
    (d.stars >= 5 ? 'Spa · ' : '') +
    (d.tags.includes('1') ? t('Familienzimmer', 'Family rooms', 'Сімейні номери') : 'Lounge') +
    '</p><p>' +
    t(
      'Hotelanteil pro Nacht und Person',
      'Hotel estimate per night per guest',
      'Вартість ночі для однієї особи',
    ) +
    ' · ' +
    money((0.65 * d.price) / d.days) +
    ' · Demo</p><div class="actions">' +
    link('dest', d.name, 'ghost', d, q) +
    link('offers', label('offers'), 'ghost', d, q) +
    '</div></div><a class="map" style="background-position:' +
    (((d.lon + 180) / 360) * 110 - 5) +
    '% ' +
    (((90 - d.lat) / 180) * 110 - 5) +
    '%" href="' +
    path('explore') +
    route +
    '">' +
    icon('map-pin') +
    '<span>' +
    city(d) +
    ' · ' +
    t('Beispielstandort', 'Illustrative location', 'Умовне розташування') +
    ' ↗</span></a></div></section>' +
    '<section class="block">' +
    heading(t('Ähnliche Reisen', 'Similar trips', 'Схожі подорожі')) +
    cards(data.filter((x) => x !== d && [...d.tags].some((k) => x.tags.includes(k))).slice(0, 3)) +
    '</section>'
  )
}
export function airportsSafe() {
  return ['BER', 'FRA', 'DUS', 'MUC', 'HAM'].includes(params.get('airport')) ? params.get('airport') : 'FRA'
}
export function localInfo(d) {
  function clock() {
    $('#clock').textContent =
      city(d) +
      ' · ' +
      new Intl.DateTimeFormat(lang, { timeZone: d.tz, hour: '2-digit', minute: '2-digit' }).format(new Date())
  }
  clock()
  setInterval(clock, 30000)
  const weather = $('#weather')
  if (!get('external', false)) {
    weather.innerHTML = link(
      'privacy',
      icon('cloud') + t('Wetter aktivieren', 'Enable weather', 'Увімкнути погоду'),
    )
    return
  }
  weather.textContent = 'Open-Meteo …'
  fetch(
    config.weather + '?latitude=' + d.lat + '&longitude=' + d.lon + '&current=temperature_2m,wind_speed_10m',
    { signal: AbortSignal.timeout(6000) },
  )
    .then((r) => r.json())
    .then(
      ({ current: c }) =>
        (weather.innerHTML =
          '<a href="https://open-meteo.com/">Open-Meteo</a> · ' +
          Number(c.temperature_2m) +
          ' °C · ' +
          Number(c.wind_speed_10m) +
          ' km/h'),
    )
    .catch(
      () => (weather.textContent = t('Wetter nicht verfügbar', 'Weather unavailable', 'Погода недоступна')),
    )
}
