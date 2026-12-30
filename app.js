{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MULAI = new Date(2026, 11, 24);
const TEMA = {iman:'Keimanan dan Tauhid', syukur:'Ikhlas dan Syukur', waktu:'Waktu dan Kehidupan', akhlak:'Akhlak dan Adab', ilmu:'Ilmu dan Amal', sabar:'Sabar dan Ujian', keluarga:'Keluarga dan Sosial', akhirat:'Akhirat dan Kematian', taubat:'Dosa dan Taubat', saudara:'Persaudaraan'};
const KITAB = {
  RS:['Riyadhus Shalihin','tahqiq Mahir al-Fahl'], AM:['Al-Adab al-Mufrad','tahqiq Samir az-Zuhairi'],
  UA:['Umdatul Ahkam','tahqiq Abdul Muhsin al-Qasim'], LM:["Al-Lu'lu' wal Marjan","Muhammad Fu'ad Abdul Baqi"]};
const IKON = {
  hari:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/>',
  kal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4m8-4v4"/>', cari:'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  simpan:'<path class="isi" d="M7 4h10v16l-5-4-5 4z"/>', atur:'<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.500" cy="17" r="2.500"/>',
  suara:'<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', stop:'<path d="M7 7h10v10H7z"/>',
  baca:'<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zm0 0v14"/>', salin:'<path d="M9 9h11v11H9z"/><path d="M15 9V4H4v11h5"/>', bagi:'<path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v7h14v-7"/>', unduhan:'<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19.500h14"/>',
  pena:'<path d="M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3"/>', rumah:'<path d="M4 11.500 12 4l8 7.500V20h-5.500v-5h-5v5H4z"/>', ayat:'<path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 19a2 2 0 0 1 2-2h12M9.500 8h5"/>', hadits:'<path d="M5 4h14v12h-7l-4 4v-4H5zM9 8.500h6M9 11.500h4"/>',
  jam:'<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>', acak:'<path d="M4 7h3.500l9 10H20m0 0-2.500-2.500M20 17l-2.500 2.500M4 17h3.500l2.500-2.800M13.500 10l3-3H20m0 0-2.500-2.500M20 7l-2.500 2.500"/>', lonceng:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>',
  kiri:'<path d="m15 5-7 7 7 7"/>', kanan:'<path d="m9 5 7 7-7 7"/>'};
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;

// ---------- Penyimpanan di perangkat ----------
const KUNCI = 'hikmah-v1';
const st = Object.assign({simpan:[], riwayat:[], amal:{}, tinjau:{}, draf:[], ubah:{}, set:{}}, (() => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } })());
st.set = Object.assign({arab:32, latin:17, tema:'ikut', jam:'05:30', jamAmal:'20:00', ditinjau:false, notif:false}, st.set);
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch { pesan('Perubahan belum tersimpan. Kosongkan ruang atau izinkan penyimpanan di browser.'); } };
let tm; const pesan = (t, urung) => {
  const e = $('#toast'); e.textContent = t; clearTimeout(tm);
  if (urung) { const b = document.createElement('button'); b.textContent = 'Urungkan'; b.onclick = () => { e.classList.remove('ada'); urung(); catat(); }; e.append(b); }
  // Popover membuat pesan tampil di atas mode baca dan dialog lain
  if (e.showPopover) { if (e.matches(':popover-open')) e.hidePopover(); e.showPopover(); }
  e.classList.add('ada'); tm = setTimeout(() => e.classList.remove('ada'), urung ? 8000 : 4000);
};

// ---------- Materi di akun pengelola ----------
// boleh: apakah pembuka halaman ini pengelolanya. awan: basis data artifact, null bila tidak tersedia.
// Versi pembaca: materi datang dari data.js, tanpa mode edit
Object.assign(st, {ubah:TAYANG.ubah, tinjau:TAYANG.tinjau, draf:[], antre:{}}); st.set.isbat = TAYANG.isbat;
let boleh = false, awan = null, siap = false, sibuk = false;
const semuaAntre = () => { st.antre ||= {}; for (const id of [...Object.keys(st.ubah), ...st.draf.map(d => d.id)]) st.antre['materi/' + id] = 1; for (const id of Object.keys(st.tinjau)) st.antre['tinjau/' + id] = 1; };
if (!st.antre) semuaAntre();
const antre = (kol, id) => { st.antre[kol + '/' + id] = Date.now(); catat(); kirim(); };
const kabar = () => { const k = $('#awan'); if (k) k.textContent = ketAwan(); };
async function kirim() {
  if (!awan || !siap || !boleh || sibuk) return; sibuk = true;
  try {
    for (let k; k = Object.keys(st.antre)[0];) {
      const cap = st.antre[k], [kol, id] = k.split('/'), isi = kol === 'setelan' ? {isi:st.set.isbat || {}, t:cap} : kol === 'tinjau' ? st.tinjau[id] : st.ubah[id] || st.draf.find(d => d.id === id);
      if (isi) await awan.doc(k).set(JSON.parse(JSON.stringify(kol !== 'materi' ? isi : {isi, t:cap}))); else await awan.doc(k).delete();
      if (st.antre[k] === cap) delete st.antre[k]; catat();
    }
  } catch { pesan('Perubahan ada di perangkat ini, tetapi belum terkirim ke akunmu. Nanti dicoba lagi.'); setTimeout(kirim, 60000); }
  sibuk = false; kabar();
}
async function sambung() {
  if (!window.claude?.use) return;
  const [db, user] = await Promise.all([window.claude.use('db').catch(() => null), window.claude.use('user').catch(() => null)]);
  awan = db; boleh = (await user?.isOwner()) ?? false;
  const segar = () => { if (!$('.form [id^=d-], [data-f=tinjau]') && !$('#dialog').open) { const y = scrollY; rute(); scrollTo(0, y); } };
  segar(); if (!db) return;
  // Koreksi awal bulan Hijriah disimpan di akun, supaya ikut terbawa ke perangkat lain dan ke versi pembaca
  db.collection('setelan').onSnapshot(s => {
    if (s.metadata.fromCache || st.antre['setelan/isbat']) return;
    const d = s.docs.find(x => x.id === 'isbat'), baru = d ? JSON.parse(JSON.stringify(d.data().isi || {})) : null;
    if (!baru) { if (boleh && Object.values(st.set.isbat || {}).some(Boolean)) antre('setelan', 'isbat'); return; }
    if (JSON.stringify(baru) !== JSON.stringify(st.set.isbat || {})) { st.set.isbat = baru; catat(); segar(); }
  }, () => {});
  const sudah = new Set();
  for (const kol of ['materi', 'tinjau']) db.collection(kol).onSnapshot(s => {
    if (s.metadata.fromCache) return;
    const lama = JSON.stringify([st.ubah, st.draf, st.tinjau]), tunggu = id => st.antre[kol + '/' + id], ada = s.docs.filter(d => !tunggu(d.id)).map(d => [d.id, JSON.parse(JSON.stringify(d.data()))]);
    const sisa = o => Object.fromEntries(Object.entries(o).filter(([id]) => tunggu(id)));
    if (kol === 'tinjau') st.tinjau = {...sisa(st.tinjau), ...Object.fromEntries(ada)};
    else { const sah = ada.filter(([, d]) => Array.isArray(d.isi?.arab)); st.ubah = {...sisa(st.ubah), ...Object.fromEntries(sah.filter(([id]) => asal(id)).map(([id, d]) => [id, d.isi]))}; st.draf = [...st.draf.filter(d => tunggu(d.id)), ...sah.filter(([id]) => !asal(id)).map(([, d]) => d.isi)]; }
    catat(); sudah.add(kol); if (sudah.size === 2 && !siap) { siap = true; kirim(); if (!kolam().length) segar(); }
    if (JSON.stringify([st.ubah, st.draf, st.tinjau]) !== lama) segar(); kabar();
  }, () => { awan = null; kabar(); if (!kolam().length) segar(); });
}

