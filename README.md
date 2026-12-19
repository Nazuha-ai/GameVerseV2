# 🎮 GameVerse

**GameVerse** adalah website statis untuk menjelajahi koleksi game favorit beserta karakter-karakternya. Dari halaman utama, pengunjung memilih game, lalu masuk ke halaman khusus berisi daftar karakter lengkap dengan filter, pencarian, dan deskripsi singkat.

Dibuat dengan **HTML, CSS, dan JavaScript murni**, tanpa framework dan tanpa proses build.

---

## ✨ Fitur

- **Halaman utama interaktif**: kartu game dengan efek hover, ringkasan game, dan tombol *Explore Characters*.
- **5 halaman daftar karakter**, masing-masing dengan tema visual sendiri:
  - Zenless Zone Zero (Agen)
  - Wuthering Waves (Resonator)
  - Genshin Impact (karakter)
  - Honkai: Star Rail (karakter)
  - Neverness to Everness (Esper)
- **Pencarian dan filter** berdasarkan elemen, rarity, senjata, Path, specialty, atau rank (menyesuaikan game).
- **Tooltip deskripsi** yang mengikuti kursor, dan juga muncul lewat keyboard (Tab).
- **Penyusun tim** di halaman Honkai: Star Rail (hingga 4 karakter).
- **Tombol "Acak karakter"** di halaman Genshin Impact.
- **Formulir saran** dengan penghitung huruf (maks. 500), validasi, dan draft otomatis yang disimpan di `localStorage`.
- **Latar animasi** (partikel, kabut, neon, kelopak sakura, dan lainnya) yang berbeda di tiap halaman.
- **Responsif** untuk layar desktop maupun ponsel.
- **Ramah aksesibilitas**: bisa dinavigasi dengan keyboard, memakai atribut ARIA, dan menghormati preferensi *reduced motion*.

---

## 📄 Daftar Halaman

| Halaman | File | Keterangan |
|---|---|---|
| Beranda / daftar game | `index.html` | Kartu semua game dan navigasi |
| Zenless Zone Zero | `zzz.html` | Daftar Agen |
| Wuthering Waves | `wuwa.html` | Daftar Resonator |
| Genshin Impact | `genshin.html` | Daftar karakter + tombol acak |
| Honkai: Star Rail | `hsr.html` | Daftar karakter + penyusun tim |
| Neverness to Everness | `nte.html` | Daftar Esper per rank |
| Saran | `saran.html` | Formulir kirim saran |

---

## 🗂️ Struktur Proyek

```
.
├── index.html   / index.css      # Halaman utama
├── saran.html   / saran.css      # Formulir saran
├── zzz.html     / zzz.css        # Zenless Zone Zero
├── wuwa.html    / wuwa.css       # Wuthering Waves
├── genshin.html / genshin.css    # Genshin Impact
├── hsr.html     / hsr.css        # Honkai: Star Rail
├── nte.html     / nte.css        # Neverness to Everness
├── GameVerse.js                  # Satu JavaScript untuk semua halaman
│
├── Game/                         # Poster game & gambar latar (ZZZ.jpg, Wuwa.jpg, Golden.jpg, ...)
├── ZZZ/                          # Gambar Agen ZZZ
├── Wuwa/                         # Gambar Resonator
├── Genshin/                      # Gambar karakter Genshin
├── HSR/                          # Gambar karakter Honkai: Star Rail
└── NTE/                          # Gambar Esper
```

> Folder gambar tidak ikut di repositori ini kalau kamu belum mengunggahnya. Tanpa gambar, kartu karakter tetap tampil dengan huruf inisial sebagai cadangan.

---

## 🧠 Cara Kerja JavaScript

Semua halaman memakai satu file, **`GameVerse.js`**. Setiap `<body>` punya atribut `data-page`, dan skrip hanya menjalankan bagian yang sesuai.

| `data-page` | Fungsi |
|---|---|
| `index` | `initIndex()` – fokus keyboard dan perilaku sentuh pada kartu game |
| `saran` | `initSaran()` – formulir saran |
| `zzz` | `initZZZ()` |
| `wuwa` | `initWuwa()` |
| `genshin` | `initGenshin()` |
| `hsr` | `initHSR()` |
| `nte` | `initNTE()` |

