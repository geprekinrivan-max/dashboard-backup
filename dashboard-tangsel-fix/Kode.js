const SHEET_DATA = 'DATA_HARIAN';
const SHEET_MASTER = 'MASTER_OUTLET';
const SHEET_TARGET = 'TARGET DES';
const SHEET_AKSES = 'AKSES_EMAIL';
const BATAS_GAS_PERSEN = 1.03; // Batas maksimal aman 1,03% dari omset

const ROLE_LEADER = 'LEADER';
const ROLE_SPV = 'SPV';
const ROLE_TM = 'TM';

const SEGMENT_CHANNELS = [
  { key: 'reguler', label: 'Reguler' },
  { key: 'pesanan', label: 'Pesanan' },
  { key: 'gofood', label: 'GoFood' },
  { key: 'grabfood', label: 'GrabFood' },
  { key: 'shopeefood', label: 'ShopeeFood' },
  { key: 'qpon', label: 'Qpon' },
  { key: 'tiktokshop', label: 'TikTok Shop' }
];

const MINGGU_RANGES = {
  1: { label: 'Minggu 1 (Tgl 1–7)', startDay: 1, endDay: 7 },
  2: { label: 'Minggu 2 (Tgl 8–14)', startDay: 8, endDay: 14 },
  3: { label: 'Minggu 3 (Tgl 15–21)', startDay: 15, endDay: 21 },
  4: { label: 'Minggu 4 (Tgl 22–28)', startDay: 22, endDay: 28 },
  5: { label: 'Minggu 5 (Tgl 29–30/31)', startDay: 29, endDay: 31 }
};

const NAMA_BULAN_ID = {
  1: 'JANUARI', 2: 'FEBRUARI', 3: 'MARET', 4: 'APRIL',
  5: 'MEI', 6: 'JUNI', 7: 'JULI', 8: 'AGUSTUS',
  9: 'SEPTEMBER', 10: 'OKTOBER', 11: 'NOVEMBER', 12: 'DESEMBER'
};

/**
 * Mengembalikan URL utama Web App yang berakhiran /exec
 */
function getAppBaseUrl() {
  const rawUrl = ScriptApp.getService().getUrl() || '';
  return rawUrl.split('?')[0].replace(/\/dev$/, '/exec');
}

/**
 * Normalisasi nama outlet ke format standar tampilan "G. Nama Outlet"
 */
function normalizeOutlet_(rawOutlet) {
  let clean = String(rawOutlet || '').trim();
  if (!clean) return '';

  clean = clean.replace(/^G\.?\s*/i, '').trim();
  clean = clean.replace(/\s+(Tgr|Tangsel|Tangerang Selatan|Tangerang)$/i, '').trim();
  clean = clean.replace(/^H\.\s*Abdul\s*Gani$/i, 'H.Abdul Gani');
  clean = clean.replace(/^Arya\s*Wangsakara(\s*Express)?$/i, 'Aryawangsakara');
  clean = clean.replace(/^Dr\.\s*Setia\s*Budi$/i, 'DR. Setia Budi');

  return 'G. ' + clean;
}

/**
 * Kunci kanonik alfanumerik huruf kecil untuk pencocokan 100% akurat antar sheet
 * Contoh: "G. H.Abdul Gani" & "H. Abdul Gani Tangsel" -> "habdulgani"
 */
function canonicalOutletKey_(rawOutlet) {
  const norm = normalizeOutlet_(rawOutlet);
  return norm
    .replace(/^G\.?\s*/i, '')
    .replace(/express/gi, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/**
 * Parsing angka Rupiah berformat Indonesia ("Rp60.066.535,07" -> 60066535.07)
 */
function parseRupiahNumber_(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  let str = String(val || '').trim();
  if (!str) return 0;
  str = str.replace(/Rp/gi, '').replace(/\s+/g, '');
  if (str.indexOf(',') !== -1 && str.indexOf('.') !== -1) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.indexOf('.') !== -1 && /\.\d{3}(\.|$)/.test(str)) {
    str = str.replace(/\./g, '');
  } else if (str.indexOf(',') !== -1) {
    str = str.replace(',', '.');
  }
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

function normalizeRole_(rawRole) {
  const r = String(rawRole || 'LEADER').trim().toUpperCase();
  if (r === 'TM' || r === 'TERRITORIAL' || r === 'TERRITORIAL MANAGER') return ROLE_TM;
  if (r === 'SPV' || r === 'SUPERVISOR') return ROLE_SPV;
  return ROLE_LEADER;
}

function getMapAksesTerdaftar_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_AKSES);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_AKSES);
    sheet.appendRow(['Email Terdaftar', 'Role', 'Keterangan / Nama', 'Outlet']);
    sheet.appendRow(['geprekinrivan@gmail.com', 'SPV', 'SPV Asep Rivan', '']);
    sheet.getRange('A1:D1').setFontWeight('bold');
  }

  const mapAkses = {};
  if (sheet.getLastRow() > 1) {
    const lastCol = Math.max(sheet.getLastColumn(), 4);
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getValues();
    rows.forEach(r => {
      const em = String(r[0] || '').trim().toLowerCase();
      if (em) {
        mapAkses[em] = {
          role: normalizeRole_(r[1]),
          nama: String(r[2] || '').trim(),
          outlet: r[3] ? normalizeOutlet_(r[3]) : ''
        };
      }
    });
  }
  return mapAkses;
}

