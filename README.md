<p align="center">
  <img src="web/public/mysakuu.svg" width="64" height="64" alt="Logo dompet MySakuu">
</p>

<h1 align="center">MySakuu</h1>

<p align="center">
  Aplikasi keuangan pribadi untuk mencatat transaksi harian, memantau anggaran, dan membandingkan arus kas setiap bulan.
</p>

<p align="center">
  <a href="#fitur">Fitur</a> ·
  <a href="#galeri">Galeri</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#coba-demo">Coba demo</a> ·
  <a href="#instalasi">Instalasi</a>
</p>

![Dashboard MySakuu dengan saldo bulanan, grafik arus kas, rincian pengeluaran, dan transaksi terbaru](docs/screenshots/dashboard.png)

Pada contoh bulan Desember di atas, pemasukan Rp12.500.000 dikurangi pengeluaran Rp4.750.000 menghasilkan **saldo bulanan Rp7.750.000**. Kategori Makanan menyumbang 35% dari pengeluaran. Buka halaman Transaksi untuk melihat pembelian yang membentuk angka tersebut.

## Fitur

| Halaman | Yang bisa dilakukan |
| --- | --- |
| Dashboard | Pilih bulan, lihat lima transaksi terbaru, dan bandingkan pemasukan serta pengeluaran selama 3, 6, atau 12 bulan. |
| Transaksi | Tambah, edit, atau hapus transaksi. Cari catatan, filter berdasarkan tanggal, tipe, dan kategori, lalu unduh seluruh hasil filter sebagai CSV. |
| Kategori | Buat kategori dengan ikon pilihan sendiri. Pindahkan transaksi terkait sebelum menghapus kategori. |
| Anggaran | Tetapkan batas bulanan per kategori dan lihat peringatan saat pengeluaran melampauinya. Kosongkan batas untuk kategori tanpa anggaran. |
| Laporan | Bandingkan pemasukan, pengeluaran, dan saldo tiap bulan dalam ringkasan 12 bulan. |
| Akun | Daftar, masuk, dan keluar. Setiap akun memiliki kategori, transaksi, dan anggaran sendiri. |

## Galeri

### Riwayat transaksi

Filter berikut menampilkan pengeluaran kategori Makanan selama November dan Desember. Ekspor CSV mengikuti filter yang aktif, termasuk hasil di halaman lain.

![Riwayat pengeluaran kategori Makanan dengan filter tanggal dan tombol Ekspor CSV](docs/screenshots/transaksi.png)

### Tampilan ponsel

| Dashboard | Tambah transaksi | Anggaran bulanan |
| :---: | :---: | :---: |
| ![Dashboard dengan grafik arus kas enam bulan](docs/screenshots/mobile-dashboard.png) | ![Formulir pengeluaran makan siang sebesar Rp45.000](docs/screenshots/mobile-form.png) | ![Pemakaian anggaran untuk makanan, transportasi, dan belanja](docs/screenshots/mobile-anggaran.png) |

Seluruh tangkapan layar menggunakan data demo. Antarmuka memakai palet warna pasir dan cokelat, tipografi Inter, serta navigasi bawah di ponsel. Animasi mengikuti preferensi pengurangan gerakan pada perangkat.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 19, JavaScript, Vite 7 |
| Antarmuka | Tailwind CSS 4, Lucide React, Inter, grafik SVG dan CSS |
| Backend | Java 17, Spring Boot 3.4.5, Spring Web, Bean Validation |
| Penyimpanan | MySQL 8, Spring JDBC (`JdbcTemplate`), H2 untuk profil lokal |
| Autentikasi | JWT melalui JJWT 0.12.6, BCrypt melalui Spring Security Crypto |
| Build dan pengujian | Maven, npm, Node.js, Playwright, Chrome |

### Cara kerja aplikasi

- React berkomunikasi dengan Spring Boot melalui REST API di `/api`. Server menentukan pemilik data berdasarkan JWT yang disimpan dalam cookie `HttpOnly` dengan `SameSite=Strict`.
- Backend memvalidasi nominal positif, tanggal yang tidak melewati hari ini, dan kepemilikan kategori. [Skema database](src/main/resources/schema.sql) menghubungkan transaksi dengan kategori melalui pasangan ID pemilik dan ID kategori.
- [Backend](src/main/java/id/mysakuu/MySakuu.java) menghitung total per bulan dan tipe menggunakan SQL `SUM` dan `GROUP BY`. Browser menangani filter, pembagian halaman per 10 transaksi, dan ekspor CSV.

