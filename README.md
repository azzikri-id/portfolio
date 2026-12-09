# Portofolio 3D — Azzikri Assidqi Samani

**Live:** https://azzikri.web.app

Portofolio interaktif dengan Three.js (WebGL), GSAP, dan Lenis. Situs statis tanpa build step, dengan Firebase (Firestore + Auth + Hosting) untuk konten, pesan kontak, dan penghitung kunjungan.

## Menjalankan di komputer

Situs harus dibuka lewat server lokal (bukan klik dua kali `index.html`), karena tekstur 3D dan ES module diblokir di `file://`.

```bash
# pilih salah satu
python -m http.server 5173
npx serve .
```

Lalu buka http://localhost:5173. Di VS Code bisa juga pakai ekstensi **Live Server**.

## Struktur

```
index.html            halaman utama
project.html          halaman case study (project.html?p=<slug>)
admin.html            panel admin (login Google)
404.html              halaman tidak ditemukan
css/style.css         styling situs (warna aksen: variabel --accent)
css/admin.css         styling panel admin
js/content.js         data awal & cadangan
js/data.js            memuat konten dari Firestore (fallback ke content.js)
js/firebase.js        loader Firebase SDK
js/firebase-config.js config web Firebase (publik)
js/render.js          merender konten ke halaman
js/main.js            animasi halaman utama
js/scene.js           scene 3D (foto, blob, partikel)
js/project.js         halaman case study
js/admin.js           logika panel admin
js/ui.js              kursor, smooth scroll, efek magnetic
firestore.rules       aturan keamanan database
firebase.json         konfigurasi hosting & Firestore
assets/               foto, og-image, CV, screenshot proyek
```

## Mengisi konten

**Cara utama: panel admin** di https://azzikri.web.app/admin.html (login Google). Semua proyek, sertifikat, pendidikan, testimoni, profil, dan skill dikelola di sana, tersimpan di Firestore, dan langsung tampil tanpa deploy ulang.

**`js/content.js`** adalah data awal sekaligus cadangan: dipakai kalau Firestore kosong atau tidak bisa diakses, dan bisa disalin ke database lewat tombol *Impor data awal* di admin.

| Bagian | Yang diisi |
|---|---|
| `PROFILE` | email, link sosmed, path CV, ID Formspree |
| `SKILLS` | kata-kata di bola skill 3D |
| `PROJECTS` | proyek + case study (masalah, proses, **peran AI vs peran kamu**, hasil) |
| `EDUCATION` | riwayat pendidikan |
| `CERTIFICATES` | sertifikat + link kredensial |
| `TESTIMONIALS` | kutipan dari dosen/klien/rekan tim |

Teks yang tidak ada di `content.js` (hero, Tentang, AI Workflow, Pengalaman) langsung diubah di `index.html`.

### File yang perlu ditambahkan

- **CV** → `assets/cv.pdf`. Tombol "Download CV" otomatis tersembunyi sampai file ini ada.
- **Screenshot proyek** → mis. `assets/projects/nama.webp`, lalu isi field `image` di `PROJECTS`. Ukuran ideal 1600×1200, format WebP.

## Firebase

| Layanan | Dipakai untuk |
|---|---|
| Firestore (`asia-southeast2`, Jakarta) | konten situs, pesan kontak, penghitung kunjungan |
| Authentication (Google) | login ke `admin.html` |
| Hosting | https://azzikri.web.app |

Semua di paket **Spark (gratis)**. Config di `js/firebase-config.js` memang publik; keamanan data diatur di `firestore.rules`:
konten hanya bisa ditulis admin, pesan hanya bisa dibaca admin, dan penghitung kunjungan hanya bisa bertambah +1.

### Mendaftarkan admin (sekali saja)

Akun yang bukan admin akan melihat "Akses ditolak" dan langsung di-logout; UID tidak ditampilkan di halaman.

1. Login sekali di `admin.html` dengan akun Google yang mau dijadikan admin (akan ditolak, tidak apa-apa).
2. Firebase Console → Authentication → Users → salin **User UID** akun tersebut.
3. Firestore → koleksi `admins` → Add document → Document ID = UID tadi → field `role` = `owner`.
4. Login lagi di `admin.html`.

### Gambar proyek & CV

Firebase Storage tidak termasuk paket gratis, jadi file disimpan di repo:
taruh di `assets/projects/` atau `assets/cv.pdf`, lalu deploy ulang. Di admin, isi path-nya (mis. `assets/projects/nama.webp`).

## Deploy

**Otomatis lewat GitHub Actions** ([.github/workflows/firebase-deploy.yml](.github/workflows/firebase-deploy.yml)):

- **Push ke `main`**: website + aturan Firestore langsung live di https://azzikri.web.app (sekitar 1 menit).
- **Pull request**: dapat link preview sementara (berlaku 7 hari) yang dikomentari otomatis di PR.
- Bisa juga dijalankan manual dari tab *Actions*, lalu *Deploy ke Firebase*, lalu *Run workflow*.

Kredensial memakai service account `github-deploy` (hanya punya akses ke Hosting dan Rules) yang disimpan sebagai secret `FIREBASE_SERVICE_ACCOUNT_AZZIKRI`. Jangan pernah commit file key JSON.

Deploy manual dari laptop (cadangan):

```bash
npx firebase-tools login                 # sekali saja
npx firebase-tools deploy                # website + aturan Firestore
npx firebase-tools deploy --only hosting # website saja
```

Konten yang diubah lewat admin **tidak perlu deploy ulang**. Deploy hanya diperlukan saat kode, gambar, atau CV berubah.
