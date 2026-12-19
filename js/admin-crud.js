import { state } from './config.js';
import { apiPost, uploadAsset } from './api.js';

export function bindAdminCrud({ onSaved, toast }) {
  const gateForm = document.getElementById('adminGateForm');
  const photoInput = document.getElementById('inputGatePhotos');
  const previewBox = document.getElementById('uploadedPhotosPreview');
  const btnPickCoord = document.getElementById('btnPickCoord');
  const btnSavePath = document.getElementById('btnSaveLastDrawn');
  const staffForm = document.getElementById('adminStaffForm');

  photoInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      toast(`Mengunggah ${file.name}...`);
      const uploaded = await uploadAsset(file, 'PINTU', state.op, state.di);
      state.uploadedGatePhotos.push(uploaded.url_lh3);
      previewBox.innerHTML += `<img src="${uploaded.url_lh3}" alt="${file.name}" />`;
    }
  });

  btnPickCoord.addEventListener('click', () => {
    state.pickCoordinateMode = true;
    toast('Klik lokasi pintu di peta untuk mengambil Lat/Lng.');
  });

  gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(gateForm);
    const existing = fd.get('id') ? (state.data.gates.find((g) => g.id === fd.get('id'))?.foto_urls || '') : '';
    const mergedPhotos = [existing, ...state.uploadedGatePhotos].filter(Boolean).join(',');

    const record = Object.fromEntries(fd.entries());
    record.foto_urls = mergedPhotos;

    const res = await apiPost({
      action: 'upsert',
      sheet: 'PINTU',
      op_code: state.op,
      di_code: state.di,
      record
    });

    if (res.ok) {
      state.uploadedGatePhotos = [];
      previewBox.innerHTML = '';
      toast('Data pintu tersimpan.');
      await onSaved();
    } else {
      toast(res.error || 'Gagal menyimpan pintu.');
    }
  });

  btnSavePath.addEventListener('click', async () => {
    if (!state.lastDrawnGeoJson) {
      toast('Gambar polyline/polygon di peta terlebih dahulu.');
      return;
    }
    const kategori = document.getElementById('pathCategory').value;
    const res = await apiPost({
      action: 'upsert',
      sheet: 'PATHS',
      op_code: state.op,
      di_code: state.di,
      record: {
        nama: `${kategori}_${Date.now().toString().slice(-4)}`,
        tipe_geometri: state.lastDrawnGeoJson.geometry.type,
        kategori,
        warna: kategori === 'Primer' ? '#22d3ee' : '#3b82f6',
        geojson: JSON.stringify(state.lastDrawnGeoJson)
      }
    });
    if (res.ok) {
      toast('Path GeoJSON tersimpan.');
      await onSaved();
    }
  });

  staffForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(staffForm);
    const file = document.getElementById('inputStaffPopout').files[0];
    let fotoUrl = '';
    if (file) {
      toast('Mengunggah foto pop-out pegawai...');
      const up = await uploadAsset(file, 'PEGAWAI', state.op, state.di);
      fotoUrl = up.url_lh3;
    }
    const res = await apiPost({
      action: 'upsert',
      sheet: 'PEGAWAI',
      op_code: state.op,
      di_code: state.di,
      record: {
        nama: fd.get('nama'),
        jabatan: fd.get('jabatan'),
        korsda: state.korsda,
        foto_popout_url: fotoUrl
      }
    });
    if (res.ok) {
      staffForm.reset();
      toast('Pegawai tersimpan.');
      await onSaved();
    }
  });
}

export function fillGateForm(gate) {
  const form = document.getElementById('adminGateForm');
  Object.entries(gate).forEach(([k, v]) => {
    if (form.elements[k]) form.elements[k].value = v ?? '';
  });
}