function loginManualEmail(emailInput) {
  const emailUser = String(emailInput || '').trim().toLowerCase();
  if (!emailUser || emailUser.indexOf('@') === -1) {
    return {
      diizinkan: false,
      email: '',
      role: '',
      token: '',
      pesan: 'Silakan masukkan alamat email yang terdaftar terlebih dahulu.'
    };
  }

  const mapAkses = getMapAksesTerdaftar_();
  const aksesInfo = mapAkses[emailUser];
  if (!aksesInfo) {
    return {
      diizinkan: false,
      email: emailUser,
      role: '',
      token: '',
      pesan: 'Maaf, email (' + emailUser + ') tidak terdaftar untuk mengakses aplikasi Jobdesk Daily Leader.'
    };
  }

  const token = Utilities.getUuid();
  const cache = CacheService.getScriptCache();
  cache.put('jdl_sess_' + token, JSON.stringify({
    email: emailUser,
    role: aksesInfo.role,
    nama: aksesInfo.nama,
    outlet: aksesInfo.outlet
  }), 21600);

  return {
    diizinkan: true,
    email: emailUser,
    role: aksesInfo.role,
    nama: aksesInfo.nama,
    outletDefault: aksesInfo.outlet,
    token: token,
    baseUrl: getAppBaseUrl(),
    pesan: 'Akses diizinkan (' + aksesInfo.role + ')'
  };
}

function validasiSesiLogin_(token, emailUser, allowedRoles) {
  const cleanToken = String(token || '').trim();
  const cleanEmail = String(emailUser || '').trim().toLowerCase();
  if (!cleanToken || !cleanEmail) {
    throw new Error('Sesi login belum aktif. Silakan masukkan email dan klik MASUK APLIKASI.');
  }

  const cache = CacheService.getScriptCache();
  const rawSess = cache.get('jdl_sess_' + cleanToken);
  if (!rawSess) {
    throw new Error('Sesi login tidak valid atau sudah berakhir. Silakan login ulang.');
  }

  let sessObj;
  try {
    sessObj = JSON.parse(rawSess);
  } catch (e) {
    throw new Error('Format sesi tidak valid. Silakan login ulang.');
  }

  const cachedEmail = String(sessObj.email || '').trim().toLowerCase();
  if (!cachedEmail || cachedEmail !== cleanEmail) {
    throw new Error('Sesi login tidak cocok dengan email aktif. Silakan login ulang.');
  }

  const mapAkses = getMapAksesTerdaftar_();
  const aksesInfo = mapAkses[cleanEmail];
  if (!aksesInfo) {
    throw new Error('Maaf, email (' + cleanEmail + ') tidak terdaftar untuk mengakses aplikasi Jobdesk Daily Leader.');
  }

  const currentRole = aksesInfo.role;
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(currentRole)) {
    throw new Error('Akses ditolak! Role ' + currentRole + ' tidak memiliki izin untuk fitur/halaman ini.');
  }

  return { email: cleanEmail, role: currentRole, nama: aksesInfo.nama, outlet: aksesInfo.outlet };
}

function logoutSesi(token) {
  const cleanToken = String(token || '').trim();
  if (cleanToken) {
    CacheService.getScriptCache().remove('jdl_sess_' + cleanToken);
  }
  return true;
}

