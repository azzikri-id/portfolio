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
