import { state } from './config.js';

export function renderGateInspector(gate, container) {
  const staff = state.data.staff.find((s) => s.id === gate.ppa_id) || {};
  const photos = String(gate.foto_urls || '')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  container.innerHTML = `
    <div class="info-card">
      <strong>${gate.nomenklatur} — ${gate.jenis_pintu}</strong>
      <div class="brand-sub">${gate.korsda || '-'} / ${gate.kejuron || '-'}</div>
      <p style="font-size:13px">${gate.deskripsi || 'Belum ada deskripsi teknis.'}</p>
      <div class="row-2" style="margin-top:8px">
        <div class="glass-subtle" style="padding:8px">
          <small class="kpi-label">Bukaan Rencana</small>
          <div><strong>${gate.bukaan_rencana ?? 0}%</strong></div>
        </div>
        <div class="glass-subtle" style="padding:8px">
          <small class="kpi-label">Bukaan Aktual</small>
          <div><strong>${gate.bukaan_aktual ?? 0}%</strong></div>
        </div>
      </div>
    </div>

    ${staff.nama ? `
      <div class="popout-card">
        ${staff.foto_popout_url ? `<img class="popout-portrait" src="${staff.foto_popout_url}" alt="${staff.nama}" />` : ''}
        <strong>${staff.nama}</strong>
        <div class="brand-sub">${staff.jabatan || 'PPA'} • ${staff.no_hp || '-'}</div>
      </div>
    ` : ''}

    ${photos.length ? `
      <div class="thumb-row" style="margin-top:12px">
        ${photos.map((url) => `<img src="${url}" alt="Foto ${gate.nomenklatur}" loading="lazy" />`).join('')}
      </div>
    ` : ''}

    ${gate.iframe_360 ? `
      <iframe class="iframe-box" src="${gate.iframe_360}" allowfullscreen loading="lazy"></iframe>
    ` : ''}
  `;
}

export function renderGatesGrid(container, onSelect) {
  container.innerHTML = state.data.gates.map((g) => `
    <div class="info-card" style="cursor:pointer" data-id="${g.id}">
      <strong>${g.nomenklatur}</strong>
      <div class="brand-sub">${g.jenis_pintu} • ${g.kejuron || '-'}</div>
      <div style="margin-top:6px;font-size:12px">Rencana ${g.bukaan_rencana || 0}% | Aktual ${g.bukaan_aktual || 0}%</div>
    </div>
  `).join('') || '<p class="muted">Belum ada data pintu.</p>';

  container.querySelectorAll('[data-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const gate = state.data.gates.find((x) => x.id === el.dataset.id);
      if (gate) onSelect(gate);
    });
  });
}
