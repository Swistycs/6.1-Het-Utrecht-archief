const DICT = {
  nl: {
    doc_title: 'Ontmoet de Oudegracht – Het Utrechts Archief',
    titel: 'Ontmoet de Oudegracht',
    logo_aria: 'Het Utrechts Archief – opnieuw beginnen',
    geluid_aan: 'Geluid aan',
    geluid_uit: 'Geluid uit',
    over: 'Over',
    taal_knop: 'English',
    taal_aria: 'Switch to English',
    film_aria: 'Film uit 1929',
    film_credit: 'Filmopname 1929 · Collectie Het Utrechts Archief',
    film_desc: 'Stille film uit 1929, opgenomen vanaf een varende boot op de Oudegracht, van net voor de Gaardbrug tot onder de Stadhuisbrug.',
    verder: 'Verder varen',
    blijf: 'Blijf hier',
    stop_van: 'Stop {n} van {m}',
    vaarroute: 'Vaarroute',
    noord: 'Noord is boven',
    kaart_hint: 'Tik op een nummer om erheen te varen',
    kaart_aria: 'Luchtfoto van de vaarroute. Gebruik Tab om naar de genummerde punten te gaan.',
    punt_aria: 'Punt {n}: {t}. Vaar hierheen.',
    stop_aria: 'Stop {n}: {t}. Vaar hierheen.',
    domtoren: 'Domtoren',
    stadhuis: 'Stadhuis',
    varen: 'Varen',
    pauze: 'Pauze',
    positie: 'Positie in de film',
    tijd_van: '{a} van {b}',
    volgende: 'Volgende stop',
    eindpunt: 'Eindpunt',
    einde: 'Einde van de vaartocht',
    attract_sub: 'Vaar mee met een film van bijna honderd jaar oud en ontdek de werven, bruggen en markten langs de gracht.',
    tik_varen: 'Tik om te varen',
    welkom: 'Welkom aan boord!',
    stap1: 'Druk op Ga varen en vaar mee',
    stap2: 'Tik op een nummer op de kaart om erheen te varen',
    stap3: 'Bekijk foto’s en verhalen uit het archief',
    ga_varen: 'Ga varen',
    start_vraag: 'Hoe moet de vaartocht draaien?',
    auto_titel: 'Automatisch varen',
    auto_sub: 'De film speelt steeds opnieuw af en blijft bij elke stop {s} seconden liggen',
    zelf_titel: 'Zelf varen',
    zelf_sub: 'Bezoekers starten zelf de vaartocht en tikken door de stops',
    aangekomen: 'Aangekomen!',
    eind_tekst: 'Je hebt de hele vaartocht gemaakt, van de {a} tot de {b}. Tik op een stop om er nog eens naartoe te varen.',
    opnieuw: 'Vaar opnieuw',
    colofon: 'Colofon',
    over_app: 'Over deze applicatie',
    bronnen: 'Bronnen',
    bron_film: 'Film (1929) en archiefbeelden: collectie Het Utrechts Archief',
    bron_kaart: 'Luchtfoto kaart: Beeldmateriaal Nederland / PDOK (CC BY 4.0)',
    sluiten: 'Sluiten',
    beeld_aria: 'Afbeelding {i} van {n}: {alt}',
  },
  en: {
    doc_title: 'Meet the Oudegracht – Het Utrechts Archief',
    titel: 'Meet the Oudegracht',
    logo_aria: 'Het Utrechts Archief – start again',
    geluid_aan: 'Sound on',
    geluid_uit: 'Sound off',
    over: 'About',
    taal_knop: 'Nederlands',
    taal_aria: 'Wissel naar Nederlands',
    film_aria: 'Film from 1929',
    film_credit: 'Film footage 1929 · Collection of Het Utrechts Archief',
    film_desc: 'Silent film from 1929, shot from a boat sailing on the Oudegracht, from just before the Gaardbrug to under the Stadhuisbrug.',
    verder: 'Sail on',
    blijf: 'Stay here',
    stop_van: 'Stop {n} of {m}',
    vaarroute: 'Route',
    noord: 'North is up',
    kaart_hint: 'Tap a number to sail there',
    kaart_aria: 'Aerial photo of the route. Use Tab to go to the numbered stops.',
    punt_aria: 'Stop {n}: {t}. Sail here.',
    stop_aria: 'Stop {n}: {t}. Sail here.',
    domtoren: 'Dom Tower',
    stadhuis: 'City Hall',
    varen: 'Sail',
    pauze: 'Pause',
    positie: 'Position in the film',
    tijd_van: '{a} of {b}',
    volgende: 'Next stop',
    eindpunt: 'End point',
    einde: 'End of the trip',
    attract_sub: 'Sail along with a film almost a hundred years old and discover the wharves, bridges and markets along the canal.',
    tik_varen: 'Tap to set sail',
    welkom: 'Welcome aboard!',
    stap1: 'Press Set sail and sail along',
    stap2: 'Tap a number on the map to sail there',
    stap3: 'Discover photos and stories from the archive',
    ga_varen: 'Set sail',
    start_vraag: 'How should the boat trip run?',
    auto_titel: 'Automatic',
    auto_sub: 'The film plays on a loop and stops for {s} seconds at each stop',
    zelf_titel: 'Self-guided',
    zelf_sub: 'Visitors start the trip themselves and tap through the stops',
    aangekomen: 'You have arrived!',
    eind_tekst: 'You have completed the whole trip, from the {a} to the {b}. Tap a stop to sail there again.',
    opnieuw: 'Sail again',
    colofon: 'Credits',
    over_app: 'About this application',
    bronnen: 'Sources',
    bron_film: 'Film (1929) and archive images: collection of Het Utrechts Archief',
    bron_kaart: 'Aerial photo map: Beeldmateriaal Nederland / PDOK (CC BY 4.0)',
    sluiten: 'Close',
    beeld_aria: 'Image {i} of {n}: {alt}',
  },
};

let lang = 'nl';
const listeners = [];

export function t(key, vars = {}) {
  const text = DICT[lang][key] ?? DICT.nl[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

export function field(obj, name) {
  if (!obj) return '';
  return (lang === 'en' && obj[`${name}_en`]) || obj[`${name}_nl`] || '';
}

export function getLang() {
  return lang;
}

export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  document.title = t('doc_title');
}

export function setLang(next) {
  if (next === lang || !DICT[next]) return;
  lang = next;
  document.documentElement.lang = lang;
  applyStatic();
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn) {
  listeners.push(fn);
}