Setiap halaman memuat skripnya tepat sebelum `</body>`:

```html
<script src="GameVerse.js" defer></script>
```

---

## 🚀 Cara Menjalankan

Tidak perlu instalasi apa pun.

1. **Clone** repositori ini:
   ```bash
   git clone https://github.com/Nazuha-ai/Event.git
   cd Event
   ```
2. Buka **`index.html`** langsung di browser, atau jalankan server lokal:
   ```bash
   # dengan Python
   python -m http.server 8000
   ```
   lalu buka `http://localhost:8000/`.

---

## ➕ Menambah atau Mengubah Karakter

Data karakter ada di `GameVerse.js`, di dalam fungsi masing-masing game. Cukup tambah satu baris pada array datanya.

| Game | Array | Format baris |
|---|---|---|
| Zenless Zone Zero | `AGEN` | `[nama, element, specialty, rarity, fileGambar?, baru?]` |
| Wuthering Waves | `RESONATOR` | `[nama, elemen, senjata, bintang, fileGambar?]` |
| Genshin Impact | `KARAKTER` | `[nama, elemen, senjata, bintang, baru?]` |
| Honkai: Star Rail | `KARAKTER` | `[nama, elemen, path, bintang, baru?]` |
| Neverness to Everness | `DATA` | `[nama, elemen, rank, peran, arc, gratis, belajarKimia, versi, deskripsi, fileGambar?, catatan?]` |

Contoh (Genshin Impact):

```js
["Hu Tao", "pyro", "polearm", 5],
```

**Gambar** dicari otomatis berdasarkan nama, dengan semua karakter non-huruf/angka dihapus. Contoh: `Hu Tao` → `Genshin/HuTao.jpg`. Untuk nama file yang berbeda, isi kolom `fileGambar`.

**Deskripsi tooltip** ditulis di objek `DESKRIPSI` pada fungsi yang sama. Karakter tanpa deskripsi otomatis memakai teks cadangan dari elemen dan senjatanya.

---

## ⚠️ Catatan Penting

- **Nama file peka huruf besar/kecil** di server Linux dan GitHub Pages. Semua file HTML dan CSS memakai huruf kecil, jadi pastikan atribut `href`/`src` ditulis persis sama (misalnya `zzz.css`, bukan `ZZZ.css`). Nama folder gambar (`Game/`, `ZZZ/`, `Wuwa/`, `Genshin/`, `HSR/`, `NTE/`) tetap memakai huruf besar seperti di atas.
- Pastikan `<body>` di setiap halaman punya atribut `data-page` yang sesuai (lihat tabel di atas), kalau tidak, JavaScript halaman itu tidak akan berjalan.
- Tautan **"Belajar Kimia"** di halaman NTE mengarah ke `Kimia.html`, yang perlu kamu sediakan sendiri.
- Data formulir saran hanya disimpan di `localStorage` browser pengunjung (kunci `gameverse-saran-terkirim`). Belum ada server yang menerimanya.
- Beberapa baris data NTE bertanda `(CEK)` pada deskripsinya, artinya perlu dicocokkan lagi dengan data aslinya.

---

## 🛠️ Teknologi

- HTML5 dan CSS3 (variabel CSS, grid, flexbox, `clip-path`, animasi `@keyframes`)
- JavaScript (ES6+), tanpa library
- Font [Poppins](https://fonts.google.com/specimen/Poppins), [Cinzel](https://fonts.google.com/specimen/Cinzel), dan [Bungee](https://fonts.google.com/specimen/Bungee) dari Google Fonts

---

## 📜 Hak Cipta

Seluruh nama game, karakter, dan gambar adalah milik masing-masing pengembang dan penerbitnya (HoYoverse, Kuro Games, Hotta Studio / Perfect World Games). Proyek ini adalah karya penggemar non-komersial dan tidak berafiliasi dengan mereka.

&copy; 2026 GameVerse