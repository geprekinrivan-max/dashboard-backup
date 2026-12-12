<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <title>Jobdesk Daily Leader - Input & Rekap Outlet</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #d94e1f;
      --primary-light: #fff3ee;
      --primary-dark: #9a2f0b;
      --bg: #f1f5f9;
      --card: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-secondary: #334155;
      --muted: #64748b;
      --green: #15803d;
      --green-bg: #dcfce7;
      --red: #b91c1c;
      --red-bg: #fee2e2;
      --amber: #b45309;
      --amber-bg: #fef3c7;
      --blue: #1d4ed8;
      --blue-bg: #dbeafe;
      --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-md: 0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04);
      --shadow-lg: 0 12px 24px -4px rgba(15, 23, 42, 0.12);
    }
    * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', 'Segoe UI', Roboto, sans-serif; }
    html, body {
      margin: 0; padding: 0; width: 100%; max-width: 100%; overflow-x: hidden;
      background: var(--bg); color: var(--text); padding-bottom: 48px;
      -webkit-font-smoothing: antialiased;
    }

    /* LOGIN GATE */
    .login-gate {
      max-width: 420px; width: calc(100% - 28px); margin: 56px auto; background: var(--card); border-radius: 16px;
      padding: 32px 24px; box-shadow: var(--shadow-lg); border-top: 5px solid var(--primary); text-align: center;
    }
    .login-gate h2 { margin: 0 0 8px; font-size: 20px; font-weight: 800; color: var(--primary-dark); letter-spacing: -0.3px; }
    .login-gate p { margin: 0 0 20px; font-size: 13px; color: var(--muted); line-height: 1.55; }
    .login-gate input {
      width: 100%; padding: 12px 14px; border: 1.5px solid var(--border);
      border-radius: 10px; font-size: 14px; margin-bottom: 14px; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .login-gate input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(217, 78, 31, 0.15); }
    .login-err {
      display: none; margin-top: 14px; padding: 11px 12px; border-radius: 10px;
      background: var(--red-bg); color: var(--red); border: 1px solid #fca5a5; font-size: 12px; font-weight: 600;
    }
    .btn-primary {
      width: 100%; padding: 13px; background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white; border: none; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer;
      box-shadow: 0 4px 10px rgba(217, 78, 31, 0.28); transition: transform 0.15s, box-shadow 0.15s;
    }
    .btn-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 14px rgba(217, 78, 31, 0.35); }
    .btn-primary:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }

    /* NAVBAR */
    .navbar {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #7c2d12 100%);
      color: white; padding: 16px 14px 0; position: sticky; top: 0; z-index: 100;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.18); width: 100%;
    }
    .navbar-top {
      max-width: 1120px; margin: 0 auto 14px; display: flex; justify-content: space-between;
      align-items: center; gap: 10px; flex-wrap: wrap;
    }
    .navbar-brand { display: flex; align-items: center; gap: 10px; }
    .brand-dot {
      width: 10px; height: 10px; border-radius: 50%; background: #fb923c;
      box-shadow: 0 0 10px #fb923c; flex-shrink: 0;
    }
    .navbar h1 { margin: 0; font-size: 17px; font-weight: 800; letter-spacing: -0.2px; }
    .nav-links { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .nav-page-link {
      background: rgba(255,255,255,0.12); color: #fff; border: 1px solid rgba(255,255,255,0.18);
      text-decoration: none; padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .nav-page-link:hover { background: rgba(255,255,255,0.24); }
    .user-info-bar {
      display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.14);
      border: 1px solid rgba(255,255,255,0.18); padding: 4px 6px 4px 12px; border-radius: 999px; font-size: 11px; max-width: 100%;
    }
    .user-info-bar span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 185px; font-weight: 500; }
    .btn-ganti-email {
      background: #ffffff; color: #0f172a; border: none; border-radius: 999px;
      padding: 4px 10px; font-size: 11px; font-weight: 700; cursor: pointer; flex-shrink: 0;
    }

    .tabs { display: flex; gap: 6px; max-width: 1120px; margin: 0 auto; width: 100%; overflow-x: auto; scrollbar-width: none; }
    .tabs::-webkit-scrollbar { display: none; }
    .tab-btn {
      flex: 1; min-width: 130px; padding: 11px 10px; border: none; background: rgba(255,255,255,0.12);
      color: rgba(255,255,255,0.85); font-weight: 700; font-size: 12px; border-radius: 10px 10px 0 0; cursor: pointer;
      text-align: center; line-height: 1.3; transition: all 0.2s; white-space: nowrap;
    }
    .tab-btn:hover { background: rgba(255,255,255,0.2); color: #fff; }
    .tab-btn.active { background: var(--bg); color: var(--primary-dark); box-shadow: 0 -2px 8px rgba(0,0,0,0.08); }

    /* CONTAINER & CARD */
    .container { max-width: 1120px; width: 100%; margin: 18px auto; padding: 0 14px; }
    .card {
      background: var(--card); border-radius: 14px; padding: 20px;
      box-shadow: var(--shadow-sm); border: 1px solid var(--border); margin-bottom: 16px; width: 100%;
    }
    .section-title {
      margin: 0 0 14px; font-size: 15px; font-weight: 800; color: var(--text);
      padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
    }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .form-group { display: flex; flex-direction: column; min-width: 0; width: 100%; }
    .form-group label { font-size: 11px; font-weight: 700; margin-bottom: 5px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.4px; }
    .form-group input, .form-group select {
      padding: 10px 12px; border: 1.5px solid var(--border); border-radius: 9px; font-size: 13px;
      font-weight: 600; color: var(--text); background: #fff; width: 100%; max-width: 100%; transition: border-color 0.2s;
    }
    .form-group input:focus, .form-group select:focus { outline: none; border-color: var(--primary); }
    .form-group input[readonly], .form-group select:disabled { background: #f8fafc; color: var(--text-secondary); cursor: not-allowed; }

    .check-row { display: flex; gap: 18px; flex-wrap: wrap; margin: 14px 0; padding: 12px 14px; background: #f8fafc; border-radius: 10px; border: 1px solid var(--border); }
    .check-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; cursor: pointer; }
    .check-item input { width: 17px; height: 17px; accent-color: var(--primary); cursor: pointer; }
    .check-item.check-sales-confirm { color: var(--primary-dark); }

    .alert-box {
      display: none; padding: 12px 14px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
      margin-bottom: 14px; line-height: 1.5;
    }
    .alert-warn { background: var(--amber-bg); color: var(--amber); border: 1px solid #fcd34d; }
    .alert-err { background: var(--red-bg); color: var(--red); border: 1px solid #fca5a5; }
    .alert-ok { background: var(--green-bg); color: var(--green); border: 1px solid #86efac; }
    .alert-info { background: var(--blue-bg); color: var(--blue); border: 1px solid #93c5fd; }

    .btn-submit {
      width: 100%; padding: 13px 18px; margin-top: 14px;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #fff; border: none; border-radius: 10px; font-size: 14px; font-weight: 700;
      cursor: pointer; box-shadow: 0 4px 10px rgba(217, 78, 31, 0.25);
    }
    .btn-submit:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }

    /* SEGMENTASI MINGGUAN */
    .seg-empty-box {
      margin-top: 14px; padding: 28px 16px; text-align: center; border-radius: 12px;
      background: #f8fafc; border: 1.5px dashed #cbd5e1; color: var(--text-secondary);
      font-size: 13px; font-weight: 600;
    }
    .seg-table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; margin-top: 12px; }
    .seg-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .seg-table th {
      background: #f8fafc; color: var(--text-secondary); font-size: 11.5px; text-transform: uppercase;
      padding: 10px 12px; border-bottom: 1.5px solid var(--border); text-align: left;
    }
    .seg-table td { padding: 8px 12px; border-bottom: 1px solid #f1f5f9; }
    .seg-table input {
      width: 100%; padding: 8px 10px; border: 1.5px solid var(--border); border-radius: 8px;
      font-size: 13px; font-weight: 700; text-align: right;
    }
    .seg-table input:focus { outline: none; border-color: var(--primary); }
    .seg-total-bar {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
      background: var(--primary-light); border: 1px solid #fed7aa; border-radius: 10px;
      padding: 12px 14px; margin-top: 12px; font-size: 13px; font-weight: 800; color: var(--primary-dark);
    }

    /* REKAP LEADER KPI & TABLE */
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .kpi-card {
      background: var(--card); border-radius: 14px; padding: 15px;
      box-shadow: var(--shadow-sm); border: 1px solid var(--border); position: relative; overflow: hidden;
    }
    .kpi-card::before { content: ''; position: absolute; top: 0; left: 0; bottom: 0; width: 4px; background: var(--accent, var(--primary)); }
    .kpi-label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; }
    .kpi-val { font-size: 18px; font-weight: 800; margin: 5px 0 3px; color: var(--text); }
    .kpi-sub { font-size: 12px; color: var(--text-secondary); font-weight: 500; }

    .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
    table.rekap-tbl { width: 100%; border-collapse: collapse; font-size: 12.5px; white-space: nowrap; }
    table.rekap-tbl th {
      background: #f8fafc; color: var(--text-secondary); font-size: 11px; text-transform: uppercase;
      padding: 10px 12px; border-bottom: 1.5px solid var(--border); text-align: left;
    }
    table.rekap-tbl td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    .num { text-align: right !important; font-variant-numeric: tabular-nums; }
    .center { text-align: center !important; }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .badge-green { background: var(--green-bg); color: var(--green); }
    .badge-red { background: var(--red-bg); color: var(--red); }
    .badge-amber { background: var(--amber-bg); color: var(--amber); }
    .badge-blue { background: var(--blue-bg); color: var(--blue); }
    .loading-state { text-align: center; padding: 28px; color: var(--muted); font-weight: 600; font-size: 13px; }

    @media (max-width: 768px) {
      .container { padding: 0 10px; margin-top: 12px; }
      .form-grid { grid-template-columns: 1fr; }
      .form-group input, .form-group select { font-size: 16px; }
      .kpi-grid { grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .kpi-val { font-size: 15px; }
      .table-wrap { overflow-x: visible; border: none; }
      table.rekap-tbl, table.rekap-tbl thead, table.rekap-tbl tbody, table.rekap-tbl tr, table.rekap-tbl td { display: block; width: 100%; white-space: normal; }
      table.rekap-tbl thead { display: none; }
      table.rekap-tbl tbody tr { background: #fff; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 10px; padding: 10px 12px; box-shadow: var(--shadow-sm); }
      table.rekap-tbl tbody td { display: flex; justify-content: space-between; align-items: center; gap: 10px; border: none; border-bottom: 1px dashed #e2e8f0; padding: 7px 0; text-align: right; font-size: 13px; }
      table.rekap-tbl tbody td:last-child { border-bottom: none; }
      table.rekap-tbl tbody td::before { content: attr(data-label); font-weight: 600; color: var(--muted); text-align: left; font-size: 12px; }
    }
  </style>
</head>
<body>

  <!-- LOGIN GATE -->
  <div id="gate-login" class="login-gate">
    <h2>JOBDESK DAILY LEADER</h2>
    <p>Masukkan email Anda yang terdaftar pada sheet <strong>AKSES_EMAIL</strong> untuk input closing, segmentasi mingguan, dan rekap outlet.</p>
    <input type="email" id="inputEmailAkses" placeholder="contoh: leader.outlet@gmail.com" onkeydown="if(event.key==='Enter'){event.preventDefault();prosesVerifikasiEmail();}">
    <button type="button" id="btnMasukEmail" class="btn-primary" onclick="prosesVerifikasiEmail()">MASUK APLIKASI</button>
    <div id="loginErrBox" class="login-err"></div>
  </div>

  <!-- MAIN WRAPPER -->
  <div id="mainAppWrapper" style="display:none;">
    <div class="navbar">
      <div class="navbar-top">
        <div class="navbar-brand">
          <span class="brand-dot"></span>
          <h1>JOBDESK DAILY LEADER</h1>
        </div>
        <div class="nav-links">
          <a id="btnNavSpv" class="nav-page-link" href="<?= execUrl ?>?=RekapSpv" style="display:none;" onclick="event.preventDefault(); bukaHalamanBaru('RekapSpv');">Rekap SPV ↗</a>
          <a id="btnNavTm" class="nav-page-link" href="<?= execUrl ?>?=RekapTm" style="display:none;" onclick="event.preventDefault(); bukaHalamanBaru('RekapTm');">Rekap TM ↗</a>
          <div class="user-info-bar">
            <span id="activeEmailLabel">-</span>
            <button type="button" class="btn-ganti-email" onclick="logoutEmail()">Ganti Email</button>
          </div>
        </div>
      </div>
      <div class="tabs">
        <button type="button" class="tab-btn active" id="tab-btn-closing" onclick="switchTab('closing')">1. Input Closing Harian</button>
        <button type="button" class="tab-btn" id="tab-btn-segmentasi" onclick="switchTab('segmentasi')">2. Segmentasi Mingguan</button>
        <button type="button" class="tab-btn" id="tab-btn-rekap" onclick="switchTab('rekap')">3. Rekap Outlet Saya</button>
      </div>
    </div>

    <div class="container">
      <!-- TAB 1: INPUT CLOSING HARIAN -->
      <div id="panel-closing" class="card">
        <div class="section-title">
          <span>Input Closing Harian Outlet</span>
          <span class="badge badge-amber" id="badgeTargetOutlet">Target: Rp.0</span>
        </div>

        <div id="statusCekBox" class="alert-box"></div>
        <div id="notifClosingBox" class="alert-box"></div>

        <form id="formClosingHarian" onsubmit="event.preventDefault(); submitClosingHarian();">
          <div class="form-grid">
            <div class="form-group">
              <label>Outlet</label>
              <select id="clOutlet" required onchange="onClosingContextChange()"></select>
            </div>
            <div class="form-group">
              <label>Tanggal Closing</label>
              <input type="date" id="clTanggal" required onchange="onClosingContextChange()">
            </div>
            <div class="form-group">
              <label>Nama SPV</label>
              <input type="text" id="clSpv" required readonly>
            </div>
            <div class="form-group">
              <label>Actual Sales (Rp)</label>
              <input type="number" id="clSales" min="1" step="any" placeholder="0" required>
            </div>
            <div class="form-group">
              <label>Jumlah CU</label>
              <input type="number" id="clCu" min="1" step="1" placeholder="0" required>
            </div>
            <div class="form-group">
              <label>Posisi Tab / HP</label>
              <input type="text" id="clTabHp" placeholder="Contoh: Kasir / Brankas" required>
            </div>
            <div class="form-group">
              <label>Uang Modal</label>
              <input type="text" id="clModal" placeholder="Contoh: Rp.500.000 / Aman" required>
            </div>
            <div class="form-group">
              <label>Jam Transaksi Terakhir</label>
              <input type="text" id="clJam" placeholder="Contoh: 21:55" required>
            </div>
            <div class="form-group">
              <label>Status Setoran S2</label>
              <select id="clS2" required>
                <option value="Sudah Setor Malam Ini">Sudah Setor Malam Ini</option>
                <option value="Pending H+1 (Brankas)">Pending H+1 (Brankas)</option>
                <option value="Sudah Setor (H+1)">Sudah Setor (H+1)</option>
                <option value="Belum Disetor">Belum Disetor</option>
              </select>
            </div>
            <div class="form-group">
              <label>Uang Plus (Rp)</label>
              <input type="number" id="clPlus" min="0" step="any" placeholder="0" required>
            </div>
            <div class="form-group">
              <label>Waste Nasi (Porsi)</label>
              <input type="number" id="clWaste" min="0" step="any" placeholder="0" required>
            </div>
            <div class="form-group">
              <label>Pembelian Gas (Rp)</label>
              <input type="number" id="clGas" min="0" step="any" placeholder="0" required>
            </div>
          </div>

          <div class="check-row">
            <label class="check-item"><input type="checkbox" id="clThawing"> Thawing Selesai</label>
            <label class="check-item"><input type="checkbox" id="clS1"> Setoran S1 Selesai</label>
            <label class="check-item check-sales-confirm"><input type="checkbox" id="clConfirmSales" required> Submit Data Sales Sudah Sesuai</label>
          </div>

          <button type="submit" id="btnSimpanClosing" class="btn-submit">💾 Simpan Closing Harian</button>
        </form>
      </div>

      <!-- TAB 2: SEGMENTASI MINGGUAN (SORTIR PER SPV) -->
      <div id="panel-segmentasi" class="card" style="display:none;">
        <div class="section-title">
          <span>Input Segmentasi Channel Mingguan</span>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <span class="badge badge-blue" id="badgeAreaSpvSeg">Area SPV: Belum Dipilih</span>
            <span class="badge badge-green" id="badgeRefTanggalSeg">Ref: -</span>
          </div>
        </div>

        <div id="notifSegBox" class="alert-box"></div>

        <form id="formSegmentasi" onsubmit="event.preventDefault(); submitSegmentasiMingguan();">
          <div class="form-grid">
            <div class="form-group">
              <label>Filter Nama SPV</label>
              <select id="segSpv" required onchange="onSegSpvChange()">
                <option value="">-- Pilih Nama SPV --</option>
              </select>
            </div>
            <div class="form-group">
              <label>Outlet (Khusus Area SPV Terpilih)</label>
              <select id="segOutlet" required disabled onchange="onSegContextChange()">
                <option value="">-- Pilih SPV Dulu --</option>
              </select>
            </div>
            <div class="form-group">
              <label>Bulan</label>
              <input type="month" id="segBulan" required onchange="onSegContextChange()">
            </div>
            <div class="form-group">
              <label>Periode Mingguan</label>
              <select id="segMinggu" required onchange="onSegContextChange()">
                <option value="1">Minggu 1 (Tgl 1–7)</option>
                <option value="2">Minggu 2 (Tgl 8–14)</option>
                <option value="3">Minggu 3 (Tgl 15–21)</option>
                <option value="4">Minggu 4 (Tgl 22–28)</option>
                <option value="5">Minggu 5 (Tgl 29–30/31)</option>
              </select>
            </div>
          </div>

          <!-- PLACEHOLDER SEBELUM SPV DIPILIH -->
          <div id="segPlaceholderBox" class="seg-empty-box">
            Silakan pilih <strong>Nama SPV</strong> terlebih dahulu untuk memuat daftar outlet khusus area SPV tersebut.
          </div>

          <!-- AREA INPUT CHANNEL (HANYA MUNCUL SAAT SPV DIPILIH) -->
          <div id="segInputAreaWrapper" style="display:none;">
            <div class="seg-table-wrap">
              <table class="seg-table">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th class="num">Sales (Rp)</th>
                    <th class="num">Jumlah CU</th>
                  </tr>
                </thead>
                <tbody id="segBodyRows"></tbody>
              </table>
            </div>

            <div class="seg-total-bar">
              <span id="segTotalSalesText">Total Sales Channel: Rp.0</span>
              <span id="segTotalCuText">Total CU Channel: 0 CU</span>
            </div>

            <button type="submit" id="btnSimpanSeg" class="btn-submit">💾 Simpan Segmentasi Mingguan</button>
          </div>
        </form>
      </div>

      <!-- TAB 3: REKAP OUTLET SAYA -->
      <div id="panel-rekap" class="card" style="display:none;">
        <div class="section-title">
          <span>Rekap Closing Outlet Saya</span>
          <span class="badge badge-green" id="badgeGasStatus">Gas: 0,00%</span>
        </div>

        <div class="form-grid" style="margin-bottom:14px;">
          <div class="form-group">
            <label>Bulan Rekap</label>
            <input type="month" id="rkBulan" onchange="loadRekapLeader()">
          </div>
          <div class="form-group">
            <label>Filter Outlet</label>
            <select id="rkOutlet" onchange="loadRekapLeader()">
              <option value="">Semua Outlet Saya</option>
            </select>
          </div>
          <div class="form-group" style="justify-content:flex-end;">
            <button type="button" class="btn-submit" style="margin-top:0; padding:10px 14px;" onclick="loadRekapLeader()">🔄 Refresh Rekap</button>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card" style="--accent:#d94e1f;">
            <div class="kpi-label">Total Omset</div>
            <div class="kpi-val" id="rkKpiOmset">Rp.0</div>
            <div class="kpi-sub" id="rkKpiTarget">Target: Rp.0 (0%)</div>
          </div>
          <div class="kpi-card" style="--accent:#16a34a;">
            <div class="kpi-label">Total CU</div>
            <div class="kpi-val" id="rkKpiCu">0 CU</div>
            <div class="kpi-sub" id="rkKpiHari">0 Hari Terinput</div>
          </div>
          <div class="kpi-card" style="--accent:#d97706;">
            <div class="kpi-label">Total Pembelian Gas</div>
            <div class="kpi-val" id="rkKpiGas">Rp.0</div>
            <div class="kpi-sub" id="rkKpiGasPct">0,00% dari Omset (Max 1,03%)</div>
          </div>
        </div>

        <div id="wrapRekapLeader" class="loading-state">Memuat riwayat closing outlet...</div>
      </div>
    </div>
  </div>

  <script>
    const SERVER_EXEC_URL = "<?= execUrl ?>".split('?')[0].replace(/\/dev$/, '/exec');
    const AUTH_STORAGE_KEY = 'jdl_auth_session_v1';
    const AUTH_TTL_MS = 24 * 60 * 60 * 1000;

    const CHANNELS = [
      { key: 'reguler', label: 'Reguler' },
      { key: 'pesanan', label: 'Pesanan' },
      { key: 'gofood', label: 'GoFood' },
      { key: 'grabfood', label: 'GrabFood' },
      { key: 'shopeefood', label: 'ShopeeFood' },
      { key: 'qpon', label: 'Qpon' },
      { key: 'tiktokshop', label: 'TikTok Shop' }
    ];

    const MINGGU_DAYS = {
      1: { start: 1, end: 7 },
      2: { start: 8, end: 14 },
      3: { start: 15, end: 21 },
      4: { start: 22, end: 28 },
      5: { start: 29, end: 31 }
    };

    let currentUserEmail = '';
    let currentUserRole = '';
    let currentSessionToken = '';
    let masterOutlets = [];
    let segRowsRendered = false;

    const fmtRp = (num) => 'Rp.' + Math.round(Number(num) || 0).toLocaleString('id-ID');
    const fmtNum = (num) => Math.round(Number(num) || 0).toLocaleString('id-ID');
    const fmtPct = (num) => (Number(num) || 0).toFixed(2).replace('.', ',') + '%';

    // Nonaktifkan perubahan angka saat mouse wheel discroll
    document.addEventListener('wheel', function() {
      if (document.activeElement && document.activeElement.type === 'number') {
        document.activeElement.blur();
      }
    }, { passive: true });

    function simpanSesiLokal_(email, role, token) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
        email: email, role: role, token: token, savedAt: Date.now()
      }));
    }

    function ambilSesiLokal_() {
      try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || !data.email || !data.role || !data.token || !data.savedAt) return null;
        if ((Date.now() - Number(data.savedAt)) > AUTH_TTL_MS) {
          localStorage.removeItem(AUTH_STORAGE_KEY);
          return null;
        }
        return data;
      } catch (e) {
        return null;
      }
    }

    function hapusSesiLokal_() {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    function resolveExecBaseUrl() {
      if (SERVER_EXEC_URL && SERVER_EXEC_URL.indexOf('https://script.google.com/') === 0) {
        const clean = SERVER_EXEC_URL.split('?')[0].replace(/\/dev$/, '/exec');
        localStorage.setItem('jdl_exec_base_url', clean);
        return clean;
      }
      const saved = localStorage.getItem('jdl_exec_base_url') || '';
      if (saved && saved.indexOf('https://script.google.com/') === 0) return saved.split('?')[0];
      return '';
    }

    function bukaHalamanBaru(pageKey) {
      const baseUrl = resolveExecBaseUrl();
      if (!baseUrl) return;
      const suffix = pageKey === 'RekapSpv' ? '?=RekapSpv' : (pageKey === 'RekapTm' ? '?=RekapTm' : '');
      window.open(baseUrl + suffix, '_blank', 'noopener,noreferrer');
    }

    function switchTab(tabName) {
      ['closing', 'segmentasi', 'rekap'].forEach(t => {
        document.getElementById('panel-' + t).style.display = (t === tabName) ? 'block' : 'none';
        document.getElementById('tab-btn-' + t).classList.toggle('active', t === tabName);
      });
      if (tabName === 'rekap') {
        loadRekapLeader();
      }
    }

    function showAlert(elId, typeClass, msg) {
      const box = document.getElementById(elId);
      if (!msg) {
        box.style.display = 'none';
        box.innerHTML = '';
        return;
      }
      box.className = 'alert-box ' + typeClass;
      box.innerHTML = msg;
      box.style.display = 'block';
    }

    function ensureSegmentFormRows() {
      if (segRowsRendered) return;
      const tbody = document.getElementById('segBodyRows');
      const frag = document.createDocumentFragment();
      CHANNELS.forEach(ch => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${ch.label}</strong></td>
          <td><input type="number" min="0" step="any" id="seg_sales_${ch.key}" placeholder="0" required oninput="hitungTotalSegmentasi()"></td>
          <td><input type="number" min="0" step="1" id="seg_cu_${ch.key}" placeholder="0" required oninput="hitungTotalSegmentasi()"></td>
        `;
        frag.appendChild(tr);
      });
      tbody.innerHTML = '';
      tbody.appendChild(frag);
      segRowsRendered = true;
      hitungTotalSegmentasi();
    }

    function resetSegmentasiInputs() {
      if (!segRowsRendered) return;
      CHANNELS.forEach(ch => {
        const elS = document.getElementById('seg_sales_' + ch.key);
        const elC = document.getElementById('seg_cu_' + ch.key);
        if (elS) elS.value = '';
        if (elC) elC.value = '';
      });
      hitungTotalSegmentasi();
    }

    function hitungTotalSegmentasi() {
      let totSales = 0;
      let totCu = 0;
      CHANNELS.forEach(ch => {
        const sVal = Number(document.getElementById('seg_sales_' + ch.key)?.value) || 0;
        const cVal = Number(document.getElementById('seg_cu_' + ch.key)?.value) || 0;
        totSales += sVal;
        totCu += cVal;
      });
      document.getElementById('segTotalSalesText').innerText = 'Total Sales Channel: ' + fmtRp(totSales);
      document.getElementById('segTotalCuText').innerText = 'Total CU Channel: ' + fmtNum(totCu) + ' CU';
    }

    function updateRefTanggalSegmentasi() {
      const bulanVal = document.getElementById('segBulan').value;
      const mingguId = parseInt(document.getElementById('segMinggu').value, 10) || 1;
      if (!bulanVal) return '';
      const [y, m] = bulanVal.split('-').map(Number);
      const maxDays = new Date(y, m, 0).getDate();
      const def = MINGGU_DAYS[mingguId] || MINGGU_DAYS[1];
      const hariRef = Math.min(def.end, maxDays);
      const refStr = `${bulanVal}-${String(hariRef).padStart(2, '0')}`;
      document.getElementById('badgeRefTanggalSeg').innerText = 'Ref: ' + refStr;
      return refStr;
    }

    function syncSpvFromSelectedOutlet() {
      const outCl = document.getElementById('clOutlet').value;
      const foundCl = masterOutlets.find(m => m.outlet === outCl);
      document.getElementById('clSpv').value = (foundCl && foundCl.spv) ? foundCl.spv : 'Asep Rivan';
      document.getElementById('badgeTargetOutlet').innerText = 'Target: ' + fmtRp(foundCl ? foundCl.target : 0);
    }

    function onClosingContextChange() {
      syncSpvFromSelectedOutlet();
      showAlert('notifClosingBox', '', '');
      const tgl = document.getElementById('clTanggal').value;
      const out = document.getElementById('clOutlet').value;
      if (!tgl || !out || !currentUserEmail || !currentSessionToken) return;

      google.script.run
        .withSuccessHandler(function(st) {
          if (!st || !st.ok) return;
          const msgs = [];
          let cls = 'alert-info';

          if (st.sudahClosing && st.infoExisting) {
            cls = 'alert-warn';
            msgs.push(`⚠️ Closing <strong>${out}</strong> tanggal <strong>${tgl}</strong> sudah terisi (Sales: <strong>${fmtRp(st.infoExisting.sales)}</strong>, CU: <strong>${fmtNum(st.infoExisting.cu)}</strong>). Double input dicegah untuk role LEADER.`);
          }
          if (st.tanggalBolong && st.tanggalBolong.length > 0) {
            cls = 'alert-warn';
            msgs.push(`📌 Tanggal bolong terdeteksi sebelum ${tgl}: <strong>${st.tanggalBolong.join(', ')}</strong>.`);
          }
          if (st.tanggalLebihBaru && st.tanggalLebihBaru.length > 0) {
            cls = 'alert-info';
            msgs.push(`ℹ️ Input tanggal mundur: tanggal lebih baru sudah terisi (${st.tanggalLebihBaru.slice(-3).join(', ')}).`);
          }

          showAlert('statusCekBox', msgs.length > 0 ? cls : '', msgs.join('<br>'));
        })
        .cekStatusInputHarian(tgl, out, currentUserEmail, currentSessionToken);
    }

    // SORTIR TAB 2 BERDASARKAN SPV TERPILIH
    function onSegSpvChange() {
      const spvVal = String(document.getElementById('segSpv').value || '').trim();
      const selSegOut = document.getElementById('segOutlet');
      const placeholderBox = document.getElementById('segPlaceholderBox');
      const inputArea = document.getElementById('segInputAreaWrapper');
      const badgeArea = document.getElementById('badgeAreaSpvSeg');

      showAlert('notifSegBox', '', '');

      if (!spvVal) {
        selSegOut.innerHTML = '<option value="">-- Pilih SPV Dulu --</option>';
        selSegOut.disabled = true;
        placeholderBox.style.display = 'block';
        inputArea.style.display = 'none';
        badgeArea.innerText = 'Area SPV: Belum Dipilih';
        return;
      }

      const filteredOutlets = masterOutlets.filter(m => String(m.spv || '').trim() === spvVal);
      selSegOut.innerHTML = '';
      filteredOutlets.forEach(m => {
        selSegOut.add(new Option(m.outlet, m.outlet));
      });
      selSegOut.disabled = false;

      badgeArea.innerText = `Area SPV: ${spvVal} (${filteredOutlets.length} Outlet)`;
      placeholderBox.style.display = 'none';
      inputArea.style.display = 'block';

      ensureSegmentFormRows();
      updateRefTanggalSegmentasi();
    }

    function onSegContextChange() {
      updateRefTanggalSegmentasi();
      showAlert('notifSegBox', '', '');
    }

    function initOutletDropdowns(list) {
      masterOutlets = Array.isArray(list) ? list : [];
      const selCl = document.getElementById('clOutlet');
      const selRk = document.getElementById('rkOutlet');
      const selSegSpv = document.getElementById('segSpv');

      selCl.innerHTML = '';
      selRk.innerHTML = '<option value="">Semua Outlet Saya</option>';

      masterOutlets.forEach(m => {
        selCl.add(new Option(m.outlet, m.outlet));
        selRk.add(new Option(m.outlet, m.outlet));
      });

      // Isi daftar SPV unik untuk sortir Segmentasi Mingguan
      const spvList = [...new Set(masterOutlets.map(m => String(m.spv || '').trim()).filter(Boolean))];
      selSegSpv.innerHTML = '<option value="">-- Pilih Nama SPV --</option>';
      spvList.forEach(s => selSegSpv.add(new Option(s, s)));

      // Jika hanya ada 1 SPV (misal akun Leader), otomatis pilih SPV tersebut agar langsung tampil
      if (spvList.length === 1) {
        selSegSpv.value = spvList[0];
        selSegSpv.disabled = (currentUserRole === 'LEADER');
      } else {
        selSegSpv.value = '';
        selSegSpv.disabled = false;
      }

      if (masterOutlets.length === 0) {
        showAlert('notifClosingBox', 'alert-err', 'Akun Anda belum memiliki daftar outlet aktif pada sheet AKSES_EMAIL / MASTER_OUTLET.');
      }

      syncSpvFromSelectedOutlet();
      onClosingContextChange();
      onSegSpvChange();
    }

    function masukDenganSesi_(sess) {
      currentUserEmail = String(sess.email || '').trim().toLowerCase();
      currentUserRole = String(sess.role || 'LEADER').trim().toUpperCase();
      currentSessionToken = String(sess.token || '').trim();

      document.getElementById('gate-login').style.display = 'none';
      document.getElementById('loginErrBox').style.display = 'none';
      document.getElementById('mainAppWrapper').style.display = 'block';
      document.getElementById('activeEmailLabel').innerText = `${currentUserEmail} (${currentUserRole})`;

      const showSpvTm = (currentUserRole === 'SPV' || currentUserRole === 'TM');
      document.getElementById('btnNavSpv').style.display = showSpvTm ? 'inline-block' : 'none';
      document.getElementById('btnNavTm').style.display = showSpvTm ? 'inline-block' : 'none';

      google.script.run
        .withFailureHandler(function(err) {
          showAlert('notifClosingBox', 'alert-err', 'Gagal memuat data outlet: ' + err.message);
        })
        .withSuccessHandler(function(data) {
          initOutletDropdowns(data);
          loadRekapLeader();
        })
        .getMasterData(currentUserEmail, currentSessionToken);
    }

    window.onload = function() {
      resolveExecBaseUrl();

      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');

      document.getElementById('clTanggal').value = `${yyyy}-${mm}-${dd}`;
      document.getElementById('segBulan').value = `${yyyy}-${mm}`;
      document.getElementById('rkBulan').value = `${yyyy}-${mm}`;
      updateRefTanggalSegmentasi();

      const saved = ambilSesiLokal_();
      if (saved && saved.token) {
        masukDenganSesi_(saved);
      } else {
        document.getElementById('mainAppWrapper').style.display = 'none';
        document.getElementById('gate-login').style.display = 'block';
      }
    };

    function prosesVerifikasiEmail() {
      const inp = document.getElementById('inputEmailAkses');
      const btn = document.getElementById('btnMasukEmail');
      const errBox = document.getElementById('loginErrBox');
      const emailVal = String(inp.value || '').trim().toLowerCase();

      errBox.style.display = 'none';
      if (!emailVal || emailVal.indexOf('@') === -1) {
        errBox.style.display = 'block';
        errBox.innerText = 'Silakan masukkan alamat email yang valid.';
        return;
      }

      btn.disabled = true;
      btn.innerText = 'Memeriksa Akses...';

      google.script.run
        .withFailureHandler(function(err) {
          btn.disabled = false;
          btn.innerText = 'MASUK APLIKASI';
          errBox.style.display = 'block';
          errBox.innerText = 'Gagal login: ' + err.message;
        })
        .withSuccessHandler(function(res) {
          btn.disabled = false;
          btn.innerText = 'MASUK APLIKASI';
          if (res && res.diizinkan && res.token) {
            if (res.baseUrl) {
              localStorage.setItem('jdl_exec_base_url', String(res.baseUrl).split('?')[0].replace(/\/dev$/, '/exec'));
            }
            simpanSesiLokal_(res.email, res.role, res.token);
            masukDenganSesi_(res);
          } else {
            errBox.style.display = 'block';
            errBox.innerText = (res && res.pesan) ? res.pesan : 'Email tidak terdaftar.';
          }
        })
        .loginManualEmail(emailVal);
    }

    function logoutEmail() {
      const oldToken = currentSessionToken;
      currentUserEmail = '';
      currentUserRole = '';
      currentSessionToken = '';
      hapusSesiLokal_();
      if (oldToken) google.script.run.logoutSesi(oldToken);
      document.getElementById('mainAppWrapper').style.display = 'none';
      document.getElementById('gate-login').style.display = 'block';
      document.getElementById('inputEmailAkses').value = '';
    }

    function submitClosingHarian() {
      const btn = document.getElementById('btnSimpanClosing');
      showAlert('notifClosingBox', '', '');

      if (!document.getElementById('clConfirmSales').checked) {
        showAlert('notifClosingBox', 'alert-err', 'Centang terlebih dahulu kotak konfirmasi "Submit Data Sales Sudah Sesuai" sebelum menyimpan.');
        return;
      }

      const payload = {
        tanggal: document.getElementById('clTanggal').value,
        spv: document.getElementById('clSpv').value,
        outlet: document.getElementById('clOutlet').value,
        sales: document.getElementById('clSales').value,
        cu: document.getElementById('clCu').value,
        tabHp: document.getElementById('clTabHp').value,
        uangModal: document.getElementById('clModal').value,
        jamTransaksi: document.getElementById('clJam').value,
        s2: document.getElementById('clS2').value,
        uangPlus: document.getElementById('clPlus').value,
        wasteNasi: document.getElementById('clWaste').value,
        gas: document.getElementById('clGas').value,
        thawing: document.getElementById('clThawing').checked,
        s1: document.getElementById('clS1').checked,
        allowOverwrite: false
      };

      btn.disabled = true;
      btn.innerText = 'Menyimpan...';

      google.script.run
        .withFailureHandler(function(err) {
          btn.disabled = false;
          btn.innerText = '💾 Simpan Closing Harian';
          showAlert('notifClosingBox', 'alert-err', err.message);
        })
        .withSuccessHandler(function(msg) {
          btn.disabled = false;
          btn.innerText = '💾 Simpan Closing Harian';
          showAlert('notifClosingBox', 'alert-ok', msg);
          document.getElementById('clSales').value = '';
          document.getElementById('clCu').value = '';
          document.getElementById('clPlus').value = '';
          document.getElementById('clWaste').value = '';
          document.getElementById('clGas').value = '';
          document.getElementById('clThawing').checked = false;
          document.getElementById('clS1').checked = false;
          document.getElementById('clConfirmSales').checked = false;
          onClosingContextChange();
        })
        .simpanLaporan(payload, currentUserEmail, currentSessionToken);
    }

    function submitSegmentasiMingguan() {
      const btn = document.getElementById('btnSimpanSeg');
      showAlert('notifSegBox', '', '');

      const spvVal = String(document.getElementById('segSpv').value || '').trim();
      const outletVal = String(document.getElementById('segOutlet').value || '').trim();
      if (!spvVal || !outletVal) {
        showAlert('notifSegBox', 'alert-err', 'Pilih Nama SPV dan Outlet terlebih dahulu.');
        return;
      }

      const segments = {};
      for (const ch of CHANNELS) {
        const sVal = document.getElementById('seg_sales_' + ch.key).value;
        const cVal = document.getElementById('seg_cu_' + ch.key).value;
        if (sVal === '' || cVal === '') {
          showAlert('notifSegBox', 'alert-err', `Kolom Sales dan CU untuk ${ch.label} wajib diisi (ketik 0 jika nihil).`);
          return;
        }
        segments[ch.key] = { sales: sVal, cu: cVal };
      }

      const payload = {
        outlet: outletVal,
        bulanTahun: document.getElementById('segBulan').value,
        mingguId: document.getElementById('segMinggu').value,
        spv: spvVal,
        segments: segments,
        allowOverwrite: false
      };

      btn.disabled = true;
      btn.innerText = 'Menyimpan Segmentasi...';

      google.script.run
        .withFailureHandler(function(err) {
          btn.disabled = false;
          btn.innerText = '💾 Simpan Segmentasi Mingguan';
          showAlert('notifSegBox', 'alert-err', err.message);
        })
        .withSuccessHandler(function(msg) {
          btn.disabled = false;
          btn.innerText = '💾 Simpan Segmentasi Mingguan';
          showAlert('notifSegBox', 'alert-ok', msg);
          resetSegmentasiInputs();
        })
        .simpanSegmentasiMingguan(payload, currentUserEmail, currentSessionToken);
    }

    function loadRekapLeader() {
      if (!currentUserEmail || !currentSessionToken) return;
      const bulan = document.getElementById('rkBulan').value;
      const outlet = document.getElementById('rkOutlet').value;
      const wrap = document.getElementById('wrapRekapLeader');
      wrap.innerHTML = '<div class="loading-state">Memuat riwayat closing outlet...</div>';

      google.script.run
        .withFailureHandler(function(err) {
          wrap.innerHTML = `<div class="loading-state" style="color:#dc2626;">Gagal memuat rekap: ${err.message}</div>`;
        })
        .withSuccessHandler(function(res) {
          const sum = (res && res.summary) || {};
          document.getElementById('rkKpiOmset').innerText = fmtRp(sum.totalSales);
          document.getElementById('rkKpiTarget').innerText = `Target: ${fmtRp(sum.targetBulanan)} (${fmtPct(sum.achTarget)})`;
          document.getElementById('rkKpiCu').innerText = `${fmtNum(sum.totalCu)} CU`;
          document.getElementById('rkKpiHari').innerText = `${fmtNum(sum.jumlahHari)} Hari Terinput`;
          document.getElementById('rkKpiGas').innerText = fmtRp(sum.totalGas);

          const isOverGas = Number(sum.persenGas) > 1.03;
          document.getElementById('rkKpiGasPct').innerText = `${fmtPct(sum.persenGas)} dari Omset (${isOverGas ? 'OVER >1,03%' : 'AMAN'})`;
          const badgeGas = document.getElementById('badgeGasStatus');
          badgeGas.className = 'badge ' + (isOverGas ? 'badge-red' : 'badge-green');
          badgeGas.innerText = `Gas: ${fmtPct(sum.persenGas)} (${isOverGas ? 'OVER' : 'AMAN'})`;

          const rows = (res && res.daily) || [];
          if (rows.length === 0) {
            wrap.innerHTML = '<div class="loading-state">Belum ada data closing pada bulan/outlet terpilih.</div>';
            return;
          }

          let html = `<div class="table-wrap"><table class="rekap-tbl"><thead><tr>
            <th>Tanggal</th><th>Outlet</th><th class="num">Actual Sales</th><th class="num">CU</th>
            <th>Setoran S2</th><th class="num">Pembelian Gas</th><th>Penginput</th>
          </tr></thead><tbody>`;

          rows.forEach(r => {
            const s2Badge = r.s2.indexOf('Sudah') !== -1
              ? `<span class="badge badge-green">${r.s2}</span>`
              : (r.s2.indexOf('Pending') !== -1 ? `<span class="badge badge-amber">${r.s2}</span>` : `<span class="badge badge-red">${r.s2}</span>`);

            html += `<tr>
              <td data-label="Tanggal"><strong>${r.tanggal}</strong></td>
              <td data-label="Outlet">${r.outlet}</td>
              <td class="num" data-label="Actual Sales"><strong>${fmtRp(r.sales)}</strong></td>
              <td class="num" data-label="Jumlah CU">${fmtNum(r.cu)} CU</td>
              <td data-label="Setoran S2">${s2Badge}</td>
              <td class="num" data-label="Pembelian Gas">${fmtRp(r.gas)}</td>
              <td data-label="Penginput">${r.penginput}</td>
            </tr>`;
          });

          html += '</tbody></table></div>';
          wrap.innerHTML = html;
        })
        .getRekapOutletLeader(currentUserEmail, currentSessionToken, bulan, outlet);
    }
  </script>
</body>
</html>