export const APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbyLDM1OpUwVjsT32H-Xh3-D3yaKBRu5EZT1Zmto6yXKf2frn7m8ct6Y7AUhKAfKrPRDHQ/exec',
  OPS: {
    OP1: { label: 'OP I',   dis: ['DI_CONTOH_1'] },
    OP2: { label: 'OP II',  dis: ['DI_CONTOH_2'] },
    OP3: { label: 'OP III', dis: ['DI_BARU', 'DI_POROLINGGO'] },
    OP5: { label: 'OP V',   dis: ['DI_CONTOH_5'] }
  },
  DEFAULT_OP: 'OP3',
  DEFAULT_DI: 'DI_BARU',
  DEFAULT_CENTER: [-8.4124, 114.1872],
  THRESHOLDS: { normal: 0.85, warn: 0.60 }
};

export const state = {
  op: APP_CONFIG.DEFAULT_OP,
  di: APP_CONFIG.DEFAULT_DI,
  korsda: '',
  view: 'map',
  pickCoordinateMode: false,
  lastDrawnGeoJson: null,
  uploadedGatePhotos: [],
  data: {
    gates: [],
    segments: [],
    staff: [],
    rotations: [],
    mt: [],
    paths: []
  }
};