function doGet(e) {
  let rawPage = '';
  if (e && e.parameter) {
    rawPage = e.parameter.page || e.parameter[''] || '';
  }
  if (!rawPage && e && e.queryString) {
    rawPage = String(e.queryString).replace(/^=/, '');
  }

  const page = String(rawPage || 'input').trim().toLowerCase();

  let fileName = 'InputForm';
  let pageTitle = 'Input Closing & Segmentasi Mingguan - Jobdesk Daily Leader';

  if (page === 'spv' || page === 'rekapspv') {
    fileName = 'RekapSpv';
    pageTitle = 'Rekap SPV (Harian & Mingguan/Bulanan) - Jobdesk Daily Leader';
  } else if (page === 'tm' || page === 'territorial' || page === 'rekaptm') {
    fileName = 'RekapTm';
    pageTitle = 'Rekap Territorial Manager (Harian & Mingguan/Bulanan) - Jobdesk Daily Leader';
  }

  const execUrl = getAppBaseUrl();
  const tpl = HtmlService.createTemplateFromFile(fileName);
  tpl.forceLoggedOut = true;
  tpl.execUrl = execUrl;
  tpl.baseUrl = execUrl;
  tpl.urlInput = execUrl;
  tpl.urlSpv = execUrl + '?=RekapSpv';
  tpl.urlTm = execUrl + '?=RekapTm';

  return tpl.evaluate()
    .setTitle(pageTitle)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Mengambil master outlet, SPV, dan target bulanan dari:
 * 1. Sheet 'MASTER_OUTLET' (A2:C40 -> Nama Outlet, Target Bulanan, Nama SPV)
 * 2. Sheet 'TARGET DES' (A3:E42 -> Tahun, Bulan, Outlet, Nama SPV, Target Omset)
 */
function getMasterData(emailUser, sessionToken, bulanTahunOptional) {
  validasiSesiLogin_(sessionToken, emailUser, [ROLE_LEADER, ROLE_SPV, ROLE_TM]);

  const bulanClean = /^\d{4}-\d{2}$/.test(String(bulanTahunOptional || '').trim())
    ? String(bulanTahunOptional).trim()
    : Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');

  const cacheKey = 'jdl_master_v2_' + bulanClean;
  const cache = CacheService.getScriptCache();
  const cached = cache.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const [tahunStr, bulanStr] = bulanClean.split('-');
  const targetTahun = parseInt(tahunStr, 10);
  const targetBulanNama = NAMA_BULAN_ID[parseInt(bulanStr, 10)] || '';

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const mapHasil = {};

  // 1. Base dari MASTER_OUTLET (A2:C)
  const sheetMaster = ss.getSheetByName(SHEET_MASTER);
  if (sheetMaster && sheetMaster.getLastRow() > 1) {
    const rowsMaster = sheetMaster.getRange(2, 1, sheetMaster.getLastRow() - 1, 3).getValues();
    rowsMaster.forEach(r => {
      const outletDisp = normalizeOutlet_(r[0]);
      const key = canonicalOutletKey_(r[0]);
      const targetVal = parseRupiahNumber_(r[1]);
      const spvVal = String(r[2] || '').trim();
      if (key && outletDisp) {
        mapHasil[key] = {
          outlet: outletDisp,
          target: targetVal,
          spv: spvVal || 'Asep Rivan'
        };
      }
    });
  }

  // 2. Override / lengkapi target aktual dari TARGET DES (A3:E)
  const sheetTarget = ss.getSheetByName(SHEET_TARGET);
  if (sheetTarget && sheetTarget.getLastRow() >= 3) {
    const rowsTarget = sheetTarget.getRange(3, 1, sheetTarget.getLastRow() - 2, 5).getValues();
    rowsTarget.forEach(r => {
      const rowTahun = parseInt(String(r[0] || '').trim(), 10);
      const rowBulan = String(r[1] || '').trim().toUpperCase();
      const rawOutlet = String(r[2] || '').trim();
      const rowSpv = String(r[3] || '').trim();
      const rowTarget = parseRupiahNumber_(r[4]);

      if (!rawOutlet) return;

      const cocokTahun = isNaN(rowTahun) || rowTahun === targetTahun;
      const cocokBulan = !rowBulan || rowBulan === targetBulanNama;

      if (cocokTahun && cocokBulan) {
        const key = canonicalOutletKey_(rawOutlet);
        const outletDisp = mapHasil[key] ? mapHasil[key].outlet : normalizeOutlet_(rawOutlet);
        mapHasil[key] = {
          outlet: outletDisp,
          target: rowTarget > 0 ? rowTarget : (mapHasil[key] ? mapHasil[key].target : 0),
          spv: rowSpv || (mapHasil[key] ? mapHasil[key].spv : 'Asep Rivan')
        };
      }
    });
  }

  const hasil = Object.keys(mapHasil).map(k => mapHasil[k]);
  cache.put(cacheKey, JSON.stringify(hasil), 300);
  return hasil;
}

function parseStatusS2(rawVal, dispVal) {
  const txt = String(dispVal || rawVal || '').trim();
  const up = txt.toUpperCase();
  if (rawVal === true || up === 'TRUE' || up === 'SUDAH SETOR MALAM INI') {
    return { status: 'Sudah Setor Malam Ini', isDone: true, isPending: false };
  }
  if (up === 'SUDAH SETOR (H+1)') {
    return { status: 'Sudah Setor (H+1)', isDone: true, isPending: false };
  }
  if (up.indexOf('PENDING') !== -1 || up.indexOf('BRANKAS') !== -1 || up.indexOf('H+1') !== -1) {
    return { status: 'Pending H+1 (Brankas)', isDone: false, isPending: true };
  }
  return { status: 'Belum Disetor', isDone: false, isPending: false };
}

function emptySegMap() {
  const map = {};
  SEGMENT_CHANNELS.forEach(ch => {
    map[ch.key] = { sales: 0, cu: 0 };
  });
  return map;
}

/**
 * Membaca Kolom Q (index 16) s/d Kolom AD (index 29) dari DATA_HARIAN
 */
function parseSegFromRow(rowValues) {
  const seg = emptySegMap();
  let offset = 16; // Q = index 16
  SEGMENT_CHANNELS.forEach(ch => {
    seg[ch.key].sales = Number(rowValues[offset]) || 0;
    seg[ch.key].cu = Number(rowValues[offset + 1]) || 0;
    offset += 2;
  });
  return seg;
}

function ensureDataHeaders(sheet) {
  const headers = [
    'Timestamp', 'Tanggal', 'SPV', 'Outlet', 'Actual Sales', 'Jumlah CU',
    'Thawing', 'Tab/Hp', 'Uang Modal', 'Jam Transaksi',
    'Setoran S1', 'Setoran S2', 'Uang Plus', 'Waste Nasi', 'Pembelian Gas', 'Email Penginput'
  ];
  SEGMENT_CHANNELS.forEach(ch => {
    headers.push(ch.label + ' Sales', ch.label + ' CU');
  });

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  } else if (sheet.getLastColumn() < headers.length) {
    const startCol = Math.max(sheet.getLastColumn() + 1, 16);
    const missingHeaders = headers.slice(startCol - 1);
    if (missingHeaders.length > 0) {
      sheet.getRange(1, startCol, 1, missingHeaders.length).setValues([missingHeaders]);
    }
  }
}