## Coba demo

Untuk menjelajahi aplikasi tanpa menjalankan backend, gunakan Node.js 22.12+ dan npm. Jalankan perintah berikut dari direktori utama proyek.

```sh
cd web
npm ci
npm run dev -- --host 127.0.0.1
```

Buka [MySakuu di browser](http://127.0.0.1:5173). Coba tambahkan transaksi, ubah batas anggaran, lalu lihat perubahan pada dashboard.

> Data demo tersimpan di `localStorage` browser dan terpisah dari akun pribadi. Untuk mendaftar dan menyimpan data ke MySQL, jalankan backend sesuai panduan berikut.

## Instalasi

Versi lengkap memerlukan **JDK 17+**, **Maven 3.9+**, dan **MySQL 8** selain perangkat frontend di atas. Jalankan perintah dari direktori utama proyek di terminal baru.

### 1. Siapkan MySQL

Masuk ke MySQL dengan akun administrator. Ganti nilai sandi contoh sebelum menjalankan SQL berikut.

```sql
CREATE DATABASE mysakuu CHARACTER SET utf8mb4;
CREATE USER 'mysakuu'@'localhost' IDENTIFIED BY 'GANTI_DENGAN_SANDI_UNIK';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, REFERENCES
ON mysakuu.* TO 'mysakuu'@'localhost';
```

Spring Boot membuat tabel dari `schema.sql` saat pertama kali dijalankan.

### 2. Atur konfigurasi lokal

Buat folder `.local` di direktori utama proyek dan simpan konfigurasi berikut sebagai `.local/application.properties`. Sesuaikan sandi dengan akun MySQL tadi.

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/mysakuu
spring.datasource.username=mysakuu
spring.datasource.password=GANTI_DENGAN_SANDI_UNIK
app.secret=GANTI_DENGAN_KUNCI_ACAK
app.secure=false
server.address=127.0.0.1
```

Untuk menghasilkan nilai `app.secret`, jalankan perintah berikut dan salin hasilnya ke file konfigurasi.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

> Folder `.local/` sudah tercantum dalam [.gitignore](.gitignore). Simpan sandi dan kunci JWT di luar Git. Pengaturan `app.secure=false` hanya untuk HTTP lokal. Gunakan HTTPS dan cookie Secure saat menjalankan aplikasi di server publik.

### 3. Jalankan backend

```sh
mvn spring-boot:run
```

Biarkan Vite berjalan seperti pada bagian [Coba demo](#coba-demo). Vite meneruskan permintaan `/api` ke Spring Boot di port `8097`. Di [halaman aplikasi](http://127.0.0.1:5173), pilih **Akun demo → Daftar**, buat kategori pertama, lalu catat transaksi.

<details>
<summary><strong>Menjalankan frontend dan backend dalam satu JAR</strong></summary>

Hentikan backend pengembangan agar port 8097 tersedia. Jalankan dari direktori utama proyek.

```sh
cd web
npm ci
npm run build
cd ..
mvn clean package
java -jar target/mysakuu-1.0.0.jar
```

Maven menyertakan hasil build `web/dist` ke dalam JAR. Buka [http://127.0.0.1:8097](http://127.0.0.1:8097) tanpa menjalankan Vite.

</details>

<details>
<summary><strong>Pengujian API dan antarmuka</strong></summary>

Skrip pengujian membuat akun contoh. Gunakan database uji terpisah atau jalankan backend dengan profil H2 berikut. Pastikan port 8097 tersedia dan log menunjukkan koneksi ke H2.

```sh
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

Di terminal lain, jalankan [pengujian API](test-api.mjs) untuk memeriksa autentikasi, isolasi data antar akun, validasi transaksi, dan agregasi laporan.

```sh
node test-api.mjs
```

Untuk [pengujian antarmuka](web/check.mjs), pastikan Chrome terpasang dan Vite aktif di port 5173.

```sh
cd web
node check.mjs
```

</details>
