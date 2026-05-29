// ============================================================
//  Code.gs  –  Pengumuman Kelulusan SMPN 1 Moga
//  Mode: API JSON (HTML di-host terpisah di GitHub Pages)
// ============================================================

var SHEET_ID = '1g53yKx-soxy3YoT_GEEiqPzikpuNBezb4fjq7qIBrMg';

// ------------------------------------------------------------
//  doGet  –  Terima request dari browser (fetch), kembalikan JSON
//  URL contoh: https://script.google.com/.../exec?nisn=xxx&password=yyy
// ------------------------------------------------------------
function doGet(e) {
  var nisn     = e.parameter.nisn     || '';
  var password = e.parameter.password || '';

  var result = checkLogin(nisn, password);

  // Bungkus dengan CORS agar bisa diakses dari domain lain (GitHub Pages)
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------------------------------------
//  checkLogin  –  Cari data siswa di Sheet1
//
//  Struktur kolom (baris 1 = header, data mulai baris 2):
//    Kol A (0)  = No. Urut
//    Kol B (1)  = Nama Lengkap
//    Kol C (2)  = Jenis Kelamin
//    Kol D (3)  = NIS
//    Kol E (4)  = NISN          ← username login
//    Kol F (5)  = Tempat Lahir
//    Kol G (6)  = Password      ← isi bebas / tanggal lahir
//    Kol H (7)  = Tanggal Lahir
//    Kol I (8)  = Kelas
//    Kol J (9)  = Link Dokumen SKL
//    Kol K (10) = Status        ← LULUS / TIDAK LULUS
// ------------------------------------------------------------
function checkLogin(username, password) {
  try {
    var ss    = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName('Sheet1');

    if (!sheet) {
      return { success: false, message: 'Sheet tidak ditemukan.' };
    }

    var data = sheet.getDataRange().getValues();

    for (var i = 1; i < data.length; i++) {
      var rowNisn     = String(data[i][4]).trim();
      var rowPassword = String(data[i][6]).trim();

      if (rowNisn === String(username).trim() && rowPassword === String(password).trim()) {

        var tglLahir = data[i][7];
        if (tglLahir instanceof Date) {
          tglLahir = Utilities.formatDate(
            tglLahir,
            Session.getScriptTimeZone(),
            'dd-MM-yyyy'
          );
        } else {
          tglLahir = String(tglLahir).trim();
        }

        return {
          success     : true,
          nama        : String(data[i][1]).trim(),
          jk          : String(data[i][2]).trim(),
          nis         : String(data[i][3]).trim(),
          nisn        : rowNisn,
          tempatLahir : String(data[i][5]).trim(),
          tanggalLahir: tglLahir,
          kelas       : String(data[i][8]).trim(),
          linkDokumen : String(data[i][9]).trim(),
          status      : String(data[i][10]).trim()
        };
      }
    }

    return { success: false, message: 'NISN atau Password salah. Silakan periksa kembali.' };

  } catch (e) {
    Logger.log('checkLogin error: ' + e.toString());
    return { success: false, message: 'Terjadi kesalahan sistem.' };
  }
}
