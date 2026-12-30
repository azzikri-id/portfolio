/* =====================================================================
   CONTENT — SATU-SATUNYA FILE YANG PERLU KAMU ISI
   ---------------------------------------------------------------------
   Semua teks di halaman (proyek, case study, pendidikan, sertifikat,
   testimoni, sosmed, email, CV) dibaca dari sini.
   Cari tanda  TODO  untuk bagian yang masih placeholder.
   ===================================================================== */

export const PROFILE = {
  name: "Azzikri Assidqi Samani",
  role: "Creative Developer",
  email: "emailkamu@contoh.com",            // TODO: email asli
  cv: "assets/cv.pdf",                      // TODO: taruh file CV di assets/cv.pdf
  // TODO: daftar di formspree.io (gratis) → buat form → salin ID (mis. "xyzabcd")
  // Kalau dibiarkan kosong, form otomatis membuka aplikasi email (mailto).
  formspreeId: "",
  socials: [
    { label: "GitHub", url: "https://github.com/azzikri-id" },
    { label: "LinkedIn", url: "" },         // TODO
    { label: "Instagram", url: "" },        // TODO
  ],
};

/* Kata-kata di bola skill 3D (section Skill) */
export const SKILLS = [
  "HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Vue",
  "Three.js", "GLSL", "GSAP", "Tailwind", "Node.js", "Figma", "Blender",
  "Git", "Firebase", "Laravel", "MySQL", "Python", "UI/UX",
  // AI-augmented development
  "Claude Code", "Antigravity", "Prompt Eng.", "AI Agents", "MCP",
];

