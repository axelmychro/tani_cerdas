import { Link } from "react-router-dom";
import SectionHeader from "../components/SectionHeader";
import ArticleCard from "../components/ArticleCard";
import VideoCard from "../components/VideoCard";
import { categories, articles, videos } from "../data/content";
import heroSawah from "../assets/hero-sawah.png";

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-sand/60 to-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-maroon">Belajar bertani di Deli Serdang</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-brand-900 md:text-5xl">
              Belajar Bertani Lebih Cerdas, <span className="text-gold">Wujudkan Pertanian Lebih Maju</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-brand-700">
              Materi praktis dan video untuk membantu petani padi menerapkan cara bertani yang baik dan benar.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/materi" className="rounded-full bg-maroon px-7 py-3.5 text-center font-semibold text-cream hover:bg-maroon-dark">Mulai Belajar</Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-xl shadow-brand-800/15">
            <img
              src={heroSawah}
              alt="Suasana persawahan di Deli Serdang"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Kategori */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeader
          eyebrow="Jelajahi materi"
          title="Kategori Materi"
          desc="Mulai dari dasar hingga praktik pertanian modern."
          action={<Link to="/materi" className="text-sm font-semibold text-maroon">Lihat semua →</Link>}
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.id} to="/materi" className="rounded-2xl border border-brand-800/10 bg-white p-5 transition hover:border-maroon/40 hover:shadow-md">
              <span className="text-sm font-bold text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-bold text-brand-900">{c.title}</h3>
              <p className="mt-1 text-sm text-brand-700">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Materi pilihan */}
      <section className="bg-sand/50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHeader eyebrow="Pilihan hari ini" title="Materi Pilihan" desc="Materi yang paling sering dipelajari petani Tani Cerdas." />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
          </div>
        </div>
      </section>

      {/* Video */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeader eyebrow="Belajar lewat video" title="Lihat langsung di lapangan" desc="Setiap video diringkas dalam satu kalimat agar mudah diingat." action={<Link to="/video" className="text-sm font-semibold text-maroon">Semua video →</Link>} />
        <div className="grid gap-6 md:grid-cols-3">
          {videos.map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      </section>
      
      {/* Mulai dari pertanyaan */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="rounded-3xl border border-brand-800/10 bg-white p-8 md:p-12">
          <SectionHeader eyebrow="Ada pertanyaan?" title="Mulai dari pertanyaan di lahanmu" desc="Cari materi berdasarkan masalah yang sedang kamu hadapi di sawah." />
          <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="cari" className="sr-only">Cari materi</label>
            <input id="cari" type="text" placeholder="Contoh: daun padi menguning" className="flex-1 rounded-full border border-brand-800/20 bg-cream px-5 py-3.5 outline-none focus:border-gold" />
            <Link to="/materi" className="rounded-full bg-maroon px-7 py-3.5 text-center font-semibold text-cream hover:bg-maroon-dark">Cari</Link>
          </form>
        </div>
      </section>
    </>
  );
}
