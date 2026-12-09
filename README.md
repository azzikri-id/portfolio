# Portofolio 3D — Azzikri Assidqi Samani

Portofolio interaktif dengan Three.js (WebGL), GSAP, dan Lenis. Situs statis tanpa build step.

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
index.html          halaman utama
project.html        halaman case study (project.html?p=<slug>)
404.html            halaman tidak ditemukan
favicon.svg
css/style.css       semua styling (warna aksen: variabel --accent)
js/content.js       ← SEMUA ISI ADA DI SINI
js/render.js        merender isi content.js ke halaman
js/main.js          animasi halaman utama
js/scene.js         scene 3D (foto, blob, partikel)
js/project.js       halaman case study
js/ui.js            kursor, smooth scroll, efek magnetic
assets/             foto, og-image, CV, screenshot proyek
```

## Mengisi konten

Semua isi ada di **`js/content.js`**. Cari tulisan `TODO`.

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

### Form kontak (Formspree, gratis)

1. Daftar di https://formspree.io, buat form baru.
2. Salin ID form (bagian akhir URL `https://formspree.io/f/XXXXXXX`).
3. Isi `PROFILE.formspreeId` di `content.js`.

Selama ID masih kosong, tombol kirim membuka aplikasi email pengunjung (mailto).

## Deploy

**Vercel (disarankan):** push folder ini ke GitHub, lalu di vercel.com pilih *Add New → Project*, import repo-nya, dan klik Deploy (tanpa pengaturan tambahan). `404.html` otomatis dipakai.

**GitHub Pages:** repo → *Settings → Pages → Deploy from branch → main / root*.

### Setelah deploy

1. Ganti semua `https://DOMAIN-KAMU` di `index.html` (canonical, Open Graph, JSON-LD) dengan URL asli.
2. Isi `"sameAs"` di JSON-LD dengan link GitHub/LinkedIn.
3. Cek preview link di https://www.opengraph.xyz atau kirim link ke diri sendiri di WhatsApp.