function formatTanggalCell_(rawCell, dispCell) {
  if (rawCell instanceof Date && !isNaN(rawCell.getTime())) {
    return Utilities.formatDate(rawCell, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  const str = String(dispCell || rawCell || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) {
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  return str;
}

function cekStatusSubmitSales(tanggalStr, outlet, emailUser, sessionToken) {
  validasiSesiLogin_(sessionToken, emailUser, [ROLE_LEADER, ROLE_SPV, ROLE_TM]);

  const tglClean = String(tanggalStr || '').trim();
  const targetKey = canonicalOutletKey_(outlet);
  if (!tglClean || !targetKey) {
    return { sudahSubmit: false, sales: 0, cu: 0, sudahSegmentasi: false, segSales: 0 };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA);
  if (!sheet || sheet.getLastRow() <= 1) {
    return { sudahSubmit: false, sales: 0, cu: 0, sudahSegmentasi: false, segSales: 0 };
  }

  const lastRow = sheet.getLastRow();
  const lastCol = Math.max(sheet.getLastColumn(), 30);
  const rawValues = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  const dispValues = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();

  for (let i = 0; i < rawValues.length; i++) {
    const r = rawValues[i];
    const tglRow = formatTanggalCell_(r[1], dispValues[i][1]);
    const rowKey = canonicalOutletKey_(dispValues[i][3] || r[3]);

    if (tglRow === tglClean && rowKey === targetKey) {
      const valSales = Number(r[4]) || 0;
      const valCu = Number(r[5]) || 0;
      let totalSegSales = 0;
      for (let c = 16; c < 30; c += 2) {
        totalSegSales += Number(r[c]) || 0;
      }
      return {
        sudahSubmit: valSales > 0,
        sales: valSales,
        cu: valCu,
        sudahSegmentasi: totalSegSales > 0,
        segSales: totalSegSales
      };
    }
  }

  return { sudahSubmit: false, sales: 0, cu: 0, sudahSegmentasi: false, segSales: 0 };
}

function simpanLaporan(form, emailUser, sessionToken) {
  const sess = validasiSesiLogin_(sessionToken, emailUser, [ROLE_LEADER, ROLE_SPV, ROLE_TM]);
  const activeEmail = sess.email;

  const tanggalStr = String(form.tanggal || '').trim();
  const spv = String(form.spv || '').trim();
  const outlet = normalizeOutlet_(form.outlet);
  const outletKey = canonicalOutletKey_(form.outlet);
  const tabHp = String(form.tabHp || '').trim();
  const uangModal = String(form.uangModal || '').trim();
  const jamTransaksi = String(form.jamTransaksi || '').trim();
  const s2Status = String(form.s2 || '').trim();

  if (!tanggalStr || !spv || !outlet || !tabHp || !uangModal || !jamTransaksi || !s2Status) {
    throw new Error('Data tidak lengkap! Pastikan Tanggal, SPV, Outlet, Posisi Tab/HP, Uang Modal, Jam Transaksi, dan Status Setoran S2 terisi.');
  }
  if (form.sales === '' || form.sales === null || Number(form.sales) <= 0) {
    throw new Error('Actual Sales wajib diisi dan harus lebih dari Rp0!');
  }
  if (form.cu === '' || form.cu === null || Number(form.cu) <= 0) {
    throw new Error('Jumlah CU wajib diisi dan harus lebih dari 0!');
  }
  if (form.uangPlus === '' || form.uangPlus === null || Number(form.uangPlus) < 0) {
    throw new Error('Uang Plus wajib diisi (ketik 0 jika tidak ada)!');
  }
  if (form.wasteNasi === '' || form.wasteNasi === null || Number(form.wasteNasi) < 0) {
    throw new Error('Waste Nasi wajib diisi (ketik 0 jika tidak ada)!');
  }
  if (form.gas === '' || form.gas === null || Number(form.gas) < 0) {
    throw new Error('Pembelian Gas wajib diisi (ketik 0 jika tidak ada pembelian)!');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_DATA);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_DATA);
  }
  ensureDataHeaders(sheet);

  const lastRow = sheet.getLastRow();
  let rowIndex = -1;
  let existingSegCells = null;

  if (lastRow > 1) {
    const data = sheet.getRange(2, 1, lastRow - 1, 30).getValues();
    const disp = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
    for (let i = 0; i < data.length; i++) {
      const tglRow = formatTanggalCell_(data[i][1], disp[i][1]);
      if (tglRow === tanggalStr && canonicalOutletKey_(disp[i][3] || data[i][3]) === outletKey) {
        rowIndex = i + 2;
        existingSegCells = SEGMENT_CHANNELS.reduce((acc, _, idx) => {
          acc.push(Number(data[i][16 + idx * 2]) || 0, Number(data[i][17 + idx * 2]) || 0);
          return acc;
        }, []);
        break;
      }
    }
  }

  const segCells = existingSegCells || SEGMENT_CHANNELS.reduce((acc) => {
    acc.push(0, 0);
    return acc;
  }, []);

  const barisBaru = [
    new Date(),
    tanggalStr,
    spv,
    outlet,
    Number(form.sales),
    Number(form.cu),
    Boolean(form.thawing),
    tabHp,
    uangModal,
    jamTransaksi,
    Boolean(form.s1),
    s2Status,
    Number(form.uangPlus),
    Number(form.wasteNasi),
    Number(form.gas),
    activeEmail
  ].concat(segCells);

  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, barisBaru.length).setValues([barisBaru]);
    return 'Data tanggal ' + tanggalStr + ' untuk ' + outlet + ' berhasil diperbarui!';
  } else {
    sheet.appendRow(barisBaru);
    return 'Laporan closing ' + outlet + ' (' + spv + ') tanggal ' + tanggalStr + ' berhasil disimpan!';
  }
}

function simpanSegmentasiMingguan(payload, emailUser, sessionToken) {
  const sess = validasiSesiLogin_(sessionToken, emailUser, [ROLE_LEADER, ROLE_SPV, ROLE_TM]);
  const activeEmail = sess.email;

  const bulanTahun = String(payload.bulanTahun || '').trim();
  const mingguId = parseInt(payload.mingguId, 10);
  const spv = String(payload.spv || '').trim();
  const outlet = normalizeOutlet_(payload.outlet);
  const outletKey = canonicalOutletKey_(payload.outlet);

  if (!bulanTahun || !MINGGU_RANGES[mingguId] || !spv || !outlet) {
    throw new Error('Pastikan Bulan, Periode Mingguan, SPV, dan Outlet sudah dipilih.');
  }

  const [yStr, mStr] = bulanTahun.split('-');
  const tahun = parseInt(yStr, 10);
  const bulan = parseInt(mStr, 10);
  const maxHariBulan = new Date(tahun, bulan, 0).getDate();
  const rangeDef = MINGGU_RANGES[mingguId];
  const tanggalTargetHari = Math.min(rangeDef.endDay, maxHariBulan);
  if (tanggalTargetHari < rangeDef.startDay) {
    throw new Error('Periode minggu tersebut tidak tersedia pada bulan ' + bulanTahun);
  }

  const tanggalStr = `${bulanTahun}-${String(tanggalTargetHari).padStart(2, '0')}`;
  const segInput = payload.segments || {};
  let totalSegSales = 0;
  let totalSegCu = 0;
  const segCells = [];

  SEGMENT_CHANNELS.forEach(ch => {
    const item = segInput[ch.key] || {};
    if (item.sales === '' || item.sales === null || item.sales === undefined || item.cu === '' || item.cu === null || item.cu === undefined) {
      throw new Error('Field Sales dan CU untuk channel ' + ch.label + ' wajib diisi (ketik 0 jika nihil).');
    }
    const sVal = Number(item.sales);
    const cVal = Number(item.cu);
    if (isNaN(sVal) || sVal < 0 || isNaN(cVal) || cVal < 0) {
      throw new Error('Nilai Sales dan CU channel ' + ch.label + ' tidak boleh negatif.');
    }
    totalSegSales += sVal;
    totalSegCu += cVal;
    segCells.push(sVal, cVal);
  });

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_DATA);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_DATA);
  }
  ensureDataHeaders(sheet);

  const lastRow = sheet.getLastRow();
  let rowIndex = -1;
  if (lastRow > 1) {
    const data = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
    const disp = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
    for (let i = 0; i < data.length; i++) {
      const tglRow = formatTanggalCell_(data[i][1], disp[i][1]);
      if (tglRow === tanggalStr && canonicalOutletKey_(disp[i][3] || data[i][3]) === outletKey) {
        rowIndex = i + 2;
        break;
      }
    }
  }

  if (rowIndex > 0) {
    // Kolom Q = kolom ke-17 (1-based)
    sheet.getRange(rowIndex, 17, 1, segCells.length).setValues([segCells]);
    sheet.getRange(rowIndex, 16).setValue(activeEmail);
    return `Segmentasi ${rangeDef.label} untuk ${outlet} (ref. ${tanggalStr}) berhasil diperbarui! Total: Rp${Math.round(totalSegSales).toLocaleString('id-ID')} | ${Math.round(totalSegCu).toLocaleString('id-ID')} CU.`;
  } else {
    const barisBaru = [
      new Date(),
      tanggalStr,
      spv,
      outlet,
      0,
      0,
      false,
      '-',
      '-',
      '-',
      false,
      'Belum Disetor',
      0,
      0,
      0,
      activeEmail
    ].concat(segCells);
    sheet.appendRow(barisBaru);
    return `Segmentasi ${rangeDef.label} untuk ${outlet} (ref. ${tanggalStr}) berhasil disimpan! Total: Rp${Math.round(totalSegSales).toLocaleString('id-ID')} | ${Math.round(totalSegCu).toLocaleString('id-ID')} CU.`;
  }
}

