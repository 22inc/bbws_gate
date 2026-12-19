import { APP_CONFIG, state } from './config.js';
import { apiGet } from './api.js';
import { initMap, renderMapLayers } from './map.js';
import { renderGateInspector, renderGatesGrid } from './gates.js';
import { renderRotationAndMt } from './rotation.js';
import { bindAdminCrud, fillGateForm } from './admin-crud.js';

const toastEl = document.getElementById('toast');
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function initSelectors() {
  const opSel = document.getElementById('selectOp');
  const diSel = document.getElementById('selectDi');
  const korSel = document.getElementById('selectKorsda');

  opSel.innerHTML = Object.entries(APP_CONFIG.OPS)
    .map(([code, meta]) => `<option value="${code}">${meta.label}</option>`)
    .join('');
  opSel.value = state.op;

  const populateDi = () => {
    const list = APP_CONFIG.OPS[state.op]?.dis || ['DI_BARU'];
    diSel.innerHTML = list.map((d) => `<option value="${d}">${d}</option>`).join('');
    if (!list.includes(state.di)) state.di = list[0];
    diSel.value = state.di;
  };
  populateDi();

  opSel.addEventListener('change', async () => {
    state.op = opSel.value;
    populateDi();
    await loadAllData();
  });
  diSel.addEventListener('change', async () => {
    state.di = diSel.value;
    await loadAllData();
  });
  korSel.addEventListener('change', () => {
    state.korsda = korSel.value;
    renderMapLayers(handleSelectGate);
  });
}

function initNavigation() {
  const switchView = (view) => {
    state.view = view;
    document.querySelectorAll('.view').forEach((el) => el.classList.toggle('active', el.id === `view-${view}`));
    document.querySelectorAll('.nav-item, .m-nav').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  };

  document.querySelectorAll('.nav-item, .m-nav').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('.tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  document.getElementById('btnToggleAdmin').addEventListener('click', () => {
    document.querySelector('.tab-btn[data-tab="admin"]').click();
  });

  document.getElementById('btnExportWa').addEventListener('click', () => {
    const txt = document.getElementById('waReportPreview').value;
    navigator.clipboard?.writeText(txt);
    toast('Format laporan WA disalin.');
  });
}

function handleSelectGate(gate) {
  document.querySelector('.tab-btn[data-tab="inspect"]').click();
  renderGateInspector(gate, document.getElementById('inspectorContent'));
  fillGateForm(gate);
}

function updateKpiAndWa() {
  const avgProg = state.data.segments.length
    ? Math.round(state.data.segments.reduce((a, b) => a + Number(b.progres_persen || 0), 0) / state.data.segments.length)
    : 0;
  document.getElementById('kpiProgress').textContent = `${avgProg}%`;

  const aktif = state.data.rotations.filter((r) => String(r.status_giliran).toUpperCase().includes('AKTIF')).map((r) => r.kejuron).join(', ') || '-';
  document.getElementById('waReportPreview').value = [
    `LAPORAN HARIAN — ${state.op} / ${state.di}`,
    `KorSDA Filter : ${state.korsda || 'Semua'}`,
    `Kejuron Aktif : ${aktif}`,
    `Jumlah Pintu  : ${state.data.gates.length}`,
    `Progres Ruas  : ${avgProg}%`
  ].join('\n');
}

async function loadAllData() {
  try {
    const [gates, segments, staff, rotations, mt, paths] = await Promise.all([
      apiGet('PINTU', state.op, state.di),
      apiGet('RUAS', state.op, state.di),
      apiGet('PEGAWAI', state.op, state.di),
      apiGet('GILIR_AIR', state.op, state.di),
      apiGet('POLA_TANAM', state.op, state.di),
      apiGet('PATHS', state.op, state.di)
    ]);

    state.data.gates = gates.data || [];
    state.data.segments = segments.data || [];
    state.data.staff = staff.data || [];
    state.data.rotations = rotations.data || [];
    state.data.mt = mt.data || [];
    state.data.paths = paths.data || [];

    renderMapLayers(handleSelectGate);
    renderGatesGrid(document.getElementById('gatesList'), handleSelectGate);
    renderRotationAndMt(
      document.getElementById('rotationTableBody'),
      document.getElementById('mtList'),
      document.getElementById('staffList'),
      document.getElementById('segmentsList')
    );
    updateKpiAndWa();
  } catch (err) {
    toast(`Mode offline/fallback: ${err.message}`);
  }
}

initSelectors();
initNavigation();

initMap(
  handleSelectGate,
  (lat, lng) => {
    const form = document.getElementById('adminGateForm');
    form.elements.lat.value = lat;
    form.elements.lng.value = lng;
    state.pickCoordinateMode = false;
    toast(`Koordinat diambil: ${lat}, ${lng}`);
  },
  (geoJson) => {
    state.lastDrawnGeoJson = geoJson;
    toast('Path/area digambar. Klik "Simpan Path" untuk ke GAS.');
  }
);

bindAdminCrud({ onSaved: loadAllData, toast });
loadAllData();
