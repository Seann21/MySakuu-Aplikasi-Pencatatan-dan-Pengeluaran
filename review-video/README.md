# MySakuu · Video ulasan

## Versi dengan narasi

Komposisi `MySakuu-VO` berdurasi 02:25,5 pada 1920 × 1080 dan 30 fps. Rekaman asli dimulai setelah 0,4 detik. Penyesuaian tempo gambar mengikuti penanda di `src/sync.ts`. Audio sumber `public/voice-over-mysaku.mp3` disimpan lokal dan diabaikan Git.

- `out/MySakuu-Final.mp4` menyertakan suara, bab dan subtitle Indonesia yang dapat dipilih pada pemutar yang mendukungnya.
- `out/MySakuu-VO.srt` adalah subtitle untuk versi bersuara. Waktunya berbeda dari naskah awal.

Jalankan dari folder review-video dengan dependensi terpasang. Langkah kedua memerlukan FFmpeg dengan dukungan mov_text di PATH atau variabel FFMPEG yang berisi lokasi executable.

```sh
npx remotion render MySakuu-VO out/MySakuu-VO.mp4 --concurrency=4 --jpeg-quality=93 --crf=16 --x264-preset=veryfast --audio-bitrate=192k
node finalize.mjs
```

## Versi awal tanpa suara

Komposisi MySakuu berdurasi 02:33. Petunjuk berikut berlaku untuk versi awal.

## Berkas utama

- `out/MySakuu.mp4` — video final.
- `Naskah-ElevenLabs.txt` — salin per paragraf ke ElevenLabs.
- `Panduan-VO.md` — waktu masuk setiap paragraf dan aksi di layar.
- `MySakuu.srt` — taksiran waktu teks berdasarkan durasi tiap adegan. Sesuaikan dengan hasil suara akhir.

## Menambahkan suara

1. Buka video di editor dan letakkan awal klip pada 00:00.
2. Gunakan satu suara bahasa Indonesia dengan gaya tenang. Uji pengucapan MySakuu pada paragraf pertama.
3. Buat suara per paragraf agar mudah menyesuaikan jeda. Sejajarkan awal setiap klip dengan penanda waktu di Panduan-VO.md.
4. Jika sebuah klip melewati batas adegan, sesuaikan tempo paragraf tersebut atau pendekkan jedanya. Dengarkan kembali terutama saat nominal dikoreksi.
5. Impor SRT bila perlu, sesuaikan waktunya dengan audio, dan posisikan teks di atas bilah petunjuk. Ekspor pada 1080p dan 30 fps.

## Menyunting video

Jalankan dari direktori review-video dengan Node 22 dan npm.

```sh
npm ci
npm run dev
```

Pilih komposisi MySakuu. Ubah narasi dan petunjuk di `chapters.mjs`, lalu jalankan `node chapters.mjs` untuk membuat ulang berkas teks, SRT dan data adegan. Pergerakan kamera dan kursor berasal dari data waktu di `src/Film.tsx` dan `src/take.json`. Sesuaikan lewat kode untuk mengubah lintasan. Aset di `public/take` sudah tersedia untuk render ulang.

```sh
npx remotion render MySakuu out/MySakuu.mp4 --concurrency=4 --jpeg-quality=93 --crf=16 --x264-preset=veryfast
```

## Asal rekaman

Playwright menjalankan aksi pada aplikasi MySakuu di Chrome, menyimpan keadaan layar selama klik, pengisian formulir dan pengguliran, serta mencatat koordinat elemen. Remotion mengatur tempo, interpolasi kursor, zoom dan teks. Ini adalah demonstrasi interaksi yang disunting, bukan rekaman layar satu kali tanpa pemotongan.

Sesi pendaftaran dan transaksi menggunakan server uji lokal di port 18157 dengan H2 dalam memori. Grafik beberapa bulan menggunakan data akun demo. `capture.mjs` hanya diperlukan untuk merekam ulang. Skrip memerlukan Playwright dari direktori web, Chrome dan server uji dengan data terpisah. Menjalankannya akan menimpa hasil tangkapan di public/take dan src/take.json.