function konfirmasiSetoranS2(tanggalStr, outlet, emailUser, sessionToken) {
  validasiSesiLogin_(sessionToken, emailUser, [ROLE_SPV, ROLE_TM]);

  const tglClean = String(tanggalStr || '').trim();
  const outletClean = normalizeOutlet_(outlet);
  const outletKey = canonicalOutletKey_(outlet);

  if (!tglClean || !outletKey) {
    throw new Error('Tanggal atau nama outlet tidak valid.');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DATA);
  if (!sheet || sheet.getLastRow() <= 1) {
    throw new Error('Data laporan tidak ditemukan.');
  }

  const lastRow = sheet.getLastRow();
  const rawValues = sheet.getRange(2, 1, lastRow - 1, 12).getValues();
  const dispValues = sheet.getRange(2, 1, lastRow - 1, 12).getDisplayValues();

  for (let i = 0; i < rawValues.length; i++) {
    const tglRow = formatTanggalCell_(rawValues[i][1], dispValues[i][1]);
    const rowKey = canonicalOutletKey_(dispValues[i][3] || rawValues[i][3]);

    if (tglRow === tglClean && rowKey === outletKey) {
      sheet.getRange(i + 2, 12).setValue('Sudah Setor (H+1)');
      return 'Setoran S2 untuk ' + outletClean + ' tanggal ' + tglClean + ' berhasil dikonfirmasi (Sudah Setor H+1)!';
    }
  }

  throw new Error('Data laporan untuk ' + outletClean + ' tanggal ' + tglClean + ' tidak ditemukan.');
}

function getPeriodeMinggu(hariKe) {
  if (hariKe <= 7) return 1;
  if (hariKe <= 14) return 2;
  if (hariKe <= 21) return 3;
  if (hariKe <= 28) return 4;
  return 5;
}

function addSegToTarget(targetSeg, sourceSeg) {
  SEGMENT_CHANNELS.forEach(ch => {
    targetSeg[ch.key].sales += Number((sourceSeg[ch.key] && sourceSeg[ch.key].sales) || 0);
    targetSeg[ch.key].cu += Number((sourceSeg[ch.key] && sourceSeg[ch.key].cu) || 0);
  });
}

