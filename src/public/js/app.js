import { t, field, setLang, getLang, applyStatic, onLangChange } from './i18n.js';
import { createPlayer } from './player.js';
import { createMap } from './map.js';
import { createPoints } from './points.js';
import { createIdle } from './idle.js';
import { createStopPopup } from './popup.js';
import { playEffect, startAmbient, stopAmbient, setSoundEnabled, isSoundEnabled, unlockAudio } from './audio.js';

const API_URL = 'api/content.php';

async function loadContent() {
  const res = await fetch(API_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`API gaf status ${res.status}`);
  return res.json();
}

function showError(message) {
  const main = document.querySelector('main');
  const p = document.createElement('p');
  p.className = 'error';
  p.setAttribute('role', 'alert');
  p.textContent = message;
  main.replaceChildren(p);
}

function initDialogs(settings) {
  const intro = document.getElementById('dlg-intro');
  const colofon = document.getElementById('dlg-colofon');
  const fill = () => {
    document.getElementById('intro-text').textContent = field(settings, 'intro');
    document.getElementById('colofon-text').textContent = field(settings, 'colofon');
  };
  fill();
  onLangChange(fill);
  document.getElementById('btn-info').addEventListener('click', () => colofon.showModal());
  [intro, colofon].forEach((dlg) => dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }));
  return { intro, colofon };
}

const STARTBEELD = 8;
const TILE_COLORS = ['var(--hua-paars)', 'var(--hua-groenbeige)', 'var(--hua-beige-55)', 'var(--hua-paars-45)', 'var(--hua-green)', 'var(--hua-red)'];
const TILE_PATTERN = 'pcp' + 'ppc' + 'cpp' + 'pcp';

function buildMosaic(el, points) {
  const photos = points.flatMap((p) => p.media.slice(0, 1).map((m) => m.url));
  let pi = 0;
  let ci = 0;
  const tiles = [...TILE_PATTERN].map((kind, i) => {
    const tile = document.createElement('span');
    if (kind === 'p' && photos.length) {
      tile.style.backgroundImage = `url("${photos[pi++ % photos.length]}")`;
    } else {
      tile.style.background = TILE_COLORS[ci++ % TILE_COLORS.length];
    }
    tile.style.animationDelay = `${i * 60}ms`;
    return tile;
  });
  el.replaceChildren(...tiles);
}

async function registerOffline(settings, points) {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('sw.js');
    const reg = await navigator.serviceWorker.ready;
    const urls = [
      settings.video_file,
      ...points.flatMap((p) => p.media.map((m) => m.url)),
    ].filter(Boolean).map((u) => new URL(u, location.href).href);
    reg.active?.postMessage({ type: 'precache-media', urls });
  } catch (err) {
    console.warn('Offline werking niet beschikbaar', err);
  }
}

