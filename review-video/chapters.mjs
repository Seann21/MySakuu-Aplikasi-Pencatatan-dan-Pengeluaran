import fs from "node:fs";
const timeline = [
  [
    0,
    "MySakuu",
    "Keuangan pribadi",
    "Lacak pemasukan, pengeluaran, dan sisa anggaran.",
    "My Sakuu adalah aplikasi keuangan pribadi. Kita bisa melacak uang yang masuk dan keluar, sampai ke satu transaksi.",
  ],
  [
    8,
    "Buat akun",
    "Pendaftaran",
    "Buka Akun demo, lalu pilih Daftar.",
    "Dari menu Akun Demo, pilih Daftar. Saya isi nama Rani Putri, alamat email, lalu kata sandi minimal delapan karakter. Klik Daftar.",
  ],
  [
    19,
    "Masuk kembali",
    "Akun pribadi",
    "Gunakan email dan kata sandi yang sama.",
    "Kita langsung masuk ke dasbor pribadi. Untuk menguji login, saya keluar dulu, lalu masuk lagi dengan email dan kata sandi yang sama.",
  ],
  [
    29,
    "Buat kategori",
    "Kategori pengeluaran",
    "Tentukan nama, ikon, dan batas bulanan.",
    "Sekarang buka Kategori, lalu klik Tambah Kategori. Saya beri nama Makan, pilih ikon alat makan, dan tetapkan batas lima puluh ribu rupiah. Setelah disimpan, batas ini berlaku setiap bulan.",
  ],
  [
    43,
    "Tambah Gaji",
    "Kategori pemasukan",
    "Kosongkan anggaran untuk kategori tanpa batas.",
    "Untuk pemasukan, saya buat kategori Gaji dengan ikon tas kerja. Kolom anggarannya saya kosongkan.",
  ],
  [
    50,
    "Catat pemasukan",
    "Transaksi pertama",
    "Pilih Pemasukan, lalu masukkan nominal gaji.",
    "Kembali ke dasbor, klik Tambah Transaksi, lalu pilih Pemasukan. Saya masukkan lima juta rupiah dan pilih kategori Gaji.",
  ],
  [
    58,
    "Simpan transaksi",
    "Tanggal dan catatan",
    "Periksa tanggal sebelum menyimpan.",
    "Saya pakai tanggal hari ini, tulis catatan singkat, lalu simpan. Saldo bulan ini menjadi lima juta rupiah.",
  ],
  [
    65,
    "Catat pengeluaran",
    "Makan siang",
    "Masukkan Rp55.000 ke kategori Makan.",
    "Sekarang kita coba pengeluaran. Saya masukkan lima puluh lima ribu rupiah, pilih kategori Makan, lalu tulis makan siang.",
  ],
  [
    74,
    "Periksa batas",
    "Anggaran bulanan",
    "Rp55.000 tercatat dari batas Rp50.000.",
    "Setelah disimpan, dasbor menampilkan peringatan. Biaya makan sudah melewati batas bulanan.",
  ],
  [
    80,
    "Buka notifikasi",
    "Selisih anggaran",
    "Klik peringatan untuk membuka halaman Anggaran.",
    "Klik ikon lonceng. Di sini terlihat selisihnya, lima ribu rupiah. Klik pesan itu untuk membuka halaman Anggaran. Peringatan di atas menunjukkan kategori yang melewati batas.",
  ],
  [
    90,
    "Koreksi nominal",
    "Edit transaksi",
    "Ubah Rp55.000 menjadi Rp45.000.",
    "Setelah saya cek struk, ternyata harganya empat puluh lima ribu rupiah. Di halaman Transaksi, klik ikon pensil, koreksi nominalnya, lalu simpan.",
  ],
  [
    100,
    "Cek hasil koreksi",
    "Saldo dan anggaran",
    "Sisa anggaran makan sekarang Rp5.000.",
    "Saldo berubah jadi empat juta sembilan ratus lima puluh lima ribu rupiah. Anggaran makan masih tersisa lima ribu.",
  ],
  [
    108,
    "Saring riwayat",
    "Filter transaksi",
    "Pilih Pengeluaran dan kategori Makan.",
    "Kalau ingin meninjau biaya makan saja, buka Transaksi. Pilih tipe Pengeluaran dan kategori Makan.",
  ],
  [
    115,
    "Unduh CSV",
    "Ekspor data",
    "File hanya memuat transaksi yang lolos filter.",
    "Klik Ekspor C S V. Hasilnya hanya memuat transaksi makan siang.",
  ],
  [
    120,
    "Lihat tren",
    "Data contoh",
    "Keluar dari akun pribadi dan pilih Coba akun demo.",
    "Untuk melihat tren beberapa bulan, saya keluar dan beralih ke akun demo.",
  ],
  [
    125,
    "Baca grafik",
    "Arus kas dan kategori",
    "Arahkan kursor ke batang dan nama kategori.",
    "Arahkan kursor ke batang untuk melihat pemasukan dan pengeluaran. Di grafik donat, pilih kategori untuk membaca nominalnya.",
  ],
  [
    133,
    "Bandingkan bulan",
    "Laporan",
    "Ubah rentang grafik menjadi 12 bulan.",
    "Di halaman Laporan, saya ubah rentangnya jadi dua belas bulan. Arahkan kursor untuk membandingkan arus kas, atau gulir ke bawah untuk membaca saldo setiap bulan.",
  ],
  [
    145,
    "MySakuu",
    "Penutup",
    "Catat hari ini, tinjau setiap bulan.",
    "Itulah My Sakuu. Dari satu catatan makan siang, kita bisa melihat langsung dampaknya pada saldo dan anggaran.",
  ],
];
const end = 153;
const stamp = (s) =>
  String(Math.floor(s / 60)).padStart(2, "0") +
  ":" +
  String(s % 60).padStart(2, "0");
const cues = timeline.map(([start, title, topic, hint, voice], i) => ({
  start,
  end: timeline[i + 1]?.[0] ?? end,
  title,
  topic,
  hint,
  voice,
}));
fs.writeFileSync("src/cues.json", JSON.stringify(cues, null, 2));
fs.writeFileSync(
  "Naskah-ElevenLabs.txt",
  cues.map((c) => c.voice).join("\n\n") + "\n",
);
fs.writeFileSync(
  "Panduan-VO.md",
  "# MySakuu · Panduan rekaman suara\n\nDurasi 02:33 · Bahasa Indonesia · Gaya percakapan, hangat dan jelas. Baca nama produk “Mai Sa-ku”. Target tempo sekitar 135 kata per menit. Gunakan Naskah-ElevenLabs.txt untuk salinan tanpa penanda waktu. Setiap paragraf sesuai dengan satu adegan. Untuk sinkronisasi presisi, buat audio per paragraf dan tempatkan pada waktu mulai berikut. Durasi aktual bergantung pada suara dan kecepatan yang dipilih.\n\n" +
    cues
      .map(
        (c) =>
          "## " +
          stamp(c.start) +
          " – " +
          stamp(c.end) +
          " · " +
          c.title +
          "\n\n" +
          c.voice +
          "\n\n*Visual — " +
          c.hint +
          "*",
      )
      .join("\n\n"),
);

await import("./subtitle.mjs");

