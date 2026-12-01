const preview = document.getElementById('preview');
if (preview) {
  const start = parseFloat(String(preview.dataset.start || '').replace(',', '.'));
  if (Number.isFinite(start) && start > 0) {
    preview.addEventListener('loadedmetadata', () => { preview.currentTime = start; }, { once: true });
  }
}

document.querySelectorAll('[data-use-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.useTime);
    if (!preview || !input) return;
    input.value = preview.currentTime.toFixed(1);
    input.dispatchEvent(new Event('change'));
    input.focus();
  });
});

document.querySelectorAll('input[type="file"][data-max-bytes]').forEach((input) => {
  const max = Number(input.dataset.maxBytes);
  const msg = document.getElementById(input.getAttribute('aria-describedby'));
  input.addEventListener('change', () => {
    const file = input.files[0];
    const tooBig = file && file.size > max;
    const text = tooBig ? `Dit bestand is ${(file.size / 1048576).toFixed(1)} MB. Het maximum is ${Math.round(max / 1048576)} MB.` : '';
    input.setCustomValidity(text);
    input.setAttribute('aria-invalid', String(Boolean(tooBig)));
    if (msg) { msg.textContent = text; msg.hidden = !tooBig; }
  });
});

const GEBIED = [[52.0878, 5.1150], [52.0927, 5.1255]];
const num = (v) => parseFloat(String(v ?? '').replace(',', '.'));

function dotIcon(label, kind) {
  return L.divIcon({
    className: '',
    html: `<span class="cms-dot cms-dot--${kind}">${label}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

const mapEl = document.getElementById('pick-map');
if (mapEl && window.L) {
  const mode = mapEl.dataset.mode || 'point';
  const route = JSON.parse(mapEl.dataset.route || '[]').map((r) => [num(r.lat), num(r.lng)]);
  const stops = JSON.parse(mapEl.dataset.stops || '[]');
  const currentId = Number(mapEl.dataset.current || 0);
  const lat = document.getElementById('lat');
  const lng = document.getElementById('lng');

  const map = L.map(mapEl, { zoomSnap: 0.25, minZoom: 17.25, maxBounds: GEBIED, maxBoundsViscosity: 1 });
  map.attributionControl.setPrefix(false);
  L.tileLayer('../assets/kaart/{z}/{x}/{y}.jpg', {
    minZoom: 16,
    maxZoom: 21,
    maxNativeZoom: 20,
    bounds: GEBIED,
    attribution: 'Luchtfoto: Beeldmateriaal Nederland / PDOK (CC BY 4.0)',
  }).addTo(map);

  const halo = L.polyline(route, { color: '#ffffff', weight: 9, opacity: 0.85 }).addTo(map);
  const line = L.polyline(route, { color: '#247065', weight: 4 }).addTo(map);
  if (route.length > 1) map.fitBounds(line.getBounds(), { padding: [30, 30] });
  else map.setView([52.0903, 5.1203], 18);

  stops.forEach((s, i) => {
    if (mode === 'point' && s.id === currentId) return;
    L.marker([num(s.lat), num(s.lng)], {
      icon: dotIcon(s.n ?? i + 1, 'stop'),
      title: s.title,
      interactive: false,
      keyboard: false,
    }).addTo(map);
  });

  const current = () => {
    const a = num(lat?.value);
    const b = num(lng?.value);
    return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
  };
  const currentStop = stops.find((s) => s.id === currentId);
  const label = mode === 'point' ? (currentStop ? currentStop.n : '+') : '+';

  let marker = null;
  const place = (latlng) => {
    if (marker) {
      marker.setLatLng(latlng);
      return;
    }
    marker = L.marker(latlng, { icon: dotIcon(label, 'current'), draggable: true, keyboard: false, zIndexOffset: 1000 }).addTo(map);
    marker.on('dragend', () => {
      const p = marker.getLatLng();
      lat.value = p.lat.toFixed(6);
      lng.value = p.lng.toFixed(6);
    });
  };
  if (current()) place(current());

  map.on('click', (e) => {
    lat.value = e.latlng.lat.toFixed(6);
    lng.value = e.latlng.lng.toFixed(6);
    place(e.latlng);
  });
  [lat, lng].forEach((el) => el?.addEventListener('change', () => { if (current()) place(current()); }));

  if (mode === 'route') {
    const rows = [...document.querySelectorAll('input[name^="lat_row["]')].map((latIn) => {
      const i = latIn.name.match(/\[(\d+)\]/)[1];
      return { latIn, lngIn: document.querySelector(`input[name="lng_row[${i}]"]`), i: Number(i) };
    });
    rows.forEach((row, k) => {
      const m = L.marker([num(row.latIn.value), num(row.lngIn.value)], {
        icon: dotIcon('', 'ijkpunt'),
        draggable: true,
        keyboard: false,
        title: `IJkpunt ${k + 1}`,
      }).addTo(map);
      m.on('drag', () => {
        route[k] = [m.getLatLng().lat, m.getLatLng().lng];
        line.setLatLngs(route);
        halo.setLatLngs(route);
      });
      m.on('dragend', () => {
        const p = m.getLatLng();
        row.latIn.value = p.lat.toFixed(6);
        row.lngIn.value = p.lng.toFixed(6);
        row.latIn.closest('tr')?.classList.add('is-changed');
      });
    });
  }
}
