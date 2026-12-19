/* ==========================================================
   GameVerse - GameVerse.js
   Satu file JavaScript untuk SEMUA halaman.

   Cara kerja: tiap <body> punya atribut data-page, dan file ini
   hanya menjalankan bagian yang sesuai dengan halamannya.

     index.html   -> data-page="index"    (kartu game)
     saran.html   -> data-page="saran"    (formulir saran)
     zzz.html     -> data-page="zzz"
     wuwa.html    -> data-page="wuwa"
     genshin.html -> data-page="genshin"
     hsr.html     -> data-page="hsr"
     nte.html     -> data-page="nte"

   Pasang di setiap halaman, tepat sebelum </body>:
     <script src="GameVerse.js" defer></script>
   ========================================================== */
/* ==========================================================
   BAGIAN UMUM (dipakai semua halaman)
   ========================================================== */
function initUmum() {
    /* Tandai tautan navigasi yang menuju halaman ini */
    const sekarang = location.pathname.split("/").pop().toLowerCase();
    document.querySelectorAll("nav a[href]").forEach(a => {
        const tujuan = a.getAttribute("href").split("#")[0].toLowerCase();
        if (tujuan && tujuan === sekarang) a.setAttribute("aria-current", "page");
    });

    /* Tombol Esc: lepas fokus dari kartu / kolom yang sedang aktif */
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && document.activeElement && document.activeElement !== document.body) {
            document.activeElement.blur();
        }
    });
}

/* ==========================================================
   HALAMAN: index.html (daftar game)
   ========================================================== */
function initIndex() {
    const kartu = document.querySelectorAll(".card-group .card");

    kartu.forEach(k => {
        /* tabindex membuat kartu bisa difokus lewat Tab atau ketukan,
           sehingga efek :focus-within di CSS ikut aktif di layar sentuh */
        k.tabIndex = 0;

        const judul = k.querySelector(".info h3");
        if (judul) k.setAttribute("aria-label", judul.textContent.trim());
    });

    /* Di layar sentuh: ketukan pertama membuka ringkasan kartu,
       ketukan pada tombol "Explore Characters" setelahnya baru membuka halaman. */
    const tanpaHover = matchMedia("(hover: none)");
    document.querySelector(".card-group")?.addEventListener("click", e => {
        const k = e.target.closest(".card");
        if (!k) return;
        if (tanpaHover.matches && !k.matches(":focus-within")) e.preventDefault();
        if (e.target === k || !k.matches(":focus-within")) k.focus({ preventScroll: true });
    });

    /* Tombol kiri/kanan untuk berpindah antar kartu */
    document.querySelector(".card-group")?.addEventListener("keydown", e => {
        const k = e.target.closest(".card");
        if (!k || e.target !== k) return;
        const daftar = [...kartu];
        const i = daftar.indexOf(k);
        if (e.key === "ArrowRight") { daftar[(i + 1) % daftar.length].focus(); e.preventDefault(); }
        if (e.key === "ArrowLeft")  { daftar[(i - 1 + daftar.length) % daftar.length].focus(); e.preventDefault(); }
        if (e.key === "Enter") k.querySelector(".btn")?.click();
    });
}

/* ==========================================================
   HALAMAN: saran.html (formulir saran)
   ========================================================== */
