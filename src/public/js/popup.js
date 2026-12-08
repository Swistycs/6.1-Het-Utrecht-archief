import { t, field, onLangChange } from './i18n.js';
const TEASER_MS = 5000;

export function createStopPopup({ points, onContinue, onStay, autoSeconds = 0 }) {
  const el = document.getElementById('stop-popup');
  const num = document.getElementById('popup-num');
  const label = document.getElementById('popup-label');
  const title = document.getElementById('popup-title');
  const text = document.getElementById('popup-text');
  const figure = document.getElementById('popup-figure');
  const img = document.getElementById('popup-img');
  const caption = document.getElementById('popup-caption');
  const thumbs = document.getElementById('popup-thumbs');
  const btn = document.getElementById('popup-continue');
  const stay = document.getElementById('popup-stay');
  const bar = document.getElementById('popup-countdown');
  const autoMs = Math.max(0, Number(autoSeconds) || 0) * 1000;
  let timer = null;
  let current = null;
  let shownIndex = 0;
  let autoTimer = null;
  let autoOn = true;

  function stopCountdown() {
    clearTimeout(autoTimer);
    autoTimer = null;
    bar.hidden = true;
    stay.hidden = true;
  }

  function startCountdown() {
    stopCountdown();
    if (!autoMs || !autoOn) return;
    bar.hidden = false;
    stay.hidden = false;
    const fill = bar.firstElementChild;
    fill.style.animation = 'none';
    void fill.offsetWidth;
    fill.style.animation = `countdown ${autoMs}ms linear forwards`;
    autoTimer = setTimeout(() => {
      hide();
      onContinue();
    }, autoMs);
  }

  btn.addEventListener('click', () => {
    hide();
    onContinue();
  });

  stay.addEventListener('click', () => {
    stopCountdown();
    btn.focus();
    onStay?.();
  });

  function showMedia(media, index) {
    const m = media[index];
    img.src = m.url;
    img.alt = field(m, 'alt');
    caption.textContent = [field(m, 'caption'), m.year, m.source].filter(Boolean).join(' · ');
    [...thumbs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    shownIndex = index;
  }

  function renderThumbs(media) {
    thumbs.replaceChildren(...(media.length > 1 ? media.map((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'stop-popup__thumb';
      b.dataset.i = String(i);
      b.setAttribute('aria-label', t('beeld_aria', { i: i + 1, n: media.length, alt: field(m, 'alt') }));
      const th = document.createElement('img');
      th.src = m.url;
      th.alt = '';
      b.append(th);
      b.addEventListener('click', () => {
        showMedia(media, i);
        if (autoTimer) startCountdown();
      });
      return b;
    }) : []));
  }

  function show(p, { teaser = false } = {}) {
    clearTimeout(timer);
    stopCountdown();
    current = p;
    num.textContent = String(points.indexOf(p) + 1);
    renderTexts(p);
    figure.hidden = !p.media.length || teaser;
    if (p.media.length) {
      renderThumbs(p.media);
      showMedia(p.media, 0);
    }
    btn.hidden = teaser;
    el.classList.toggle('is-teaser', teaser);
    el.hidden = false;
    el.classList.remove('is-in');
    void el.offsetWidth;
    el.classList.add('is-in');
    if (teaser) timer = setTimeout(hide, TEASER_MS);
    else startCountdown();
  }

  function renderTexts(p) {
    label.textContent = t('stop_van', { n: points.indexOf(p) + 1, m: points.length });
    title.textContent = field(p, 'title');
    text.textContent = field(p, 'text');
  }

  onLangChange(() => {
    if (!current) return;
    renderTexts(current);
    if (current.media.length) {
      [...thumbs.children].forEach((b, i) => b.setAttribute('aria-label', t('beeld_aria', { i: i + 1, n: current.media.length, alt: field(current.media[i], 'alt') })));
      showMedia(current.media, shownIndex);
    }
  });

  function hide() {
    clearTimeout(timer);
    stopCountdown();
    el.hidden = true;
  }

  function setAuto(on) {
    autoOn = Boolean(on);
    if (!autoOn) {
      if (autoTimer) { stopCountdown(); onStay?.(); }
    } else if (!el.hidden && !el.classList.contains('is-teaser')) {
      startCountdown();
    }
  }

  return {
    show,
    hide,
    setAuto,
    get autoAvailable() { return autoMs > 0; },
    get open() { return !el.hidden; },
    get counting() { return autoTimer !== null; },
  };
}
