export const categories = [
  { id: "tanah", title: "Pengolahan Tanah", desc: "Tanah gembur dan siap tanam" },
  { id: "bibit", title: "Bibit Unggul", desc: "Pilih dan semai bibit dengan benar" },
  { id: "tanam", title: "Penanaman", desc: "Jarak dan cara tanam yang tepat" },
  { id: "irigasi", title: "Irigasi", desc: "Atur air secara efisien" },
  { id: "pupuk", title: "Pemupukan", desc: "Dosis dan waktu pemupukan" },
  { id: "hama", title: "Hama & Penyakit", desc: "Kenali dan atasi sejak dini" },
  { id: "panen", title: "Panen", desc: "Waktu panen dan pascapanen" },
  { id: "agribisnis", title: "Agribisnis", desc: "Dari lahan ke pasar" },
];

export const articles = [
  {
    id: "pengolahan-tanah",
    title: "Pengolahan Tanah untuk Tanaman Sehat",
    category: "Pengolahan Tanah",
    level: "Pemula",
    duration: "8 menit",
    summary: "Kenali kondisi tanah dan langkah membajak sawah sebelum tanam.",
    body: [
      "Tanah yang baik untuk padi gembur, tidak terlalu liat, dan mampu menahan air selama beberapa hari.",
      "Bajak sawah saat tanah masih lembap. Setelah itu genangi dan biarkan 3 sampai 5 hari agar lumpur mengendap.",
      "Ratakan permukaan sawah agar air merata. Sawah yang rata menghemat air dan membuat tanaman tumbuh seragam.",
    ],
  },
  {
    id: "pilih-bibit",
    title: "Memilih Bibit Unggul",
    category: "Bibit Unggul",
    level: "Pemula",
    duration: "6 menit",
    summary: "Cara memilih bibit yang bersertifikat dan tahan hama.",
    body: [
      "Pilih bibit bersertifikat dari penangkar resmi agar daya tumbuh dan kemurniannya terjamin.",
      "Periksa tanggal kedaluwarsa dan pastikan biji tidak berjamur atau berlubang.",
      "Rendam benih dalam air garam sederhana, buang yang mengapung, lalu gunakan yang tenggelam.",
    ],
  },
  {
    id: "irigasi-efisien",
    title: "Manajemen Irigasi Efisien",
    category: "Irigasi",
    level: "Menengah",
    duration: "7 menit",
    summary: "Atur air secara berselang agar hemat dan tanaman tetap sehat.",
    body: [
      "Pada fase anakan, genangi sawah setinggi kira-kira 2 sampai 3 cm.",
      "Keringkan sawah beberapa hari sebelum digenangi lagi. Cara ini membuat akar lebih kuat.",
      "Tinggi air yang berlebihan tidak menambah hasil, tetapi menambah biaya dan memicu penyakit.",
    ],
  },
  {
    id: "hama-penyakit",
    title: "Identifikasi Hama dan Penyakit",
    category: "Hama & Penyakit",
    level: "Menengah",
    duration: "9 menit",
    summary: "Kenali tanda awal serangan agar bisa ditangani sebelum meluas.",
    body: [
      "Periksa sawah setiap minggu. Perhatikan daun yang menguning, bercak, dan rumpun yang mengering.",
      "Wereng batang cokelat biasanya menyerang melingkar di pangkal batang.",
      "Pastikan penyebabnya sebelum menyemprot. Pengendalian alami dan varietas tahan lebih dianjurkan.",
    ],
  },
];

export const videos = [
  { id: "v1", title: "Menyiapkan lahan tanam", source: "YouTube", duration: "4:30", youtubeId: "", takeaway: "Ratakan lahan dan genangi 3 sampai 5 hari sebelum tanam." },
  { id: "v2", title: "Menyemai bibit dengan benar", source: "YouTube", duration: "3:12", youtubeId: "", takeaway: "Rendam benih, tiriskan, lalu semai di tempat teduh." },
  { id: "v3", title: "Mengenali gejala serangan hama", source: "TikTok", duration: "0:58", youtubeId: "", takeaway: "Periksa rumpun setiap minggu dan catat perubahan warnanya." },
];