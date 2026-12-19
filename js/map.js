import { APP_CONFIG, state } from './config.js';

let map, layersGroup, drawnItems;

export function initMap(onSelectGate, onPickCoord, onDrawn) {
  map = L.map('mapCanvas').setView(APP_CONFIG.DEFAULT_CENTER, 13);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OSM / CARTO'
  }).addTo(map);

  layersGroup = L.layerGroup().addTo(map);
  drawnItems = new L.FeatureGroup().addTo(map);

  const drawControl = new L.Control.Draw({
    edit: { featureGroup: drawnItems },
    draw: {
      polygon: true,
      polyline: true,
      marker: false,
      circle: false,
      circlemarker: false,
      rectangle: false
    }
  });
  map.addControl(drawControl);

  map.on(L.Draw.Event.CREATED, (e) => {
    drawnItems.clearLayers();
    drawnItems.addLayer(e.layer);
    onDrawn(e.layer.toGeoJSON());
  });

  map.on('click', (e) => {
    if (state.pickCoordinateMode) {
      onPickCoord(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6));
    }
  });

  renderMapLayers(onSelectGate);
}

export function renderMapLayers(onSelectGate) {
  if (!layersGroup) return;
  layersGroup.clearLayers();

  const activeKeju = new Set(
    state.data.rotations
      .filter((r) => String(r.status_giliran).toUpperCase().includes('AKTIF'))
      .map((r) => String(r.kejuron).toLowerCase())
  );

  // Path Saluran & Area Persawahan
  state.data.paths.forEach((p) => {
    try {
      const geo = typeof p.geojson === 'string' ? JSON.parse(p.geojson) : p.geojson;
      const isSawah = String(p.kategori).toLowerCase() === 'sawah';
      const isActive = activeKeju.has(String(p.nama).toLowerCase());

      const style = isSawah
        ? {
            color: isActive ? '#22c55e' : '#64748b',
            fillColor: isActive ? '#22c55e' : '#475569',
            fillOpacity: isActive ? 0.30 : 0.12,
            weight: 2
          }
        : {
            color: p.warna || (p.kategori === 'Primer' ? '#22d3ee' : '#3b82f6'),
            weight: p.kategori === 'Primer' ? 4 : 2.5
          };

      L.geoJSON(geo, { style }).bindPopup(`<strong>${p.nama}</strong><br/>${p.kategori}`).addTo(layersGroup);
    } catch (_) {}
  });

  // Titik Pintu Air
  state.data.gates
    .filter((g) => !state.korsda || String(g.korsda).toLowerCase() === state.korsda.toLowerCase())
    .forEach((g) => {
      const lat = Number(g.lat);
      const lng = Number(g.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#eef5ff',
        weight: 2,
        fillColor: '#22d3ee',
        fillOpacity: 0.95
      }).addTo(layersGroup);

      marker.bindTooltip(`${g.nomenklatur} (${g.jenis_pintu})`);
      marker.on('click', () => onSelectGate(g));
    });
}
