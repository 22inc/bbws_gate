import { state } from './config.js';

export function renderRotationAndMt(tableBody, mtContainer, staffContainer, segmentsContainer) {
  tableBody.innerHTML = state.data.rotations.map((r) => `
    <tr>
      <td>${r.kode_gilir || '-'}</td>
      <td>${r.mt_ke || '-'}</td>
      <td>${r.korsda || '-'}</td>
      <td>${r.kejuron || '-'}</td>
      <td>${r.mulai || ''} s/d ${r.selesai || ''}</td>
      <td>${r.target_debit || 0}</td>
      <td><span class="badge badge-accent">${r.status_giliran || 'Antrean'}</span></td>
    </tr>
  `).join('') || '<tr><td colspan="7">Belum ada jadwal gilir air.</td></tr>';

  mtContainer.innerHTML = state.data.mt.map((m) => `
    <div class="info-card">
      <strong>${m.mt_ke} (${m.bulan_mulai} – ${m.bulan_selesai})</strong>
      <div class="brand-sub">Komoditas: ${m.komoditas} • k = ${m.koefisien_k}</div>
    </div>
  `).join('') || '<p class="muted">Belum ada master MT untuk D.I ini.</p>';

  staffContainer.innerHTML = state.data.staff.map((s) => `
    <div class="popout-card">
      ${s.foto_popout_url ? `<img class="popout-portrait" src="${s.foto_popout_url}" alt="${s.nama}" />` : ''}
      <strong>${s.nama}</strong>
      <div class="brand-sub">${s.jabatan} • ${s.korsda || ''} ${s.kejuron || ''}</div>
    </div>
  `).join('') || '<p class="muted">Belum ada data pegawai.</p>';

  segmentsContainer.innerHTML = state.data.segments.map((seg) => `
    <div class="info-card">
      <strong>${seg.pintu_hulu} → ${seg.pintu_hilir}</strong>
      <div class="brand-sub">Panjang: ${seg.panjang_m || 0} m • Progres: ${seg.progres_persen || 0}%</div>
      <p style="font-size:12px">${seg.catatan || ''}</p>
    </div>
  `).join('') || '<p class="muted">Belum ada data ruas Pekarya.</p>';
}