async function init() {
  let content;
  try {
    content = await loadContent();
  } catch (err) {
    console.error(err);
    showError('De inhoud kon niet worden geladen. Probeer het later opnieuw.');
    return;
  }
  const { settings, route, points } = content;

  applyStatic();
  const dialogs = initDialogs(settings);
  registerOffline(settings, points);

  let player;
  let idle;

  const map = createMap({
    route,
    points,
    onPointSelect: (p) => sailTo(p),
  });

  let inAttract = true;

  const popup = createStopPopup({
    points,
    onContinue: () => player.play(),
    onStay: () => idle?.start(),
    autoSeconds: settings.stop_seconds ?? 20,
  });

  const info = createPoints({
    points,
    duration: Number(settings.video_duration) || 1,
    onChange: (p) => {
      map.setActive(p ? p.id : null);
      if (!p || !player) return;
      if (inAttract) {
        popup.show(p, { teaser: true });
      } else {
        player.pause();
        popup.show(p);
        playEffect(p.sound);
      }
    },
  });

  const endDlg = document.getElementById('dlg-end');
  const endGrid = document.getElementById('end-grid');
  const first = points[0];
  const last = points[points.length - 1];
  const fillEnd = () => {
    document.getElementById('end-text').textContent = t('eind_tekst', { a: field(first, 'title'), b: field(last, 'title') });
    endGrid.querySelectorAll('.end-card').forEach((b, i) => {
      b.querySelector('.end-card__title').textContent = field(points[i], 'title');
      b.setAttribute('aria-label', t('stop_aria', { n: i + 1, t: field(points[i], 'title') }));
    });
  };
  endGrid.replaceChildren(...points.map((p, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'end-card';
    const m = p.media[0];
    if (m) {
      const img = document.createElement('img');
      img.src = m.url;
      img.alt = '';
      img.loading = 'lazy';
      b.append(img);
    }
    const n = document.createElement('span');
    n.className = 'end-card__num';
    n.textContent = String(i + 1);
    const t = document.createElement('span');
    t.className = 'end-card__title';
    t.textContent = field(p, 'title');
    b.append(n, t);
    b.setAttribute('aria-label', '');
    b.addEventListener('click', () => { endDlg.close('stop'); sailTo(p); });
    li.append(b);
    return li;
  }));
  fillEnd();
  onLangChange(fillEnd);
  endDlg.addEventListener('close', () => {
    if (endDlg.returnValue === 'opnieuw') {
      popup.hide();
      player.seek(0);
      player.play();
    }
  });
  endDlg.addEventListener('click', (e) => { if (e.target === endDlg) endDlg.close(); });

  player = await createPlayer({
    settings,
    points,
    onTime: (t) => {
      map.setTime(t);
      info.update(t);
    },
    onEnded: () => {
      if (mode !== 'zelf' || inAttract || endDlg.open) return;
      popup.hide();
      playEffect('stoomfluit');
      endDlg.returnValue = '';
      endDlg.showModal();
    },
    onState: (playing) => {
      if (playing && !inAttract) startAmbient();
      else stopAmbient();
      if (inAttract || !idle) return;
      if (playing || popup.counting) idle.stop();
      else idle.start();
    },
  });

  const btnSound = document.getElementById('btn-sound');
  const showSound = () => {
    const on = isSoundEnabled();
    btnSound.setAttribute('aria-pressed', String(on));
    document.getElementById('sound-label').textContent = on ? t('geluid_aan') : t('geluid_uit');
  };
  btnSound.addEventListener('click', () => {
    setSoundEnabled(!isSoundEnabled());
    showSound();
  });
  showSound();

  const setAuto = (on) => popup.setAuto(on);
  const autoSub = document.getElementById('start-auto-sub');
  const fillAuto = () => { autoSub.textContent = t('auto_sub', { s: Number(settings.stop_seconds ?? 20) }); };
  if (popup.autoAvailable) {
    fillAuto();
    onLangChange(fillAuto);
  } else {
    document.querySelector('.start-choice__btn--auto').hidden = true;
  }

  const btnLang = document.getElementById('btn-lang');
  const showLang = () => {
    document.getElementById('lang-label').textContent = t('taal_knop');
    btnLang.setAttribute('lang', getLang() === 'nl' ? 'en' : 'nl');
    btnLang.setAttribute('aria-label', t('taal_aria'));
    attractLang.setAttribute('lang', getLang() === 'nl' ? 'en' : 'nl');
    attractLang.setAttribute('aria-label', t('taal_aria'));
  };
  const attractLang = document.getElementById('attract-lang');
  const toggleLang = () => setLang(getLang() === 'nl' ? 'en' : 'nl');
  btnLang.addEventListener('click', toggleLang);
  attractLang.addEventListener('click', toggleLang);
  onLangChange(() => { showLang(); showSound(); });
  showLang();
  let mode = 'zelf';

  function sailTo(p) {
    player.pause();
    player.seek(p.time_start);
    if (inAttract) return;
    popup.show(p);
  }

  info.layout(player.duration);
  document.getElementById('btn-play').addEventListener('click', () => popup.hide());

  window.addEventListener('resize', () => map.invalidateSize());

  const attract = document.getElementById('attract');
  buildMosaic(document.getElementById('attract-mosaic'), points);
  idle = createIdle({ seconds: settings.idle_seconds, onIdle: () => (mode === 'auto' ? resumeAuto() : enterAttract()) });

  function resumeAuto() {
    [dialogs.intro, dialogs.colofon, endDlg].forEach((d) => d.open && d.close());
    setSoundEnabled(true);
    setLang('nl');
    showSound();
    popup.hide();
    player.play();
  }

  function startAuto() {
    mode = 'auto';
    inAttract = false;
    unlockAudio();
    playEffect('stoomfluit');
    attract.hidden = true;
    attractLang.hidden = true;
    setAuto(true);
    player.setLoop(true);
    player.seek(0);
    player.play();
  }

  function enterAttract() {
    inAttract = true;
    stopAmbient();
    setSoundEnabled(true);
    showSound();
    popup.hide();
    idle.stop();
    [dialogs.intro, dialogs.colofon, endDlg].forEach((d) => d.open && d.close());
    player.setLoop(false);
    player.pause();
    player.seek(STARTBEELD);
    attract.hidden = false;
    attractLang.hidden = false;
    attract.focus();
  }

  function leaveAttract() {
    inAttract = false;
    unlockAudio();
    popup.hide();
    attract.hidden = true;
    attractLang.hidden = true;
    player.pause();
    player.seek(0);
    dialogs.intro.showModal();
    idle.start();
  }

  attract.addEventListener('click', leaveAttract);
  dialogs.intro.addEventListener('close', () => {
    if (inAttract || mode !== 'zelf') return;
    playEffect('stoomfluit');
    player.seek(0);
    player.play();
  });

  const startDlg = document.getElementById('dlg-start');
  startDlg.addEventListener('cancel', (e) => e.preventDefault());
  startDlg.addEventListener('close', () => {
    if (startDlg.returnValue === 'auto' && popup.autoAvailable) {
      startAuto();
    } else {
      mode = 'zelf';
      setAuto(false);
      enterAttract();
    }
  });
  inAttract = true;
  player.pause();
  player.seek(0);
  startDlg.showModal();
}

init();
