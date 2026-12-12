import AreaChart from "../components/AreaChart";

const summary = [
  { label: "Materi aktif", value: "42", note: "+4 bulan ini" },
  { label: "Video edukasi", value: "31", note: "+2" },
  { label: "Animasi", value: "9", note: "Baru 1" },
  { label: "Pengguna aktif", value: "1.284", note: "+9% minggu ini" },
];

const modules = [
  { title: "Kelola Materi", desc: "Tambah, edit, arsip", action: "Tambah materi" },
  { title: "Kelola Video", desc: "Unggah atau atur tautan", action: "Tambah video" },
  { title: "Kelola Animasi", desc: "Sinkronisasi materi", action: "Lihat animasi" },
  { title: "Kelola Kategori", desc: "Filter dan penamaan", action: "Atur kategori" },
  { title: "Kelola Pengguna", desc: "Profil dan progres", action: "Lihat pengguna" },
  { title: "Moderasi Konten", desc: "Cek konten publik", action: "Tinjau" },
  { title: "Laporan Aktivitas", desc: "Ekspor data", action: "Unduh laporan" },
];

const activity = [22, 28, 19, 34, 30, 41, 38];

export default function Admin() {
  return (
    <section className="bg-brand-950 py-14 text-cream">
      <div className="mx-auto max-w-6xl px-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Panel admin</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Dashboard Admin</h1>
        <p className="mt-2 max-w-xl text-cream/70">Pantau performa konten dan aktivitas belajar petani.</p>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {summary.map((s) => (
            <div key={s.label} className="rounded-2xl bg-brand-900 p-5">
              <p className="text-sm text-cream/65">{s.label}</p>
              <p className="mt-2 text-3xl font-extrabold">{s.value}</p>
              <p className="mt-1 text-xs font-semibold text-gold">{s.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl bg-brand-900 p-6 lg:col-span-2">
            <h2 className="font-bold">Aktivitas belajar</h2>
            <p className="text-sm text-cream/65">Jumlah sesi per hari, 7 hari terakhir</p>
            <div className="mt-6">
              <AreaChart points={activity} color="#e0a040" />
            </div>
          </div>
          <div className="rounded-2xl bg-brand-900 p-6">
            <h2 className="font-bold">Antrean tinjauan</h2>
            <p className="text-sm text-cream/65">Konten menunggu persetujuan</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex justify-between rounded-xl bg-brand-950/60 px-4 py-3"><span>Video irigasi baru</span><span className="text-gold">2 hari</span></li>
              <li className="flex justify-between rounded-xl bg-brand-950/60 px-4 py-3"><span>Materi panen padi</span><span className="text-gold">Hari ini</span></li>
              <li className="flex justify-between rounded-xl bg-brand-950/60 px-4 py-3"><span>Video pemupukan organik</span><span className="text-gold">Kemarin</span></li>
            </ul>
          </div>
        </div>

        <h2 className="mt-14 text-xl font-extrabold">Modul kelola konten</h2>
        <p className="mt-1 text-cream/65">Akses cepat untuk mengelola seluruh konten Tani Cerdas.</p>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {modules.map((m) => (
            <div key={m.title} className="flex flex-col rounded-2xl border border-cream/10 bg-brand-900 p-5">
              <h3 className="font-bold">{m.title}</h3>
              <p className="mt-1 flex-1 text-sm text-cream/60">{m.desc}</p>
              <button className="mt-5 self-start text-sm font-semibold text-gold hover:text-white">{m.action} →</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
