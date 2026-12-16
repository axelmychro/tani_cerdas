import { Link } from "react-router-dom";

const SECTIONS = [
  {
    title: "1. Akurasi informasi: do no harm",
    body: [
      "Materi dan video pertanian di Tani Cerdas ditujukan untuk edukasi petani Kabupaten Deli Serdang. Informasi yang keliru, terutama mengenai dosis pupuk dan pestisida, dapat merusak tanaman, membahayakan kesehatan, dan mencemari lingkungan.",
      "Karena itu, konten edukasi perlu ditinjau oleh Penyuluh Pertanian yang kredensialnya terverifikasi sebelum diterbitkan. Akun Penyuluh yang baru mendaftar berstatus menunggu verifikasi dan belum dapat memvalidasi atau memoderasi konten.",
    ],
  },
  {
    title: "2. Batas tanggung jawab informasi",
    body: [
      "Materi di platform ini bersifat panduan umum dan tidak menggantikan pendampingan Penyuluh Pertanian Lapangan (PPL) setempat. Kondisi tanah, cuaca, varietas tanaman, dan serangan hama dapat berbeda di setiap lahan.",
      "Sebelum menerapkan dosis pupuk atau pestisida kimia, petani dianjurkan berkonsultasi dengan PPL atau Balai Penyuluhan Pertanian terdekat dan selalu mengikuti petunjuk pada label resmi produk.",
    ],
  },
  {
    title: "3. Penghargaan hak cipta",
    body: [
      "Artikel, gambar, dan video edukasi yang berasal dari pihak lain harus mencantumkan atribusi sumber dan nama pembuatnya. Video ditampilkan melalui penyemat resmi platform asal agar hak kreator tetap dihormati.",
      "Tani Cerdas tidak mengklaim kepemilikan atas karya pihak ketiga. Apabila Anda adalah pemilik hak cipta dan menemukan penggunaan yang tidak sesuai, materi tersebut dapat dilaporkan untuk ditinjau dan diperbaiki atau diturunkan.",
    ],
  },
  {
    title: "4. Privasi data petani",
    body: [
      "Data seperti nama, email, lokasi lahan, dan progres belajar hanya digunakan untuk keperluan edukasi dan pengoperasian layanan. Data tersebut tidak dijual kepada pihak ketiga dan tidak digunakan untuk tujuan lain tanpa persetujuan pengguna.",
      "Persetujuan diminta secara eksplisit saat pendaftaran. Pengguna berhak mengetahui data apa yang disimpan, meminta perbaikan data yang keliru, dan meminta penghapusan akun beserta datanya.",
    ],
  },
  {
    title: "5. Keamanan dan transparansi prototipe",
    body: [
      "Pada tahap prototipe ini, akun dan sesi masuk masih disimpan secara lokal di peramban perangkat pengguna untuk keperluan pengujian antarmuka. Kata sandi pengguna baru tidak disimpan sebagai teks polos.",
      "Sebelum digunakan secara publik, autentikasi dan otorisasi harus ditegakkan di sisi server, termasuk pembatasan panel admin hanya untuk Penyuluh terverifikasi, agar perlindungan tidak bergantung pada antarmuka saja.",
    ],
  },
  {
    title: "6. Melaporkan informasi keliru",
    body: [
      "Apabila Anda menemukan materi atau video yang diduga keliru, menyesatkan, atau berbahaya, laporkan temuan tersebut kepada pengelola atau Penyuluh setempat. Laporan akan menjadi bahan peninjauan ulang sebelum materi diperbaiki atau diturunkan.",
      "Keterbukaan terhadap koreksi adalah bagian dari tanggung jawab profesional: platform edukasi pertanian harus lebih mengutamakan keselamatan petani daripada mempertahankan konten yang salah.",
    ],
  },
];

export default function EtikaPrivasi() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-maroon">Tani Cerdas Deli Serdang</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-brand-900">
          Kode Etik &amp; Kebijakan Privasi Data
        </h1>
        <p className="mt-3 leading-relaxed text-brand-700">
          Halaman ini menjelaskan komitmen etika Tani Cerdas: informasi pertanian yang akurat dan tidak membahayakan,
          penghargaan terhadap hak cipta kreator, serta perlindungan data petani.
        </p>

        <div className="mt-8 space-y-5">
          {SECTIONS.map((section) => (
            <article
              key={section.title}
              className="rounded-3xl border border-brand-800/10 bg-white p-6 shadow-sm md:p-8"
            >
              <h2 className="text-lg font-extrabold tracking-tight text-brand-900">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-relaxed text-brand-700">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-3xl bg-leaf-soft p-6 md:p-8">
          <h2 className="text-lg font-extrabold tracking-tight text-brand-900">Persetujuan pengguna</h2>
          <p className="mt-2 leading-relaxed text-brand-800">
            Dengan mendaftar, pengguna menyetujui komitmen di atas. Data lokasi lahan dan progres belajar hanya dipakai
            untuk edukasi, tidak disalahgunakan, dan tidak dijual ke pihak ketiga.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-block rounded-full bg-maroon px-5 py-2.5 text-sm font-extrabold text-cream transition-colors hover:bg-maroon-dark"
          >
            Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    </section>
  );
}
