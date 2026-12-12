import BarChart from "../components/BarChart";
import SectionHeader from "../components/SectionHeader";

const stats = [
  { label: "Materi dipelajari", value: "18", note: "+3 minggu ini" },
  { label: "Video ditonton", value: "12", note: "+4 minggu ini" },
  { label: "Sesi belajar", value: "32", note: "+8" },
  { label: "Hari belajar beruntun", value: "7", note: "hari" },
];

const progress = [
  { title: "Pengolahan Tanah", value: 80 },
  { title: "Bibit Unggul", value: 60 },
  { title: "Irigasi", value: 45 },
  { title: "Hama & Penyakit", value: 30 },
];

const weekly = [3, 5, 2, 6, 4, 7, 5];
const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const badges = ["Petani Pemula", "Ahli Pengairan", "Pemburu Hama", "Pupuk Organik"];

const history = [
  { title: "Pengolahan Tanah untuk Tanaman Sehat", type: "Materi", when: "Hari ini" },
  { title: "Menyemai bibit dengan benar", type: "Video", when: "2 hari lalu" },
];

export default function Profil() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <div className="flex flex-col gap-6 rounded-3xl bg-brand-800 p-8 text-cream md:flex-row md:items-center md:justify-between md:p-10">
        <div className="flex items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-gold text-2xl font-extrabold text-brand-950">PT</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Profil petani</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">Pak Tani Sejahtera</h1>
            <p className="text-sm text-cream/75">Lubuk Pakam, Deli Serdang</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="rounded-full border border-cream/40 px-5 py-2.5 text-sm font-semibold hover:bg-cream/10">Lihat riwayat</button>
          <button className="rounded-full bg-cream px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-white">Edit profil</button>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-brand-800/10 bg-white p-5">
            <p className="text-sm text-brand-700">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-900">{s.value}</p>
            <p className="mt-1 text-xs font-semibold text-leaf">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-brand-800/10 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Aktivitas minggu ini</h2>
          <p className="text-sm text-brand-700">Jumlah materi dan video yang dipelajari per hari</p>
          <div className="mt-6">
            <BarChart data={weekly} labels={days} highlight={5} />
          </div>
        </div>

        <div className="rounded-2xl border border-brand-800/10 bg-white p-6">
          <h2 className="text-lg font-bold">Lencana</h2>
          <p className="text-sm text-brand-700">Diraih dari belajar rutin</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b} className="rounded-full bg-leaf-soft px-3 py-1.5 text-sm font-semibold text-brand-800">{b}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-800/10 bg-white p-6">
          <h2 className="text-lg font-bold">Progres per kategori</h2>
          <div className="mt-6 space-y-5">
            {progress.map((p) => (
              <div key={p.title}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{p.title}</span>
                  <span className="text-brand-700">{p.value}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sand">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${p.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-brand-800/10 bg-white p-6">
          <h2 className="text-lg font-bold">Riwayat belajar</h2>
          <ul className="mt-4 divide-y divide-brand-800/10">
            {history.map((h) => (
              <li key={h.title} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold text-brand-900">{h.title}</p>
                  <p className="text-xs font-bold uppercase tracking-wider text-maroon">{h.type}</p>
                </div>
                <span className="shrink-0 text-sm text-brand-700">{h.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