// ---------- Data dan tanggal ----------
// Materi yang sudah diubah pengelola menggantikan teks asalnya di data.js
const asal = id => HIKMAH.find(e => e.id === id);
// Satu tafsir beserta rujukannya; simpanan lama yang masih memisahkan dua kitab memakai tafsir asalnya, atau digabung bila dalilnya sudah diganti
const tafsir = e => { if (e.jenis !== 'ayat') return {t:'', r:''}; const o = 'tafsir' in e || e.lepas ? e : asal(e.id) || e; return 'tafsir' in o ? {t:o.tafsir, r:o.rujukTafsir || ''} : {t:[o.ibnuKatsir, o.saadi].filter(Boolean).join('\n'), r:[o.ibnuKatsir && 'Tafsir Ibnu Katsir', o.saadi && "Tafsir As-Sa'di"].filter(Boolean).join(' dan ')}; };
// Materi yang tersimpan sebelum kolom faidah ada tetap memakai faidah asalnya, kecuali dalilnya sudah diganti
const faidah = e => e.jenis === 'ayat' ? [] : e.faidah || (e.lepas ? [] : asal(e.id)?.faidah) || [];
// Nasihat hari ini, sekitar 30 kata; menggantikan Pesan kehidupan dan Muhasabah. Isi lama kedua kolom itu tetap tersimpan tetapi tidak ditampilkan
const nasihat = e => e.nasihat ?? (!e.lepas && asal(e.id)?.nasihat || e.pesan || '');
const naskah = () => HIKMAH.map(e => st.ubah[e.id] && !st.ubah[e.id].tetap ? st.ubah[e.id] : e);
// Hanya materi yang sudah disimpan atau disetujui pengelola yang tayang; naskah baru harus disetujui dahulu
const tayang = id => !!(asal(id) && st.ubah[id] || st.tinjau[id]);
const sejak = id => { const u = asal(id) && st.ubah[id], t = st.tinjau[id]; return u ? u.tayang || 0 : t ? t.tayang ?? t.t : Date.now(); };
const semua = () => [...naskah(), ...st.draf].filter(e => tayang(e.id));
// Persetujuan yang lebih tua daripada teks asal yang tampil tidak lagi berlaku; catatannya tetap tersimpan.
const sah = id => { const t = st.tinjau[id], u = st.ubah[id]; return t && !((asal(id)?.baru || 0) > t.t && (!u || u.tetap)) ? t : null; };
const kolam = () => st.set.ditinjau ? semua().filter(e => sah(e.id)) : semua();
const cari = id => (boleh ? urut() : terbit(semua())).find(e => e.id === id);
const kunciTgl = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
const dariKunci = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const tambah = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const kini = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
// Hikmah mulai tayang pada tanggal MULAI; tanggal sebelumnya sengaja kosong
const belumMulai = d => d < MULAI && +d !== +kini();
// Materi masuk giliran sejak hari ia disimpan. Setiap hari dipilih nomor terkecil yang belum pernah tayang,
// jadi urutannya 1, 2, 3, dan seterusnya; bila nomor berikutnya belum disimpan, yang paling lama tidak tayang diulang.
let giliran = {kunci:'', urutan:[], akhir:{}};
const hariKe = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - MULAI) / 864e5);
const untuk = d => {
  const k = kolam(); if (!k.length) return null;
  const mulai = k.map(e => { const t = sejak(e.id); return t ? Math.max(0, hariKe(new Date(t))) : 0; }), kunci = JSON.stringify(k.map((e, i) => [e.id, mulai[i]])), n = Math.max(0, hariKe(d));
  if (giliran.kunci !== kunci) giliran = {kunci, urutan:[], akhir:{}};
  for (let h = giliran.urutan.length; h <= n; h++) {
    let p = k.filter((_, i) => mulai[i] <= h); if (!p.length) p = k;
    const id = p.reduce((a, b) => (giliran.akhir[b.id] ?? -1) < (giliran.akhir[a.id] ?? -1) ? b : a).id; giliran.urutan.push(id); giliran.akhir[id] = h;
  }
  return k.find(e => e.id === giliran.urutan[n]);
};
// Tanggal yang belum tiba, dan materi yang belum pernah tayang, hanya terlihat oleh pengelola
const belumTiba = d => boleh !== true && d > kini();
const terbit = l => { if (boleh === true) return l; untuk(kini()); const s = new Set(giliran.urutan.slice(0, Math.max(0, hariKe(kini())) + 1)); return l.filter(e => s.has(e.id)); };
const terbuka = () => terbit(kolam());
const fmt = (d, o = {weekday:'long', day:'numeric', month:'long', year:'numeric'}) => d.toLocaleDateString('id-ID', o).replace(/\bMin(ggu)?\b/, 'Ahad');
// Awal bulan menurut Kalender Hijriah Indonesia (Kemenag). Tambahkan tahun berikutnya setelah Kemenag menerbitkannya;
// di luar tabel dipakai hitungan Umm al-Qura. Pengelola bisa menggeser awal bulan sehari sesuai sidang isbat.
const HIJRIAH = [['2026-11-11', 'Jumadilakhir', 1448], ['2026-12-10', 'Rajab', 1448], ['2027-01-09', 'Syakban', 1448], ['2027-02-08', 'Ramadan', 1448], ['2027-03-10', 'Syawal', 1448], ['2027-04-08', 'Zulkaidah', 1448], ['2027-05-08', 'Zulhijah', 1448], ['2027-06-06', 'Muharam', 1449], ['2027-07-06', 'Safar', 1449], ['2027-08-04', 'Rabiulawal', 1449], ['2027-09-02', 'Rabiulakhir', 1449], ['2027-10-02', 'Jumadilawal', 1449], ['2027-10-31', 'Jumadilakhir', 1449], ['2027-11-30', 'Rajab', 1449], ['2027-12-29', 'Syakban', 1449]];
const isbat = i => st.set.isbat?.[HIJRIAH[i][1] + HIJRIAH[i][2]] || 0;
// Bulan Hijriah selalu 29 atau 30 hari, jadi pergeseran satu bulan ikut merapikan bulan sesudahnya
const awalBulan = i => { const d = tambah(dariKunci(HIJRIAH[i][0]), isbat(i)); if (!i) return d; const p = awalBulan(i - 1), n = Math.round((d - p) / 864e5); return tambah(p, Math.min(30, Math.max(29, n))); };
const bisaGeser = (i, v) => !v || [29, 30].includes(selisih(tambah(dariKunci(HIJRIAH[i][0]), v), awalBulan(i - 1)));
const selisih = (a, b) => Math.round((a - b) / 864e5);
const hijri = d => {
  for (let i = HIJRIAH.length - 1; i >= 0; i--) { const n = selisih(d, awalBulan(i)); if (n < 0) continue; if (i === HIJRIAH.length - 1 && n > 28) break; return {h:String(n + 1), b:HIJRIAH[i][1], t:String(HIJRIAH[i][2]), i}; }
  try { const f = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura-nu-latn', {day:'numeric', month:'long', year:'numeric'}); if (f.resolvedOptions().calendar !== 'islamic-umalqura') return null; const o = Object.fromEntries(f.formatToParts(d).map(p => [p.type, p.value])); return {h:o.day, b:o.month, t:o.year || o.relatedYear, kira:true}; } catch { return null; }
};
const tglHijri = d => { const h = hijri(d); return h ? `${h.h} ${h.b} ${h.t} H` : ''; };
const refDalil = e => e.jenis === 'ayat' ? e.ref : `${KITAB[e.kitab][0]} no. ${e.nomor}`;
const angka = n => String(n).replace(/\d/g, x => '٠١٢٣٤٥٦٧٨٩'[x]);
const arab = e => e.jenis === 'ayat' ? '﴿' + e.arab.map((a, i) => e.arab.length > 1 ? `${a} ${angka(e.ayat[i])}` : a).join(' ') + '﴾' : e.arab.join('\n').replace(/\.(?=[\u0621-\u064a])/g, '. ');
// Catatan kaki resmi terjemahan Kementerian Agama; materi yang tersimpan sebelum kolom ini ada tetap memakai catatan asalnya
const kaki = e => e.kaki ?? (!e.lepas && asal(e.id)?.kaki || '');
const htmlKaki = e => kaki(e) ? `<p class="kaki"><b>Catatan terjemahan:</b> ${esc(kaki(e))}</p>` : '';
// Susunan hadits: perawi, teks Arab, terjemahan, lalu riwayat dalam kurung. Materi yang disimpan sebelum kolom perawi ada dipisah dari awal terjemahannya
const RAWI = /^(Dari [^:"“]{5,160}(?:berkata|bersabda|berdoa)\s*:)\s*/;
const perawi = e => e.jenis === 'hadits' ? e.perawi || e.terjemah.match(RAWI)?.[1] || '' : '';
const arti = e => (e.perawi ? e.terjemah : e.terjemah.replace(RAWI, '')).replace(/"([^"]+)"/g, '“$1”');
const FIRMAN = "Allah Subhanahu wa Ta'ala berfirman:";
const htmlRawi = e => perawi(e) ? `<p class="rawi">${esc(perawi(e))}</p>` : '';
const kutip = e => e.jenis === 'ayat' ? /["“]/.test(e.terjemah) ? e.terjemah : `“${e.terjemah}”` : arti(e) + (e.riwayat ? `\n(${e.riwayat})` : '');
// Dalil panjang ditampilkan intinya saja; lengkapnya di mode Baca. Bila teksnya disunting dan potongannya tidak lagi sama persis, dalil tampil utuh
const pokok = e => {
  const p = !e.lepas && POKOK[e.id], sa = e.arab.join(' ').normalize(), st = e.terjemah; if (!p || !p.ar.every(x => sa.includes(x.normalize())) || !p.t.every(x => st.includes(x))) return null;
  let t = p.t.join(' … ').replace(/"([^"]+)"/g, '‘$1’'); if (/^[a-z]/.test(t)) t = '…\u00a0' + t; if (!/[.!?']$/.test(t) && !st.trimEnd().endsWith(p.t.at(-1))) t += '\u00a0…';
  const ar = p.ar.join(' … '); return {ar:e.jenis === 'ayat' ? `﴿${ar}﴾` : ar, t:`“${t}”`, r:p.r || perawi(e), k:p.k ?? kaki(e)};
};
// Rujukan inti (rujukan.js): dorar.net, Maktabah Syamilah, Islamway
const inti = e => { const r = !e.lepas && INTI[e.id]; return r ? [
  {n:'dorar.net', t:r.dorar[0], u:'https://dorar.net/' + r.dorar[1]},
  ...r.syamilah.map(([t, u]) => ({n:'Maktabah Syamilah', t:e.jenis === 'ayat' ? t : `${KITAB[e.kitab][0]} (${KITAB[e.kitab][1]}) ${t}`, u:'https://shamela.ws/book/' + u})),
  {n:'Islamway', t:r.islamway[0], u:r.islamway[1], ar:true}] : []; };
const taut = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
// Teks lengkap tafsir per ayat di الباحث القرآني (tafsir.app); hanya ditautkan, teksnya tidak dimuat di sini.
// Kitab yang disebut di kolom rujukan tampil lebih dulu; Ibnu Katsir dan As-Sa'di selalu ada.
const BAHITH = [['tabari', 'Ath-Thabari', /thabari/i], ['ibn-katheer', 'Ibnu Katsir', /ibnu? katsir/i], ['saadi', "As-Sa'di", /sa['’‘`]?di/i], ['baghawi', 'Al-Baghawi', /baghawi/i], ['qurtubi', 'Al-Qurthubi', /qurth?ubi/i]];
const kitabTafsir = (e, r = tafsir(e).r) => !e.surah || !e.ayat?.length ? [] : [...BAHITH.filter(b => b[2].test(r)), ...BAHITH.filter(b => !b[2].test(r) && /^(ibn-katheer|saadi)$/.test(b[0]))].map(([k, n]) => `<a class="tombol kitab" href="https://tafsir.app/${k}/${e.surah}/${e.ayat.at(-1)}" target="_blank" rel="noopener">${n}</a>`);
const htmlKitab = (e, ket) => kitabTafsir(e).length ? `<section><h2>Baca teks lengkapnya</h2><p class="kecil">${ket}</p><div class="aksi">${kitabTafsir(e).join('')}</div></section>` : '';
const sumber = e => {
  if (e.sumber) return e.sumber;
  if (e.jenis === 'ayat') return [`Al-Qur'an, ${e.ref}.`, `Terjemahan Kementerian Agama RI, melalui QuranEnc.com v1.0.1.${asal(e.id) && asal(e.id).terjemah !== e.terjemah ? ' Teksnya telah disunting pengelola.' : ''}`, ...(tafsir(e).r ? [`Tafsir diringkas dari ${tafsir(e).r}.`] : [])];
  const k = KITAB[e.kitab], o = asal(e.id), beda = o && (o.terjemah !== e.terjemah || (o.perawi || '') !== perawi(e) || o.arab.join('\n') !== e.arab.join('\n')); return [`${k[0]} no. ${e.nomor} (${k[1]}).`, `Lafaz, terjemahan, dan derajat: HadeethEnc.com hadits ${e.hid}, diakses 24 Desember 2026.${beda ? ' Teksnya telah disunting pengelola.' : ''} Penjelasan singkat dan faidah disarikan dari syarahnya.`];
};
const periksa = e => {
  const a = e.jenis === 'ayat';
  return [
    [a ? 'Referensi ayat: surah dan nomor ayat' : 'Referensi hadits: kitab dan nomor', a ? !!e.ref : !!(e.kitab && e.nomor)],
    ['Teks Arab dan terjemahan', !!(e.arab.join('') && e.terjemah)],
    ...(a ? [['Tafsir dan rujukannya', !!(tafsir(e).t && tafsir(e).r)]] : [['Derajat hadits', !!e.derajat], ['Takhrij', !!e.takhrij.length], ['Faidah hadits', !!faidah(e).length]]),
    ['Penjelasan, nasihat, dan amal', !!(e.penjelasan && nasihat(e) && e.amal)]];
};
const lengkap = e => periksa(e).every(x => x[1]);
const status = e => sah(e.id) ? `<span class="status ok">Ditinjau oleh ${esc(sah(e.id).nama)}</span>` : '<span class="status">Belum ditinjau ahli ilmu</span>';

// ---------- Tampilan hikmah ----------
// Warna tiap tema: bidang dan tulisan untuk mode terang, lalu untuk mode gelap
// Warna bumi dari unggahan Abu Ubaidillah Com: zaitun, kayu, batu, dan tanah liat dengan tulisan krem
const KREM = '#e8e3dc', PEKAT = '#241f21';
// Warna dari AUC Brand Guideline; khaki #91826b tidak dipakai di bawah tulisan karena kurang kontras
const HIJAU = '#374f15', COKLAT = '#452e15', ZAITUN = '#57533c';
const PALET = {iman:HIJAU, syukur:ZAITUN, waktu:COKLAT, akhlak:ZAITUN, ilmu:HIJAU, sabar:COKLAT, keluarga:ZAITUN, akhirat:HIJAU, taubat:COKLAT, saudara:HIJAU};
const warna = t => { return `--l1:${PALET[t] || PALET.syukur};--l2:${KREM}`; };
const tanda = `<svg class="tanda" viewBox="20 88 532 528" aria-hidden="true"><path d="${LOGO}"/></svg>`, pita = `<p class="pita"><svg viewBox="0 0 465 291" role="img" aria-label="Abu Ubaidillah com"><path d="${NAMA}"/></svg></p>`;

const KEPALA = e => e.jenis === 'ayat' ? !e.surah || !/: /.test(e.ref) ? e.ref : `(${e.surah}:${e.ref.split(': ')[1]})\nSurah ${e.ref.replace(/^QS\. /, '').split(':')[0]}` : /Muttafaq/.test(e.riwayat) ? 'HR. Al-Bukhari\ndan Muslim' : (!e.riwayat ? refDalil(e) : e.riwayat.replace(/^HR\. Bukhari/, 'HR. Al-Bukhari') + (!/,| dan /.test(e.riwayat) && /(no\.|nomor)\s+/.test(e.takhrij?.[0] || '') ? '\n' + e.takhrij[0].replace(/^.*?((no\.|nomor)\s+)/, 'no. ') : ''));
// Judul besar berselang-seling pada kisi lima kolom, seperti pembuka Micro Blog di panduan merek
const jenjang = t => { const kata = t.split(/\s+/), maks = Math.max(10, ...kata.map(k => k.length)), l = []; for (const k of kata) { const n = l.length ? l.at(-1) + ' ' + k : ''; if (n && n.length <= maks) l[l.length - 1] = n; else l.push(k); }
  return `<span class="jenjang" style="--n:${Math.max(...l.map(x => x.length))};--b:${l.length}">${l.map((x, i) => `<span style="--i:${i}"><i>${esc(x)}</i></span>`).join(' ')}</span>`; };
const tenang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const pekan = tgl => `<nav class="pekan" aria-label="Pilih hari">${[-3, -2, -1, 0, 1, 2, 3].map(n => { const d = tambah(tgl, n), k = kunciTgl(d); if (belumMulai(d) || belumTiba(d)) return `<i>${fmt(d, {weekday:'short'})}<b>${d.getDate()}</b></i>`; return `<a href="#t-${k}" ${n ? '' : 'aria-current="date"'} class="${+d === +kini() ? 'kini' : ''}" aria-label="${fmt(d)}">${fmt(d, {weekday:'short'})}<b>${d.getDate()}</b></a>`; }).join('')}</nav>`;
let tab = 'renungan';
// Bidang dalil yang lebih tinggi dari layar menempel di tepi bawahnya
const lekat = () => { const p = $('.pentas'); if (p) p.style.setProperty('--atas', Math.min(84, innerHeight - p.offsetHeight - 20) + 'px'); };
addEventListener('resize', lekat); document.fonts?.addEventListener('loadingdone', lekat);
const warnaBilah = () => { $('#bilah').content = getComputedStyle(document.body).backgroundColor; };
const kelasArab = e => `arab ${e.jenis === 'ayat' ? 'quran' : ''} ${arab(e).length > 330 ? 'panjang' : ''}`;
let aktif = null, tglAktif = null;

function lihat(e, tgl) {
  aktif = e; tglAktif = tgl;
  if (!e && awan !== null && !siap) return $('#isi').innerHTML = '<p class="muat">Menyiapkan hikmah hari ini…</p>';
  if (!e && !semua().length) return $('#isi').innerHTML = `<div class="lebar hal"><h1>Hikmah sedang disiapkan</h1><div class="kosong"><p>${boleh ? 'Belum ada materi yang tayang. Buka Edit materi, periksa isinya, lalu simpan.' : 'Belum ada materi yang tayang. Silakan kembali lagi nanti.'}</p>${boleh ? '<div class="aksi" style="justify-content:flex-start"><a class="tombol utama" href="#redaksi">Edit materi</a></div>' : ''}</div></div>`;
  if (!e) return $('#isi').innerHTML = `<div class="lebar hal"><h1>Belum ada hikmah yang ditinjau</h1><div class="kosong"><p>Pilihan “Hanya tampilkan konten yang sudah ditinjau” sedang aktif, sedangkan belum ada materi yang ditandai sudah ditinjau. Semua materimu tetap ada.</p><div class="aksi" style="justify-content:flex-start"><button class="utama" data-a="semua">Tampilkan semua hikmah</button>${boleh ? '<a class="tombol" href="#redaksi">Edit materi</a>' : ''}</div></div></div>`;
  const a = e.jenis === 'ayat', pk = pokok(e);
  st.riwayat = [{id:e.id, t:Date.now()}, ...st.riwayat.filter(r => r.id !== e.id)].slice(0, 200); catat();
  const bab = (j, t, k = '') => t ? `<section><h2>${j}</h2><p>${esc(t)}</p>${k ? `<p class="kecil">${k}</p>` : ''}</section>` : '';
  const ri = inti(e), kitabnya = a && ri.find(x => x.n === 'Maktabah Syamilah' && tafsir(e).r.startsWith(x.t.split(/[,(]/)[0].trim())), rujuk = a ? kitabnya ? taut(kitabnya.u, esc(tafsir(e).r)) : esc(tafsir(e).r) : '';
  const isi = {
    renungan:['Makna', bab('Penjelasan singkat', e.penjelasan) + (nasihat(e) ? `<section class="nasihat"><h2>Nasihat hari ini</h2><p>${esc(nasihat(e))}</p></section>` : '')],
    ulama:[a ? 'Tafsir' : 'Faidah', ((a ? bab('Tafsir', tafsir(e).t, tafsir(e).r && `Rujukan: ${rujuk}. Ringkasan, bukan kutipan langsung.`) + htmlKitab(e, 'Teks Arab tafsir ayat ini di situs الباحث القرآني.') : '') + (a || !faidah(e).length ? '' : `<section><h2>Faidah hadits</h2><ol class="faidah">${faidah(e).map(f => `<li>${esc(f)}</li>`).join('')}</ol>${e.hid ? `<p class="kecil">Disarikan, bukan kutipan langsung. Baca syarahnya di ${taut(`https://hadeethenc.com/id/browse/hadith/${e.hid}`, 'HadeethEnc.com')}${ri[0] ? ` dan ${taut(ri[0].u, 'dorar.net')}` : ''}.</p>` : ''}</section>`) + bab('Atsar salaf', e.atsar)) || '<p>Belum ada.</p>'],
    rujukan:['Rujukan', `<dl><dt>Tema</dt><dd>${esc(TEMA[e.tema])}</dd>${a ? `<dt>Ayat</dt><dd>${esc(e.ref)}</dd>` : `<dt>Kitab</dt><dd>${esc(refDalil(e))}</dd><dt>Derajat</dt><dd>${esc(e.derajat)}</dd><dt>Riwayat</dt><dd>${esc(e.riwayat)}</dd>${e.takhrij.length ? `<dt>Takhrij</dt><dd>${e.takhrij.map(esc).join('<br>')}</dd>` : ''}`}</dl>${!e.lepas && INTI[e.id]?.catatan ? `<section><h2>Catatan derajat</h2><p>${esc(INTI[e.id].catatan)}</p></section>` : ''}${ri.length ? `<section><h2>Rujukan inti</h2><ul class="inti">${ri.map(x => `<li><strong>${x.n}</strong>${taut(x.u, x.ar ? `<bdi lang="ar">${esc(x.t)}</bdi>` : esc(x.t))}</li>`).join('')}</ul><p class="kecil">Halaman dorar.net dan Maktabah Syamilah sudah dicocokkan. Tulisan Islamway adalah bacaan pendukung dan isinya belum diperiksa.</p></section>` : ''}${asal(e.id)?.ringkas && !e.lepas && e.hid ? `<section><h2>Teks lengkap</h2><p>Yang dikutip di sini adalah bagian pokok haditsnya. Teks lengkapnya ada di ${taut(`https://hadeethenc.com/id/browse/hadith/${e.hid}`, 'HadeethEnc.com')}.</p></section>` : ''}<section><h2>Sumber teks</h2><ul class="kecil">${sumber(e).map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>`]};
  $('#isi').innerHTML = `<div class="hari" style="${warna(e.tema)}">
  ${tgl ? pekan(tgl) : ''}
  <section class="pentas" aria-label="Dalil"><div class="kop">${tanda}${pita}</div><div class="bidang"><p class="kepala">${esc(KEPALA(e))}</p>
    ${a ? `<p class="rawi">${FIRMAN}</p>` : ''}
    ${pk ? `${pk.r ? `<p class="rawi">${esc(pk.r)}</p>` : ''}<p class="arab ${a ? 'quran' : ''}" lang="ar">${esc(pk.ar)}</p>` : `${htmlRawi(e)}<p class="${kelasArab(e)}" lang="ar">${esc(arab(e))}</p>`}
    ${a ? '' : `<p class="ref">${esc(refDalil(e))}${e.derajat ? ` <span>${esc(e.derajat)}</span>` : ''}</p>`}
  </div></section>
  <div class="naskah">
    <div><p class="tgl">${tgl ? `${fmt(tgl)}<br>${tglHijri(tgl)}` : esc(TEMA[e.tema])}</p><h1>${esc(e.judul)}</h1><p class="terj">${esc(pk ? pk.t + (a || !e.riwayat ? '' : `\n(${e.riwayat})`) : kutip(e))}</p>${pk && !pk.k ? '' : htmlKaki(e)}${pk ? `<p class="lengkap">Ini penggalan intinya. <button data-a="baca">Baca ${a ? 'ayat' : 'hadits'} lengkap</button></p>` : ''}<div class="ajak"><button class="utama" data-a="renungkan">Renungkan ${menit(e)} menit</button><button data-a="salin">${ik('salin')}<span>Salin</span></button></div></div>
    <div class="dok"><button data-a="dengar">${ik('suara')}<span>Dengarkan</span></button>${tombolSimpan(e)}<button data-a="baca">${ik('baca')}<span>Baca</span></button><button data-a="bagi">${ik('bagi')}<span>Bagikan</span></button></div>
    <div class="tab" role="tablist" aria-label="Isi hikmah">${Object.entries(isi).map(([k, [j]]) => `<button role="tab" id="tab-${k}" data-a="tab" data-t="${k}" aria-controls="isi-${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${j}</button>`).join('')}</div>
    ${Object.entries(isi).map(([k, [, t]]) => `<div class="panel" role="tabpanel" id="isi-${k}" aria-labelledby="tab-${k}" ${k === tab ? '' : 'hidden'}>${t}</div>`).join('')}
    <section class="amal"><h2>Amal hari ini</h2><p>${esc(e.amal)}</p><div class="aksi">${tombolAmal(e)}<button data-a="ingat">Ingatkan saya</button></div></section>
    ${status(e)}${boleh ? `<div class="aksi" style="margin-top:0"><button data-a="ubah" data-id="${e.id}">${ik('pena')}Edit materi</button>${artikel(e) ? `<button data-a="artikel" data-id="${e.id}">Artikel untuk web</button>` : ''}</div>` : ''}
  </div></div>`; lekat();
}

// ---------- Beranda ----------
const tombolAmal = e => { const ya = (st.amal[kunciTgl(kini())] || []).includes(e.id); return `<button class="${ya ? '' : 'utama'}" data-a="amal" aria-pressed="${ya}">${ya ? '✓ Sudah diamalkan' : 'Tandai selesai'}</button>`; };
const tombolSimpan = e => { const ya = st.simpan.includes(e.id); return `<button data-a="simpan" aria-pressed="${ya}">${ik('simpan')}<span>${ya ? 'Tersimpan' : 'Simpan'}</span></button>`; };
const rakTema = () => `<div class="tema rak" role="group" aria-label="Pilih tema">${Object.entries(TEMA).filter(([k]) => terbuka().some(e => e.tema === k)).map(([k, v]) => `<button data-a="tema" data-t="${k}" style="${warna(k)}"><strong>${v}</strong><b>${terbuka().filter(e => e.tema === k).length} hikmah</b></button>`).join('')}</div>`;
const PINTAS = [['ayat', 'Ayat', 'sumber', 'QA'], ['hadits', 'Hadits', 'sumber', 'HD'], ['kal', 'Kalender', 'kalender'], ['cari', 'Cari', 'cari'], ['simpan', 'Tersimpan', 'tersimpan'], ['jam', 'Riwayat', 'riwayat'], ['acak', 'Acak', 'acak'], ['lonceng', 'Pengingat', 'pengingat']];
const sosial = ([n, akun, u, d, penuh]) => `<a href="${u}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" class="${penuh ? 'pn' : ''}"><path d="${d}"/></svg><span>${n}<b>${akun.replace('ahcom', 'ah<wbr>com').replace('ah.com', 'ah<wbr>.com')}</b></span></a>`;
let sudahMasuk = false;
function beranda() {
  const e = untuk(kini()); if (!e) return lihat(null, kini());
  aktif = e; tglAktif = kini();
  $('#isi').innerHTML = `<div class="depan ${sudahMasuk ? '' : 'masuk'}">
  <section class="utamakan" style="${warna(e.tema)}" aria-labelledby="j-hari"><div class="kop">${tanda}<p class="tgl">${fmt(kini())}<br>${tglHijri(kini())}</p>${pita}</div>
    <div><h1 id="j-hari">${jenjang(e.judul)}</h1><p class="pesan">${esc(nasihat(e) || e.penjelasan)}</p><p class="ref">Dalil: ${esc(refDalil(e))}</p></div>
    <div class="ajak"><a class="tombol utama" href="#hari-ini">Buka hikmah</a><button data-a="renungkan">Renungkan ${menit(e)} menit</button></div>
    <div class="dok lima"><button data-a="dengar">${ik('suara')}<span>Dengarkan</span></button><button data-a="baca">${ik('baca')}<span>Baca</span></button><button data-a="salin">${ik('salin')}<span>Salin</span></button>${tombolSimpan(e)}<button data-a="bagi">${ik('bagi')}<span>Bagikan</span></button></div>
  </section>
  <div class="samping">
    <section class="tugas"><h2>Amal hari ini</h2><p>${esc(e.amal)}</p><div class="aksi">${tombolAmal(e)}<button data-a="ingat">Ingatkan saya</button></div></section>
    <nav class="pintas" aria-label="Pintasan">${PINTAS.map(([i, t, a, n]) => /^(sumber|cari|acak)$/.test(a) ? `<button data-a="${a}" ${n ? `data-n="${n}"` : ''}>${ik(i)}<span>${t}</span></button>` : `<a href="#${a}">${ik(i)}<span>${t}</span></a>`).join('')}</nav>
    <button class="pandu" data-a="panduan"><img src="panduan.jpg" alt="" width="72" height="72"><span><strong>Panduan aplikasi</strong>Video 1 menit, termasuk cara memasang di layar depan ponsel</span></button>
  </div>
  ${boleh ? `<section class="kelola"><div><h2>Edit materi</h2><p>${semua().length} dari ${urut().length} materi sudah tayang. Bagian ini hanya tampil untukmu.</p></div><div class="aksi">${artikel(e) ? `<button class="utama" data-a="artikel" data-id="${e.id}">Artikel hari ini untuk web</button>` : ''}<a class="tombol ${artikel(e) ? '' : 'utama'}" href="#redaksi">Buka daftar materi</a><button data-a="draf-baru">Tulis materi baru</button></div></section>` : ''}
  <section class="lajur"><h2>Pilih tema</h2>${rakTema()}</section>
  <section class="lajur ikuti"><div class="papan"><svg class="cap" viewBox="20 88 532 528" aria-hidden="true"><path d="${LOGO}"/></svg><div><h2>Abu Ubaidillah Com</h2><p>Ikuti untuk faidah ilmu lainnya.</p></div></div><div class="akun">${Object.values(SOSIAL).map(sosial).join('')}</div></section></div>`;
  setTimeout(() => { sudahMasuk = true; }, 1200);
}

const baris = (l, x = () => '') => `<ul class="daftar">${l.map(e => `<li style="${warna(e.tema)}"><i class="titik"></i><a href="#h-${e.id}"><div><strong>${esc(e.judul)}</strong><span>${esc(refDalil(e))}, ${esc(TEMA[e.tema])}</span></div></a>${x(e)}</li>`).join('')}</ul>`;

// ---------- Jelajah ----------
const sar = {q:'', tema:'', sumber:''};
const polos = s => s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/['‘’`ʿʾ-]/g, '').toLowerCase();
function hasil() {
  const kata = polos(sar.q).split(/\s+/).filter(Boolean);
  const l = terbuka().filter(e => (!sar.tema || e.tema === sar.tema) && (!sar.sumber || (sar.sumber === 'QA' ? e.jenis === 'ayat' : sar.sumber === 'HD' ? e.jenis === 'hadits' : e.kitab === sar.sumber)) &&
    (t => kata.every(k => t.includes(k)))(polos([e.judul, refDalil(e), TEMA[e.tema], perawi(e), e.terjemah, e.penjelasan, nasihat(e), e.amal, faidah(e).join(' '), tafsir(e).t, e.arab.join(' ')].join(' '))));
  $('#hasil').innerHTML = `<p class="kecil" style="margin-bottom:10px">${l.length} hikmah</p>` + (l.length ? baris(l) : '<div class="kosong"><p>Tidak ada hikmah yang cocok.</p><button data-a="lepas">Hapus pencarian dan filter</button></div>');
  document.querySelectorAll('.tema button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === sar.tema));
}
function jelajah() {
  $('#isi').innerHTML = `<div class="lebar hal"><h1>Jelajah hikmah</h1><div class="saring"><input id="q" type="search" placeholder="Misalnya sabar atau tetangga…" autocomplete="off" enterkeyhint="search" aria-label="Cari hikmah" value="${esc(sar.q)}"><select id="fs" aria-label="Sumber dalil"><option value="">Semua sumber</option><option value="QA">Al-Qur'an</option><option value="HD">Semua hadits</option>${Object.entries(KITAB).map(([k, v]) => `<option value="${k}">${esc(v[0])}</option>`).join('')}</select><button data-a="acak">Pilihkan acak</button></div>
  ${rakTema()}<div id="hasil"></div></div>`;
  $('#fs').value = sar.sumber; hasil();
}

// ---------- Kalender ----------
let bln = null;
function kalender() {
  bln ??= new Date(kini().getFullYear(), kini().getMonth(), 1);
  const y = bln.getFullYear(), m = bln.getMonth(), n = new Date(y, m + 1, 0).getDate(), geser = (bln.getDay() + 6) % 7, dibaca = new Set(st.riwayat.map(r => r.id));
  const a = hijri(bln), z = hijri(new Date(y, m, n)), rentang = !a ? '' : a.b === z.b ? `${a.b} ${a.t} H` : `${a.b}${a.t === z.t ? '' : ` ${a.t}`} – ${z.b} ${z.t} H`;
  const sel = d => { const h = hijri(d); return h ? `<small${h.h === '1' ? ' class="awal"' : ''}>${h.h}</small>` : ''; }, awal = HIJRIAH.map((_, i) => i).filter(i => i && awalBulan(i) >= tambah(bln, -31) && awalBulan(i) < new Date(y, m + 3, 1));
  $('#isi').innerHTML = `<div class="lebar hal"><h1>Kalender hikmah</h1><p>Hikmah harian dimulai ${fmt(MULAI, {day:'numeric', month:'long', year:'numeric'})}. Pilih tanggal untuk membuka pesannya.${boleh ? ' Tanggal yang belum tiba hanya terlihat olehmu.' : ' Hikmah berikutnya terbuka setiap hari.'} Tanggal berwarna menandai hikmah yang pernah kamu baca. Angka kecil adalah tanggal Hijriah menurut kalender Kemenag.</p><div class="bulan"><button data-a="bulan" data-n="-1" ${bln <= MULAI ? 'disabled' : ''} aria-label="Bulan sebelumnya">${ik('kiri')}</button><h2>${fmt(bln, {month:'long', year:'numeric'})}<small>${rentang}</small></h2><button data-a="bulan" data-n="1" aria-label="Bulan berikutnya">${ik('kanan')}</button></div>
  <div class="kal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ahad'].map(h => `<b>${h}</b>`).join('')}${'<i></i>'.repeat(geser)}${Array.from({length:n}, (_, i) => { const d = new Date(y, m, i + 1); if (belumMulai(d) || belumTiba(d)) return `<i class="lewat"><strong>${i + 1}</strong>${sel(d)}</i>`; const e = untuk(d); return `<a href="#t-${kunciTgl(d)}" class="${+d === +kini() ? 'kini' : ''} ${e && dibaca.has(e.id) ? 'baca' : ''}" style="${warna(e?.tema)}" aria-label="${fmt(d)}, ${tglHijri(d)}: ${esc(e?.judul)}"><strong>${i + 1}</strong>${sel(d)}<span>${esc(e?.judul)}</span></a>`; }).join('')}</div>
  ${awal.length ? `<section class="awalan"><h2>Awal bulan Hijriah</h2><ul>${awal.map(i => `<li><strong>1 ${HIJRIAH[i][1]} ${HIJRIAH[i][2]} H</strong><span>${fmt(awalBulan(i))}</span>${boleh ? `<select data-isbat="${i}" aria-label="Sesuaikan awal ${HIJRIAH[i][1]} ${HIJRIAH[i][2]} H">${[[0, 'Sesuai kalender Kemenag'], [-1, 'Isbat: maju, sehari lebih awal'], [1, 'Isbat: mundur, sehari lebih lambat']].filter(([v]) => v === isbat(i) || bisaGeser(i, v)).map(([v, t]) => `<option value="${v}"${v === isbat(i) ? ' selected' : ''}>${t}</option>`).join('')}</select>` : ''}</li>`).join('')}</ul><p class="kecil">Awal Ramadan, Syawal, dan Zulhijah menunggu hasil sidang isbat.${boleh ? ' Bila hasilnya berbeda, ubah pilihannya di sini; gambar bagikan ikut menyesuaikan.' : ''}</p></section>` : ''}</div>`;
}

// ---------- Tersimpan dan riwayat ----------
function tersimpan() {
  const s = st.simpan.map(cari).filter(Boolean), r = st.riwayat.map(x => ({e:cari(x.id), t:x.t})).filter(x => x.e);
  const am = Object.values(st.amal).flat().length;
  $('#isi').innerHTML = `<div class="lebar hal"><h1>Tersimpan</h1><p>${am ? `Kamu sudah menandai ${am} amal di perangkat ini.` : 'Hikmah pilihanmu dan yang pernah kamu baca ada di sini.'}</p><h2>Hikmah pilihan</h2>${s.length ? `<ul class="koleksi">${s.map(e => `<li><a class="kartu" href="#h-${e.id}" style="${warna(e.tema)}"><strong>${esc(e.judul)}</strong><b>${esc(refDalil(e))}</b></a><button data-a="hapus" data-id="${e.id}" aria-label="Hapus ${esc(e.judul)} dari simpanan">Hapus</button></li>`).join('')}</ul>` : '<div class="kosong">Belum ada yang disimpan. Tekan “Simpan” pada hikmah yang ingin kamu baca lagi.</div>'}
  <h2 id="b-riwayat" tabindex="-1">Riwayat bacaan</h2>${r.length ? `<ul class="daftar">${r.map(({e, t}) => `<li style="${warna(e.tema)}"><i class="titik"></i><a href="#h-${e.id}"><div><strong>${esc(e.judul)}</strong><span>${esc(refDalil(e))}, dibaca ${fmt(new Date(t), {day:'numeric', month:'long', year:'numeric'})}</span></div></a></li>`).join('')}</ul><div class="aksi" style="justify-content:flex-start"><button data-a="kosongkan">Kosongkan riwayat</button></div>` : '<div class="kosong">Riwayat masih kosong.</div>'}</div>`;
}

// ---------- Pengaturan ----------
const bisaNotif = 'Notification' in window && !window.claude && location.protocol !== 'file:';
function pengaturan() {
  const s = st.set;
  $('#isi').innerHTML = `<div class="lebar hal"><h1>Atur aplikasi</h1><div class="aksi"><button data-a="panduan">Lihat video panduan</button></div><div class="atur">
  <div class="contoh" style="${warna('syukur')}"><p class="arab quran" lang="ar">﴿${(asal('sabar-1') || HIKMAH.find(e => e.surah)).arab[0]}﴾</p><p class="terj">Contoh tulisan</p></div>
  <div role="group" aria-labelledby="j-huruf"><h3 id="j-huruf">Huruf Arab</h3><div class="huruf">${Object.entries(HURUF).map(([k, [n, a]]) => `<button data-a="huruf" data-h="${k}" aria-pressed="${HURUF[k] === huruf()}"><span lang="ar" dir="rtl" style='font-family:${a}'>ٱلۡحَمۡدُ لِلَّهِ</span>${n}</button>`).join('')}</div><p class="kecil">Traditional Arabic dipakai pada hadits bila terpasang di perangkatmu. Untuk ayat, atau bila belum terpasang, dipakai Scheherazade New yang mirip.</p></div>
  <label>Ukuran tulisan Arab<input type="range" id="s-arab" min="24" max="52" value="${+s.arab}"></label>
  <label>Ukuran tulisan Indonesia<input type="range" id="s-latin" min="15" max="24" value="${+s.latin}"></label>
  <label>Tampilan<select id="s-tema"><option value="ikut">Ikuti perangkat</option><option value="terang">Terang</option><option value="gelap">Gelap</option></select></label>
  <label class="cek"><input type="checkbox" id="s-ditinjau" ${s.ditinjau ? 'checked' : Object.keys(st.tinjau).some(sah) ? '' : 'disabled'}><span>Hanya tampilkan konten yang sudah ditinjau<br><span class="kecil">${terbit(semua()).filter(e => sah(e.id)).length} dari ${semua().length} konten sudah ditinjau.${Object.keys(st.tinjau).some(sah) ? '' : ' Pilihan ini bisa dipakai setelah ada yang ditinjau.'}</span></span></label></div>
  <h2 id="b-pengingat" tabindex="-1">Pengingat harian</h2><div class="atur"><p>Pengingat dipasang di aplikasi kalender ponselmu, jadi tetap berbunyi walaupun aplikasi ini ditutup. Isinya hikmah untuk 50 hari ke depan.</p>
  <div class="baris"><label>Baca hikmah pukul<input type="time" id="s-jam" value="${esc(s.jam)}"></label><label>Ingatkan amal pukul<input type="time" id="s-jamAmal" value="${esc(s.jamAmal)}"></label></div>
  <div class="baris"><button class="utama" data-a="ics">Pasang ke kalender</button></div>
  ${bisaNotif ? `<label class="cek"><input type="checkbox" id="s-notif" ${s.notif ? 'checked' : ''}><span>Tampilkan notifikasi selama aplikasi terbuka</span></label>` : ''}</div>
  <h2>Data dan keilmiahan</h2><div class="atur"><p>Simpanan dan riwayat hanya ada di perangkat ini. Unduh cadangan sebelum mengganti ponsel atau browser.</p><div class="baris"><button data-a="cadang">Unduh cadangan</button><label class="tombol" for="pulih">Pulihkan cadangan</label><input type="file" id="pulih" accept=".json" hidden>${boleh ? '<a class="tombol" href="#redaksi">Edit materi</a>' : ''}</div>
  <p class="kecil">Ayat dibaca Syaikh Mahir al-Mu'aiqly, dari EveryAyah.com. Hadits berbahasa Arab dibaca Rawi dan bahasa Indonesia dibaca Bian, keduanya suara buatan AI. Materi yang belum punya rekaman dibacakan oleh suara bawaan perangkat.</p></div></div>`;
  $('#s-tema').value = s.tema;
}
// Huruf Arab: [nama, huruf ayat, huruf hadits, penyesuai ukuran]. Ayat hanya memakai huruf yang lengkap tanda bacanya.
const HURUF = {amiri:['Amiri', '"Amiri Quran",Amiri', 'Amiri', 1], tradisional:['Traditional Arabic', '"Scheherazade New"', '"Traditional Arabic","Scheherazade New"', 1.14], naskh:['Noto Naskh', '"Noto Naskh Arabic"', '"Noto Naskh Arabic"', .94]};
const huruf = () => HURUF[st.set.huruf] || HURUF.amiri;
const terap = () => { const r = document.documentElement, [, ayat, hadits, k] = huruf(), u = st.set.arab * k; r.style.setProperty('--h-ayat', ayat); r.style.setProperty('--h-hadits', hadits); r.style.setProperty('--arab', `min(${u}px,${u / 3.7}vw)`); r.style.setProperty('--latin', st.set.latin + 'px'); st.set.tema === 'ikut' ? delete r.dataset.tema : r.dataset.tema = st.set.tema; };

// ---------- Meja redaksi ----------
const ketAwan = () => awan === null ? 'Perubahan hanya tersimpan di perangkat ini.' : Object.keys(st.antre).length ? 'Ada perubahan yang menunggu dikirim ke akunmu. Biarkan aplikasi terbuka saat tersambung internet.' : siap ? 'Perubahan tersimpan di akunmu dan muncul di semua perangkatmu.' : 'Menghubungkan ke akunmu…';
// Urutan tetap: 50 materi awal bernomor 1 sampai 50, materi baru menyusul
const urut = () => [...naskah(), ...st.draf];
function redaksi() {
  const l = urut(), n = l.filter(e => sah(e.id)).length, sampai = l.findIndex(e => e.id === st.sampai);
  $('#isi').innerHTML = `<div class="lebar hal"><h1>Edit materi</h1><p>${l.length} materi: ${l.filter(e => e.jenis === 'ayat').length} ayat dan ${l.filter(e => e.jenis !== 'ayat').length} hadits. ${n} sudah ditinjau. <b>${semua().length} materi tayang</b> dan berulang bergantian setiap hari. Materi lain belum tampil di aplikasi sampai kamu menyimpan atau menyetujuinya, lalu tayang sesuai urutan nomornya.</p><p class="kecil" id="awan" role="status" style="margin-top:8px">${ketAwan()}</p><div class="aksi"><button class="utama" data-a="ubah" data-id="${l[Math.max(0, sampai)].id}">${sampai > 0 ? `Lanjutkan dari no. ${sampai + 1}` : 'Mulai dari no. 1'}</button><button data-a="draf-baru">Tulis materi baru</button><button data-a="ekspor">Unduh semua perubahan</button></div>
  <div class="maju"><p><b>${Object.keys(st.ubah).length} dari ${HIKMAH.length}</b> materi sudah diedit</p><progress max="${HIKMAH.length}" value="${Object.keys(st.ubah).length}" aria-label="Materi yang sudah diedit"></progress></div>
  <input id="rq" type="search" placeholder="Cari judul, kitab, atau tema…" aria-label="Cari materi" autocomplete="off" style="margin:26px 0 14px"><ul class="daftar" id="materi">${l.map((e, i) => `<li id="m-${e.id}" class="${st.ubah[e.id] ? 'sudah' : ''}" style="${warna(e.tema)}" data-cari="${i + 1} ${esc(polos([e.judul, refDalil(e), TEMA[e.tema]].join(' ')))}"><b class="no">${i + 1}</b><a href="#r-${e.id}"><div><strong>${esc(e.judul)}</strong><span>${esc(refDalil(e))}${lengkap(e) ? '' : ', belum lengkap'}${asal(e.id) ? '' : ', materi baru'}${tayang(e.id) ? ', tayang' : ', belum tayang'}${artikel(e) ? ', ada artikel' : ''}${sah(e.id) ? ', sudah ditinjau' : ''}</span></div></a><button data-a="ubah" data-id="${e.id}" aria-label="${st.ubah[e.id] ? 'Sudah diedit, edit lagi' : 'Edit'} no. ${i + 1}, ${esc(e.judul)}">${st.ubah[e.id] ? 'Sudah diedit' : ik('pena') + 'Edit'}</button></li>`).join('')}</ul></div>`;
}
function tinjau(id) {
  const e = [...st.draf, ...naskah()].find(x => x.id === id); if (!e) return redaksi();
  const t = sah(id), ok = lengkap(e), dr = st.draf.includes(e);
  $('#isi').innerHTML = `<div class="lebar hal"><p><a href="#redaksi">Kembali ke daftar materi</a></p><h1 style="margin-top:12px">${esc(e.judul)}</h1><p>${esc(refDalil(e))}</p>${status(e)}
  <h2>Kelengkapan</h2><ul class="periksa">${periksa(e).map(([a, b]) => `<li class="${b ? '' : 'kurang'}">${a}${b ? '' : ' (belum ada)'}</li>`).join('')}</ul>
  ${htmlRawi(e)}<p class="${kelasArab(e)}" lang="ar">${esc(arab(e))}</p><p class="terj" style="margin-inline:0">${esc(kutip(e))}</p>${htmlKaki(e)}
  <div class="aksi" style="justify-content:flex-start"><button class="utama" data-a="ubah" data-id="${e.id}">${ik('pena')}Edit materi</button>${artikel(e) ? `<button data-a="artikel" data-id="${e.id}">Artikel untuk web</button>` : ''}${dr && !t ? '' : `<a class="tombol" href="#h-${e.id}">Lihat halaman lengkap</a>`}${st.ubah[id] ? `<button data-a="asli" data-id="${e.id}">${st.ubah[id].tetap ? 'Hapus tanda sudah diedit' : 'Kembalikan ke teks asal'}</button>` : ''}${dr ? `<button data-a="draf-hapus" data-id="${e.id}">Hapus materi</button>` : ''}</div>
  <h2>Keputusan peninjau</h2>${t ? `<p>Disetujui ${esc(t.nama)} pada ${fmt(new Date(t.t), {day:'numeric', month:'long', year:'numeric'})}.${t.catatan ? ' Catatan: ' + esc(t.catatan) : ''}</p><div class="aksi" style="justify-content:flex-start"><button data-a="batal-tinjau" data-id="${id}">Cabut persetujuan</button></div>` :
  `<form class="form" data-f="tinjau" data-id="${id}"><label>Nama peninjau<input id="t-nama" value="${esc(namaPeninjau())}" required autocomplete="off"></label><label>Catatan<textarea id="t-catatan"></textarea></label><label class="cek"><input type="checkbox" id="t-cek" required><span>Saya sudah mencocokkan dalil, terjemahan, dan penjelasan dengan kitab rujukannya.</span></label><div><button class="utama" ${ok ? '' : 'disabled'}>${ok ? 'Setujui untuk tayang' : 'Lengkapi komponen dahulu'}</button></div></form>`}</div>`;
}
// Nama peninjau diisi otomatis dari persetujuan terakhir
const namaPeninjau = () => st.peninjau || Object.values(st.tinjau).sort((a, b) => b.t - a.t)[0]?.nama || '';
const setujui = (id, nama, catatan = '') => { st.peninjau = nama; st.tinjau[id] = {nama, catatan, t:Date.now(), tayang:tayang(id) ? sejak(id) : Date.now()}; antre('tinjau', id); };
function formDraf(e = {}) {
  const o = asal(e.id), l = urut(), i = l.findIndex(x => x.id === e.id), geser = (n, t) => `<button type="button" data-a="geser-materi" data-id="${l[i + n]?.id || ''}" ${l[i + n] ? '' : 'disabled'}>${t}</button>`; dariHash = location.hash; kotor = false;
  if (e.id) { st.sampai = e.id; catat(); }
  if (e.jenis === 'hadits') e = {...e, perawi:perawi(e), terjemah:arti(e)};
  const v = k => esc(e[k] ?? ''), ta = (k, l, w) => `<label>${l}<textarea id="d-${k}" ${w ? 'required' : ''}>${v(k)}</textarea></label>`, inp = (k, l, w) => `<label>${l}<input id="d-${k}" value="${v(k)}" ${w ? 'required' : ''}></label>`;
  $('#isi').innerHTML = `<div class="lebar hal">${e.id ? `<div class="urutan"><p>Materi <b>${i + 1}</b> dari ${l.length}${st.ubah[e.id] ? ' <em>✓ Sudah diedit</em>' : ''}${sah(e.id) ? ' <em>✓ Sudah disetujui</em>' : ''}</p><div>${geser(-1, 'Sebelumnya')}${geser(1, 'Berikutnya')}</div></div>` : ''}<h1>${e.id ? esc(e.judul) : 'Materi baru'}</h1>${e.id ? `<p>${sah(e.id) ? 'Bila isinya diubah, tekan “Simpan dan setujui” agar tanda sudah ditinjau tetap ada.' : !tayang(e.id) ? 'Materi ini belum tayang. Setelah disimpan, ia tayang sesuai urutan nomornya.' : 'Perubahan langsung tampil setelah disimpan.'}</p>` : ''}<form class="form" data-f="draf" data-id="${v('id')}">
  <div class="duo"><label>Jenis dalil<select id="d-jenis"><option value="ayat">Ayat Al-Qur'an</option><option value="hadits">Hadits</option></select></label><label>Tema<select id="d-tema">${Object.entries(TEMA).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label></div>
  ${inp('judul', 'Judul', 1)}
  <div class="duo ayat">${inp('ref', 'Surah dan ayat, misalnya QS. Ibrahim: 7')}</div>
  <div class="duo hadits"><label>Kitab<select id="d-kitab">${Object.entries(KITAB).map(([k, t]) => `<option value="${k}">${esc(t[0])}</option>`).join('')}</select></label>${inp('nomor', 'Nomor hadits')}${inp('derajat', 'Derajat hadits')}${inp('riwayat', 'Riwayat')}</div>
  <div class="hadits">${inp('perawi', 'Pengantar perawi, misalnya Dari Abu Hurairah radhiyallahu \'anhu, Nabi ﷺ bersabda:')}</div>
  <label>Teks Arab${o && e.ayat?.length > 1 ? `, satu ayat per baris (${e.ayat.length} baris)` : ''}<textarea id="d-arab" class="arab ${e.jenis === 'hadits' ? '' : 'quran'}" dir="rtl" lang="ar" required>${esc((e.arab || []).join('\n'))}</textarea></label>${ta('terjemah', 'Terjemahan', 1)}
  <div class="form ayat"><label>Catatan kaki terjemahan, jika ada<textarea id="d-kaki">${e.id ? esc(kaki(e)) : ''}</textarea></label><label>Tafsir<textarea id="d-tafsir">${e.id ? esc(tafsir(e).t) : ''}</textarea></label><label>Rujukan tafsir, misalnya Tafsir Ibnu Katsir, QS. Ibrahim: 7<input id="d-rujukTafsir" value="${e.id ? esc(tafsir(e).r) : ''}"></label>${e.id ? htmlKitab(e, 'Untuk mencocokkan ringkasan dengan kitabnya di الباحث القرآني. Terbuka di tab baru, jadi isianmu tetap ada di sini.') : ''}</div>
  <div class="form hadits"><label>Takhrij, satu sumber per baris<textarea id="d-takhrij">${esc((e.takhrij || []).join('\n'))}</textarea></label></div>
  ${ta('atsar', 'Atsar salaf, jika ada')}${ta('penjelasan', 'Penjelasan singkat')}<div class="form hadits"><label>Faidah hadits, satu faidah per baris (1. 2. 3. dan seterusnya)<textarea id="d-faidah">${esc((e.id ? faidah(e) : []).map((f, i) => `${i + 1}. ${f}`).join('\n'))}</textarea></label></div><label>Nasihat hari ini, sekitar 30 kata<textarea id="d-nasihat">${e.id ? esc(nasihat(e)) : ''}</textarea></label>${ta('amal', 'Amal hari ini')}
  ${artikel(e) ? `<div class="form"><h2>Artikel untuk web</h2><label>Judul artikel<input id="d-aJudul" value="${esc(artikel(e).judul)}"></label><div class="duo"><label>Kategori<input id="d-aKategori" value="${esc(artikel(e).kategori)}"></label><label>Tag<input id="d-aTag" value="${esc(artikel(e).tag)}"></label></div><label>Isi artikel, beri satu baris kosong di antara paragraf<textarea id="d-aIsi">${esc(artikel(e).isi)}</textarea></label></div>` : ''}
  <label>Sumber rujukan, satu per baris<textarea id="d-sumber" required>${esc((e.id ? sumber(e) : []).join('\n'))}</textarea></label>
  <label>Nama peninjau<input id="t-nama" value="${esc(namaPeninjau())}" autocomplete="off"></label><p class="kecil">Dengan menekan “Simpan dan setujui”, kamu menyatakan sudah mencocokkan dalil, terjemahan, dan penjelasan dengan kitab rujukannya. Nama ini tampil pada materi sebagai peninjau.</p>
  <div class="simpanan"><button class="utama setuju" value="setuju">Simpan dan setujui${l[i + 1] && e.id ? `, lanjut no. ${i + 2}` : ''}</button>${l[i + 1] && e.id ? `<button value="lanjut">Simpan, lanjut no. ${i + 2}</button><button>Simpan</button>` : '<button>Simpan</button>'}<button type="button" data-a="batal-ubah">${e.id ? 'Tutup' : 'Batal'}</button></div></form></div>`;
  $('#d-jenis').value = e.jenis || 'ayat'; $('#d-tema').value = e.tema || 'iman'; $('#d-kitab').value = e.kitab || 'RS'; jenisDraf(); document.querySelectorAll('.form textarea').forEach(tinggi); scrollTo(0, 0); $('#isi').focus({preventScroll:true});
}
let dariHash = '';
// Setelah selesai, kembali ke daftar pada materi terakhir yang dibuka
const keluar = () => { rute(true); if (location.hash === '#redaksi') $('#m-' + st.sampai)?.scrollIntoView({block:'center'}); };
const tinggi = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; };
const jenisDraf = () => { const j = $('#d-jenis').value; document.querySelectorAll('.form .ayat').forEach(x => x.hidden = j !== 'ayat'); document.querySelectorAll('.form .hadits').forEach(x => x.hidden = j !== 'hadits'); };

// ---------- Audio ----------
// Rekaman suara: a = Arab (Rawi), t = terjemahan, n = nasihat, m = amal (Bian).
// Nilainya sidik teks; bila teksnya disunting, rekaman lama tidak dipakai dan suara perangkat yang membacakan.
const SUARA = {"taubat-1":{t:"9h9y6f",n:"au0731",m:["1j80iap"]},"syukur-1":{t:"1idrcx0",n:"6re72v",m:["bfcy0v"]},"iman-3":{a:"3g4anp",t:"1ls92bu",n:"1ysf04l",m:["4apsup","1dyzlzn"]},"waktu-1":{t:"1tk26ay",n:"10ntey",m:["kg9p6s"]},"akhlak-2":{a:"93z6i5",t:"bcj1s3",n:"km4y5w",m:["ptxwtz","1z0rcxq"]},"ilmu-1":{t:"177b3ou",n:"vjry8i",m:["17gcuue"]},"sabar-2":{a:"1cofhy",t:"13dpooq",n:"1y8d7kz",m:["18gakmz"]},"keluarga-1":{t:"n4368y",n:"4kd342",m:["cuuex9"]},"akhirat-3":{a:"dekdgs",t:"1261hn",n:"1e2xfv8",m:["kfe3a3"]}};
const sidik = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const polosan = s => String(s || '').toLowerCase().replace(/[^a-z]/g, ''); // tanda baca dan spasi tidak mengubah rekaman
// Ayat dibacakan rekaman asli Syaikh Mahir al-Mu'aiqly (EveryAyah.com), bukan suara buatan
const MAHIR = new Set(["syukur-1", "waktu-1", "ilmu-1", "keluarga-1", "taubat-1", "syukur-2", "waktu-2", "keluarga-2", "taubat-2", "iman-1", "keluarga-3", "iman-2", "sabar-1", "saudara-1", "akhlak-1", "akhirat-1", "saudara-2", "akhirat-2"]);
const naskahSuara = e => ({a:arab(e), t:perawi(e) + '\n' + arti(e), n:polosan(nasihat(e)), m:polosan(e.amal)});
const rekaman = e => { const n = naskahSuara(e), r = SUARA[e.id] || {}; return Object.fromEntries(Object.keys(n).map(k => [k, k === 'a' && e.surah ? MAHIR.has(e.id) && `mahir/${e.id}.mp3` : [].concat(r[k] || []).includes(sidik(n[k])) && `suara/${e.id}-${k}.mp3`])); };
// Satu pemutar dipakai berulang, sebab iPhone hanya mengizinkan pemutar yang dimulai dari ketukan
const pemutar = new Audio();
let putar = 0, au = null;
const berhenti = () => { putar++; au?.pause(); au = null; window.speechSynthesis?.cancel(); const b = $('[data-a=dengar]'); if (b) b.innerHTML = ik('suara') + '<span>Dengarkan</span>'; hening?.diam(); };
const suara = b => speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').toLowerCase().startsWith(b));
const lisan = s => s.replace(/ﷺ/g, ' shallallahu alaihi wa sallam ').replace(/ﷻ/g, ' azza wa jalla ').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ucap = (t, b, no) => new Promise(ok => { const v = suara(b); if (!v || no !== putar) return ok(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = b === 'ar' ? .8 : .95; u.onend = u.onerror = ok; speechSynthesis.speak(u); });
const mp3 = (f, no) => new Promise((ok, gagal) => { if (no !== putar) return ok(); au = pemutar; au.src = f; au.onended = ok; au.onerror = gagal; au.onpause = () => no !== putar && ok(); au.play().catch(gagal); });
// Membacakan satu bagian: a = Arab, t = terjemahan, n = nasihat, m = amal. Hasilnya false bila tidak ada suaranya.
async function bacaBagian(e, bagian, no) {
  const tts = 'speechSynthesis' in window, r = rekaman(e);
  if (!r[bagian] && tts && !speechSynthesis.getVoices().length) await new Promise(r => { speechSynthesis.addEventListener('voiceschanged', r, {once:true}); setTimeout(r, 1200); });
  if (no !== putar) return;
  if (r[bagian]) try { return await mp3(r[bagian], no); } catch { if (no === putar) pesan(navigator.onLine ? 'Rekaman belum bisa diputar. Coba lagi sebentar.' : 'Rekaman ini perlu internet saat pertama kali diputar.'); return false; }
  if (bagian === 'a') {
  try {
    if (e.jenis === 'ayat') pesan('Rekaman ayat ini belum tersedia. Yang dibacakan terjemahannya.');
    else if (e.jenis === 'hadits' && tts) for (const k of e.arab.join(' ').split(/(?<=[.؟:،])\s+/)) await ucap(k, 'ar', no);
  } catch { if (no === putar) pesan('Audio ayat belum bisa diputar. Periksa koneksi, lalu coba lagi.'); }
    return;
  }
  if (!(tts && suara('id'))) { pesan('Suara bahasa Indonesia belum ada di perangkat ini. Pasang lewat pengaturan suara perangkat.'); return false; }
  for (const t of {t:[perawi(e), arti(e)], n:['Nasihat hari ini.', nasihat(e)], m:['Amal hari ini.', e.amal]}[bagian]) if (t) for (const k of lisan(t).split(/(?<=[.?!])\s+/)) await ucap(k, 'id', no);
}
async function dengar(e) {
  if ($('[data-a=dengar] span').textContent === 'Hentikan') return berhenti();
  berhenti(); const no = putar; $('[data-a=dengar]').innerHTML = ik('stop') + '<span>Hentikan</span>';
  for (const k of 'at') { const ada = await bacaBagian(e, k, no); if (no !== putar) return; if (ada === false) break; }
  berhenti();
}

// ---------- Simpan berkas, pengingat, dan bagikan ----------
// Halaman web tidak bisa menulis langsung ke galeri. Di iPhone jalannya lewat menu berbagi (Simpan Gambar); di Android unduhan muncul di Galeri.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(navigator.userAgent);
async function simpanGambar(i) {
  const f = berkas[+i || 0];
  if (IOS) try { if (navigator.canShare?.({files:[f]})) return await navigator.share({files:[f]}); } catch (x) { if (x.name === 'AbortError') return; }
  await simpanBerkas(f.name, f);
}
const unduhan = window.claude?.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
async function simpanBerkas(nama, isi, tipe) {
  const b = isi instanceof Blob ? isi : new Blob([isi], {type:tipe});
  if (window.claude?.use) {
    const d = await Promise.race([unduhan, new Promise(r => setTimeout(r, 4000, null))]);
    if (!d) return pesan('Berkas tidak bisa disimpan dari tampilan ini. Buka aplikasi di browser, lalu coba lagi.');
    try { await d.save({filename:nama, data:b}); pesan('Berkas disimpan'); } catch { pesan('Berkas belum tersimpan. Coba lagi bila masih diperlukan.'); } return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); pesan('Berkas diunduh');
}
const icsTeks = s => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const lipat = s => { const o = []; let b = '', n = 0; for (const c of s) { const l = new TextEncoder().encode(c).length; if (n + l > 73) { o.push(b); b = ' '; n = 1; } b += c; n += l; } o.push(b); return o.join('\r\n'); };
const acara = (d, jam, uid, judul, ket) => { const t = kunciTgl(d).replaceAll('-', '') + 'T' + jam.replace(':', '') + '00'; return ['BEGIN:VEVENT', `UID:${uid}@hikmah-harian`, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + t, 'DURATION:PT10M', 'SUMMARY:' + icsTeks(judul), 'DESCRIPTION:' + icsTeks(ket), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsTeks(judul), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']; };
const ics = l => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hikmah Sunnah//ID', 'CALSCALE:GREGORIAN', ...l, 'END:VCALENDAR'].map(lipat).join('\r\n') + '\r\n';
const pasangKalender = () => { const l = []; for (let i = 0; i < 50; i++) { const d = tambah(kini(), i), e = untuk(d); if (!e) return pesan('Belum ada konten untuk dipasang'); const k = kunciTgl(d); if (belumTiba(d)) { const t = 'Buka hikmah hari ini: ' + location.href.split('#')[0] + '#t-' + k; l.push(...acara(d, st.set.jam || '05:30', 'baca-' + k, 'Hikmah hari ini', t), ...acara(d, st.set.jamAmal || '20:00', 'amal-' + k, 'Amal hari ini', t)); continue; } l.push(...acara(d, st.set.jam || '05:30', 'baca-' + k, 'Hikmah: ' + e.judul, `${perawi(e) ? perawi(e) + '\n\n' : ''}${kutip(e)}\n${kaki(e) ? `Catatan terjemahan: ${kaki(e)}\n` : ''}\n${refDalil(e)}\n\n${e.penjelasan}`), ...acara(d, st.set.jamAmal || '20:00', 'amal-' + k, 'Amal hari ini', e.amal)); } simpanBerkas('hikmah-sunnah.ics', ics(l), 'text/calendar'); };

// Bila papan klip diblokir browser, salin lewat cara lama; bila itu pun gagal, tampilkan teksnya untuk disalin sendiri
async function salin(t, asalnya) {
  const d = $('#dialog'), beres = () => { const l = asalnya && $('span', asalnya); if (l) { l.textContent = 'Tersalin'; setTimeout(() => l.textContent = 'Salin', 2200); } pesan('Teks hikmah disalin'); };
  try { await navigator.clipboard.writeText(t); return beres(); } catch {}
  const k = document.createElement('textarea'), asal = document.activeElement; k.value = t; k.readOnly = true; k.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  (d.open ? d : document.body).append(k); k.select(); k.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch {} k.remove(); asal?.focus({preventScroll:true});
  if (ok) return beres();
  if (d.open) d.close(); d.className = ''; d.setAttribute('aria-label', 'Salin teks hikmah');
  d.innerHTML = `<div class="dlg"><h2>Salin teks hikmah</h2><p>Browser ini memblokir salin otomatis. Teksnya sudah dipilih, jadi tinggal salin.</p><textarea readonly rows="10" aria-label="Teks hikmah" style="margin-top:14px">${esc(t)}</textarea><div class="aksi"><button data-a="tutup">Tutup</button></div></div>`;
  d.showModal(); const b = $('textarea', d); b.focus(); b.select();
}
const SITUS = 'https://aucmediaq1.github.io/HIKMAH-SUNNAH/';
const ajakan = e => `Baca dan dengarkan di aplikasi Hikmah Sunnah:\n${SITUS}#h-${e.id}`;
// Teks untuk WhatsApp dibuat ringkas: dalil, terjemahan, nasihat, dan tautan ke penjelasan lengkapnya
const teksWA = e => {
  const pk = pokok(e), ayat = e.jenis === 'ayat', buka = ayat ? FIRMAN : pk ? pk.r : perawi(e);
  return [`*${e.judul}*`, buka, pk ? pk.ar : arab(e), pk ? pk.t + (ayat || !e.riwayat ? '' : `\n(${e.riwayat})`) : kutip(e), `${refDalil(e)}${e.derajat ? ` (${e.derajat})` : ''}`, (pk ? pk.k : kaki(e)) && 'Catatan terjemahan: ' + kaki(e), nasihat(e) && `*Nasihat hari ini*\n${nasihat(e)}`, ajakan(e)].filter(Boolean).join('\n\n');
};
const teksBagi = e => `*${e.judul}*\n\n${perawi(e) ? perawi(e) + '\n\n' : ''}${arab(e)}\n\n${kutip(e)}\n${refDalil(e)}${e.derajat ? ` (${e.derajat})` : ''}${kaki(e) ? `\nCatatan terjemahan: ${kaki(e)}` : ''}\n\n*Penjelasan*\n${e.penjelasan}\n\n${faidah(e).length ? `*Faidah hadits*\n${faidah(e).map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\n` : ''}*Nasihat hari ini*\n${nasihat(e)}\n\n*Amal hari ini*\n${e.amal}\n\n*Rujukan*\n${[...inti(e).map(x => x.ar ? `${x.n}: ${x.t}` : `${x.n}: ${x.t}\n${x.u}`), ...sumber(e)].map(s => '- ' + s).join('\n')}\n\n${ajakan(e)}`;
// Latar gambar dimuat saat pertama kali membagikan, supaya halaman tetap ringan
const muatLatar = async w => {
  if (!window.LATAR) await new Promise(r => { const s = document.createElement('script'); s.src = 'foto.js'; s.onload = s.onerror = r; document.head.append(s); });
  const i = new Image(); i.src = window.LATAR?.[w] || ''; try { await i.decode(); return i; } catch { return null; }
};
// Gambar 4:5 menurut AUC Brand Guideline: tepi 70, lima kolom. Gambar pertama memakai templat Penggalan Ayat, gambar kedua templat Micro Blog
const G = {W:1080, H:1350, M:70, K2:262, F:'Helvetica, Arimo'};
function kanvas(warna, latar) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), {W, H, F} = G; c.width = W; c.height = H; x.fillStyle = warna; x.fillRect(0, 0, W, H); if (latar) x.drawImage(latar, 0, 0, W, H);
  const hr = (f, d) => { x.font = f; x.letterSpacing = d ? '0px' : (-.02 * parseFloat(f.split(' ')[1])).toFixed(2) + 'px'; };
  const lukis = (d, kiri, atas, k, isi = KREM, x0 = 0, y0 = 0) => { x.save(); x.translate(kiri, atas); x.scale(k, k); x.translate(-x0, -y0); x.fillStyle = isi; x.fill(new Path2D(d)); x.restore(); };
  const teks = (t, kiri, y, f, rata = 'left') => { x.direction = 'ltr'; x.textAlign = rata; x.textBaseline = 'middle'; hr(f); x.fillStyle = KREM; x.fillText(t, kiri, y); return x.measureText(t).width; };
  // Memecah teks menjadi baris; ﷺ selalu menempel pada kata sebelumnya
  const pecah = (t, f, w, dir = 'ltr') => { hr(f, dir === 'rtl'); x.direction = dir; const o = []; for (const p of t.replace(/ ﷺ/g, '\u00a0ﷺ').split('\n')) { let b = ''; for (const k of p.split(/[ \t]+/).filter(Boolean)) { const n = b ? b + ' ' + k : k; if (b && x.measureText(n).width > w) { o.push(b); b = k; } else b = n; } if (b) o.push(b); } return o; };
  const blok = (t, u, w, o = {}) => { const f = `${o.b || 400} ${u}px ${o.f || F}`; let l = pecah(t, f, w, o.dir); if (o.imbang && l.length > 1) for (let v = w - 20; v > w * .5; v -= 20) { const m = pecah(t, f, v, o.dir); if (m.length > l.length || m.some(k => x.measureText(k).width > v)) break; l = m; } const t1 = u * (o.t || 1.3); return {l, f, t1, h:l.length * t1, dir:o.dir, lebar:Math.max(0, ...l.map(k => x.measureText(k).width))}; };
  const tulis = (b, kiri, y) => { x.textBaseline = 'middle'; x.fillStyle = KREM; hr(b.f, b.dir); x.direction = b.dir || 'ltr'; x.textAlign = b.dir ? 'right' : 'left'; b.l.forEach((l, i) => x.fillText(l, kiri, y + b.t1 * (i + .5))); return y + b.h; };
  return {c, x, hr, lukis, teks, blok, tulis, jadi:() => new Promise(r => c.toBlob(r, 'image/jpeg', .93))};
}
const rapi = t => (t || '').trim().replace(/(^|[\s(“])"/g, '$1“').replace(/"/g, '”');
const siapHuruf = e => { const [, ha, hh] = huruf(); return Promise.race([new Promise(r => setTimeout(r, 4000)), Promise.allSettled([document.fonts.load(`50px ${e.jenis === 'ayat' ? ha : hh}`, arab(e)), ...[400, 700].map(b => document.fonts.load(`${b} 40px ${G.F}`))])]); };
const NOMOR = e => { if (!e.takhrij?.length) return `(${refDalil(e)})${e.derajat ? ', ' + e.derajat.split(' (')[0] : ''}`; const n = e.takhrij.map(t => t.replace(/^Shahih (al-)?/i, '').replace(/ (no\.|nomor)\s+/, ' no. ').replace(/^Bukhari/i, 'Al-Bukhari')); return `(${/^(Al-Bukhari|Muslim)/.test(n[0]) ? 'HR. ' : ''}${n.join(' dan ')}), ${e.derajat.split(' (')[0]}`; };
const apit = t => { t = t.trim(); const buka = (t.match(/“/g) || []).length, tutup = (t.match(/”/g) || []).length; if (buka > tutup) t += '”'; if (/^“[^“”]*”$/.test(t)) t = t.slice(1, -1); return '\u2003\u00a0\u00a0\u00a0' + t + '\u00a0\u2003'; };
const tandaKutip = (x, b, kiri, y) => { const u = parseFloat(b.f.split(' ')[1]), k = u * .82 / 26, p = new Path2D('M0 13C0 5 4 1 11 0L12 3.500C8 5 6 8 6 12L12 12L12 26L0 26Z M15 13C15 5 19 1 26 0L27 3.500C23 5 21 8 21 12L27 12L27 26L15 26Z');
  x.fillStyle = KREM; x.save(); x.translate(kiri, y + u * .12); x.scale(k, k); x.fill(p); x.restore();
  const l = b.l.at(-1).replace(/[\u00a0\u2003]+$/, ''); x.font = b.f; x.letterSpacing = (-.02 * u) + 'px'; const w = x.measureText(l).width; x.save(); x.translate(kiri + w + u * .22 + 27 * k, y + b.t1 * (b.l.length - 1) + u * 1.12); x.scale(-k, -k); x.fill(p); x.restore(); };
async function gambar(e) {
  const ayat = e.jenis === 'ayat', [, ha, hh, hk] = huruf(), fa = ayat ? ha : hh, {W, M, F} = G, L = W - 2 * M, warna = PALET[e.tema] || ZAITUN;
  const [latar] = await Promise.all([muatLatar(warna), siapHuruf(e)]), {x, lukis, teks, blok, tulis, jadi} = kanvas(warna, latar);
  // Kepala: logo, nama aplikasi, dan pita nama (tanpa tanggal, supaya gambar bisa dibagikan kapan saja)
  lukis(LOGO, M, 70, 84 / 528, KREM, 20, 88);
  x.fillStyle = PEKAT; x.beginPath(); x.moveTo(837, 0); x.lineTo(1050, 0); x.lineTo(975, 197); x.lineTo(837, 197); x.fill(); lukis(NAMA, 857, 115, 104 / 465);
  // Kaki: tiga akun saja, rapat di kiri seperti di Instagram
  let kx = M; const ky = 1277, R = 15.5;
  for (const [k, t] of [['fb', SOSIAL.fb[1]], ['yt', SOSIAL.yt[1]], ['web', SOSIAL.web[1]]]) {
    x.fillStyle = KREM; x.beginPath(); x.arc(kx + R, ky, R, 0, 7); x.fill(); x.save(); x.translate(kx, ky - R); x.scale(R / 12, R / 12); x.fillStyle = x.strokeStyle = PEKAT;
    if (k === 'fb') x.fill(new Path2D('M13.700 20.200v-7h2.500l.4-3h-2.900V8.400c0-.9.4-1.500 1.500-1.500h1.500V4.300c-.4-.1-1.200-.2-2.100-.2-2.300 0-3.800 1.400-3.800 3.900v2.200H8.200v3h2.600v7z'));
    else if (k === 'yt') { x.beginPath(); x.roundRect(4.8, 6.9, 14.4, 10.2, 2.2); x.fill(); x.fillStyle = KREM; x.fill(new Path2D('M10.4 10v4l3.600-2z')); }
    else { x.lineWidth = 1.5; x.stroke(new Path2D('M12 1v22M1 12h22M2.500 6.900h19M2.500 17.100h19M12 1C5.400 6 5.400 18 12 23M12 1c6.600 5 6.600 17 0 22')); }
    x.restore(); kx += 2 * R + 10; kx += teks(t, kx, ky + 1, `400 17px ${F}`) + 26;
  }
  // Judul besar di atas; dalil di bawah. Dalil pendek tampil bersama teks Arabnya, dalil panjang cukup penggalan intinya
  const ATAS = 244, BAWAH = 1212, pk = pokok(e), ar = pk ? pk.ar : arab(e), badan = apit(pk ? pk.t : rapi(ayat ? e.terjemah : arti(e))), pembuka = ayat ? FIRMAN : pk ? pk.r : perawi(e), kepala = KEPALA(e), ref = ayat ? '' : NOMOR(e), _r = ayat ? `(${e.ref.replace(/^QS\.?\s*/, 'QS. ')})` : `${e.riwayat ? `(${e.riwayat})` : refDalil(e)}${e.derajat ? `, ${e.derajat.split(' (')[0]}` : ''}`;
  const susun = (s, pakaiArab) => {
    const n = u => Math.round(u * s); let uj = 100, j = blok(kepala, uj, 900, {t:1.04, imbang:1}); while ((j.l.length > 2 || j.lebar > 900) && uj > 58) j = blok(kepala, uj -= 4, 900, {t:1.04, imbang:1});
    const r = pembuka && blok(pembuka, Math.max(27, n(32)), L, {t:1.35, imbang:1}), a = pakaiArab && blok(ar, n(62 * hk), L, {t:ayat ? 2.25 : 1.75, f:fa, dir:'rtl', imbang:1}), jr = n(ayat ? 40 : 30), b = blok(badan, n(45), L - 20), k = (pk ? pk.k : kaki(e)) && blok('Catatan terjemahan: ' + kaki(e), 23, L, {t:1.35}), f = blok(ref, Math.max(27, n(32)), L);
    const tengah = a ? (r ? r.h + jr : 0) + a.h : 0, bawah = (!a && r ? r.h + n(22) : 0) + b.h + (k ? n(18) + k.h : 0) + (ref ? n(26) + f.h : 0);
    return {j, r, a, b, k, f, n, jr, tengah, bawah, sisa:BAWAH - ATAS - j.h - tengah - bawah};
  };
  const coba = (l, ar, min) => { for (const s of l) { const u = susun(s, ar); if (u.sisa >= min) return u; } };
  const u = (ar.length <= 170 && coba([1.15, 1.08, 1, .94, .88, .82], true, 84)) || coba([1.2, 1.12, 1.04, .96, .9, .84, .78, .72, .66, .62], false, 60) || susun(.6, false);
  tulis(u.j, M, ATAS);
  let y = BAWAH - u.bawah;
  if (u.a) { const ya = ATAS + u.j.h + (y - ATAS - u.j.h - u.tengah) * .5; tulis(u.a, W - M, u.r ? tulis(u.r, M, ya) + u.jr : ya); } else if (u.r) y = tulis(u.r, M, y) + u.n(22);
  tandaKutip(x, u.b, M, y); y = tulis(u.b, M, y); if (u.k) y = tulis(u.k, M, y + u.n(18)); if (ref) tulis(u.f, M, y + u.n(26));
  return jadi();
}
// Gambar kedua untuk postingan geser: penjelasan singkat dan ajakan beramal
async function gambar2(e, kal = e.judul) {
  if (!e.penjelasan) return null; await siapHuruf(e);
  const {W, M, K2, F} = G, {x, hr, lukis, teks, blok, tulis, jadi} = kanvas(PALET[e.tema] || ZAITUN), pj = rapi(e.penjelasan), am = rapi(e.amal).replace(/([a-z])$/, '$1.');
  let s = 1.12, a, b; do { s -= .04; const n = Math.round(44 * s); a = blok(pj, n, W - M - K2, {t:1.32}); b = am && blok(am, n, 740, {t:1.32}); } while (s > .6 && 70 + 52 + a.h + 90 + (b ? b.h + 52 : 0) > 1130);
  let uj = 27; hr(`400 ${uj}px ${F}`); while (x.measureText(kal).width > 700 && uj > 18) hr(`400 ${--uj}px ${F}`);
  x.save(); x.translate(M + 16, 72); x.rotate(-Math.PI / 2); teks(kal, 0, 0, `400 ${uj}px ${F}`, 'right'); x.restore();
  teks('Penjelasan singkat', K2, 88, `700 28px ${F}`); tulis(a, K2, 122);
  if (b) { const y = 1130 - b.h; teks('Mari amalkan', M, y - 34, `700 28px ${F}`); tulis(b, M, y); }
  lukis(LOGO, M, 1198, 84 / 528, KREM, 20, 88); teks('2/2', W - M, 1266, `700 20px ${F}`, 'right');
  return jadi();
}
let berkas = [];
async function bagi(e) {
  const d = $('#dialog'); d.className = ''; d.setAttribute('aria-label', 'Bagikan hikmah'); d.innerHTML = '<div class="dlg"><h2>Menyiapkan gambar…</h2></div>'; if (!d.open) d.showModal();
  berkas = (await Promise.all([gambar(e), gambar2(e)])).filter(Boolean).map((b, i) => new File([b], `hikmah-${e.id}${i ? '-2' : ''}.jpg`, {type:'image/jpeg'}));
  const dua = berkas.length > 1;
  // Di bawah tiap gambar ada tombol simpan
  d.innerHTML = `<div class="dlg"><h2>Bagikan hikmah ini</h2><div class="geser">${berkas.map((f, i) => `<figure><img width="1080" height="1350" alt="${i ? 'Gambar kedua, penjelasan dan amal: ' : 'Gambar hikmah: '}${esc(e.judul)}" src="${URL.createObjectURL(f)}"><figcaption><button class="utama" data-a="unduh" data-i="${i}" aria-label="Simpan gambar${dua ? ' ' + (i + 1) : ''}">${ik('unduhan')}<span>Simpan</span></button></figcaption></figure>`).join('')}</div>
  ${IOS ? '<p class="kecil" style="margin:-6px 0 16px">Supaya masuk ke Foto: tekan Simpan, lalu pilih “Simpan Gambar”. Bisa juga tekan lama gambarnya.</p>' : ANDROID ? '<p class="kecil" style="margin:-6px 0 16px">Gambar yang disimpan ada di Galeri, biasanya di album Download.</p>' : ''}
  <div class="aksi"><button data-a="salin">Salin teks</button><a class="tombol" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(teksWA(e))}">Kirim teks ke WhatsApp</a><button data-a="tutup">Tutup</button></div></div>`;
}
// Artikel siap tempel ke web; hanya untuk pengelola. Teks yang tampil adalah suntingan terakhir pengelola bila ada
const artikel = e => { const d = e.artikel ?? (e.lepas ? null : ARTIKEL[e.id]); return d?.isi ? {...d, isi:d.isi.split('\n\n').map(p => HARAKAT[p] || p).join('\n\n')} : null; };
const blok = t => t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => {
  const l = p.split('\n').map(x => x.trim());
  if (l.every(x => /^\d+\.\s/.test(x))) return `<ol>${l.map(x => `<li>${esc(x.replace(/^\d+\.\s+/, ''))}</li>`).join('')}</ol>`;
  if (/^_+$/.test(p)) return '<hr>';
  const ar = (p.match(/\p{Script=Arabic}/gu) || []).length > p.length / 3;
  return ar ? `<p dir="rtl" lang="ar" style="text-align:right">${esc(p)}</p>` : `<p>${l.map(esc).join('<br>')}</p>`;
}).join('');
function artikelWeb(e) {
  const w = artikel(e); if (!w) return; aktif = e;
  const d = $('#dialog'); d.removeAttribute('style'); d.className = 'penuh artikel'; d.setAttribute('aria-label', 'Artikel untuk web');
  d.innerHTML = `<div class="dlg"><div class="alat"><button class="utama" data-a="salin-artikel" data-k="isi">Salin isi artikel</button><button data-a="tutup">Tutup</button></div><h2>${esc(w.judul)}</h2><p class="kecil">Kategori: ${esc(w.kategori)}<br>Tag: ${esc(w.tag)}</p><div class="aksi"><button data-a="salin-artikel" data-k="judul">Salin judul</button><button data-a="salin-artikel" data-k="tag">Salin tag</button></div>${sah(e.id) ? '' : '<p class="kecil" style="margin-top:14px">Materi ini belum disetujui. Periksa artikelnya sebelum ditayangkan di web.</p>'}<div class="isi-artikel">${blok(w.isi)}</div></div>`;
  d.showModal(); d.scrollTop = 0;
}
async function salinArtikel(k, b) {
  const w = artikel(aktif); if (k !== 'isi') return salin(w[k], b);
  // Salinan berformat menjaga arah teks Arab dan daftar bernomor saat ditempel di WordPress
  try { await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([blok(w.isi)], {type:'text/html'}), 'text/plain':new Blob([w.isi], {type:'text/plain'})})]); pesan('Artikel tersalin. Tempel di editor web.'); }
  catch { salin(w.isi, b); }
}
function modeBaca(e) {
  const d = $('#dialog'), b = (j, t) => t ? `<h3>${j}</h3><p style="white-space:pre-line">${esc(t)}</p>` : ''; d.className = 'penuh'; d.setAttribute('aria-label', 'Mode baca');
  d.innerHTML = `<div class="dlg"><div class="alat"><button class="utama" data-a="salin">${ik('salin')}<span>Salin</span></button><button data-a="tutup">Tutup</button></div><h2>${esc(e.judul)}</h2>${e.jenis === 'ayat' ? `<p class="rawi">${FIRMAN}</p>` : htmlRawi(e)}<p class="${kelasArab(e)}" lang="ar" >${esc(arab(e))}</p><p class="terj">${esc(kutip(e))}</p>${htmlKaki(e)}<p class="ref">${esc(refDalil(e))}</p>${b('Penjelasan', e.penjelasan)}${faidah(e).length ? `<h3>Faidah hadits</h3><ol class="faidah">${faidah(e).map(f => `<li>${esc(f)}</li>`).join('')}</ol>` : ''}${b('Nasihat hari ini', nasihat(e))}${b('Tafsir', tafsir(e).t && tafsir(e).t + (tafsir(e).r ? `\n(${tafsir(e).r})` : ''))}${b('Atsar salaf', e.atsar)}${b('Amal hari ini', e.amal)}</div>`;
  d.showModal(); d.scrollTop = 0;
}

// ---------- Video panduan ----------
function panduan() {
  berhenti(); const d = $('#dialog'); d.className = ''; d.setAttribute('aria-label', 'Panduan aplikasi');
  d.innerHTML = `<div class="dlg film"><h2>Panduan aplikasi</h2><video src="panduan.mp4" poster="panduan-sampul.jpg" controls playsinline preload="metadata"></video><p class="kecil" id="film-gagal" hidden>Video belum bisa diputar. Periksa sambungan internet, lalu buka lagi.</p><h3>Pasang di layar depan ponsel</h3><p><strong>iPhone:</strong> buka lewat Safari, tekan Bagikan, lalu Tambah ke Layar Utama. Bila tombol Bagikan tidak terlihat, tekan titik tiga lebih dahulu.</p><p><strong>Android:</strong> buka lewat Chrome, tekan titik tiga, lalu Tambahkan ke layar utama.</p><div class="aksi"><button data-a="tutup">Tutup</button></div></div>`;
  const v = $('video', d); v.onerror = () => { $('#film-gagal').hidden = false; }; d.addEventListener('close', () => v.pause(), {once:true});
  d.showModal(); d.scrollTop = 0; v.play().catch(() => {});
}

// ---------- Mode Renungkan ----------
const kata = t => t.split(/\s+/).length;
const langkah = e => [
  {k:'a', j:'', lama:Math.max(9, kata(arab(e)) / 2.2), h:`${e.jenis === 'ayat' ? `<p class="rawi">${FIRMAN}</p>` : htmlRawi(e)}<p class="${kelasArab(e)}" lang="ar">${esc(arab(e))}</p><p class="ref">${esc(refDalil(e))}${e.derajat ? ` <span>${esc(e.derajat)}</span>` : ''}</p>`},
  {k:'t', j:'Artinya', lama:Math.max(8, kata(e.terjemah + ' ' + kaki(e)) / 3), h:`<p class="${e.terjemah.length > 260 ? 'sedang' : 'besar'}">${esc(kutip(e))}</p>${htmlKaki(e)}`},
  {k:'n', j:'Nasihat hari ini', ada:nasihat(e), lama:Math.max(14, kata(nasihat(e)) / 2), h:`<p class="${nasihat(e).length > 150 ? 'sedang' : 'besar'}">${esc(nasihat(e))}</p>`},
  {k:'m', j:'Amal hari ini', ada:e.amal, lama:14, h:`<p class="besar">${esc(e.amal)}</p>`}].filter(l => l.ada !== '');
const menit = e => Math.max(1, Math.round(langkah(e).reduce((n, l) => n + l.lama, 0) / 60));
let hening = null;
function renungkan(e) {
  berhenti(); const d = $('#dialog'), L = langkah(e);
  d.className = 'hening'; d.setAttribute('aria-label', 'Renungkan: ' + e.judul); d.setAttribute('style', warna(e.tema));
  d.innerHTML = `<i class="naik" aria-hidden="true"></i><div class="atas"><div class="alur" aria-hidden="true">${L.map(() => '<i><b></b></i>').join('')}</div><div class="kendali"><button data-a="jeda">Jeda</button><button data-a="dengar-hening">${ik('suara')}<span>Dengarkan</span></button><button data-a="tutup">Tutup</button></div></div><div class="bidang" aria-live="polite" tabindex="0"></div><div class="bawah"><button data-a="langkah" data-n="-1">Kembali</button><button data-a="langkah" data-n="1">Lanjut</button></div>`;
  d.showModal();
  const naik = $('.naik', d), isi = $('.bidang', d), garis = [...d.querySelectorAll('.alur b')], total = L.reduce((n, l) => n + l.lama, 0);
  let n = 0, lalu = 0, akhir = 0, jeda = tenang(), bunyi = false;
  // Warna naik dari bawah mengikuti lamanya merenung
  const isiWarna = () => { naik.style.transform = `scaleY(${(L.slice(0, n).reduce((j, l) => j + l.lama, 0) + lalu) / total})`; };
  const tampil = () => {
    const l = L[n], ujung = n === L.length - 1; isi.innerHTML = `<div>${l.j ? `<h2>${l.j}</h2>` : ''}${l.h}${ujung ? '<div class="aksi"><button class="terang" data-a="tutup">Selesai</button><button data-a="ingat">Ingatkan saya</button></div>' : ''}</div>`; isi.scrollTop = 0;
    garis.forEach((b, i) => b.style.transform = `scaleX(${i < n ? 1 : 0})`); $('[data-n="-1"]', d).disabled = !n; $('[data-n="1"]', d).disabled = ujung; tombol();
  };
  const tombol = () => { const b = $('[data-a=jeda]', d); b.textContent = jeda ? 'Lanjutkan' : 'Jeda'; b.hidden = tenang(); };
  const putaran = w0 => {
    if (hening !== diri) return; const dt = akhir ? Math.min(.1, (w0 - akhir) / 1000) : 0; akhir = w0;
    if (bunyi) { if (au?.duration) lalu = L[n].lama * Math.min(1, au.currentTime / au.duration); }
    else if (!jeda) { lalu += dt; if (lalu >= L[n].lama) { if (n < L.length - 1) { n++; lalu = 0; tampil(); } else lalu = L[n].lama; } }
    garis[n].style.transform = `scaleX(${Math.min(1, lalu / L[n].lama)})`;
    isiWarna(); requestAnimationFrame(putaran);
  };
  const labelSuara = () => { $('[data-a=dengar-hening]', d).innerHTML = ik(bunyi ? 'stop' : 'suara') + `<span>${bunyi ? 'Hentikan' : 'Dengarkan'}</span>`; };
  const diri = hening = {
    jeda:() => { jeda = !jeda; if (bunyi) { if (au) jeda ? au.pause() : au.play().catch(() => {}); else window.speechSynthesis?.[jeda ? 'pause' : 'resume'](); } tombol(); },
    geser:k => { const m = n + k; if (m < 0 || m >= L.length) return; n = m; lalu = 0; bunyi ? diri.bacakan() : tampil(); },
    diam:() => { if (bunyi) { bunyi = false; labelSuara(); } },
    dengar:() => bunyi ? berhenti() : diri.bacakan(),
    // Mulai dari layar yang sedang terbuka, lalu layar berganti mengikuti bacaan sampai akhir
    async bacakan() {
      berhenti(); window.speechSynthesis?.resume(); const no = putar; bunyi = true; jeda = false; labelSuara();
      for (;;) {
        lalu = 0; tampil(); if (tenang()) { garis[n].style.transform = 'none'; isiWarna(); }
        const ada = await bacaBagian(e, L[n].k, no);
        if (no !== putar || hening !== diri) return;
        if (ada === false || n === L.length - 1) break; n++;
      }
      berhenti();
    }};
  tampil(); if (tenang()) { garis[0].style.transform = 'none'; const g = diri.geser; diri.geser = k => { g(k); garis[n].style.transform = 'none'; isiWarna(); }; } else requestAnimationFrame(putaran);
  isi.focus({preventScroll:true});
}
$('#dialog').addEventListener('close', () => { if (hening) berhenti(); hening = null; $('#dialog').removeAttribute('style'); });

// ---------- Navigasi ----------
const MENU = [['beranda', 'rumah', 'Beranda'], ['kalender', 'kal', 'Kalender'], ['jelajah', 'cari', 'Jelajah'], ['tersimpan', 'simpan', 'Tersimpan'], ['pengaturan', 'atur', 'Atur']];
function rute(fokus) {
  berhenti(); if ($('#dialog').open) $('#dialog').close(); warnaBilah(); tab = 'renungan';
  const h = location.hash.slice(1) || 'beranda', m = h.match(/^([htr])-(.+)$/);
  if (m?.[1] === 't' && /^\d{4}-\d\d-\d\d$/.test(m[2])) { const d = dariKunci(m[2]); boleh === null && belumTiba(d) ? $('#isi').innerHTML = '<p class="muat">Memeriksa akses…</p>' : belumMulai(d) || belumTiba(d) ? location.replace('#kalender') : lihat(untuk(d), d); }
  else if (m?.[1] === 'h' && cari(m[2])) lihat(cari(m[2]), null);
  else if ((m?.[1] === 'r' || h === 'redaksi') && !boleh) $('#isi').innerHTML = `<p class="muat">${boleh === null ? 'Memeriksa akses…' : 'Halaman ini hanya untuk pengelola aplikasi.'}</p>`;
  else if (m?.[1] === 'r') tinjau(m[2]);
  else if (h === 'hari-ini') lihat(untuk(kini()), kini());
  else ({kalender, jelajah, tersimpan, riwayat:tersimpan, pengaturan, pengingat:pengaturan, redaksi}[h] || beranda)();
  const on = m ? {h:'jelajah', t:'kalender', r:'pengaturan'}[m[1]] : {redaksi:'pengaturan', pengingat:'pengaturan', riwayat:'tersimpan', 'hari-ini':'beranda'}[h] || (MENU.some(x => x[0] === h) ? h : 'beranda');
  $('#edit').hidden = !boleh; $('#nav').innerHTML = MENU.map(([k, i, t]) => `<a href="#${k}" ${k === on ? 'aria-current="page"' : ''}>${ik(i)}${t}</a>`).join('');
  const bagian = $('#b-' + (/^[a-z]+$/.test(h) ? h : 'x'));
  if (bagian) { bagian.scrollIntoView(); bagian.focus({preventScroll:true}); } else if (fokus) { scrollTo(0, 0); $('#isi').focus({preventScroll:true}); }
}
const buatId = () => 'draf-' + Date.now().toString(36);
const segarkan = (h, f) => { if (location.hash === '#' + h || h === 'tersimpan' && location.hash === '#riwayat') f(); };
const AKSI = {
  tab: b => { tab = b.dataset.t; document.querySelectorAll('[role=tab]').forEach(x => { const y = x === b; x.setAttribute('aria-selected', y); x.tabIndex = y ? 0 : -1; $('#isi-' + x.dataset.t).hidden = !y; }); },
  renungkan: () => renungkan(aktif), jeda: () => hening?.jeda(), 'dengar-hening': () => hening?.dengar(), langkah: b => hening?.geser(+b.dataset.n),
  geser: b => { const d = tambah(tglAktif, +b.dataset.n); belumMulai(d) ? pesan('Ini hikmah pertama') : belumTiba(d) ? pesan('Hikmah berikutnya tampil pada harinya') : location.hash = 't-' + kunciTgl(d); },
  huruf: b => { st.set.huruf = b.dataset.h; catat(); terap(); document.querySelectorAll('.huruf button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  dengar: () => dengar(aktif), panduan, baca: () => modeBaca(aktif), artikel: b => artikelWeb(cari(b.dataset.id)), 'salin-artikel': b => salinArtikel(b.dataset.k, b), bagi: () => bagi(aktif), tutup: () => $('#dialog').close(),
  simpan: b => { const i = st.simpan.indexOf(aktif.id), ya = i < 0; ya ? st.simpan.unshift(aktif.id) : st.simpan.splice(i, 1); catat(); b.setAttribute('aria-pressed', ya); $('span', b).textContent = ya ? 'Tersimpan' : 'Simpan'; },
  hapus: b => { const lama = [...st.simpan]; st.simpan = st.simpan.filter(x => x !== b.dataset.id); catat(); tersimpan(); $('#isi').focus({preventScroll:true}); pesan('Dihapus dari simpanan', () => { st.simpan = lama; segarkan('tersimpan', tersimpan); }); },
  amal: b => { const k = kunciTgl(kini()), l = st.amal[k] ||= [], i = l.indexOf(aktif.id), ya = i < 0; ya ? l.push(aktif.id) : l.splice(i, 1); catat(); b.setAttribute('aria-pressed', ya); b.classList.toggle('utama', !ya); b.textContent = ya ? '✓ Sudah diamalkan' : 'Tandai selesai'; if (ya) pesan('Semoga Allah menerima amalmu'); },
  ingat: () => { berhenti(); const d = $('#dialog'); if (d.open) d.close(); hening = null; d.removeAttribute('style'); d.className = ''; d.setAttribute('aria-label', 'Ingatkan amal'); d.innerHTML = `<div class="dlg"><h2>Ingatkan amal ini</h2><p>${esc(aktif.amal)}</p><form class="form" data-f="ingat"><label>Pukul<input type="time" id="i-jam" value="${esc(st.set.jamAmal)}" required></label><div class="aksi"><button class="utama">Pasang di kalender</button><button type="button" data-a="tutup">Batal</button></div></form></div>`; d.showModal(); },
  tema: b => { if (!$('#hasil')) { sar.q = sar.sumber = ''; sar.tema = b.dataset.t; return location.hash = 'jelajah'; } sar.tema = sar.tema === b.dataset.t ? '' : b.dataset.t; hasil(); },
  sumber: b => { sar.q = sar.tema = ''; sar.sumber = b.dataset.n; location.hash = 'jelajah'; },
  cari: () => { sar.q = sar.tema = sar.sumber = ''; location.hash = 'jelajah'; addEventListener('hashchange', () => $('#q')?.focus(), {once:true}); },
  lepas: () => { sar.q = sar.tema = sar.sumber = ''; jelajah(); $('#q').focus(); },
  semua: () => { st.set.ditinjau = false; catat(); dispatchEvent(new Event('hashchange')); pesan('Semua hikmah ditampilkan'); },
  acak: () => { const k = terbuka(); if (k.length) location.hash = 'h-' + k[Math.floor(Math.random() * k.length)].id; },
  bulan: b => { bln = new Date(bln.getFullYear(), bln.getMonth() + +b.dataset.n, 1); kalender(); },
  kosongkan: () => { const lama = st.riwayat; st.riwayat = []; catat(); tersimpan(); $('#isi').focus({preventScroll:true}); pesan('Riwayat dikosongkan', () => { st.riwayat = [...st.riwayat, ...lama.filter(x => !st.riwayat.some(y => y.id === x.id))]; segarkan('tersimpan', tersimpan); }); },
  ics: pasangKalender, unduh: b => simpanGambar(b.dataset.i),
  salin: b => salin(teksBagi(aktif), b),
  cadang: () => simpanBerkas('cadangan-hikmah.json', JSON.stringify(st, null, 1), 'application/json'),
  ekspor: () => simpanBerkas('perubahan-materi.json', JSON.stringify({ubah:st.ubah, baru:st.draf, tinjauan:st.tinjau}, null, 1), 'application/json'),
  'draf-baru': () => formDraf(), ubah: b => formDraf([...st.draf, ...naskah()].find(d => d.id === b.dataset.id)),
  'geser-materi': b => { if (kotor && !b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Buang perubahan?'; return; } formDraf(urut().find(e => e.id === b.dataset.id)); },
  'batal-ubah': b => { if (kotor && !b.dataset.yakin) { b.dataset.yakin = 1; return b.textContent = 'Buang perubahan?'; } kotor = false; keluar(); },
  asli: b => { const id = b.dataset.id, lama = st.ubah[id], t = st.tinjau[id]; delete st.ubah[id]; delete st.tinjau[id]; antre('materi', id); antre('tinjau', id); tinjau(id); pesan(lama.tetap ? 'Tanda dihapus' : 'Kembali ke teks asal', () => { st.ubah[id] = lama; if (t) st.tinjau[id] = t; antre('materi', id); antre('tinjau', id); segarkan('r-' + id, () => tinjau(id)); }); },
  'draf-hapus': b => { if (b.dataset.yakin) { st.draf = st.draf.filter(d => d.id !== b.dataset.id); delete st.tinjau[b.dataset.id]; antre('materi', b.dataset.id); antre('tinjau', b.dataset.id); location.hash = 'redaksi'; } else { b.dataset.yakin = 1; b.textContent = 'Tekan lagi untuk menghapus'; } },
  'batal-tinjau': b => { const id = b.dataset.id, lama = st.tinjau[id]; delete st.tinjau[id]; antre('tinjau', id); tinjau(id); pesan('Persetujuan dicabut', () => { st.tinjau[id] = lama; antre('tinjau', id); segarkan('r-' + id, () => tinjau(id)); }); }
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (b) AKSI[b.dataset.a](b); });
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target, id = f.dataset.id, v = k => $('#d-' + k).value.trim();
  if (f.dataset.f === 'tinjau') { setujui(id, $('#t-nama').value.trim(), $('#t-catatan').value.trim()); tinjau(id); pesan('Materi disetujui'); }
  if (f.dataset.f === 'ingat') { const j = $('#i-jam').value, n = new Date(), hari = j > n.toTimeString().slice(0, 5) ? kini() : tambah(kini(), 1); simpanBerkas('pengingat-amal.ics', ics(acara(hari, j, 'ingat-' + Date.now(), 'Amal: ' + aktif.judul, aktif.amal)), 'text/calendar'); $('#dialog').close(); }
  if (f.dataset.f === 'draf') {
    const setuju = ev.submitter?.value === 'setuju', nama = $('#t-nama').value.trim(), kabarSimpan = setuju ? 'Tersimpan dan disetujui' : 'Tersimpan';
    // Persetujuan butuh nama dan komponen lengkap; bila kurang, tulisan tetap di formulir
    const kurang = x => { if (!setuju) return false; const k = periksa(x).filter(y => !y[1]).map(y => y[0]); if (nama && !k.length) return false; const lama = kotor; setTimeout(() => kotor = lama); if (!nama) $('#t-nama').focus(); pesan(nama ? 'Belum bisa disetujui. Lengkapi: ' + k.join('; ') + '.' : 'Isi nama peninjau dahulu.'); return true; };
    const l = urut(), lanjut = /^(lanjut|setuju)$/.test(ev.submitter?.value) && l[l.findIndex(x => x.id === id) + 1]?.id, maju = () => formDraf(urut().find(x => x.id === lanjut));
    if (id && !kotor) {
      if (kurang(l.find(x => x.id === id))) return;
      // Simpan tanpa perubahan tetap dihitung sudah diedit; teks dan status tinjauannya tidak disentuh
      if (asal(id) && !st.ubah[id]) { st.ubah[id] = {...asal(id), tetap:true, tayang:tayang(id) ? sejak(id) : Date.now()}; antre('materi', id); }
      if (setuju) setujui(id, nama, st.tinjau[id]?.catatan);
      lanjut ? maju() : dariHash === '#redaksi' ? keluar() : rute(true); return pesan(kabarSimpan);
    }
    const garis = k => v(k).split('\n').map(s => s.trim()).filter(Boolean), a = v('jenis') === 'ayat';
    const e = {id:id || buatId(), jenis:v('jenis'), tema:v('tema'), judul:v('judul'), arab:[v('arab')], terjemah:v('terjemah'), atsar:v('atsar'), penjelasan:v('penjelasan'), nasihat:v('nasihat'), pesan:(st.ubah[id] || asal(id) || st.draf.find(x => x.id === id))?.pesan || '', muhasabah:(st.ubah[id] || asal(id) || st.draf.find(x => x.id === id))?.muhasabah || '', amal:v('amal'), sumber:garis('sumber'), ...(a ? {ref:v('ref'), kaki:v('kaki'), ayat:[], tafsir:v('tafsir'), rujukTafsir:v('rujukTafsir')} : {perawi:v('perawi'), kitab:v('kitab'), nomor:v('nomor'), derajat:v('derajat'), riwayat:v('riwayat'), takhrij:garis('takhrij'), faidah:garis('faidah').map(f => f.replace(/^\d+\s*[.)]\s*/, '')).filter(Boolean)})};
    if ($('#d-aIsi')) e.artikel = {judul:v('aJudul'), kategori:v('aKategori'), tag:v('aTag'), isi:v('aIsi') || ARTIKEL[id]?.isi || ''};
    if (kurang(e)) return;
    const o = asal(id);
    if (o) {
      // Bila dalilnya diganti, audio dan tautan rujukan bawaan tidak lagi cocok, jadi dilepas
      const lama = st.ubah[id] || o, ganti = lama.lepas || e.jenis !== o.jenis || (a ? e.ref !== o.ref : e.kitab !== o.kitab || e.nomor !== String(o.nomor));
      if (a && !ganti) { const l = garis('arab'); if (l.length !== o.ayat.length) { setTimeout(() => kotor = true); $('#d-arab').focus(); return pesan(`Teks Arab harus ${o.ayat.length} baris, satu ayat per baris.`); } e.arab = l; Object.assign(e, {surah:o.surah, ayat:o.ayat}); }
      if (!a) { e.nomor = ganti ? e.nomor : o.nomor; if (!ganti && o.hid) e.hid = o.hid; }
      if (ganti) e.lepas = true; else if (e.sumber.join('\n') === sumber(lama).join('\n')) lama.sumber ? e.sumber = lama.sumber : delete e.sumber;
      e.tayang = tayang(id) ? sejak(id) : Date.now(); st.ubah[id] = e;
    } else { const i = st.draf.findIndex(d => d.id === e.id); i < 0 ? st.draf.push(e) : st.draf[i] = e; }
    antre('materi', e.id); if (setuju) setujui(e.id, nama); else { delete st.tinjau[e.id]; antre('tinjau', e.id); } kotor = false;
    if (lanjut) { maju(); return pesan(kabarSimpan); }
    if (dariHash === '#redaksi' && o) { keluar(); return pesan(setuju ? kabarSimpan : 'Perubahan disimpan'); }
    const ke = (o ? 'h-' : 'r-') + e.id; dariHash === '#' + ke || o && /^#(hari-ini|t-)/.test(dariHash) ? rute(true) : location.hash = ke; pesan(setuju ? kabarSimpan : 'Perubahan disimpan');
  }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'q') { sar.q = t.value; hasil(); }
  if (t.id === 'rq') { const k = polos(t.value).split(/\s+/); document.querySelectorAll('#materi li').forEach(l => l.hidden = !k.every(x => l.dataset.cari.includes(x))); }
  if (t.tagName === 'TEXTAREA' && t.closest('.form')) tinggi(t);
  if (/^s-(arab|latin)$/.test(t.id)) { st.set[t.id.slice(2)] = +t.value; terap(); catat(); }
});
document.addEventListener('change', async ev => {
  const t = ev.target, k = t.id.slice(2);
  if (t.dataset.isbat) { const [, b, h] = HIJRIAH[+t.dataset.isbat]; st.set.isbat = {...st.set.isbat, [b + h]:+t.value}; antre('setelan', 'isbat'); kalender(); pesan('Awal bulan disesuaikan. Pembaca melihatnya setelah versi umum diperbarui.'); }
  if (t.id === 'fs') { sar.sumber = t.value; hasil(); }
  if (t.id === 'd-jenis') jenisDraf();
  if (/^s-(tema|jam|jamAmal)$/.test(t.id)) { st.set[k] = t.value; terap(); catat(); }
  if (t.id === 's-ditinjau') { st.set.ditinjau = t.checked; catat(); }
  if (t.id === 's-notif') { if (t.checked && await Notification.requestPermission() !== 'granted') { t.checked = false; pesan('Notifikasi belum diizinkan. Aktifkan lewat pengaturan browser.'); } st.set.notif = t.checked; catat(); }
  if (t.id === 'pulih' && t.files[0]) try { const d = JSON.parse(await t.files[0].text()); if (!Array.isArray(d.simpan) || !Array.isArray(d.draf) || !d.set) throw 0; for (const x of ['simpan', 'riwayat', 'amal', 'set', ...(boleh ? ['tinjau', 'draf', 'ubah'] : [])]) if (d[x]) st[x] = d[x]; if (boleh) semuaAntre(); catat(); terap(); pengaturan(); pesan('Cadangan dipulihkan'); } catch { pesan('Berkas ini bukan cadangan Hikmah Sunnah. Pilih berkas cadangan-hikmah.json.'); }
});
document.addEventListener('keydown', ev => {
  if (hening) { const n = {ArrowLeft:-1, ArrowRight:1}[ev.key]; if (n) hening.geser(n); return; }
  if (ev.target.role === 'tab' || ev.target.getAttribute?.('role') === 'tab') { const n = {ArrowLeft:-1, ArrowRight:1}[ev.key]; if (n) { const l = [...document.querySelectorAll('[role=tab]')], b = l[(l.indexOf(ev.target) + n + l.length) % l.length]; AKSI.tab(b); b.focus(); } return; }
  if (tglAktif && aktif && !$('#dialog').open && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) && $('.pekan')) { if (ev.key === 'ArrowLeft') AKSI.geser({dataset:{n:-1}}); if (ev.key === 'ArrowRight') AKSI.geser({dataset:{n:1}}); } });
addEventListener('hashchange', () => rute(true));
// Usap mendatar pada dalil untuk ganti hari; deretan tanggal tetap tersedia sebagai pilihan sentuh
let usap = null;
document.addEventListener('touchstart', ev => { usap = ev.touches.length === 1 && tglAktif && ev.target.closest('.pentas') ? [ev.touches[0].clientX, ev.touches[0].clientY] : null; }, {passive:true});
document.addEventListener('touchend', ev => { if (!usap) return; const x = ev.changedTouches[0].clientX - usap[0], y = ev.changedTouches[0].clientY - usap[1]; usap = null; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) AKSI.geser({dataset:{n:x < 0 ? 1 : -1}}); }, {passive:true});
let kotor = false;
document.addEventListener('input', ev => { if (ev.target.id !== 't-nama' && ev.target.closest('[data-f=draf]')) kotor = true; });
document.addEventListener('submit', () => kotor = false);
addEventListener('hashchange', () => kotor = false);
// Menu tidak boleh membuang tulisan yang belum disimpan
document.addEventListener('click', ev => {
  const t = ev.target.closest('a[href^="#"]'); if (!t || !$('[data-f=draf]')) return;
  if (kotor) { ev.preventDefault(); ev.stopPropagation(); pesan('Belum disimpan. Tekan Simpan, atau Tutup untuk membuang perubahan.'); }
  else if (t.getAttribute('href') === location.hash) { ev.preventDefault(); keluar(); }
}, true);
addEventListener('beforeunload', ev => { if (kotor) ev.preventDefault(); });

// Notifikasi selama aplikasi terbuka, dan pergantian hari
let hariIni = kunciTgl(kini()), sudah = '';
setInterval(() => {
  const k = kunciTgl(kini()), j = new Date().toTimeString().slice(0, 5), e = untuk(kini());
  if (k !== hariIni) { hariIni = k; if (['', '#beranda', '#hari-ini'].includes(location.hash)) rute(); }
  if (bisaNotif && st.set.notif && Notification.permission === 'granted' && e && sudah !== k + j && (j === st.set.jam || j === st.set.jamAmal)) {
    sudah = k + j; const [a, b] = j === st.set.jam ? [e.judul, arti(e).slice(0, 140)] : ['Amal hari ini', e.amal];
    navigator.serviceWorker?.ready.then(r => r.showNotification(a, {body:b, icon:'ikon.svg'}));
  }
}, 20000);
if (!window.claude && location.protocol.startsWith('http')) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l);
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
terap(); rute(); sambung();
}