/* ---------------------------------------------------------------------
   PROYEK + CASE STUDY
   - slug       : id unik untuk URL  project.html?p=<slug>
   - image      : screenshot (mis. "assets/projects/portfolio.webp"), kosongkan = gradient
   - colors     : [warna aksen, warna dasar] untuk gradient fallback
   - demo/repo  : link live demo & GitHub (kosongkan kalau tidak ada)
   - caseStudy  : isi halaman detail. Bagian "ai" vs "me" menunjukkan
                  apa yang dibantu AI dan apa keputusan kamu sendiri.
--------------------------------------------------------------------- */
export const PROJECTS = [
  {
    slug: "tuntastb",
    title: "TuntasTB: Pendamping Pengobatan TBC",
    summary:
      "Aplikasi pendamping minum obat TBC untuk pasien, keluarga, kader, dan puskesmas. Pasien merekam video 15 detik saat minum obat, dan petugas langsung tahu siapa yang mulai tertinggal sebelum benar-benar berhenti berobat.",
    year: "2026",
    role: "UI/UX & pengembangan · proyek kelompok mata kuliah PAIM (3 orang)",
    tags: ["React", "Cloudflare D1", "PWA", "UI/UX", "Claude Code"],
    colors: ["#e8a33d", "#1a3630"],
    image: "assets/projects/tuntastb.webp",
    demo: "https://tuntastb.pages.dev",
    repo: "https://github.com/azzikri-id/tuntastb",
    caseStudy: {
      problem:
        "Indonesia punya kasus TBC terbanyak kedua di dunia. Pengobatannya 6 bulan, dan banyak pasien berhenti begitu merasa sembuh, padahal putus obat bisa membuat kuman kebal. Pengawasan minum obat masih tatap muka, aplikasi yang ada umumnya sebatas pengingat, dan petugas puskesmas sering baru tahu ketika pasien sudah lama berhenti.",
      goals: [
        "Pasien cukup merekam 15 detik saat minum obat, tetap bisa walau tanpa sinyal",
        "Petugas tahu dalam 10 menit setiap pagi siapa yang perlu dihubungi",
        "Keluarga (PMO) dan kader ikut mendampingi, tanpa melihat data yang bukan haknya",
      ],
      process: [
        { title: "Riset dan konsep", text: "Membandingkan beberapa topik informatika medis, lalu memilih pengawasan minum obat TBC lewat video karena celahnya paling jelas. Merumuskan lima peran: pasien, PMO, kader, petugas, dan dokter." },
        { title: "Desain", text: "Identitas visual krem, hijau daun, dan kunyit dengan ilustrasi blister obat, dirancang dulu di Figma lalu langsung di kode. Dasbor petugas sengaja tanpa sidebar: menu melayang di atas, dan pasien diurutkan menurut risiko putus obat." },
        { title: "Demo dan sistem asli", text: "Demo interaktif tanpa akun untuk presentasi, lalu sistem asli: akun per peran, video dari kamera HP yang dihapus setelah diperiksa, tetap jalan tanpa sinyal, dan pemberitahuan ke HP." },
        { title: "Pengujian", text: "Uji otomatis di GitHub, uji black-box tiap peran, dan pemeriksaan tampilan di HP, tablet, dan laptop. Masalah dari uji coba manual, seperti kode aktivasi yang hangus, langsung diperbaiki." },
      ],
      ai: [
        "Membantu riset data TBC dan membandingkan pilihan topik",
        "Menulis sebagian besar kode (React, API, database) dan uji otomatisnya lewat Claude Code",
        "Menyusun draf dokumen: PRD, proses bisnis, ERD, dan panduan pemakaian",
        "Memotret tampilan di banyak ukuran layar untuk menemukan tata letak yang rusak",
      ],
      me: [
        "Memilih topik dan arah desain: tidak generik, ada ilustrasi, dasbor tanpa sidebar",
        "Memutuskan membangun sistem yang benar-benar bisa dipakai, bukan hanya demo",
        "Menguji alur tiap peran secara manual, lalu melaporkan bug dan tampilan yang kurang pas",
        "Menentukan prioritas fitur dan kapan sebuah perubahan dirilis",
      ],
      results: [
        { value: "5", label: "Peran pengguna dalam satu sistem" },
        { value: "24", label: "Layar aplikasi HP" },
        { value: "75", label: "Uji otomatis lulus" },
        { value: "Rp0", label: "Biaya server (paket gratis)" },
      ],
    },
  },
  {
    slug: "portfolio-3d",
    title: "Portofolio 3D Interaktif",
    summary:
      "Website ini sendiri: scene 3D real-time dengan shader GLSL kustom. Dibangun lewat alur AI-augmented — saya mengarahkan konsep, mengkurasi kode, dan memvalidasinya di lima ukuran layar.",
    year: "2026",
    role: "Konsep, desain & pengembangan",
    tags: ["Three.js", "GLSL", "GSAP", "Claude Code"],
    colors: ["#d4ff3f", "#1b1b1f"],
    image: "",
    demo: "",   // TODO: link setelah deploy
    repo: "https://github.com/azzikri-id/portfolio",
    caseStudy: {
      problem:
        "Portofolio developer kebanyakan terlihat sama: template statis yang mudah dilupakan. Saya ingin portofolio yang langsung menunjukkan kemampuan — bukan hanya menceritakannya.",
      goals: [
        "Kesan pertama yang kuat dalam 3 detik pertama",
        "Tetap ringan dan terbaca jelas di HP",
        "Mudah diperbarui tanpa menyentuh kode tampilan",
      ],
      process: [
        { title: "Riset & arah visual", text: "Mengkurasi tren portofolio 3D 2026 (Awwwards, Codrops), lalu memilih arah: monokrom gelap + satu aksen lime, tipografi raksasa, dan WebGL yang bercerita lewat scroll." },
        { title: "Membangun scene 3D", text: "Foto diolah menjadi cutout, ditampilkan sebagai plane dengan shader kustom (distorsi mouse, RGB split, rim light), ditemani blob iridescent yang berpindah di tiap section." },
        { title: "Validasi lintas perangkat", text: "Menguji di 5 ukuran layar (1920 → 360 px), memperbaiki nama yang tertutup foto, teks yang meluap, dan overflow horizontal di HP." },
      ],
      ai: [
        "Menyusun kerangka awal kode Three.js, shader, dan animasi GSAP",
        "Membantu riset referensi desain terkini",
        "Mempercepat debugging dengan pengujian otomatis di browser headless",
      ],
      me: [
        "Menentukan konsep, layout, dan identitas visual",
        "Meninjau tampilan di setiap ukuran layar dan meminta perbaikan",
        "Menulis dan memvalidasi seluruh konten",
      ],
      results: [
        { value: "5", label: "Ukuran layar diuji" },
        { value: "0", label: "Error JavaScript" },
        { value: "92 KB", label: "Ukuran foto setelah optimasi" },
      ],
    },
  },
  {
    slug: "proyek-ai",
    title: "Nama Proyek AI",                                   // TODO
    summary:
      "Aplikasi web yang dikembangkan dari spesifikasi hingga rilis dengan pendekatan spec-driven dan AI-assisted — cepat dibangun, tetap teruji dan terdokumentasi.",
    year: "2026",
    role: "TODO: peran kamu",
    tags: ["Next.js", "AI-Assisted"],
    colors: ["#8b5cff", "#111111"],
    image: "", demo: "", repo: "",
    caseStudy: {
      problem: "TODO: Masalah apa yang diselesaikan? Siapa penggunanya?",
      goals: ["TODO: tujuan 1", "TODO: tujuan 2"],
      process: [
        { title: "Spesifikasi", text: "TODO: bagaimana kamu merumuskan kebutuhan." },
        { title: "Pengembangan", text: "TODO: bagaimana proyek dibangun." },
        { title: "Pengujian", text: "TODO: bagaimana kamu memastikan kualitasnya." },
      ],
      ai: ["TODO: bagian yang dibantu AI"],
      me: ["TODO: keputusan & pekerjaan kamu sendiri"],
      results: [
        { value: "TODO", label: "metrik hasil (mis. pengguna, waktu, skor)" },
      ],
    },
  },
  {
    slug: "proyek-tiga",
    title: "Nama Proyek Tiga",                                 // TODO
    summary: "Aplikasi mobile-first untuk komunitas kampus.",
    year: "2025", role: "TODO", tags: ["Next.js", "Firebase"],
    colors: ["#ff5c39", "#141414"], image: "", demo: "", repo: "",
    caseStudy: null,   // null = kartu langsung membuka demo/repo, tanpa halaman detail
  },
  {
    slug: "proyek-empat",
    title: "Nama Proyek Empat",                                // TODO
    summary: "Eksperimen shader & generative art di browser.",
    year: "2025", role: "TODO", tags: ["GLSL", "WebGL"],
    colors: ["#3dd9ff", "#0f0f12"], image: "", demo: "", repo: "",
    caseStudy: null,
  },
];

/* --------------------------------------------------------------------- */
export const EDUCATION = [
  {
    period: "TODO: 2023 — Sekarang",
    title: "TODO: S1 Informatika",
    place: "TODO: Nama Universitas",
    note: "TODO: IPK / fokus studi / organisasi (opsional)",
  },
];

export const CERTIFICATES = [
  // Contoh: { title: "Belajar Dasar AI", issuer: "Dicoding", year: "2025", url: "https://..." },
  { title: "TODO: Nama Sertifikat", issuer: "TODO: Penerbit", year: "2025", url: "" },
  { title: "TODO: Nama Sertifikat", issuer: "TODO: Penerbit", year: "2025", url: "" },
  { title: "TODO: Nama Sertifikat", issuer: "TODO: Penerbit", year: "2024", url: "" },
];

export const TESTIMONIALS = [
  // Minta 1–3 kalimat dari dosen, klien, atau rekan tim.
  { quote: "TODO: Kutipan testimoni tentang cara kerja atau hasil karya kamu.", name: "TODO: Nama", role: "TODO: Dosen / Klien / Rekan tim" },
  { quote: "TODO: Kutipan testimoni kedua.", name: "TODO: Nama", role: "TODO: Jabatan" },
];
