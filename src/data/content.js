import materiAir from "../assets/materi-air.png";
import materiPupuk from "../assets/materi-pupuk.png";
import materiHama from "../assets/materi-hama.png";
import materiPanen from "../assets/materi-panen.png";

export const categories = [
  {
    id: "pengolahan-lahan",
    title: "Pengolahan Lahan & Air",
    desc: "Penyiapan bedengan/petakan, pemerataan tanah, dan pengaturan tinggi air.",
  },
  {
    id: "pemupukan",
    title: "Pemupukan Berimbang",
    desc: "Waktu aplikasi, takaran sesuai fase tumbuh, dan efisiensi hara.",
  },
  {
    id: "hama-penyakit",
    title: "Pengendalian Hama & Penyakit",
    desc: "Pengamatan gejala daun/batang dan tindakan pencegahan terpadu.",
  },
  {
    id: "pasca-panen",
    title: "Panen & Pasca-Panen",
    desc: "Penentuan umur panen tepat, perontokan, dan penanganan gabah.",
  },
];

export const articles = [
  {
    id: "mengatasi-daun-padi-menguning",
    title: "Mengenali Penyebab Daun Padi Menguning di Fase Vegetatif",
    category: "Hama & Penyakit",
    level: "Dasar",
    duration: "5 menit",
    image: materiHama,
    summary: "Membedakan gejala kekurangan nitrogen, genangan berlebih, atau serangan hama sejak dini.",
    body: [
      "Perubahan warna daun pada fase vegetatif sering kali menjadi tanda awal ketidakseimbangan nutrisi atau kondisi perakaran yang kurang oksigen.",
      "Periksa pola penyebaran di petakan: apakah menguning merata dari daun tua atau muncul pada bercak tertentu di dekat saluran air.",
      "Catat waktu pemupukan terakhir dan tinggi genangan air sebelum menentukan tindakan perbaikan di lapangan.",
    ],
  },
  {
    id: "pengairan-berselang-sawah-padi",
    title: "Penerapan Pengairan Berselang untuk Menghemat Air Irigasi",
    category: "Pengolahan Lahan & Air",
    level: "Menengah",
    duration: "6 menit",
    image: materiAir,
    summary: "Mengatur siklus tergenang dan macak-macak agar akar tumbuh kuat dan air lebih merata.",
    body: [
      "Pengairan berselang memberi jeda pada tanah sehingga sirkulasi udara di zona perakaran membaik pada periode tertentu.",
      "Sesuaikan jadwal buka-tutup pintu air dengan kondisi tekstur tanah dan ketersediaan pasokan irigasi tersier di blok sawah.",
    ],
  },
  {
    id: "pemupukan-sesuai-fase-tumbuh",
    title: "Jadwal Pemupukan Susulan Sesuai Fase Pertumbuhan Padi",
    category: "Pemupukan Berimbang",
    level: "Dasar",
    duration: "5 menit",
    image: materiPupuk,
    summary: "Menghindari pemborosan pupuk dengan menyesuaikan kebutuhan tanaman pada awal anakan dan pembentukan malai.",
    body: [
      "Pemberian pupuk yang tidak tepat waktu berisiko terbuang sebelum diserap optimal oleh perakaran tanaman.",
      "Perhatikan kondisi kesuburan dasar lahan dan hindari pemberian berlebih yang dapat memicu rebah atau serangan hama.",
    ],
  },
  {
    id: "waktu-panen-tepat-mutu-gabah",
    title: "Menentukan Waktu Panen yang Tepat untuk Menjaga Mutu Gabah",
    category: "Panen & Pasca-Panen",
    level: "Dasar",
    duration: "4 menit",
    image: materiPanen,
    summary: "Panduan praktis membaca kematangan malai agar susut panen dan butir hijau dapat ditekan.",
    body: [
      "Panen terlalu awal meningkatkan persentase gabah hampa dan butir hijau, sedangkan panen terlalu terlambat meningkatkan risiko rontok di lapangan.",
      "Lakukan pemeriksaan visual pada malai di beberapa titik petakan sebelum menjadwalkan tenaga panen atau perontok.",
    ],
  },
];

export const videos = [
  {
    id: "vid-1",
    title: "Pengaturan Tinggi Air dan Saluran Drainase Petakan",
    source: "Lapangan Deli Serdang",
    duration: "04:20",
    youtubeId: "",
    takeaway: "Pastikan saluran pembuangan berfungsi agar kelebihan air hujan tidak merendam tanaman terlalu lama.",
  },
  {
    id: "vid-2",
    title: "Pengecekan Gejala Awal pada Daun dan Pangkal Batang",
    source: "Catatan Penyuluhan",
    duration: "05:15",
    youtubeId: "",
    takeaway: "Lakukan pemeriksaan rutin di beberapa titik petakan sebelum gejala menyebar ke seluruh blok.",
  },
  {
    id: "vid-3",
    title: "Penanganan Hasil Panen Agar Kualitas Gabah Terjaga",
    source: "Praktik Lapangan",
    duration: "03:50",
    youtubeId: "",
    takeaway: "Segera lakukan perontokan dan pengemasan bersih setelah panen untuk menekan susut hasil.",
  },
];