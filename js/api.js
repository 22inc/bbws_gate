import { APP_CONFIG } from './config.js';

export async function apiGet(sheet, opCode, diCode) {
  const url = `${APP_CONFIG.API_URL}?action=list&sheet=${encodeURIComponent(sheet)}&op_code=${encodeURIComponent(opCode)}&di_code=${encodeURIComponent(diCode)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function apiPost(payload) {
  const res = await fetch(APP_CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadAsset(file, category, opCode, diCode) {
  const base64 = await fileToBase64(file);
  const res = await apiPost({
    action: 'uploadImage',
    op_code: opCode,
    di_code: diCode,
    category,
    fileName: file.name,
    mimeType: file.type || 'image/png',
    base64
  });
  if (!res.ok) throw new Error(res.error || 'Upload gagal');
  return res.file; // { url_lh3, url_direct, fileId }
}