function initSaran() {
    const form = document.querySelector("form");
    if (!form) return;

    const nama = form.elements["nama"];
    const email = form.elements["email"];
    const saran = form.elements["saran"];
    const TOMBOL = form.querySelector('button[type="submit"]');
    const MAKS = 500;
    const KUNCI_DRAFT = "gameverse-saran-draft";
    const KUNCI_DAFTAR = "gameverse-saran-terkirim";

    const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
    const baca = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (_) { return def; } };

    /* ---------- Penghitung huruf ---------- */
    saran.maxLength = MAKS;
    const hitung = document.createElement("div");
    hitung.className = "hitung";
    hitung.setAttribute("aria-live", "polite");
    saran.after(hitung);

    function perbaruiHitung() {
        hitung.textContent = `${saran.value.length} / ${MAKS}`;
        hitung.style.color = saran.value.length >= MAKS ? "var(--mawar)" : "";
    }

    /* ---------- Draft otomatis: isi formulir tidak hilang kalau halaman tertutup ---------- */
    const draft = baca(KUNCI_DRAFT, null);
    if (draft) {
        nama.value = draft.nama || "";
        email.value = draft.email || "";
        saran.value = draft.saran || "";
    }
    perbaruiHitung();

    form.addEventListener("input", () => {
        perbaruiHitung();
        simpan(KUNCI_DRAFT, { nama: nama.value, email: email.value, saran: saran.value });
    });

    /* ---------- Pesan sukses ---------- */
    const pesan = document.createElement("p");
    pesan.className = "pesan-sukses";
    pesan.setAttribute("role", "status");
    pesan.hidden = true;
    form.after(pesan);
    let timer;

    /* ---------- Kirim ---------- */
    form.addEventListener("submit", e => {
        e.preventDefault();

        /* spasi saja dianggap kosong */
        nama.value = nama.value.trim();
        saran.value = saran.value.trim();
        saran.setCustomValidity(saran.value.length < 10 ? "Tulis saran minimal 10 huruf ya." : "");
        if (!form.reportValidity()) return;

        const daftar = baca(KUNCI_DAFTAR, []);
        daftar.push({ nama: nama.value, email: email.value.trim(), saran: saran.value, waktu: new Date().toISOString() });
        simpan(KUNCI_DAFTAR, daftar);

        try { localStorage.removeItem(KUNCI_DRAFT); } catch (_) {}

        pesan.textContent = `Terima kasih, ${nama.value}! Sarannya sudah kami terima. 💛`;
        pesan.hidden = false;
        pesan.style.animation = "none";
        void pesan.offsetWidth;               /* ulangi animasi muncul */
        pesan.style.animation = "";
        form.reset();
        perbaruiHitung();

        TOMBOL.disabled = true;               /* cegah kirim ganda */
        setTimeout(() => { TOMBOL.disabled = false; }, 2500);
        clearTimeout(timer);
        timer = setTimeout(() => { pesan.hidden = true; }, 7000);
        pesan.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    /* Pesan kustom pada kolom saran dibersihkan begitu pengguna mengetik lagi */
    saran.addEventListener("input", () => saran.setCustomValidity(""));
}

/* ==========================================================
   HALAMAN: Genshin Impact  (genshin.html)
   Kode asli dari <script> inline, dipindah apa adanya.
   ========================================================== */
function initGenshin() {
        /* ==========================================================
           DATA KARAKTER
           Format: [nama, elemen, senjata, bintang, baru? (1 = tampil tanda NEW)]
           Ubah / tambah baris di sini kalau ada data yang kurang pas.
           Gambar otomatis dicari di folder Genshin/ (contoh: Hu Tao -> Genshin/HuTao.jpg).
           ========================================================== */
        const KARAKTER = [
            /* ----- Bintang 5 ----- */
            ["Anastasya", "cryo", "bow", 5, 1],
            ["Danica", "electro", "claymore", 5, 1],
            ["Albedo", "geo", "sword", 5],
            ["Alhaitham", "dendro", "sword", 5],
            ["Aloy", "cryo", "bow", 5],
            ["Arlecchino", "pyro", "polearm", 5],
            ["Ayaka", "cryo", "sword", 5],
            ["Ayato", "hydro", "sword", 5],
            ["Baizhu", "dendro", "catalyst", 5],
            ["Chasca", "anemo", "bow", 5],
            ["Childe", "hydro", "bow", 5],
            ["Chiori", "geo", "sword", 5],
            ["Citlali", "cryo", "catalyst", 5],
            ["Clorinde", "electro", "sword", 5],
            ["Columbina", "hydro", "catalyst", 5],
            ["Cyno", "electro", "polearm", 5],
            ["Dehya", "pyro", "claymore", 5],
            ["Diluc", "pyro", "claymore", 5],
            ["Durin", "pyro", "sword", 5],
            ["Emilie", "dendro", "polearm", 5],
            ["Escoffier", "cryo", "polearm", 5],
            ["Eula", "cryo", "claymore", 5],
            ["Flins", "electro", "polearm", 5],
            ["Furina", "hydro", "sword", 5],
            ["Ganyu", "cryo", "bow", 5],
            ["Hu Tao", "pyro", "polearm", 5],
            ["Ineffa", "electro", "polearm", 5],
            ["Itto", "geo", "claymore", 5],
            ["Jean", "anemo", "sword", 5],
            ["Kazuha", "anemo", "sword", 5],
            ["Keqing", "electro", "sword", 5],
            ["Kinich", "dendro", "claymore", 5],
            ["Klee", "pyro", "catalyst", 5],
            ["Kokomi", "hydro", "catalyst", 5],
            ["Lauma", "dendro", "catalyst", 5],
            ["Linnea", "geo", "polearm", 5],
            ["Lohen", "cryo", "bow", 5],
            ["Lyney", "pyro", "bow", 5],
            ["Mavuika", "pyro", "claymore", 5],
             ["Mitya", "electro", "sword", 5],
            ["Mona", "hydro", "catalyst", 5],
            ["Mualani", "hydro", "catalyst", 5],
            ["Nahida", "dendro", "catalyst", 5],
            ["Navia", "geo", "claymore", 5],
            ["Nefer", "dendro", "catalyst", 5],
            ["Neuvillette", "hydro", "catalyst", 5],
            ["Nicole", "pyro", "catalyst", 5],
            ["Nilou", "hydro", "sword", 5],
            ["Odette", "cryo", "catalyst", 5],
            ["Qiqi", "cryo", "sword", 5],
            ["Raiden", "electro", "polearm", 5],
            ["Sandrone", "cryo", "catalyst", 5],
            ["Shenhe", "cryo", "polearm", 5],
            ["Sigewinne", "hydro", "bow", 5],
            ["Skirk", "cryo", "sword", 5],
            ["Tighnari", "dendro", "bow", 5],
            ["Traveler (Anemo)", "anemo", "sword", 5],
            ["Traveler (Cryo)", "cryo", "sword", 5],
            ["Traveler (Dendro)", "dendro", "sword", 5],
            ["Traveler (Electro)", "electro", "sword", 5],
            ["Traveler (Geo)", "geo", "sword", 5],
            ["Traveler (Hydro)", "hydro", "sword", 5],
            ["Traveler (Pyro)", "pyro", "sword", 5],
            ["Valeriy", "electro", "catalyst", 5],
            ["Varesa", "electro", "catalyst", 5],
            ["Varka", "anemo", "claymore", 5],
            ["Venti", "anemo", "bow", 5],
            ["Vesna", "anemo", "catalyst", 5],
            ["Vodyanitsa", "hydro", "catalyst", 5],
            ["Wanderer", "anemo", "catalyst", 5],
            ["Wriothesley", "cryo", "catalyst", 5],
            ["Xianyun", "anemo", "catalyst", 5],
            ["Xiao", "anemo", "polearm", 5],
            ["Xilonen", "geo", "sword", 5],
            ["Yae Miko", "electro", "catalyst", 5],
            ["Yelan", "hydro", "bow", 5],
            ["Yoimiya", "pyro", "bow", 5],
            ["Yumemizuki Mizuki", "anemo", "catalyst", 5],
            ["Zhongli", "geo", "polearm", 5],
            ["Zibai", "geo", "sword", 5],
            /* ----- Bintang 4 ----- */
            ["Aino", "hydro", "claymore", 4],
            ["Alyosha", "electro", "sword", 4],
            ["Amber", "pyro", "bow", 4],
            ["Barbara", "hydro", "catalyst", 4],
            ["Beidou", "electro", "claymore", 4],
            ["Bennett", "pyro", "sword", 4],
            ["Candace", "hydro", "polearm", 4],
            ["Charlotte", "cryo", "catalyst", 4],
            ["Chevreuse", "pyro", "polearm", 4],
            ["Chongyun", "cryo", "claymore", 4],
            ["Collei", "dendro", "bow", 4],
            ["Dahlia", "hydro", "sword", 4],
            ["Diona", "cryo", "bow", 4],
            ["Dori", "electro", "claymore", 4],
            ["Faruzan", "anemo", "bow", 4],
            ["Fischl", "electro", "bow", 4],
            ["Freminet", "cryo", "claymore", 4],
            ["Gaming", "pyro", "claymore", 4],
            ["Gorou", "geo", "bow", 4],
            ["Heizou", "anemo", "catalyst", 4],
            ["Iansan", "electro", "polearm", 4],
            ["Ifa", "anemo", "catalyst", 4],
            ["Illuga", "geo", "polearm", 4],
            ["Jahoda", "anemo", "bow", 4],
            ["Kachina", "geo", "polearm", 4],
            ["Kaeya", "cryo", "sword", 4],
            ["Kaveh", "dendro", "claymore", 4],
            ["Kirara", "dendro", "sword", 4],
            ["Kuki Shinobu", "electro", "sword", 4],
            ["Lan Yan", "anemo", "catalyst", 4],
            ["Layla", "cryo", "sword", 4],
            ["Lisa", "electro", "catalyst", 4],
            ["Lynette", "anemo", "sword", 4],
            ["Mika", "cryo", "polearm", 4],
            ["Ningguang", "geo", "catalyst", 4],
            ["Noelle", "geo", "claymore", 4],
            ["Ororon", "electro", "bow", 4],
            ["Prune", "anemo", "claymore", 4],
            ["Razor", "electro", "claymore", 4],
            ["Rosaria", "cryo", "polearm", 4],
            ["Sara", "electro", "bow", 4],
            ["Sayu", "anemo", "claymore", 4],
            ["Sethos", "electro", "bow", 4],
            ["Sucrose", "anemo", "catalyst", 4],
            ["Thoma", "pyro", "polearm", 4],
            ["Xiangling", "pyro", "polearm", 4],
            ["Xingqiu", "hydro", "sword", 4],
            ["Xinyan", "pyro", "claymore", 4],
            ["Yanfei", "pyro", "catalyst", 4],
            ["Yaoyao", "dendro", "polearm", 4],
            ["Yun Jin", "geo", "polearm", 4]
        ];

        /* ==========================================================
           DESKRIPSI SINGKAT (muncul di samping kursor)
           Kunci = nama persis seperti di KARAKTER. Yang belum ada
           otomatis memakai teks cadangan dari elemen dan senjatanya.
           ========================================================== */
        const TRAVELER_DESK = "Pengembara dari dunia lain yang mencari saudaranya di Teyvat. Bisa berganti ke beberapa elemen.";

        const DESKRIPSI = {
            "Danica": "kepala pelayan kerajaan Snezhnaya yang keluarganya sudah turun-temurun melayani keluarga kerajaan, dan ia dikenal sebagai tangan kanan Tsaritsa.",
            "Anastasya": "Archon Cryo ketujuh sekaligus penguasa Snezhnaya dan pemimpin Fatui. Menguasai Cryo dan bertarung dengan busur.",
            "Hu Tao": "Direktur ke-77 Wangsheng Funeral Parlor di Liyue. Meski jahil, ia serius dengan pekerjaannya dan mengorbankan sebagian HP demi serangan Pyro yang dahsyat.",
            "Furina": "Hydro Archon yang selama berabad-abad bersinar di panggung pengadilan Fontaine. Memanggil Salon Member dan membangun Fanfare untuk menguatkan tim.",
            "Columbina": "Mantan Harbinger Fatui ketiga berjuluk Damselette, kini dikenal sebagai Moon Maiden di Nod-Krai. Memperkuat reaksi Lunar dari luar arena.",
            "Yae Miko": "Guuji Grand Narukami Shrine di Inazuma yang juga memimpin Yae Publishing House. Memasang Sesshou Sakura yang menyambar musuh dari luar arena.",
            "Citlali": "Dukun dari suku Masters of the Night-Wind di Natlan yang akrab dipanggil nenek. Melindungi tim dengan perisai dan menurunkan resistansi musuh.",
            "Mavuika": "Pyro Archon dan pemimpin Natlan yang dijuluki Natlan's Radiant Sun. Bertarung dengan claymore dan menunggang sepeda motor di tengah pertempuran.",
            "Albedo": "Kepala Alkemis sekaligus Chief Alchemist Knights of Favonius yang memakai kristal Geo.",
            "Alhaitham": "Scribe Akademiya Sumeru yang cerdas dan tenang, bertarung dengan pedang Dendro.",
            "Aloy": "Pemburu dari dunia Horizon yang bertarung dengan busur Cryo.",
            "Arlecchino": "Harbinger Fatui keempat dan pemimpin House of the Hearth. Menyerang dengan tombak Pyro.",
            "Ayaka": "Putri klan Kamisato dari Inazuma yang anggun dan bertarung dengan pedang Cryo.",
            "Ayato": "Kepala klan Kamisato yang tenang dan bertarung dengan pedang Hydro.",
            "Baizhu": "Dokter Bubu Pharmacy di Liyue yang menyembuhkan tim dengan bantuan Changsheng ular kecilnya.",
            "Childe": "Harbinger Fatui kesebelas, Tartaglia, yang gemar bertarung dengan busur Hydro.",
            "Chiori": "Perancang busana jenius dari Fontaine yang piawai memainkan pedang Geo.",
            "Clorinde": "Duelist terbaik Fontaine yang bertarung dengan pedang dan pistol Electro.",
            "Cyno": "General Mahamatra dari Sumeru yang menjaga ketertiban dengan tombak Electro.",
            "Dehya": "Tentara bayaran dari gurun Sumeru yang kuat dan bertarung dengan claymore Pyro.",
            "Diluc": "Pemilik Dawn Winery di Mondstadt yang menjaga kota dari bayang-bayang dengan claymore Pyro.",
            "Eula": "Kapten Pengintai Knights of Favonius yang bertarung dengan claymore Cryo.",
            "Ganyu": "Sekretaris Yuehai Pavilion di Liyue yang menembak musuh dengan busur Cryo.",
            "Itto": "Pemimpin Arataki Gang dari Inazuma, oni yang riang dengan claymore Geo.",
            "Jean": "Pemimpin sementara Knights of Favonius yang bertarung dengan pedang Anemo.",
            "Kazuha": "Samurai pengembara dari Inazuma yang mengendalikan angin dengan pedang Anemo.",
            "Keqing": "Yuheng dari Liyue Qixing yang gesit bertarung dengan pedang Electro.",
            "Klee": "Knight of Favonius paling muda yang suka melempar bom Pyro.",
            "Kokomi": "Pendeta tertinggi Watatsumi Island yang menyembuhkan tim dengan Hydro.",
            "Mona": "Astrolog Teyvat yang memanipulasi bintang dan air dengan catalyst Hydro.",
            "Nahida": "Dendro Archon dari Sumeru, Lesser Lord Kusanali, yang bijak dan menguasai Dendro.",
            "Navia": "Ketua Spina di Rosa dari Fontaine yang bertarung dengan claymore Geo.",
            "Neuvillette": "Hakim Agung Fontaine yang menguasai kekuatan Hydro besar.",
            "Nilou": "Penari dari Zubayr Theater di Sumeru yang bertarung dengan pedang Hydro.",
            "Qiqi": "Apoteker zombi dari Bubu Pharmacy yang bertarung dengan pedang Cryo.",
            "Raiden": "Electro Archon dari Inazuma, Raiden Shogun, yang menggunakan tombak Electro.",
            "Shenhe": "Murid Cloud Retainer dari Liyue yang bertarung dengan tombak Cryo.",
            "Sigewinne": "Perawat dan suster kepala Fortress of Meropide yang menyembuhkan dengan busur Hydro.",
            "Tighnari": "Ranger Avidya Forest dari Sumeru yang menembak dengan busur Dendro.",
            "Traveler (Anemo)": TRAVELER_DESK,
            "Traveler (Cryo)": TRAVELER_DESK,
            "Traveler (Dendro)": TRAVELER_DESK,
            "Traveler (Electro)": TRAVELER_DESK,
            "Traveler (Geo)": TRAVELER_DESK,
            "Traveler (Hydro)": TRAVELER_DESK,
            "Traveler (Pyro)": TRAVELER_DESK,
            "Venti": "Anemo Archon yang menyamar sebagai penyair pengembara di Mondstadt dan bertarung dengan busur.",
            "Wanderer": "Pengembara bebas dengan catalyst Anemo yang melayang di udara.",
            "Wriothesley": "Duke Fortress of Meropide yang bertarung dengan sarung tangan Cryo.",
            "Xianyun": "Cloud Retainer dari Liyue yang melayang di udara dengan catalyst Anemo.",
            "Xiao": "Yaksha dari Liyue yang bertarung dengan tombak Anemo.",
            "Xilonen": "Pandai besi dan musisi dari Natlan yang bertarung dengan pedang Geo.",
            "Yelan": "Agen rahasia di Liyue yang menembak dengan busur Hydro.",
            "Yoimiya": "Pembuat kembang api dari Inazuma yang menembak dengan busur Pyro.",
            "Zhongli": "Konsultan Wangsheng Funeral Parlor sekaligus Geo Archon, Morax, dengan tombak Geo.",
            "Amber": "Outrider Knights of Favonius yang menembak dengan busur Pyro.",
            "Barbara": "Idola Mondstadt yang menyembuhkan teman-temannya dengan Hydro.",
            "Beidou": "Kapten Crux Fleet dari Liyue yang bertarung dengan claymore Electro.",
            "Bennett": "Petualang Mondstadt dengan pedang Pyro yang sial namun penuh semangat.",
            "Candace": "Pelindung desa Aaru di Sumeru yang bertarung dengan tombak Hydro.",
            "Chongyun": "Exorcist muda dari Liyue yang bertarung dengan claymore Cryo.",
            "Collei": "Ranger muda dari Avidya Forest yang menembak dengan busur Dendro.",
            "Diona": "Bartender Cat's Tail dari Mondstadt yang menembak dengan busur Cryo.",
            "Dori": "Pedagang cerdik dari Sumeru yang bertarung bersama lampunya, Electro.",
            "Faruzan": "Cendekiawan Akademiya yang dikenal ahli teknologi dan memakai busur Anemo.",
            "Fischl": "Penembak berbusur Electro yang bertarung bersama gagaknya, Oz.",
            "Gaming": "Penari singa dari Liyue yang gesit bertarung dengan claymore Pyro.",
            "Gorou": "Jenderal pasukan perlawanan Watatsumi Island yang memakai busur Geo.",
            "Heizou": "Detektif muda dari Inazuma yang bertarung dengan catalyst Anemo.",
            "Kaeya": "Kapten Kavaleri Knights of Favonius yang bertarung dengan pedang Cryo.",
            "Kaveh": "Arsitek jenius dari Sumeru yang bertarung dengan claymore Dendro.",
            "Kirara": "Kucing pengantar barang Inazuma yang lincah dan bertarung dengan pedang Dendro.",
            "Kuki Shinobu": "Wakil pemimpin Arataki Gang yang menggunakan pedang Electro.",
            "Layla": "Astronom dari Akademiya Sumeru yang menjaga mimpi tim dengan pedang Cryo.",
            "Lisa": "Pustakawan Knights of Favonius yang memakai catalyst Electro.",
            "Lynette": "Pelayan asisten Lyney yang tenang dan bertarung dengan pedang Anemo.",
            "Lyney": "Pesulap Grand Magic Spectacle dari Fontaine yang menembak dengan busur Pyro.",
            "Mika": "Surveyor Knights of Favonius yang membantu tim dengan tombak Cryo.",
            "Ningguang": "Tianquan dari Liyue Qixing yang bertarung dengan catalyst Geo.",
            "Noelle": "Pelayan Knights of Favonius yang kuat dengan claymore Geo.",
            "Razor": "Bocah serigala Mondstadt yang bertarung dengan claymore Electro.",
            "Rosaria": "Biarawati Church of Favonius yang bertarung dengan tombak Cryo.",
            "Sara": "Jenderal Tenryou Commission dari Inazuma yang menembak dengan busur Electro.",
            "Sayu": "Ninja Shuumatsuban yang gemar tidur dan bertarung dengan claymore Anemo.",
            "Sucrose": "Alkemis Mondstadt yang meneliti bio-alkemi dengan catalyst Anemo.",
            "Thoma": "Pelayan dan penasihat Kamisato Clan yang memakai tombak Pyro.",
            "Xiangling": "Koki andalan Wanmin Restaurant yang bertarung dengan tombak Pyro bersama Guoba.",
            "Xingqiu": "Putra keluarga Feiyun Commerce Guild yang bertarung dengan pedang Hydro.",
            "Xinyan": "Rockstar Liyue yang bertarung dengan claymore Pyro.",
            "Yanfei": "Pengacara muda dari Liyue yang bertarung dengan catalyst Pyro.",
            "Yaoyao": "Murid Cloud Retainer yang ceria dan membawa Yuegui, kelinci Dendro.",
            "Yun Jin": "Penyanyi opera Liyue yang bertarung dengan tombak Geo."
        };

        const NAMA_ELEMEN = {
            pyro: "Pyro", hydro: "Hydro", anemo: "Anemo", electro: "Electro",
            dendro: "Dendro", cryo: "Cryo", geo: "Geo"
        };

        const NAMA_SENJATA = {
            sword: "Sword", claymore: "Claymore", polearm: "Polearm", bow: "Bow", catalyst: "Catalyst"
        };

        const FRASA_SENJATA = {
            sword: "pedang",
            claymore: "claymore yang berat",
            polearm: "tombak",
            bow: "busur",
            catalyst: "catalyst"
        };

        /* Ikon SVG elemen (untuk lencana) */
        const IKON_ELEMEN = {
            pyro:    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>',
            hydro:   '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.5c4 5 6.5 8 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 10.5 8 7.500 12 2.500z"/></svg>',
            anemo:   '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M3 9h11a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h8"/></svg>',
            electro: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 2L5 14h6l-1 8 8.5-12h-6z"/></svg>',
            dendro:  '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 20C4 10 9 4 20 4c0 10-5 16-16 16z"/><path fill="none" stroke="#2b3566" stroke-width="1.8" stroke-linecap="round" d="M5 19l9-9"/></svg>',
            cryo:    '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8L20.2 7.2"/></svg>',
            geo:     '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l8.5 10L12 22 3.500 12z"/><path fill="#2b3566" d="M12 7l4 5-4 5-4-5z"/></svg>'
        };

        function deskripsiKarakter(a) {
            return DESKRIPSI[a[0]] ||
                "Karakter bintang " + a[3] + " beratribut " + NAMA_ELEMEN[a[1]] + " yang bertarung dengan " + FRASA_SENJATA[a[2]] + ".";
        }

        function esc(t) {
            return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        const roster = document.getElementById("roster");
        const kosong = document.getElementById("kosong");
        const jumlah = document.getElementById("jumlah");
        const fCari = document.getElementById("f-cari");
        const fRarity = document.getElementById("f-rarity");
        const fWeapon = document.getElementById("f-weapon");
        const wadahChip = document.getElementById("chips");

        let tampil = [];
        let elemenAktif = "all";

        /* ---------- Chip elemen dengan jumlah karakter ---------- */
        wadahChip.replaceChildren();   /* kosongkan dulu, supaya tombol tidak pernah dobel */
        Object.keys(NAMA_ELEMEN).forEach(e => {
            const total = KARAKTER.filter(a => a[1] === e).length;
            const b = document.createElement("button");
            b.type = "button";
            b.className = "chip " + e;
            b.dataset.e = e;
            b.setAttribute("aria-pressed", "false");
            b.innerHTML = '<span class="o"></span>' + NAMA_ELEMEN[e] + ' <span class="n">' + total + "</span>";
            wadahChip.appendChild(b);
        });

        const tombolAcak = document.createElement("button");
        tombolAcak.type = "button";
        tombolAcak.className = "acak";
        tombolAcak.textContent = "✦ Acak karakter";
        wadahChip.appendChild(tombolAcak);

        wadahChip.addEventListener("click", ev => {
            const b = ev.target.closest(".chip");
            if (!b) return;
            elemenAktif = (elemenAktif === b.dataset.e) ? "all" : b.dataset.e;  /* klik lagi untuk mematikan */
            wadahChip.querySelectorAll(".chip").forEach(x =>
                x.setAttribute("aria-pressed", String(x.dataset.e === elemenAktif)));
            tampilkan();
        });

        /* ---------- Kartu karakter ---------- */
        function buatKartu(a, i) {
            const [nama, elemen, senjata, bintang, baru] = a;
            const file = nama.replace(/[^A-Za-z0-9]/g, "");
            const n = esc(nama);
            return `
            <article class="char ${elemen} r${bintang}" style="--n:${Math.min(i, 30)}" data-i="${i}" tabindex="0" aria-label="${n}, ${NAMA_ELEMEN[elemen]}, ${NAMA_SENJATA[senjata]}, bintang ${bintang}">
                <div class="ikon">
                    <div class="foto" data-inisial="${esc(nama.charAt(0))}">
                        <img src="Genshin/${file}.jpg" alt="${n}, karakter ${NAMA_ELEMEN[elemen]} Genshin Impact" loading="lazy" onerror="this.style.display='none'">
                    </div>
                    <span class="lencana">${IKON_ELEMEN[elemen]}</span>
                </div>
                <h3 class="nama">${n}</h3>
                ${baru ? '<span class="baru">NEW</span>' : ""}
            </article>`;
        }

        function tampilkan() {
            const q = fCari.value.trim().toLowerCase();
            const r = fRarity.value, w = fWeapon.value;

            const hasil = KARAKTER.filter(a =>
                (elemenAktif === "all" || a[1] === elemenAktif) &&
                (r === "all" || String(a[3]) === r) &&
                (w === "all" || a[2] === w) &&
                (q === "" || a[0].toLowerCase().includes(q))
            );

            tampil = hasil;
            sembunyikanTip();
            roster.innerHTML = hasil.map(buatKartu).join("");
            kosong.hidden = hasil.length > 0;
            jumlah.textContent = "Menampilkan " + hasil.length + " dari " + KARAKTER.length + " karakter";
            tombolAcak.disabled = hasil.length === 0;
        }

        /* ---------- Tombol acak: sorot satu karakter dari hasil filter ---------- */
        tombolAcak.addEventListener("click", () => {
            if (!tampil.length) return;
            const i = Math.floor(Math.random() * tampil.length);
            const kartu = roster.querySelector('.char[data-i="' + i + '"]');
            if (!kartu) return;
            roster.querySelectorAll(".sorot").forEach(x => x.classList.remove("sorot"));
            kartu.scrollIntoView({ behavior: "smooth", block: "center" });
            kartu.classList.add("sorot");
            jumlah.textContent = "Pilihan acak: " + tampil[i][0] + " (" + NAMA_ELEMEN[tampil[i][1]] + ", " + NAMA_SENJATA[tampil[i][2]] + ")";
            setTimeout(() => kartu.classList.remove("sorot"), 3200);
        });

        /* ---------- Tooltip deskripsi di samping kursor ---------- */
        const tip = document.createElement("div");
        tip.className = "tip";
        tip.setAttribute("role", "tooltip");
        document.body.appendChild(tip);

        function tampilkanTip(kartu) {
            const a = tampil[Number(kartu.dataset.i)];
            if (!a) return;
            tip.className = "tip tampil " + a[1];
            tip.innerHTML =
                "<h4>" + esc(a[0]) + "</h4>" +
                '<div class="bt b' + a[3] + '">' + "★".repeat(a[3]) + "</div>" +
                '<div class="meta"><span>' + NAMA_ELEMEN[a[1]] + "</span><span>" + NAMA_SENJATA[a[2]] + "</span></div>" +
                "<p>" + esc(deskripsiKarakter(a)) + "</p>";
        }

        function geserTip(x, y) {
            const g = 18, w = tip.offsetWidth, h = tip.offsetHeight;
            let l = x + g, t = y + g;
            if (l + w > window.innerWidth - 8) l = x - g - w;   /* balik ke kiri kursor kalau mentok */
            if (t + h > window.innerHeight - 8) t = y - g - h;  /* balik ke atas kursor kalau mentok */
            tip.style.left = Math.max(8, l) + "px";
            tip.style.top = Math.max(8, t) + "px";
        }

        function sembunyikanTip() {
            tip.classList.remove("tampil");
        }

        roster.addEventListener("pointerover", e => {
            const k = e.target.closest(".char");
            if (!k) return;
            tampilkanTip(k);
            geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointermove", e => {
            if (e.target.closest(".char") && tip.classList.contains("tampil")) geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointerout", e => {
            if (e.pointerType === "touch") return;  /* di layar sentuh, tooltip hilang saat ketuk di luar kartu */
            const k = e.target.closest(".char");
            if (k && !k.contains(e.relatedTarget)) sembunyikanTip();
        });

        /* Dukungan keyboard (Tab) */
        roster.addEventListener("focusin", e => {
            const k = e.target.closest(".char");
            if (!k || !k.matches(":focus-visible")) return;
            tampilkanTip(k);
            const r = k.getBoundingClientRect();
            geserTip(r.right - 24, r.top + 24);
        });
        roster.addEventListener("focusout", sembunyikanTip);

        document.addEventListener("pointerdown", e => {
            if (!e.target.closest(".char")) sembunyikanTip();
        });
        window.addEventListener("scroll", sembunyikanTip, { passive: true });

        [fRarity, fWeapon].forEach(el => el.addEventListener("change", tampilkan));
        fCari.addEventListener("input", tampilkan);
        tampilkan();
}

function initHSR() {
        /* ==========================================================
           DATA KARAKTER
           Format: [nama, elemen, path, bintang, baru? (1 = tampil tanda NEW)]
           Ubah / tambah baris di sini kalau ada data yang kurang pas.
           Gambar otomatis dicari di folder HSR/ (contoh: The Herta -> HSR/TheHerta.jpg).
           ========================================================== */
        const KARAKTER = [
            /* ----- Bintang 5 ----- */
            ["Aeon Aha", "quantum", "elation", 5, 1],
            ["Acheron", "lightning", "nihility", 5],
            ["Aglaea", "lightning", "remembrance", 5],
            ["Anaxa", "wind", "erudition", 5],
            ["Archer", "quantum", "hunt", 5],
            ["Argenti", "physical", "erudition", 5],
            ["Ashveil", "lightning", "hunt", 5],
            ["Aventurine", "imaginary", "preservation", 5],
            ["Aventurine (Quantum)", "quantum", "elation", 5],
            ["Bailu", "lightning", "abundance", 5],
            ["Black Swan", "wind", "nihility", 5],
            ["Blade", "wind", "destruction", 5],
            ["Boothill", "physical", "hunt", 5],
            ["Bronya", "wind", "harmony", 5],
            ["Castorice", "quantum", "remembrance", 5],
            ["Cerydra", "wind", "harmony", 5],
            ["Cipher", "quantum", "nihility", 5],
            ["Clara", "physical", "destruction", 5],
            ["Cyrene", "ice", "remembrance", 5],
            ["Dan Heng • Imbibitor Lunae", "imaginary", "destruction", 5],
            ["Dan Heng • Permansor Terrae", "physical", "preservation", 5],
            ["Dr. Ratio", "imaginary", "hunt", 5],
            ["Evanescia", "physical", "elation", 5],
            ["Evernight", "ice", "remembrance", 5],
            ["Feixiao", "wind", "hunt", 5],
            ["Firefly", "fire", "destruction", 5],
            ["Fu Xuan", "quantum", "preservation", 5],
            ["Fugue", "fire", "nihility", 5],
            ["Gepard", "ice", "preservation", 5],
            ["Gilgamesh", "lightning", "destruction", 5],
            ["Himeko", "fire", "erudition", 5],
            ["Himeko (Novaflare)", "fire", "erudition", 5],
            ["Huohuo", "wind", "abundance", 5],
            ["Hyacine", "wind", "abundance", 5],
            ["Hysilens", "physical", "nihility", 5],
            ["Jade", "quantum", "erudition", 5],
            ["Jiaoqiu", "fire", "nihility", 5],
            ["Jing Yuan", "lightning", "erudition", 5],
            ["Jingliu", "ice", "destruction", 5],
            ["Kafka", "lightning", "nihility", 5],
            ["Lingsha", "fire", "abundance", 5],
            ["Luocha", "imaginary", "abundance", 5],
            ["Mortenax Blade", "fire", "destruction", 5],
            ["Mydei", "imaginary", "destruction", 5],
            ["Pearl", "ice", "preservation", 5],
            ["Phainon", "physical", "destruction", 5],
            ["Rappa", "imaginary", "erudition", 5],
            ["Rin Tohsaka", "quantum", "harmony", 5],
            ["Robin", "physical", "harmony", 5],
            ["Robin - Summer", "wind", "harmony", 5],
            ["Ruan Mei", "ice", "harmony", 5],
            ["Saber", "wind", "destruction", 5],
            ["Seele", "quantum", "hunt", 5],
            ["Silver Wolf", "quantum", "nihility", 5],
            ["Silver Wolf LV.999", "imaginary", "nihility", 5],
            ["Sparkle", "quantum", "harmony", 5],
            ["Sparxie", "fire", "elation", 5],
            ["Sunday", "imaginary", "harmony", 5],
            ["The Dahlia", "fire", "elation", 5],
            ["The Herta", "ice", "erudition", 5],
            ["Topaz and Numby", "fire", "hunt", 5],
            ["Trailblazer (Preservation)", "fire", "preservation", 5],
            ["Trailblazer (Remembrance)", "ice", "remembrance", 5],
            ["Trailblazer (Harmony)", "imaginary", "harmony", 5],
            ["Trailblazer (Elation)", "lightning", "elation", 5],
            ["Trailblazer (Destruction)", "physical", "destruction", 5],
            ["Tribbie", "quantum", "harmony", 5],
            ["Welt", "imaginary", "nihility", 5],
            ["Yanqing", "ice", "hunt", 5],
            ["Yao Guang", "physical", "elation", 5],
            ["Yunli", "physical", "destruction", 5],
            /* ----- Bintang 4 ----- */
            ["Arlan", "lightning", "destruction", 4],
            ["Asta", "fire", "harmony", 4],
            ["Dan Heng", "wind", "hunt", 4],
            ["Gallagher", "fire", "abundance", 4],
            ["Guinaifen", "fire", "nihility", 4],
            ["Hanya", "physical", "harmony", 4],
            ["Herta", "ice", "erudition", 4],
            ["Hook", "fire", "destruction", 4],
            ["Luka", "physical", "nihility", 4],
            ["Lynx", "quantum", "abundance", 4],
            ["March 7th", "ice", "preservation", 4],
            ["March 7th (Hunt)", "imaginary", "hunt", 4],
            ["Misha", "ice", "destruction", 4],
            ["Moze", "lightning", "nihility", 4],
            ["Natasha", "physical", "abundance", 4],
            ["Pela", "ice", "nihility", 4],
            ["Qingque", "quantum", "erudition", 4],
            ["Sampo", "wind", "nihility", 4],
            ["Serval", "lightning", "erudition", 4],
            ["Sushang", "physical", "hunt", 4],
            ["Tingyun", "lightning", "harmony", 4],
            ["Xueyi", "quantum", "destruction", 4],
            ["Yukong", "imaginary", "harmony", 4]
        ];

        /* ==========================================================
           DESKRIPSI SINGKAT (muncul di samping kursor)
           Kunci = nama persis seperti di KARAKTER. Yang belum ada
           otomatis memakai teks cadangan dari elemen dan Path-nya.
           ========================================================== */
        const TB_DESK = "Karakter utama yang menaiki Astral Express. Bisa berganti Path dan elemen sesuai versinya.";
        const FATE_DESK = "Karakter kolaborasi dari Fate/stay night yang hadir di Honkai: Star Rail.";

        const DESKRIPSI = {
            "The Herta": "Anggota Genius Society nomor 83 sekaligus Emanator Erudition. Menyerang banyak musuh sekaligus dan paling kuat bila ada karakter Erudition lain di tim.",
            "Firefly": "Gadis di balik baju tempur SAM. Berubah ke Complete Combustion untuk menghancurkan pertahanan musuh, dan sangat mengandalkan Break Effect.",
            "Cyrene": "Sahabat masa kecil Phainon dari Amphoreus. Berada di Path Remembrance dan lebih banyak mendukung tim daripada bertarung langsung.",
            "Evanescia": "Karakter Elation yang kitnya berputar pada Certified Banger. Dikumpulkan bersama tim lalu diubah menjadi serangan besar dari CRIT DMG.",
            "Kafka": "Anggota Stellaron Hunters yang tenang dan mematikan. Memasang efek Shock pada musuh dan bisa memicunya sekaligus.",
            "Yao Guang": "Karakter Elation pertama di Honkai: Star Rail. Memasang Zone yang menambah Elation tim dan mengumpulkan Punchline untuk membuka Aha Instant.",
            "Acheron": "Emanator Nihility yang bertarung dengan pedang dan petir, menyimpan kebencian yang dalam.",
            "Aglaea": "Garmentmaker dari Amphoreus, karakter Remembrance yang bertarung bersama Memosprite-nya.",
            "Archer": FATE_DESK,
            "Saber": FATE_DESK,
            "Rin Tohsaka": FATE_DESK,
            "Gilgamesh": FATE_DESK,
            "Argenti": "Knight of Beauty yang menyerang banyak musuh sekaligus dengan Physical.",
            "Aventurine": "Penjudi dari Interastral Peace Corporation yang mengandalkan keberuntungan untuk melindungi tim dengan perisai.",
            "Bailu": "Vidyadhara dari Xianzhou Luofu yang menyembuhkan tim dengan cepat.",
            "Black Swan": "Memokeeper dari Garden of Recollection yang menumpuk damage berkelanjutan pada musuh.",
            "Blade": "Stellaron Hunter yang mengorbankan HP-nya sendiri demi serangan Destruction berat.",
            "Boothill": "Koboi pengembara galaksi yang menyerang dengan Physical dan memburu satu target.",
            "Bronya": "Supreme Guardian dari Belobog yang memperkuat tim dengan Harmony.",
            "Clara": "Gadis dari Underworld Belobog yang membalas serangan bersama Svarog.",
            "Dan Heng • Imbibitor Lunae": "Wujud naga Dan Heng yang menyerang berkali-kali dengan Destruction.",
            "Dan Heng • Permansor Terrae": "Wujud Dan Heng yang melindungi tim dengan Preservation.",
            "Dr. Ratio": "Cendekiawan jenius yang menyerang dengan presisi dari Path The Hunt.",
            "Feixiao": "Jenderal Cloud Knights dari Xianzhou yang menyerang sendirian dengan cepat.",
            "Fu Xuan": "Pembaca Takdir dari Divination Commission yang melindungi tim dengan Preservation.",
            "Gepard": "Kapten Silvermane Guards dari Belobog yang melindungi tim dengan perisai.",
            "Himeko": "Navigator Astral Express yang menyerang banyak musuh dengan Fire.",
            "Huohuo": "Judge dari Ten-Lords Commission yang menyembuhkan tim dengan Wind.",
            "Jade": "Eksekutif Interastral Peace Corporation yang menyerang dengan Quantum.",
            "Jing Yuan": "Jenderal Cloud Knights yang menyerang banyak musuh dengan petir.",
            "Jingliu": "Pendekar pedang dari Xianzhou yang menghancurkan musuh dengan Ice.",
            "Luocha": "Dokter pengembara Abundance yang menyembuhkan dan memperkuat tim.",
            "Qingque": "Anggota Divination Commission yang suka mahjong dan menyerang dengan Quantum.",
            "Robin": "Penyanyi dari Penacony yang memperkuat tim dengan Harmony.",
            "Ruan Mei": "Ilmuwan Genius Society yang memperkuat tim dengan Harmony Ice.",
            "Seele": "Gadis dari Belobog yang menyerang cepat dengan Quantum dan berpindah di antara giliran.",
            "Silver Wolf": "Hacker Stellaron Hunters yang melemahkan musuh dengan Quantum.",
            "Sparkle": "Masked Fool dari Penacony yang memperkuat tim dengan Harmony Quantum.",
            "Sunday": "Pemimpin Penacony yang memperkuat tim dengan Harmony Imaginary.",
            "Topaz and Numby": "Eksekutif Interastral Peace Corporation yang bertarung bersama Numby si babi, Fire.",
            "Tribbie": "Karakter Harmony Quantum yang memperkuat tim dengan cara yang ceria.",
            "Welt": "Navigator Astral Express yang melemahkan musuh dengan Imaginary.",
            "Yanqing": "Pendekar muda Cloud Knights yang menyerang dengan pedang Ice.",
            "Yunli": "Pendekar Cloud Knights yang membalas serangan dengan Destruction Physical.",
            "Arlan": "Kepala keamanan Herta Space Station yang mengorbankan HP demi damage Destruction.",
            "Asta": "Astronom Herta Space Station yang memperkuat tim dengan Harmony Fire.",
            "Dan Heng": "Penjaga Astral Express yang menyerang dengan tombak Wind.",
            "Gallagher": "Bartender yang menyembuhkan tim dengan Abundance Fire.",
            "Guinaifen": "Streamer Xianzhou yang memberi damage berkelanjutan dengan Fire.",
            "Hanya": "Anggota Ten-Lords Commission yang memperkuat tim dengan Harmony.",
            "Herta": "Pemilik Herta Space Station yang menyerang dengan Ice dari Path Erudition.",
            "Hook": "Anak Underworld yang menyerang dengan palu Fire.",
            "Luka": "Petarung tinju dari Underworld Belobog yang melemahkan musuh dengan Physical.",
            "Lynx": "Penjelajah Belobog yang menyembuhkan tim dengan Abundance Quantum.",
            "March 7th": "Penumpang Astral Express yang melindungi tim dengan perisai Ice.",
            "March 7th (Hunt)": "March 7th dengan Path The Hunt yang menyerang dengan panah Imaginary.",
            "Misha": "Anak dari Penacony yang menyerang dengan Ice.",
            "Moze": "Karakter Lightning dari Nihility yang menyerang dari kegelapan.",
            "Natasha": "Dokter dari Underworld Belobog yang menyembuhkan tim dengan Physical.",
            "Pela": "Petugas intelijen Silvermane Guards yang melemahkan musuh dengan Ice.",
            "Sampo": "Pedagang Underworld Belobog yang memberi damage berkelanjutan dengan Wind.",
            "Serval": "Teknisi dan musisi dari Belobog yang menyerang dengan Lightning.",
            "Sushang": "Prajurit Cloud Knights yang menyerang dengan pedang Physical.",
            "Tingyun": "Foxian dari Xianzhou Luofu yang memperkuat tim dengan Lightning.",
            "Xueyi": "Anggota Ten-Lords Commission yang menyerang dengan Quantum.",
            "Yukong": "Pilot Xianzhou Luofu yang memperkuat tim dengan Imaginary.",
            "Trailblazer (Preservation)": TB_DESK,
            "Trailblazer (Remembrance)": TB_DESK,
            "Trailblazer (Harmony)": TB_DESK,
            "Trailblazer (Elation)": TB_DESK,
            "Trailblazer (Destruction)": TB_DESK
        };

        const NAMA_ELEMEN = {
            physical: "Physical", fire: "Fire", ice: "Ice", lightning: "Lightning",
            wind: "Wind", quantum: "Quantum", imaginary: "Imaginary"
        };

        const NAMA_PATH = {
            destruction: "Destruction", hunt: "The Hunt", erudition: "Erudition", harmony: "Harmony",
            nihility: "Nihility", preservation: "Preservation", abundance: "Abundance",
            remembrance: "Remembrance", elation: "Elation"
        };

        const FRASA_PATH = {
            destruction: "menghancurkan musuh dengan damage besar",
            hunt: "memburu satu target dengan damage tinggi",
            erudition: "menyerang banyak musuh sekaligus",
            harmony: "memperkuat anggota tim",
            nihility: "melemahkan musuh dan memberi damage berkelanjutan",
            preservation: "melindungi tim dengan perisai",
            abundance: "menyembuhkan tim",
            remembrance: "dibantu Memosprite yang menemaninya bertarung",
            elation: "bermain bersama tim lewat mekanik Elation"
        };

        /* Ikon SVG elemen */
        const IKON_ELEMEN = {
            physical:  '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z"/></svg>',
            fire:      '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>',
            ice:       '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8L20.2 7.2"/></svg>',
            lightning: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 2L5 14h6l-1 8 8.5-12h-6z"/></svg>',
            wind:      '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 12a2.4 2.4 0 1 1 2.4 2.4M12 12a5.600 5.600 0 1 0 5.600 5.600M12 12a9 9 0 0 1 9-9"/></svg>',
            quantum:   '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="M12 3l9 9-9 9-9-9z"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>',
            imaginary: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.4 7.600L22 12l-7.600 2.400L12 22l-2.400-7.600L2 12l7.600-2.400z"/></svg>'
        };

        function deskripsiKarakter(a) {
            return DESKRIPSI[a[0]] ||
                "Karakter bintang " + a[3] + " beratribut " + NAMA_ELEMEN[a[1]] + " dengan Path " + NAMA_PATH[a[2]] + ", berperan " + FRASA_PATH[a[2]] + ".";
        }

        function esc(t) {
            return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        function berkas(nama) {
            return nama.replace(/[^A-Za-z0-9]/g, "");
        }

        const MAKS_TIM = 4;

        const roster = document.getElementById("roster");
        const kosong = document.getElementById("kosong");
        const jumlah = document.getElementById("jumlah");
        const fCari = document.getElementById("f-cari");
        const fPath = document.getElementById("f-path");
        const fRarity = document.getElementById("f-rarity");
        const wadahElemen = document.getElementById("f-elemen");
        const slotsEl = document.getElementById("slots");
        const timInfo = document.getElementById("tim-info");
        const timReset = document.getElementById("tim-reset");

        let tampil = [];          /* daftar indeks KARAKTER yang lolos filter */
        let elemenAktif = "all";
        let rarityAktif = "all";
        let tim = [];             /* indeks KARAKTER yang masuk tim */

        /* ---------- Tombol elemen berbentuk berlian ---------- */
        wadahElemen.replaceChildren();   /* kosongkan dulu, supaya tombol tidak pernah dobel */
        Object.keys(NAMA_ELEMEN).forEach(e => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ed " + e;
            b.dataset.e = e;
            b.title = NAMA_ELEMEN[e];
            b.setAttribute("aria-label", "Elemen " + NAMA_ELEMEN[e]);
            b.setAttribute("aria-pressed", "false");
            b.innerHTML = '<span class="dm"></span>' + IKON_ELEMEN[e];
            wadahElemen.appendChild(b);
        });

        wadahElemen.addEventListener("click", ev => {
            const b = ev.target.closest(".ed");
            if (!b) return;
            elemenAktif = (elemenAktif === b.dataset.e) ? "all" : b.dataset.e;  /* klik lagi untuk mematikan */
            wadahElemen.querySelectorAll(".ed").forEach(x =>
                x.setAttribute("aria-pressed", String(x.dataset.e === elemenAktif)));
            tampilkan();
        });

        fRarity.addEventListener("click", ev => {
            const b = ev.target.closest("button");
            if (!b) return;
            rarityAktif = b.dataset.v;
            fRarity.querySelectorAll("button").forEach(x =>
                x.setAttribute("aria-pressed", String(x === b)));
            tampilkan();
        });

        /* ---------- Kartu karakter ---------- */
        function buatKartu(id, i) {
            const [nama, elemen, path, bintang, baru] = KARAKTER[id];
            const n = esc(nama);
            const dipilih = tim.includes(id);
            return `
            <article class="char ${elemen} r${bintang}${dipilih ? " dipilih" : ""}" style="--n:${Math.min(i, 30)}" data-id="${id}" tabindex="0" role="button" aria-pressed="${dipilih}" aria-label="${n}, ${NAMA_ELEMEN[elemen]}, ${NAMA_PATH[path]}, bintang ${bintang}">
                <div class="ikon">
                    <div class="foto" data-inisial="${esc(nama.charAt(0))}">
                        <img src="HSR/${berkas(nama)}.jpg" alt="${n}, karakter ${NAMA_ELEMEN[elemen]} Honkai: Star Rail" loading="lazy" onerror="this.style.display='none'">
                    </div>
                    <span class="lencana"><span class="dm"></span>${IKON_ELEMEN[elemen]}</span>
                    <span class="centang" aria-hidden="true">✓</span>
                </div>
                <h3 class="nama">${n}</h3>
                ${baru ? '<span class="baru">NEW</span>' : ""}
            </article>`;
        }

        function tampilkan() {
            const q = fCari.value.trim().toLowerCase();
            const p = fPath.value;

            tampil = [];
            KARAKTER.forEach((a, id) => {
                if ((elemenAktif === "all" || a[1] === elemenAktif) &&
                    (rarityAktif === "all" || String(a[3]) === rarityAktif) &&
                    (p === "all" || a[2] === p) &&
                    (q === "" || a[0].toLowerCase().includes(q))) tampil.push(id);
            });

            sembunyikanTip();
            roster.innerHTML = tampil.map(buatKartu).join("");
            kosong.hidden = tampil.length > 0;
            jumlah.textContent = "Menampilkan " + tampil.length + " dari " + KARAKTER.length + " karakter";
        }

        /* ---------- Tim Astral Express ---------- */
        function renderTim(pesan) {
            let html = "";
            for (let s = 0; s < MAKS_TIM; s++) {
                const id = tim[s];
                if (id === undefined) {
                    html += '<div class="slot"><span class="plus">+</span><span class="sn">Slot ' + (s + 1) + "</span></div>";
                } else {
                    const a = KARAKTER[id];
                    html += `<button type="button" class="slot isi ${a[1]}" data-id="${id}" aria-label="Lepas ${esc(a[0])} dari tim">
                        <span class="mini r${a[3]}" style="--bg:${a[3] === 5 ? "linear-gradient(160deg,#f1c474,#9c6a35)" : "linear-gradient(160deg,#a58be6,#4b3a9c)"}" data-inisial="${esc(a[0].charAt(0))}">
                            <img src="HSR/${berkas(a[0])}.jpg" alt="" onerror="this.style.display='none'">
                        </span>
                        <span class="sn">${esc(a[0])}</span>
                    </button>`;
                }
            }
            slotsEl.innerHTML = html;

            if (pesan) {
                timInfo.textContent = pesan;
            } else if (tim.length === 0) {
                timInfo.textContent = "Klik karakter di daftar untuk menyusun tim hingga " + MAKS_TIM + " orang.";
            } else {
                const el = [...new Set(tim.map(id => NAMA_ELEMEN[KARAKTER[id][1]]))];
                timInfo.textContent = tim.length + "/" + MAKS_TIM + " karakter · Elemen: " + el.join(", ");
            }
            timReset.disabled = tim.length === 0;

            roster.querySelectorAll(".char").forEach(k => {
                const on = tim.includes(Number(k.dataset.id));
                k.classList.toggle("dipilih", on);
                k.setAttribute("aria-pressed", String(on));
            });
        }

        function ubahTim(id) {
            const pos = tim.indexOf(id);
            if (pos >= 0) {
                tim.splice(pos, 1);
                renderTim();
            } else if (tim.length < MAKS_TIM) {
                tim.push(id);
                renderTim();
            } else {
                renderTim("Tim sudah penuh. Klik karakter di slot untuk melepasnya.");
            }
        }

        slotsEl.addEventListener("click", ev => {
            const s = ev.target.closest(".slot.isi");
            if (s) ubahTim(Number(s.dataset.id));
        });

        timReset.addEventListener("click", () => {
            tim = [];
            renderTim();
        });

        roster.addEventListener("click", ev => {
            const k = ev.target.closest(".char");
            if (!k) return;
            ubahTim(Number(k.dataset.id));
            tampilkanTip(k);
        });

        roster.addEventListener("keydown", ev => {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            const k = ev.target.closest(".char");
            if (!k) return;
            ev.preventDefault();
            ubahTim(Number(k.dataset.id));
            tampilkanTip(k);
        });

        /* ---------- Tooltip deskripsi di samping kursor ---------- */
        const tip = document.createElement("div");
        tip.className = "tip";
        tip.setAttribute("role", "tooltip");
        document.body.appendChild(tip);

        function tampilkanTip(kartu) {
            const id = Number(kartu.dataset.id);
            const a = KARAKTER[id];
            if (!a) return;
            const dalamTim = tim.includes(id);
            tip.className = "tip tampil " + a[1];
            tip.innerHTML =
                "<h4>" + esc(a[0]) + "</h4>" +
                '<div class="bt b' + a[3] + '">' + "★".repeat(a[3]) + "</div>" +
                '<div class="meta"><span>' + NAMA_ELEMEN[a[1]] + "</span><span>" + NAMA_PATH[a[2]] + "</span></div>" +
                "<p>" + esc(deskripsiKarakter(a)) + "</p>" +
                '<div class="aksi">' + (dalamTim ? "Klik untuk melepas dari tim" : "Klik untuk menambahkan ke tim") + "</div>";
        }

        function geserTip(x, y) {
            const g = 18, w = tip.offsetWidth, h = tip.offsetHeight;
            let l = x + g, t = y + g;
            if (l + w > window.innerWidth - 8) l = x - g - w;   /* balik ke kiri kursor kalau mentok */
            if (t + h > window.innerHeight - 8) t = y - g - h;  /* balik ke atas kursor kalau mentok */
            tip.style.left = Math.max(8, l) + "px";
            tip.style.top = Math.max(8, t) + "px";
        }

        function sembunyikanTip() {
            tip.classList.remove("tampil");
        }

        roster.addEventListener("pointerover", e => {
            const k = e.target.closest(".char");
            if (!k) return;
            tampilkanTip(k);
            geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointermove", e => {
            if (e.target.closest(".char") && tip.classList.contains("tampil")) geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointerout", e => {
            if (e.pointerType === "touch") return;  /* di layar sentuh, tooltip hilang saat ketuk di luar kartu */
            const k = e.target.closest(".char");
            if (k && !k.contains(e.relatedTarget)) sembunyikanTip();
        });

        /* Dukungan keyboard (Tab) */
        roster.addEventListener("focusin", e => {
            const k = e.target.closest(".char");
            if (!k || !k.matches(":focus-visible")) return;
            tampilkanTip(k);
            const r = k.getBoundingClientRect();
            geserTip(r.right - 24, r.top + 24);
        });
        roster.addEventListener("focusout", sembunyikanTip);

        document.addEventListener("pointerdown", e => {
            if (!e.target.closest(".char")) sembunyikanTip();
        });
        window.addEventListener("scroll", sembunyikanTip, { passive: true });

        fPath.addEventListener("change", tampilkan);
        fCari.addEventListener("input", tampilkan);
        tampilkan();
        renderTim();
}

/* ==========================================================
   HALAMAN: Neverness to Everness  (nte.html)
   Kode asli dari <script> inline, dipindah apa adanya.
   ========================================================== */
function initNTE() {
        /* ------------------------------------------------------------
           DATA ESPER
           [nama, elemen, rank, peran, arc, gratis, belajarKimia, versi, deskripsi, (opsional) file gambar, (opsional) catatan]
           Baris bertanda "CEK" perannya tidak terlihat jelas di screenshot,
           silakan sesuaikan dengan data aslinya.
           ------------------------------------------------------------ */
        const DATA = [
          // ---- S-Class ----
          ["Jiuyuan","Anima","S","Sub-DPS / Pengumpul musuh","Solid",0,0,"","Esper Anima yang menarik musuh jadi satu kelompok, sehingga serangan area tim lebih efektif."],
          ["Chiz","Cosmos","S","DPS utama","Gas",1,1,"","Esper Cosmos penyerang utama dengan Arc Gas. Karakter yang bisa didapat gratis."],
          ["Chaos","Lakshana","S","DPS utama","Condensate",0,0,"","Esper Lakshana bergaya penyerang utama dengan Arc Condensate."],
          ["Baicang","Incantation","S","DPS utama","Synthesis",0,0,"","Esper Incantation penyerang utama yang bertarung dengan Arc Synthesis."],
          ["Iroi","Anima","S","Support","Liquid",0,0,"","Esper Anima pendukung dengan Arc Liquid yang menjaga tim tetap bertahan."],
          ["Lacrimosa","Chaos","S","Main DPS (DoT)","Liquid",0,0,"1.1","Esper Chaos dari Bureau of Anomaly Control. Unggul dalam damage over time yang terus menumpuk."],
          ["Sakiri","Incantation","S","Support","Synthesis",0,0,"","Esper Incantation berpakaian jaket merah. Perannya mendukung rekan satu tim. (CEK)"],
          ["Elyms","Cosmos","S","Support / Damage","Solid",0,0,"1.5","Letnan ETD-6 penguat damage dan pendukung Instant Cycle untuk tim Cosmos."],
          ["Akane Rin","Lakshana","S","Sub-DPS","Gas",0,0,"","Esper Lakshana yang mendampingi penyerang utama di lapangan. (CEK)","Akane-Rin"],
          ["Fadia","Psyche","S","Support","Solid",0,0,"","Esper Psyche berkacamata dengan peran pendukung tim. (CEK)"],
          ["Hathor","Lakshana","S","DPS utama","Plasma",0,1,"","Esper Lakshana penyerang utama dengan Arc Plasma."],
          ["Nanally","Anima","S","DPS utama","Plasma",0,0,"1.0","Anggota Eibon Antique Shop. Cocok dipasangkan dengan Esper Cosmos untuk memicu reaksi Blossom."],
          ["Shinku","Cosmos","S","DPS utama","Condensate",0,0,"1.2","Esper Cosmos dari Containment Strike Unit 2, Bureau of Anomaly Control."],
          ["Zankou","Incantation","S","DPS utama","Gas",0,0,"1.3","Villain pertama yang bisa dimainkan di NTE. Arc khasnya adalah Ravenous Blade."],
          ["Blackbird","Psyche","S","DPS utama","Gas",0,0,"","Esper Psyche penyerang utama dengan Arc Gas dan aura gelap bersayap gagak."],
          ["Daffodill","Chaos","S","DPS utama","Liquid",0,0,"","Esper Chaos berambut hitam kebiruan yang menyerang dari jarak dekat. (CEK)"],
          ["Esper Zero","Cosmos","S","DPS utama","Condensate",1,0,"","Esper Cosmos versi pria. Bisa didapat gratis. (CEK)","Esper-Zero-1","Versi pria"],
          ["Esper Zero","Cosmos","S","DPS utama","Condensate",1,0,"","Esper Cosmos versi wanita. Bisa didapat gratis. (CEK)","Esper-Zero-2","Versi wanita"],
          ["Hotori","Cosmos","S","Buffer / Support","Solid",0,0,"1.0","Merekam hingga tiga Redirect dan Support Skill rekan tim agar bisa diulang."],
          ["Linko","Anima","S","Support","Liquid",0,0,"","Esper Anima dengan ciri khas ekor dan teman kecil di sisinya. (CEK)"],
          // ---- A-Class ----
          ["Adler","Incantation","A","Pertahanan","Synthesis",1,0,"","Esper Incantation bergaya tank yang melindungi tim. Bisa didapat gratis."],
          ["Haniel","Psyche","A","Support","Solid",1,0,"","Esper Psyche pendukung dengan Arc Solid. Bisa didapat gratis."],
          ["Edgar","Cosmos","A","Pertahanan / Penyembuh","Liquid",0,0,"","Esper Cosmos yang menahan serangan sekaligus menyembuhkan rekan."],
          ["Aurelia","Psyche","A","DPS utama","Plasma",1,0,"","Esper Psyche penyerang utama dengan Arc Plasma. Bisa didapat gratis."],
          ["Skia","Lakshana","A","Sub-DPS","Gas",0,1,"","Esper Lakshana berwujud serigala yang menjadi penyerang pendamping."],
          ["Mint","Anima","A","Sub-DPS","Solid",1,0,"","Esper Anima ceria berambut tosca. Bisa didapat gratis. (CEK)"]
        ].map(([nama,elemen,rank,peran,arc,gratis,kimia,versi,desc,file,catatan],i)=>({
          i,nama,elemen,rank,peran,arc,gratis,kimia,versi,desc,catatan:catatan||"",
          img:"NTE/"+(file||nama.replace(/ /g,"-"))+".jpg"
        }));

        const ELEMEN = ["Anima","Cosmos","Chaos","Psyche","Incantation","Lakshana"];
        const $ = s => document.querySelector(s);
        const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
        const kelas = e => e.toLowerCase();

        const state = {rank:"", elemen:"", q:""};

        /* ---------- Chip elemen ---------- */
        $("#chipElemen").innerHTML =
          `<button class="chip aktif" data-elemen="">Semua elemen</button>` +
          ELEMEN.map(e=>`<button class="chip el ${kelas(e)}" data-elemen="${e}">${e}</button>`).join("");

        /* ---------- Render kartu ---------- */
        function kartu(c, n){
          return `
          <article class="char ${kelas(c.elemen)}" style="--n:${Math.min(n,10)}" data-i="${c.i}" tabindex="0"
                   aria-label="${esc(c.nama)}, Esper ${c.elemen} rank ${c.rank}">
            <div class="foto" data-inisial="${esc(c.nama[0])}">
              <img src="${c.img}" alt="${esc(c.nama)}, Esper ${c.elemen} Neverness to Everness" loading="lazy" onerror="this.style.display='none'">
              <span class="lencana elemen-badge">${c.elemen}</span>
              <span class="lencana rank ${c.rank==="S"?"rank-s":"rank-a"}">${c.rank}</span>
              ${c.gratis?`<span class="lencana gratis">Gratis</span>`:""}
            </div>
            <div class="isi">
              <h3>${esc(c.nama)}</h3>
              <p class="meta">${esc(c.peran)} <i>·</i> ${esc(c.arc)}</p>
              ${c.kimia?`<a class="kimia" href="Kimia.html">⚗ Belajar Kimia</a>`:""}
            </div>
          </article>`;
        }

        function render(){
          const q = state.q.trim().toLowerCase();
          const hasil = DATA.filter(c =>
            (!state.rank   || c.rank===state.rank) &&
            (!state.elemen || c.elemen===state.elemen) &&
            (!q || c.nama.toLowerCase().includes(q)));

          let html = "";
          [["S","★ S-Class"],["A","A-Class"]].forEach(([r,judul])=>{
            const list = hasil.filter(c=>c.rank===r);
            if(!list.length) return;
            html += `<div class="seksi-rank"><h3>${judul}</h3><span>${list.length} Esper</span></div>
                     <div class="grid">${list.map((c,n)=>kartu(c,n)).join("")}</div>`;
          });
          $("#daftar").innerHTML = html || `<p class="kosong">Tidak ada Esper yang cocok dengan filter ini.</p>`;
          $("#jumlah").textContent = `${hasil.length} karakter`;
          sembunyi();
        }

        /* ---------- Filter ---------- */
        function aktifkan(grup, tombol){
          grup.querySelectorAll(".chip").forEach(b=>b.classList.toggle("aktif", b===tombol));
        }
        $("#chipRank").addEventListener("click", e=>{
          const b = e.target.closest(".chip"); if(!b) return;
          state.rank = b.dataset.rank; aktifkan($("#chipRank"), b); render();
        });
        $("#chipElemen").addEventListener("click", e=>{
          const b = e.target.closest(".chip"); if(!b) return;
          state.elemen = b.dataset.elemen; aktifkan($("#chipElemen"), b); render();
        });
        $("#cari").addEventListener("input", e=>{ state.q = e.target.value; render(); });

        /* ---------- Tooltip yang mengikuti kursor ---------- */
        const tip = $("#tip");
        let aktif = null, raf = 0;

        function isiTip(c){
          tip.style.setProperty("--elemen", getComputedStyle(aktif).getPropertyValue("--elemen"));
          tip.innerHTML = `
            <div class="tip-judul">${esc(c.nama)}${c.catatan?` <small>(${esc(c.catatan)})</small>`:""}</div>
            <div class="tip-tag">
              <b>${c.elemen}</b><span>Rank ${c.rank}</span><span>Arc ${esc(c.arc)}</span>${c.versi?`<span>Versi ${c.versi}</span>`:""}
            </div>
            <div class="tip-peran">${esc(c.peran)}</div>
            <p>${esc(c.desc)}</p>`;
        }

        function taruh(x, y){
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(()=>{
            const w = tip.offsetWidth, h = tip.offsetHeight, gap = 18;
            let px = x + gap, py = y + gap;
            if(px + w > innerWidth - 8)  px = x - w - gap;       // balik ke kiri kursor
            if(py + h > innerHeight - 8) py = y - h - gap;       // balik ke atas kursor
            tip.style.transform = `translate3d(${Math.max(8,px)}px, ${Math.max(8,py)}px, 0)`;
          });
        }

        function tampil(card, x, y){
          if(card !== aktif){
            aktif = card;
            isiTip(DATA[card.dataset.i]);
          }
          tip.classList.add("on");
          tip.setAttribute("aria-hidden","false");
          taruh(x, y);
        }
        function sembunyi(){
          aktif = null;
          tip.classList.remove("on");
          tip.setAttribute("aria-hidden","true");
        }

        const daftar = $("#daftar");
        daftar.addEventListener("pointermove", e=>{
          if(e.pointerType === "touch") return;
          const card = e.target.closest(".char");
          card ? tampil(card, e.clientX, e.clientY) : sembunyi();
        });
        daftar.addEventListener("pointerleave", sembunyi);
        window.addEventListener("scroll", sembunyi, {passive:true});

        /* Navigasi keyboard: tooltip muncul di samping kartu yang difokus */
        daftar.addEventListener("focusin", e=>{
          const card = e.target.closest(".char"); if(!card) return;
          const r = card.getBoundingClientRect();
          tampil(card, r.right - 40, r.top + 40);
        });
        daftar.addEventListener("focusout", sembunyi);

        render();
}

function initWuwa() {
        /* ==========================================================
           DATA RESONATOR
           Format: [nama tampil, elemen, senjata, bintang, file gambar (opsional)]
           Ubah / tambah baris di sini kalau ada data yang kurang pas.
           Gambar otomatis dicari di folder Wuwa/ (contoh: Wuwa/Xiangli Yao -> Wuwa/XiangliYao.jpg).
           ========================================================== */
        const RESONATOR = [
            ["Sanhua", "glacio", "sword", 4],
            ["Baizhi", "glacio", "rectifier", 4],
            ["Lingyang", "glacio", "gauntlets", 5],
            ["Zhezhi", "glacio", "rectifier", 5],
            ["Youhu", "glacio", "rectifier", 4],
            ["Carlotta", "glacio", "pistols", 5],
            ["Lucilla", "glacio", "rectifier", 5],
            ["Hiyuki", "glacio", "sword", 5],
            ["Suisui", "glacio", "rectifier", 5],
            ["Chixia", "fusion", "pistols", 4],
            ["Encore", "fusion", "rectifier", 5],
            ["Mortefi", "fusion", "pistols", 4],
            ["Changli", "fusion", "sword", 5],
            ["Brant", "fusion", "sword", 5],
            ["Lupa", "fusion", "broadblade", 5],
            ["Galbrena", "fusion", "pistols", 5],
            ["Mornye", "fusion", "broadblade", 5],
            ["Aemeath", "fusion", "sword", 5],
            ["Denia", "fusion", "rectifier", 5],
            ["Jingran", "fusion", "sword", 5],
            ["Calcharo", "electro", "broadblade", 5],
            ["Yinlin", "electro", "rectifier", 5],
            ["Yuanwu", "electro", "gauntlets", 4],
            ["Xiangli Yao", "electro", "gauntlets", 5],
            ["Lumi", "electro", "broadblade", 4],
            ["Augusta", "electro", "broadblade", 5],
            ["Buling", "electro", "rectifier", 4],
            ["Rebecca", "electro", "pistols", 5],
            ["Rover (Electro)", "electro", "sword", 5, "RoverElectro"],
            ["Rover (Electro)", "electro", "sword", 5, "RoverElectro2"],
            ["Hsin", "electro", "rectifier", 5],
            ["Suoming", "electro", "sword", 5],
            ["Yangyang", "aero", "sword", 4],
            ["Aalto", "aero", "pistols", 4],
            ["Jiyan", "aero", "broadblade", 5],
            ["Jianxin", "aero", "gauntlets", 5],
            ["Ciaccona", "aero", "pistols", 5],
            ["Rover (Aero)", "aero", "sword", 5, "RoverAero"],
            ["Cartethyia", "aero", "sword", 5],
            ["Iuno", "aero", "gauntlets", 5],
            ["Qiuyuan", "aero", "sword", 5],
            ["Sigrika", "aero", "gauntlets", 5],
            ["Qingxiao", "aero", "broadblade", 5],
            ["Verina", "spectro", "rectifier", 5],
            ["Rover (Spectro)", "spectro", "sword", 5, "RoverSpectro"],
            ["Jinhsi", "spectro", "broadblade", 5],
            ["Shorekeeper", "spectro", "rectifier", 5],
            ["Phoebe", "spectro", "rectifier", 5],
            ["Zani", "spectro", "gauntlets", 5],
            ["Lynae", "spectro", "pistols", 5],
            ["Luuk Herssen", "spectro", "gauntlets", 5],
            ["Lucy", "spectro", "pistols", 5],
            ["Lily", "spectro", "pistols", 5],
            ["Taoqi", "havoc", "broadblade", 4],
            ["Danjin", "havoc", "sword", 4],
            ["Camellya", "havoc", "sword", 5],
            ["Rover (Havoc)", "havoc", "sword", 5, "RoverHavoc"],
            ["Roccia", "havoc", "gauntlets", 5],
            ["Cantarella", "havoc", "rectifier", 5],
            ["Phrolova", "havoc", "rectifier", 5],
            ["Chisa", "havoc", "broadblade", 5],
            ["Yangyang: Xuanling", "havoc", "sword", 5]
        ];

        /* ==========================================================
           DESKRIPSI SINGKAT (muncul di samping kursor)
           Kunci = nama persis seperti di RESONATOR. Yang belum ada
           otomatis memakai teks cadangan dari elemen dan senjatanya.
           ========================================================== */
        const ROVER_DESK = "Protagonis Wuthering Waves, seorang Resonator yang bisa beralih ke beberapa elemen.";

        const DESKRIPSI = {
            "Baizhi": "Dokter dari Jinzhou yang menyembuhkan tim dengan kekuatan Glacio.",
            "Lingyang": "Penari singa dari Jinzhou yang bertarung dengan gauntlet Glacio.",
            "Zhezhi": "Seniman dari Jinzhou yang melukis serangannya dengan kekuatan Glacio.",
            "Hiyuki": "Anggota Special Response Force Lahai-Roi yang memadatkan es menjadi tiga bilah pedang dan menumpuk Glacio Chafe pada musuh.",
            "Suisui": "Direktur Zhaoming Commerce Guild yang menyembuhkan tim dan memberi buff dengan kipas lipatnya.",
            "Chixia": "Petugas patroli Jinzhou yang menembakkan dua pistol Fusion dengan lincah.",
            "Encore": "Gadis ceria yang bertarung bersama boneka Cosmos dan membakar musuh dengan Fusion.",
            "Changli": "Ahli strategi Jinzhou yang cerdik dan menyerang dengan api Fusion.",
            "Brant": "Kapten kapal dari Rinascita yang bertarung dengan pedang Fusion.",
            "Calcharo": "Mantan anggota Black Shores yang dijuluki Ghost, bertarung dengan pedang besar Electro.",
            "Yinlin": "Inspektur Jinzhou Patrol yang mengendalikan Marionette dengan kekuatan Electro.",
            "Xiangli Yao": "Panglima Jinzhou Patrol yang bertarung dengan gauntlet Electro.",
            "Rover (Electro)": ROVER_DESK,
            "Rover (Aero)": ROVER_DESK,
            "Rover (Spectro)": ROVER_DESK,
            "Rover (Havoc)": ROVER_DESK,
            "Hsin": "Sentinel Mengzhou yang dijuluki Moon Fox dan Sentinel pertama yang bisa dimainkan. Berganti antara bentuk Answering dan Illumining.",
            "Suoming": "Pendiri Ten Seals Covenant dari Mengzhou yang dikenal sebagai Seal Master. Menyerang sekaligus memperkuat tim lewat mekanik Unison.",
            "Jiyan": "Jenderal Midnight Rangers yang bertarung dengan tombak Aero.",
            "Verina": "Botanis yang menyembuhkan dan memperkuat tim dengan cahaya Spectro.",
            "Jinhsi": "Magistrat Jinzhou yang bertarung dengan senjata besar Spectro.",
            "Shorekeeper": "Penjaga Black Shores yang menyembuhkan dan memperkuat tim dengan Spectro.",
            "Lynae": "Murid Startorch Academy yang penuh energi. Dengan pistolnya ia mengubah cahaya menjadi warna apa pun untuk memperkuat rekan satu tim.",
            "Taoqi": "Pelindung tangguh yang menahan serangan dan melindungi tim dengan kekuatan Havoc.",
            "Danjin": "Pengguna pedang Havoc yang mengorbankan HP-nya sendiri untuk menambah damage.",
            "Chisa": "Murid Startorch Academy yang bertarung dengan gunting raksasa. Ia melihat kelemahan musuh sebagai benang dan mendukung tim Negative Status."
        };

        const NAMA_ELEMEN = {
            glacio: "Glacio", fusion: "Fusion", electro: "Electro",
            aero: "Aero", spectro: "Spectro", havoc: "Havoc"
        };

        const NAMA_SENJATA = {
            broadblade: "Broadblade", sword: "Sword", pistols: "Pistols",
            gauntlets: "Gauntlets", rectifier: "Rectifier"
        };

        const FRASA_SENJATA = {
            broadblade: "dengan pedang besar yang berat",
            sword: "dengan pedang yang lincah",
            pistols: "dengan sepasang pistol",
            gauntlets: "dengan sarung tangan tempur",
            rectifier: "dengan Rectifier yang memanipulasi energi"
        };

        /* Ikon SVG elemen */
        const IKON_ELEMEN = {
            glacio:  '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8L20.2 7.2"/></svg>',
            fusion:  '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>',
            electro: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" d="M12 3l9 16H3z"/><circle cx="12" cy="14" r="2.2" fill="currentColor"/></svg>',
            aero:    '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M3 9h11a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h8"/></svg>',
            spectro: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.4"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>',
            havoc:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>'
        };

        /* Ikon SVG senjata */
        const IKON_SENJATA = {
            broadblade: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 3l1.2 6.4-8.6 8.6-4.6-4.6z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M8.5 14.5L4 20"/></svg>',
            sword:      '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M20 4L10 14M7 11l6 6M9 15l-4 4"/></svg>',
            pistols:    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 8h15v4.5h-5.5L11.5 18H7.5l1-5.5H3z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M18 10h3"/></svg>',
            gauntlets:  '<svg viewBox="0 0 24 24"><rect x="6" y="10" width="12" height="9" rx="3" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M8.5 10V6.5M12 10V5M15.5 10V6.5"/></svg>',
            rectifier:  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/></svg>'
        };

        function deskripsiResonator(a) {
            return DESKRIPSI[a[0]] ||
                "Resonator bintang " + a[3] + " beratribut " + NAMA_ELEMEN[a[1]] + " yang bertarung " + FRASA_SENJATA[a[2]] + ".";
        }

        function esc(t) {
            return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        const roster = document.getElementById("roster");
        const kosong = document.getElementById("kosong");
        const jumlah = document.getElementById("jumlah");
        const fCari = document.getElementById("f-cari");
        const fRarity = document.getElementById("f-rarity");
        const fSenjata = document.getElementById("f-senjata");
        const wadahElemen = document.getElementById("f-elemen");

        let tampil = [];
        let elemenAktif = "all";

        /* ---------- Tombol filter elemen ---------- */
        wadahElemen.replaceChildren();   /* kosongkan dulu, supaya tombol tidak pernah dobel */
        Object.keys(NAMA_ELEMEN).forEach(e => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "eb " + e;
            b.dataset.e = e;
            b.title = NAMA_ELEMEN[e];
            b.setAttribute("aria-label", "Elemen " + NAMA_ELEMEN[e]);
            b.setAttribute("aria-pressed", "false");
            b.innerHTML = IKON_ELEMEN[e];
            wadahElemen.appendChild(b);
        });

        wadahElemen.addEventListener("click", ev => {
            const b = ev.target.closest(".eb");
            if (!b) return;
            elemenAktif = (elemenAktif === b.dataset.e) ? "all" : b.dataset.e;  /* klik lagi untuk mematikan */
            wadahElemen.querySelectorAll(".eb").forEach(x =>
                x.setAttribute("aria-pressed", String(x.dataset.e === elemenAktif)));
            tampilkan();
        });

        /* ---------- Kartu karakter ---------- */
        function buatKartu(a, i) {
            const [nama, elemen, senjata, bintang, berkas] = a;
            const file = berkas || nama.replace(/[^A-Za-z0-9]/g, "");
            const n = esc(nama);
            return `
            <article class="char ${elemen} s${bintang}" style="--n:${Math.min(i, 24)}" data-i="${i}" tabindex="0" aria-label="${n}, ${NAMA_ELEMEN[elemen]}, ${NAMA_SENJATA[senjata]}, bintang ${bintang}">
                <span class="lencana el">${IKON_ELEMEN[elemen]}</span>
                <span class="lencana sn">${IKON_SENJATA[senjata]}</span>
                <div class="foto" data-inisial="${esc(nama.charAt(0))}">
                    <img src="Wuwa/${file}.jpg" alt="${n}, Resonator ${NAMA_ELEMEN[elemen]} Wuthering Waves" loading="lazy" onerror="this.style.display='none'">
                </div>
                <h3 class="nama">${n}</h3>
                <div class="bintang" aria-hidden="true">${"★".repeat(bintang)}</div>
            </article>`;
        }

        function tampilkan() {
            const q = fCari.value.trim().toLowerCase();
            const r = fRarity.value, s = fSenjata.value;

            const hasil = RESONATOR.filter(a =>
                (elemenAktif === "all" || a[1] === elemenAktif) &&
                (r === "all" || String(a[3]) === r) &&
                (s === "all" || a[2] === s) &&
                (q === "" || a[0].toLowerCase().includes(q))
            );

            tampil = hasil;
            sembunyikanTip();
            roster.innerHTML = hasil.map(buatKartu).join("");
            kosong.hidden = hasil.length > 0;
            jumlah.textContent = "Menampilkan " + hasil.length + " dari " + RESONATOR.length + " karakter";
        }

        /* ---------- Tooltip deskripsi di samping kursor ---------- */
        const tip = document.createElement("div");
        tip.className = "tip";
        tip.setAttribute("role", "tooltip");
        document.body.appendChild(tip);

        function tampilkanTip(kartu) {
            const a = tampil[Number(kartu.dataset.i)];
            if (!a) return;
            tip.className = "tip tampil " + a[1];
            tip.innerHTML =
                "<h4>" + esc(a[0]) + "</h4>" +
                '<div class="meta"><span>' + NAMA_ELEMEN[a[1]] + "</span><span>" + NAMA_SENJATA[a[2]] +
                '</span><span class="bt">★ ' + a[3] + "</span></div>" +
                "<p>" + esc(deskripsiResonator(a)) + "</p>";
        }

        function geserTip(x, y) {
            const g = 18, w = tip.offsetWidth, h = tip.offsetHeight;
            let l = x + g, t = y + g;
            if (l + w > window.innerWidth - 8) l = x - g - w;   /* balik ke kiri kursor kalau mentok */
            if (t + h > window.innerHeight - 8) t = y - g - h;  /* balik ke atas kursor kalau mentok */
            tip.style.left = Math.max(8, l) + "px";
            tip.style.top = Math.max(8, t) + "px";
        }

        function sembunyikanTip() {
            tip.classList.remove("tampil");
        }

        roster.addEventListener("pointerover", e => {
            const k = e.target.closest(".char");
            if (!k) return;
            tampilkanTip(k);
            geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointermove", e => {
            if (e.target.closest(".char") && tip.classList.contains("tampil")) geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointerout", e => {
            if (e.pointerType === "touch") return;  /* di layar sentuh, tooltip hilang saat ketuk di luar kartu */
            const k = e.target.closest(".char");
            if (k && !k.contains(e.relatedTarget)) sembunyikanTip();
        });

        /* Dukungan keyboard (Tab) */
        roster.addEventListener("focusin", e => {
            const k = e.target.closest(".char");
            if (!k || !k.matches(":focus-visible")) return;
            tampilkanTip(k);
            const r = k.getBoundingClientRect();
            geserTip(r.right - 24, r.top + 24);
        });
        roster.addEventListener("focusout", sembunyikanTip);

        document.addEventListener("pointerdown", e => {
            if (!e.target.closest(".char")) sembunyikanTip();
        });
        window.addEventListener("scroll", sembunyikanTip, { passive: true });

        [fRarity, fSenjata].forEach(el => el.addEventListener("change", tampilkan));
        fCari.addEventListener("input", tampilkan);
        tampilkan();
}

function initZZZ() {
        /* ==========================================================
           DATA AGEN
           Format: [nama tampil, element, specialty, rarity, file gambar (opsional), baru?]
           Ubah / tambah baris di sini kalau ada data yang kurang pas.
           Gambar otomatis dicari di folder ZZZ/ (contoh: ZZZ/ZhuYuan.jpg).
           ========================================================== */
        const AGEN = [
            ["Sunbringer", "auric", "Attack", "S", null, true],
            ["Ellen", "ice", "Attack", "S", "Ellen"],
            ["Alice", "physical", "Anomaly", "S"],
            ["Anby Soldier 0", "electric", "Stun", "S"],
            ["Aria", "ether", "Support", "S"],
            ["Astra Yao", "ether", "Support", "S", "AstraYao"],
            ["Banyue", "fire", "Attack", "S"],
            ["Billy - Starlight Knight", "physical", "Attack", "S"],
            ["Burnice", "fire", "Anomaly", "S"],
            ["Caesar", "physical", "Defense", "S"],
            ["Cissia", "electric", "Support", "S"],
            ["Claret", "electric", "Attack", "S"],
            ["Dialyn", "physical", "Stun", "S"],
            ["Evelyn", "fire", "Attack", "S"],
            ["Grace", "electric", "Anomaly", "S"],
            ["Harumasa", "electric", "Attack", "S"],
            ["Hugo", "ice", "Attack", "S"],
            ["Jane Doe", "physical", "Anomaly", "S", "JaneDoe"],
            ["Ju Fufu", "fire", "Stun", "S"],
            ["Koleda", "fire", "Stun", "S"],
            ["Lighter", "fire", "Stun", "S"],
            ["Lucia", "ether", "Support", "S"],
            ["Lycaon", "ice", "Stun", "S"],
            ["Nangong Yu", "ether", "Defense", "S"],
            ["Nekomata", "physical", "Attack", "S"],
            ["Phoenix", "fire", "Stun", "S"],
            ["Remielle", "lumiflux", "Anomaly", "S", "Remielle"],
            ["Rina", "electric", "Support", "S"],
            ["Soldier 11", "fire", "Attack", "S"],
            ["Miyabi", "ice", "Anomaly", "S"],
            ["Norma", "fire", "Support", "S"],
            ["Orphie & Magus", "fire", "Attack", "S"],
            ["Promeia", "ice", "Support", "S"],
            ["Pyrois", "ether", "Rupture", "S"],
            ["Qingyi", "electric", "Stun", "S"],
            ["Roxy", "auric", "Support", "S"],
            ["Seed", "electric", "Attack", "S"],
            ["Severian", "auric", "Defense", "S"],
            ["Sigrid", "ice", "Defense", "S"],
            ["Sunna", "physical", "Support", "S"],
            ["Trigger", "electric", "Stun", "S"],
            ["Vivian", "ether", "Anomaly", "S", "Vivian"],
            ["Yanagi", "electric", "Anomaly", "S"],
            ["Zhu Yuan", "ether", "Attack", "S"],
            ["Velina", "auric", "Support", "S"],
            ["Ye Shunguang", "physical", "Attack", "S", "YeShunguang"],
            ["Yidhari", "ice", "Rupture", "S"],
            ["Yixuan", "auric", "Rupture", "S", "Yixuan"],
            ["Yuzuha", "physical", "Support", "S"],
            ["Zhao", "ice", "Defense", "S"],
            ["Anby", "electric", "Stun", "A"],
            ["Anton", "electric", "Attack", "A"],
            ["Ben", "fire", "Defense", "A"],
            ["Billy", "physical", "Attack", "A"],
            ["Corin", "physical", "Attack", "A"],
            ["Lucy", "fire", "Support", "A"],
            ["Nicole", "ether", "Support", "A"],
            ["Piper", "physical", "Anomaly", "A"],
            ["Soukaku", "ice", "Support", "A"],
            ["Manato", "fire", "Attack", "A"],
            ["Pan Yinhu", "physical", "Defense", "A"],
            ["Pulchra", "physical", "Stun", "A"],
            ["Seth", "electric", "Defense", "A"]
        ];

        const NAMA_ELEMEN = {
            physical: "Physical", fire: "Fire", ice: "Ice", electric: "Electric",
            ether: "Ether", auric: "Auric Ink", lumiflux: "Lumiflux"
        };

        /* Ikon SVG kecil untuk tiap element */
        const IKON_ELEMEN = {
            fire:     '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z"/></svg>',
            ice:      '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8L20.2 7.2"/></svg>',
            electric: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 2L5 14h6l-1 8 8.5-12h-6z"/></svg>',
            ether:    '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>',
            physical: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.5L12 17l-5.9 3.1 1.1-6.5L2.5 9 9 8z"/></svg>',
            auric:    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/></svg>',
            lumiflux: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2l9 10-9 10-9-10z"/></svg>'
        };

        /* Simbol specialty */
        const IKON_SPESIALIS = {
            Attack: "⚔", Stun: "◎", Anomaly: "❖", Support: "✚", Defense: "◈", Rupture: "✸"
        };

        /* ==========================================================
           DESKRIPSI SINGKAT (muncul di samping kursor)
           Tulis / ubah deskripsi di sini, kuncinya sama dengan nama di AGEN.
           Agen yang belum punya deskripsi otomatis memakai teks cadangan
           berdasarkan element dan specialty-nya.
           ========================================================== */
        const DESKRIPSI = {
            "Ellen": "Thiren hiu yang bersekolah sambil bekerja paruh waktu di Victoria Housekeeping. Menyerang cepat dengan gunting raksasa dan mengelola Flash Freeze Charge.",
            "Astra Yao": "Penyanyi dan idola paling terkenal di New Eridu. Memperkuat tim, mengendalikan musuh, dan memulihkan HP.",
            "Jane Doe": "Thiren ahli perilaku kriminal yang pandai menyamar. Bertarung dengan sepasang pisau dan menumpuk Anomaly dengan cepat.",
            "Vivian": "Murid pencuri ulung dari Mockingbird dan penggemar nomor satu Lord Phaethon. Bertarung anggun dengan payung.",
            "Vivian Banshee": "Murid pencuri ulung dari Mockingbird dan penggemar nomor satu Lord Phaethon. Bertarung anggun dengan payung.",
            "Remielle": "Void Hunter generasi pertama dan Agen pertama dengan atribut Lumiflux. Debut di Versi 3.1.",
            "Yixuan": "Agen Yunkui Summit dengan spesialisasi Rupture. Memakai Auric Ink dan bertarung sebagai DPS jarak jauh yang mengandalkan Sheer Force.",
            "Burnice": "Burnice White dari Section 6. Membakar musuh dengan senjata api menyala dan menumpuk Anomaly Fire.",
            "Caesar": "Caesar King dari Belobog Heavy Industries. Pelindung tangguh yang menahan serangan dengan perisai besar.",
            "Grace": "Grace Howard dari Belobog Heavy Industries. Menembakkan granat listrik untuk menumpuk Anomaly Electric.",
            "Harumasa": "Asaba Harumasa, pemanah jitu yang menghabisi musuh dari jarak jauh dengan busur Electric.",
            "Koleda": "Koleda Belobog dari Belobog Heavy Industries. Mengguncang keseimbangan musuh dengan serangan Fire yang berat.",
            "Lighter": "Lighter dari Sons of Calydon. Pembuka Stun Fire yang bertarung dengan gaya jalanan.",
            "Lycaon": "Von Lycaon dari Victoria Housekeeping. Thiren serigala yang tenang dan ahli memecah pertahanan musuh dengan Ice.",
            "Nekomata": "Thiren kucing dari Cunning Hares. Penyerang Physical yang gesit dengan pedang.",
            "Phoenix": "Phoenix dari Sons of Calydon. Memecah pertahanan musuh dengan serangan Fire yang brutal.",
            "Rina": "Alexandrina Sebastiane dari Victoria Housekeeping. Pelayan anggun yang mendukung tim dengan kekuatan Electric.",
            "Soldier 11": "Agen Section 6 dengan senjata api Fire. Menyerang cepat dan agresif dari jarak dekat.",
            "Miyabi": "Hoshimi Miyabi, pemimpin Section 6. Bertarung dengan katana Ice yang tajam dan menumpuk Anomaly.",
            "Qingyi": "Agen New Eridu Public Security. Melumpuhkan musuh dengan serangan Electric yang cepat.",
            "Yanagi": "Tsukishiro Yanagi dari Section 6. Pengguna katana Electric yang menumpuk Anomaly dengan presisi.",
            "Zhu Yuan": "Agen Public Security dengan shotgun Ether. Menyerang kuat dan efektif dari jarak menengah.",
            "Anby": "Anby Demara dari Cunning Hares. Penyerang katana Electric yang lincah dan ahli membuat musuh Stun.",
            "Anton": "Anton Ivanov dari Belobog Heavy Industries. Penyerang Electric yang kuat dengan senjata berat.",
            "Ben": "Ben Bigger dari Belobog Heavy Industries. Beruang bertubuh besar yang menahan serangan sebagai pelindung Fire.",
            "Billy": "Billy Kid dari Cunning Hares. Penembak lincah dengan dua pistol Physical.",
            "Corin": "Corin Wickes dari Victoria Housekeeping. Pelayan yang menebas musuh dengan gergaji mesin.",
            "Lucy": "Lucy Montefio dari Sons of Calydon. Mendukung tim dengan semangat dan atribut Fire.",
            "Nicole": "Nicole Demara dari Cunning Hares. Mengumpulkan musuh dan memperkuat tim dengan Ether.",
            "Soukaku": "Agen Section 6 yang mendukung tim dengan kekuatan Ice dan bantuan serangan.",
            "Pan Yinhu": "Thiren panda yang tangguh. Menahan serangan sebagai pelindung Physical.",
            "Pulchra": "Pulchra Fellini dari Sons of Calydon. Melumpuhkan musuh dengan serangan Physical yang berat."
        };

        const PERAN = {
            Attack: "yang fokus menghasilkan damage utama bagi tim",
            Stun: "yang ahli memecah pertahanan musuh dan membuka kondisi Stun",
            Anomaly: "yang menumpuk Anomaly Buildup untuk melumpuhkan musuh",
            Support: "yang mendukung dan memperkuat anggota tim",
            Defense: "yang menahan serangan dan melindungi tim",
            Rupture: "yang mengandalkan Sheer Force untuk damage besar"
        };

        function deskripsiAgen(a) {
            return DESKRIPSI[a[0]] ||
                "Agen " + a[3] + "-Rank beratribut " + NAMA_ELEMEN[a[1]] + " " + PERAN[a[2]] + ".";
        }

        let tampil = [];

        const roster = document.getElementById("roster");
        const kosong = document.getElementById("kosong");
        const jumlah = document.getElementById("jumlah");
        const fRarity = document.getElementById("f-rarity");
        const fElemen = document.getElementById("f-element");
        const fSpes = document.getElementById("f-specialty");
        const fCari = document.getElementById("f-cari");

        function esc(t) {
            return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        function buatKartu(a, i) {
            const [nama, elemen, spes, rarity, berkas, baru] = a;
            const file = berkas || nama.replace(/[^A-Za-z0-9]/g, "");
            const n = esc(nama);
            return `
            <article class="char ${elemen}" style="--n:${Math.min(i, 24)}" data-i="${i}" tabindex="0" aria-label="${n}, ${NAMA_ELEMEN[elemen]}, ${spes}">
                <div class="ikon">
                    <div class="foto" data-inisial="${esc(nama.charAt(0))}">
                        <img src="ZZZ/${file}.jpg" alt="${n}, Agen ${NAMA_ELEMEN[elemen]} Zenless Zone Zero" loading="lazy" onerror="this.style.display='none'">
                    </div>
                    <span class="lencana sp">${IKON_SPESIALIS[spes]}</span>
                    <span class="lencana el">${IKON_ELEMEN[elemen]}</span>
                </div>
                <h3 class="nama">${n}</h3>
                ${baru ? '<span class="baru">NEW</span>' : ""}
            </article>`;
        }

        function tampilkan() {
            const r = fRarity.value, e = fElemen.value, s = fSpes.value;
            const q = fCari.value.trim().toLowerCase();

            const hasil = AGEN.filter(a =>
                (r === "all" || a[3] === r) &&
                (e === "all" || a[1] === e) &&
                (s === "all" || a[2] === s) &&
                (q === "" || a[0].toLowerCase().includes(q))
            );

            tampil = hasil;
            sembunyikanTip();
            roster.innerHTML = hasil.map(buatKartu).join("");
            kosong.hidden = hasil.length > 0;
            jumlah.textContent = "Menampilkan " + hasil.length + " dari " + AGEN.length + " Agent";
        }

        /* ---------- Tooltip deskripsi di samping kursor ---------- */
        const tip = document.createElement("div");
        tip.className = "tip";
        tip.setAttribute("role", "tooltip");
        document.body.appendChild(tip);

        function tampilkanTip(kartu) {
            const a = tampil[Number(kartu.dataset.i)];
            if (!a) return;
            tip.className = "tip tampil " + a[1];
            tip.innerHTML =
                "<h4>" + esc(a[0]) + "</h4>" +
                '<div class="meta"><span>' + NAMA_ELEMEN[a[1]] + "</span><span>" + a[2] + "</span><span>Rank " + a[3] + "</span></div>" +
                "<p>" + esc(deskripsiAgen(a)) + "</p>";
        }

        function geserTip(x, y) {
            const g = 18, w = tip.offsetWidth, h = tip.offsetHeight;
            let l = x + g, t = y + g;
            if (l + w > window.innerWidth - 8) l = x - g - w;   /* balik ke kiri kursor kalau mentok */
            if (t + h > window.innerHeight - 8) t = y - g - h;  /* balik ke atas kursor kalau mentok */
            tip.style.left = Math.max(8, l) + "px";
            tip.style.top = Math.max(8, t) + "px";
        }

        function sembunyikanTip() {
            tip.classList.remove("tampil");
        }

        roster.addEventListener("pointerover", e => {
            const k = e.target.closest(".char");
            if (!k) return;
            tampilkanTip(k);
            geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointermove", e => {
            if (e.target.closest(".char") && tip.classList.contains("tampil")) geserTip(e.clientX, e.clientY);
        });

        roster.addEventListener("pointerout", e => {
            if (e.pointerType === "touch") return;  /* di layar sentuh, tooltip hilang saat ketuk di luar kartu */
            const k = e.target.closest(".char");
            if (k && !k.contains(e.relatedTarget)) sembunyikanTip();
        });

        /* Dukungan keyboard (Tab) */
        roster.addEventListener("focusin", e => {
            const k = e.target.closest(".char");
            if (!k || !k.matches(":focus-visible")) return;
            tampilkanTip(k);
            const r = k.getBoundingClientRect();
            geserTip(r.right - 24, r.top + 24);
        });
        roster.addEventListener("focusout", sembunyikanTip);

        document.addEventListener("pointerdown", e => {
            if (!e.target.closest(".char")) sembunyikanTip();
        });
        window.addEventListener("scroll", sembunyikanTip, { passive: true });

        [fRarity, fElemen, fSpes].forEach(el => el.addEventListener("change", tampilkan));
        fCari.addEventListener("input", tampilkan);
        tampilkan();
}

/* ==========================================================
   PENGATUR: jalankan bagian yang sesuai dengan halaman
   ========================================================== */
const HALAMAN = {
    index:   initIndex,
    saran:   initSaran,
    genshin: initGenshin,
    hsr:     initHSR,
    nte:     initNTE,
    wuwa:    initWuwa,
    zzz:     initZZZ
};

function mulai() {
    initUmum();
    const jalankan = HALAMAN[document.body.dataset.page];
    if (jalankan) jalankan();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
} else {
    mulai();
}