function getRekapBulanan(spvFilter, outletFilter, bulanTahun, tanggalFilter, emailUser, sessionToken) {
  validasiSesiLogin_(sessionToken, emailUser, [ROLE_SPV, ROLE_TM]);

  const spvClean = String(spvFilter || 'ALL').trim();
  const spvCleanLower = spvClean.toLowerCase();
  const outletClean = outletFilter === 'ALL' ? 'ALL' : normalizeOutlet_(outletFilter);
  const outletFilterKey = outletFilter === 'ALL' ? 'ALL' : canonicalOutletKey_(outletFilter);
  const bulanClean = String(bulanTahun || '').trim();
  const tglClean = String(tanggalFilter || 'ALL').trim();

  if (!/^\d{4}-\d{2}$/.test(bulanClean)) {
    throw new Error('Format bulan tidak valid. Gunakan format YYYY-MM.');
  }

  const [tahunStr, bulanStr] = bulanClean.split('-');
  const tahun = parseInt(tahunStr, 10);
  const bulan = parseInt(bulanStr, 10);
  const jumlahHari = new Date(tahun, bulan, 0).getDate();
  const hariIniStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');

  // Parse rentang tanggal: mendukung "ALL", "YYYY-MM-DD", atau "YYYY-MM-DD|YYYY-MM-DD"
  let tglStart = `${bulanClean}-01`;
  let tglEnd = `${bulanClean}-${String(jumlahHari).padStart(2, '0')}`;
  let isSingleDay = false;

  if (tglClean && tglClean !== 'ALL') {
    if (tglClean.indexOf('|') !== -1) {
      const parts = tglClean.split('|').map(s => s.trim());
      if (parts[0]) tglStart = parts[0];
      if (parts[1]) tglEnd = parts[1];
      isSingleDay = (tglStart === tglEnd);
    } else {
      tglStart = tglClean;
      tglEnd = tglClean;
      isSingleDay = true;
    }
  }

  const isInDateRange = (tglStr) => {
    return tglStr >= tglStart && tglStr <= tglEnd;
  };

  // Hitung jumlah hari efektif dalam filter tanggal untuk target proporsional
  let jmlHariFilter = 0;
  for (let d = 1; d <= jumlahHari; d++) {
    const k = `${bulanClean}-${String(d).padStart(2, '0')}`;
    if (isInDateRange(k)) jmlHariFilter++;
  }
  if (jmlHariFilter <= 0) jmlHariFilter = 1;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetData = ss.getSheetByName(SHEET_DATA);
  const masterList = getMasterData(emailUser, sessionToken, bulanClean);

  const daftarOutletWajib = [];
  const mapKeyToOutlet = {};
  let targetBulanan = 0;

  masterList.forEach(m => {
    const cocokSpv = (spvClean === 'ALL' || String(m.spv || '').trim().toLowerCase() === spvCleanLower);
    const key = canonicalOutletKey_(m.outlet);
    const cocokOutlet = (outletFilterKey === 'ALL' || key === outletFilterKey);
    if (cocokSpv && cocokOutlet && key && !mapKeyToOutlet[key]) {
      daftarOutletWajib.push(m.outlet);
      mapKeyToOutlet[key] = m.outlet;
      targetBulanan += Number(m.target) || 0;
    }
  });

  const defMinggu = [
    { id: 1, nama: 'Minggu 1 (Tgl 1–7)', start: 1, end: 7 },
    { id: 2, nama: 'Minggu 2 (Tgl 8–14)', start: 8, end: 14 },
    { id: 3, nama: 'Minggu 3 (Tgl 15–21)', start: 15, end: 21 },
    { id: 4, nama: 'Minggu 4 (Tgl 22–28)', start: 22, end: 28 },
    { id: 5, nama: jumlahHari >= 29 ? `Minggu 5 (Tgl 29–${jumlahHari})` : 'Minggu 5 (-)', start: 29, end: jumlahHari }
  ];

  const rekapMingguMap = {};
  defMinggu.forEach(w => {
    const jmlHariPeriode = w.end >= w.start ? (w.end - w.start + 1) : 0;
    rekapMingguMap[w.id] = {
      id: w.id,
      nama: w.nama,
      jmlHariPeriode: jmlHariPeriode,
      targetPeriode: jumlahHari > 0 ? (targetBulanan / jumlahHari) * jmlHariPeriode : 0,
      sales: 0,
      cu: 0,
      thawingCount: 0,
      s1Count: 0,
      s2Count: 0,
      s2PendingCount: 0,
      uangPlus: 0,
      wasteNasi: 0,
      gas: 0,
      totalLaporanMasuk: 0,
      hariAktifSet: {},
      segments: emptySegMap(),
      perOutlet: {}
    };
  });

  const isGabungan = (outletFilterKey === 'ALL');
  const mapHarian = {};
  const mapPerOutletPadaTanggal = {};
  const outletAggMap = {};
  daftarOutletWajib.forEach(o => {
    outletAggMap[o] = { outlet: o, sales: 0, cu: 0, hariInput: 0, segments: emptySegMap() };
  });

  if (sheetData && sheetData.getLastRow() > 1) {
    const lastRow = sheetData.getLastRow();
    // Ambil presisi 30 kolom (Kolom A=1 s/d Kolom AD=30) dari sheet DATA_HARIAN
    const rawValues = sheetData.getRange(2, 1, lastRow - 1, 30).getValues();
    const dispValues = sheetData.getRange(2, 1, lastRow - 1, 15).getDisplayValues();

    for (let i = 0; i < rawValues.length; i++) {
      const r = rawValues[i];
      const d = dispValues[i];

      const tglRow = formatTanggalCell_(r[1], d[1]);
      const rawKey = canonicalOutletKey_(d[3] || r[3]);
      const namaOutletStandar = mapKeyToOutlet[rawKey];

      if (namaOutletStandar && tglRow.startsWith(bulanClean)) {
        const rowSeg = parseSegFromRow(r);
        const valSales = Number(r[4]) || 0;
        const valCu = Number(r[5]) || 0;

        if (!mapHarian[tglRow]) {
          mapHarian[tglRow] = {
            sales: 0, cu: 0, thawingCount: 0, outletsMasuk: {}, jmlMasuk: 0,
            tabHp: String(d[7] || '-'), uangModal: String(d[8] || '-'), jamTransaksi: String(d[9] || '-'),
            s1Count: 0, s2Count: 0, s2PendingCount: 0, s2SingleInfo: null,
            uangPlus: 0, wasteNasi: 0, gas: 0, segments: emptySegMap()
          };
        }
        const m = mapHarian[tglRow];

        if (!m.outletsMasuk[namaOutletStandar]) {
          m.outletsMasuk[namaOutletStandar] = true;
          if (valSales > 0) m.jmlMasuk++;

          const valThawing = (r[6] === true || String(d[6]).toUpperCase() === 'TRUE');
          const valS1 = (r[10] === true || String(d[10]).toUpperCase() === 'TRUE');
          const s2Info = parseStatusS2(r[11], d[11]);
          const valPlus = Number(r[12]) || 0;
          const valWaste = Number(r[13]) || 0;
          const valGas = Number(r[14]) || 0;

          m.sales += valSales;
          m.cu += valCu;
          if (valThawing) m.thawingCount++;
          if (valS1) m.s1Count++;
          if (s2Info.isDone) m.s2Count++;
          if (s2Info.isPending) m.s2PendingCount++;
          m.s2SingleInfo = s2Info;
          m.uangPlus += valPlus;
          m.wasteNasi += valWaste;
          m.gas += valGas;
          addSegToTarget(m.segments, rowSeg);

          if (isInDateRange(tglRow) && outletAggMap[namaOutletStandar]) {
            const acc = outletAggMap[namaOutletStandar];
            acc.sales += valSales;
            acc.cu += valCu;
            if (valSales > 0) acc.hariInput++;
            addSegToTarget(acc.segments, rowSeg);
          }

          const hariKe = parseInt(tglRow.split('-')[2], 10);
          const idMinggu = getPeriodeMinggu(hariKe);
          const wm = rekapMingguMap[idMinggu];
          if (wm) {
            wm.sales += valSales;
            wm.cu += valCu;
            if (valThawing) wm.thawingCount++;
            if (valS1) wm.s1Count++;
            if (s2Info.isDone) wm.s2Count++;
            if (s2Info.isPending) wm.s2PendingCount++;
            wm.uangPlus += valPlus;
            wm.wasteNasi += valWaste;
            wm.gas += valGas;
            if (valSales > 0) {
              wm.totalLaporanMasuk++;
              wm.hariAktifSet[tglRow] = true;
            }
            addSegToTarget(wm.segments, rowSeg);

            if (!wm.perOutlet[namaOutletStandar]) {
              wm.perOutlet[namaOutletStandar] = {
                outlet: namaOutletStandar, sales: 0, cu: 0, hariInput: 0,
                thawingCount: 0, s1Count: 0, s2Count: 0, s2PendingCount: 0,
                uangPlus: 0, wasteNasi: 0, gas: 0, segments: emptySegMap()
              };
            }
            const po = wm.perOutlet[namaOutletStandar];
            po.sales += valSales;
            po.cu += valCu;
            if (valSales > 0) po.hariInput++;
            if (valThawing) po.thawingCount++;
            if (valS1) po.s1Count++;
            if (s2Info.isDone) po.s2Count++;
            if (s2Info.isPending) po.s2PendingCount++;
            po.uangPlus += valPlus;
            po.wasteNasi += valWaste;
            po.gas += valGas;
            addSegToTarget(po.segments, rowSeg);
          }
        }

        if (isSingleDay && tglRow === tglStart) {
          const s2Det = parseStatusS2(r[11], d[11]);
          mapPerOutletPadaTanggal[namaOutletStandar] = {
            outlet: namaOutletStandar,
            sales: valSales,
            cu: valCu,
            thawing: (r[6] === true || String(d[6]).toUpperCase() === 'TRUE'),
            tabHp: String(d[7] || '-'),
            uangModal: String(d[8] || '-'),
            jamTransaksi: String(d[9] || '-'),
            s1: (r[10] === true || String(d[10]).toUpperCase() === 'TRUE'),
            s2Status: s2Det.status,
            s2Done: s2Det.isDone,
            s2Pending: s2Det.isPending,
            uangPlus: Number(r[12]) || 0,
            wasteNasi: Number(r[13]) || 0,
            gas: Number(r[14]) || 0,
            segments: rowSeg
          };
        }
      }
    }
  }

  const listHarian = [];
  const totalSegBulan = emptySegMap();
  let mtdOmset = 0;
  let mtdCu = 0;
  let totalGas = 0;
  let totalUangPlus = 0;
  let totalWaste = 0;
  let hariAktif = 0;

  for (let d = 1; d <= jumlahHari; d++) {
    const dd = String(d).padStart(2, '0');
    const keyTgl = `${bulanClean}-${dd}`;
    const displayTgl = `${dd}/${bulanStr}/${tahunStr}`;
    const isLewatAtauHariIni = keyTgl <= hariIniStr;
    const item = mapHarian[keyTgl];
    const masukFilterRentang = isInDateRange(keyTgl);

    const belumLapor = isLewatAtauHariIni
      ? daftarOutletWajib.filter(o => !item || !item.outletsMasuk[o] || item.sales === 0)
      : [];

    if (item && (item.jmlMasuk > 0 || Object.keys(item.segments).some(k => item.segments[k].sales > 0))) {
      if (masukFilterRentang) {
        mtdOmset += item.sales;
        mtdCu += item.cu;
        totalGas += item.gas;
        totalUangPlus += item.uangPlus;
        totalWaste += item.wasteNasi;
        if (item.sales > 0) hariAktif++;
        addSegToTarget(totalSegBulan, item.segments);
      }

      if (masukFilterRentang) {
        const jmlMasuk = item.jmlMasuk;
        const totalWajib = daftarOutletWajib.length;
        const persenGas = item.sales > 0 ? (item.gas / item.sales) * 100 : 0;

        let s2TextVal = '';
        if (isGabungan) {
          s2TextVal = `${item.s2Count}/${jmlMasuk} Lunas` + (item.s2PendingCount > 0 ? ` (${item.s2PendingCount} H+1)` : '');
        } else {
          s2TextVal = item.s2SingleInfo ? item.s2SingleInfo.status : 'Belum Disetor';
        }

        listHarian.push({
          keyTgl: keyTgl,
          tanggal: displayTgl,
          outletSingle: isGabungan ? '' : outletClean,
          adaData: jmlMasuk > 0,
          isGabungan: isGabungan,
          isLewatAtauHariIni: isLewatAtauHariIni,
          jmlMasuk: jmlMasuk,
          totalWajib: totalWajib,
          belumLapor: belumLapor,
          sales: item.sales,
          cu: item.cu,
          thawingText: isGabungan ? `${item.thawingCount}/${jmlMasuk}` : (item.thawingCount > 0 ? '☑️' : '☐'),
          tabHp: isGabungan ? `${jmlMasuk}/${totalWajib} Outlet` : item.tabHp,
          uangModal: isGabungan ? '-' : item.uangModal,
          jamTransaksi: isGabungan ? '-' : item.jamTransaksi,
          s1Text: isGabungan ? `${item.s1Count}/${jmlMasuk}` : (item.s1Count > 0 ? '☑️' : '☐'),
          s2Text: s2TextVal,
          s2Done: isGabungan ? (jmlMasuk > 0 && item.s2Count === jmlMasuk) : (item.s2SingleInfo ? item.s2SingleInfo.isDone : false),
          s2Pending: isGabungan ? (item.s2PendingCount > 0) : (item.s2SingleInfo ? item.s2SingleInfo.isPending : false),
          uangPlus: item.uangPlus,
          wasteNasi: item.wasteNasi,
          gas: item.gas,
          persenGas: persenGas,
          isOver: persenGas > BATAS_GAS_PERSEN,
          segments: item.segments
        });
      }
    } else if (masukFilterRentang) {
      listHarian.push({
        keyTgl: keyTgl,
        tanggal: displayTgl,
        outletSingle: isGabungan ? '' : outletClean,
        adaData: false,
        isGabungan: isGabungan,
        isLewatAtauHariIni: isLewatAtauHariIni,
        jmlMasuk: 0,
        totalWajib: daftarOutletWajib.length,
        belumLapor: belumLapor,
        persenGas: 0,
        isOver: false,
        segments: emptySegMap()
      });
    }
  }

  const listMingguan = defMinggu.map(w => {
    const wm = rekapMingguMap[w.id];
    const jmlHariAktifMinggu = Object.keys(wm.hariAktifSet).length;
    const persenGas = wm.sales > 0 ? (wm.gas / wm.sales) * 100 : 0;
    const basketSize = wm.cu > 0 ? (wm.sales / wm.cu) : 0;
    const avgSales = jmlHariAktifMinggu > 0 ? (wm.sales / jmlHariAktifMinggu) : 0;
    const achTarget = wm.targetPeriode > 0 ? (wm.sales / wm.targetPeriode) * 100 : 0;

    const breakdownOutlet = daftarOutletWajib.map(namaOut => {
      const po = wm.perOutlet[namaOut];
      if (!po) {
        return {
          outlet: namaOut,
          adaData: false,
          hariInput: 0,
          sales: 0,
          cu: 0,
          basketSize: 0,
          thawingCount: 0,
          s1Count: 0,
          s2Count: 0,
          s2PendingCount: 0,
          uangPlus: 0,
          wasteNasi: 0,
          gas: 0,
          persenGas: 0,
          isOver: false,
          segments: emptySegMap()
        };
      }
      const pctOut = po.sales > 0 ? (po.gas / po.sales) * 100 : 0;
      return {
        outlet: namaOut,
        adaData: po.hariInput > 0 || Object.keys(po.segments).some(k => po.segments[k].sales > 0),
        hariInput: po.hariInput,
        sales: po.sales,
        cu: po.cu,
        basketSize: po.cu > 0 ? (po.sales / po.cu) : 0,
        thawingCount: po.thawingCount,
        s1Count: po.s1Count,
        s2Count: po.s2Count,
        s2PendingCount: po.s2PendingCount,
        uangPlus: po.uangPlus,
        wasteNasi: po.wasteNasi,
        gas: po.gas,
        persenGas: pctOut,
        isOver: pctOut > BATAS_GAS_PERSEN,
        segments: po.segments
      };
    });

    return {
      id: wm.id,
      nama: wm.nama,
      jmlHariPeriode: wm.jmlHariPeriode,
      jmlHariAktif: jmlHariAktifMinggu,
      totalLaporanMasuk: wm.totalLaporanMasuk,
      sales: wm.sales,
      cu: wm.cu,
      basketSize: basketSize,
      avgSales: avgSales,
      targetPeriode: wm.targetPeriode,
      achTarget: achTarget,
      thawingCount: wm.thawingCount,
      s1Count: wm.s1Count,
      s2Count: wm.s2Count,
      s2PendingCount: wm.s2PendingCount,
      uangPlus: wm.uangPlus,
      wasteNasi: wm.wasteNasi,
      gas: wm.gas,
      persenGas: persenGas,
      isOver: persenGas > BATAS_GAS_PERSEN,
      segments: wm.segments,
      breakdownOutlet: breakdownOutlet
    };
  });

  const rincianPerOutlet = [];
  if (isSingleDay) {
    daftarOutletWajib.forEach(namaOutlet => {
      const det = mapPerOutletPadaTanggal[namaOutlet];
      if (det && det.sales > 0) {
        const pct = det.sales > 0 ? (det.gas / det.sales) * 100 : 0;
        rincianPerOutlet.push({
          keyTgl: tglStart,
          outlet: namaOutlet,
          adaData: true,
          sales: det.sales,
          cu: det.cu,
          thawingText: det.thawing ? '☑️' : '☐',
          tabHp: det.tabHp,
          uangModal: det.uangModal,
          jamTransaksi: det.jamTransaksi,
          s1Text: det.s1 ? '☑️' : '☐',
          s2Status: det.s2Status,
          s2Done: det.s2Done,
          s2Pending: det.s2Pending,
          uangPlus: det.uangPlus,
          wasteNasi: det.wasteNasi,
          gas: det.gas,
          persenGas: pct,
          isOver: pct > BATAS_GAS_PERSEN,
          segments: det.segments
        });
      } else {
        rincianPerOutlet.push({
          keyTgl: tglStart,
          outlet: namaOutlet,
          adaData: false,
          persenGas: 0,
          isOver: false,
          segments: emptySegMap()
        });
      }
    });
  }

  const segPerOutletBulanan = daftarOutletWajib.map(o => outletAggMap[o]);

  const targetPembanding = (targetBulanan / jumlahHari) * jmlHariFilter;
  const avgSales = hariAktif > 0 ? mtdOmset / hariAktif : 0;
  const estimasiSales = avgSales * jumlahHari;
  const achOmset = targetPembanding > 0 ? (mtdOmset / targetPembanding) * 100 : 0;
  const totalPersenGas = mtdOmset > 0 ? (totalGas / mtdOmset) * 100 : 0;
  const basketSize = mtdCu > 0 ? mtdOmset / mtdCu : 0;

  return {
    isModeTanggal: isSingleDay,
    hariIniStr: hariIniStr,
    channels: SEGMENT_CHANNELS,
    summary: {
      avgSales: avgSales,
      estimasiSales: estimasiSales,
      target: targetPembanding,
      achOmset: achOmset,
      mtdOmset: mtdOmset,
      mtdCu: mtdCu,
      basketSize: basketSize,
      totalUangPlus: totalUangPlus,
      totalWaste: totalWaste,
      totalGas: totalGas,
      totalPersenGas: totalPersenGas,
      statusGas: totalPersenGas > BATAS_GAS_PERSEN ? 'OVER' : 'AMAN',
      segments: totalSegBulan
    },
    harian: listHarian,
    mingguan: listMingguan,
    rincianOutlet: rincianPerOutlet,
    segmentasiOutlet: segPerOutletBulanan
  };
}