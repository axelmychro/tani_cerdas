import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SectionHeader from "../components/SectionHeader";
import ArticleCard from "../components/ArticleCard";
import VideoCard from "../components/VideoCard";
import heroSawah from "../assets/hero-sawah.png";
import {
  CATEGORIES,
  fetchCategories,
  fetchCourses,
  fetchVideos
} from "../lib/content";

export default function Home() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState(CATEGORIES);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      fetchCourses({ status: "published" }),
      fetchVideos({ published: true })
    ])
      .then(([courseRows, videoRows]) => {
        if (!active) return;
        setArticles(Array.isArray(courseRows) ? courseRows : []);
        setVideos(Array.isArray(videoRows) ? videoRows : []);
      })
      .catch(() => {
        if (!active) return;
        setArticles([]);
        setVideos([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    fetchCategories()
      .then((names) => {
        if (!names.length) return;
        setCategories(
          names.map((name) => {
            const known = CATEGORIES.find((c) => c.title === name);
            return {
              id: known?.id ?? name,
              title: name,
              desc: known?.desc ?? `Materi dan video kategori ${name}.`
            };
          })
        );
      })
      .catch(() => {});
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/materi?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/materi");
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="from-sand/60 to-cream bg-gradient-to-b">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-maroon text-xs font-bold tracking-[0.18em] uppercase">
              Belajar bertani di Deli Serdang
            </p>
            <h1 className="text-brand-900 mt-4 text-4xl leading-[1.1] font-extrabold tracking-tight md:text-5xl">
              Belajar Bertani Lebih Cerdas,{" "}
              <span className="text-gold">Wujudkan Pertanian Lebih Maju</span>
            </h1>
            <p className="text-brand-700 mt-5 max-w-lg text-lg leading-relaxed">
              Materi praktis dan video untuk membantu petani padi menerapkan
              cara bertani yang baik dan benar.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/materi"
                className="bg-maroon text-cream hover:bg-maroon-dark rounded-full px-7 py-3.5 text-center font-semibold transition"
              >
                Mulai Belajar
              </Link>
            </div>
          </div>
          <div className="shadow-brand-800/15 overflow-hidden rounded-3xl shadow-xl">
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
          action={
            <Link to="/materi" className="text-maroon text-sm font-semibold">
              Lihat semua →
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              to={`/materi?category=${encodeURIComponent(c.title)}`}
              className="border-brand-800/10 hover:border-maroon/40 rounded-2xl border bg-white p-5 transition hover:shadow-md"
            >
              <span className="text-gold text-sm font-bold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-brand-900 mt-3 font-bold">{c.title}</h3>
              <p className="text-brand-700 mt-1 text-sm">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Materi pilihan */}
      <section className="bg-sand/50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHeader
            eyebrow="Pilihan hari ini"
            title="Materi Pilihan"
            desc="Materi yang paling sering dipelajari petani Tani Cerdas."
            action={
              <Link to="/materi" className="text-maroon text-sm font-semibold">
                Semua materi →
              </Link>
            }
          />
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="border-brand-800/10 h-56 animate-pulse rounded-2xl border bg-white/80 p-5"
                />
              ))}
            </div>
          ) : articles.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {articles.slice(0, 4).map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          ) : (
            <p className="text-brand-700 text-sm">
              Belum ada materi terpublikasi untuk ditampilkan.
            </p>
          )}
        </div>
      </section>

      {/* Video */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeader
          eyebrow="Belajar lewat video"
          title="Lihat langsung di lapangan"
          desc="Setiap video diringkas dalam satu kalimat agar mudah diingat."
          action={
            <Link to="/video" className="text-maroon text-sm font-semibold">
              Semua video →
            </Link>
          }
        />
        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="border-brand-800/10 h-52 animate-pulse rounded-2xl border bg-white p-5"
              />
            ))}
          </div>
        ) : videos.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {videos.slice(0, 3).map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          <p className="text-brand-700 text-sm">
            Belum ada video edukasi terpublikasi untuk ditampilkan.
          </p>
        )}
      </section>

      {/* Mulai dari pertanyaan */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="border-brand-800/10 rounded-3xl border bg-white p-8 md:p-12">
          <SectionHeader
            eyebrow="Ada pertanyaan?"
            title="Mulai dari pertanyaan di lahanmu"
            desc="Cari materi berdasarkan masalah yang sedang kamu hadapi di sawah."
          />
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="cari" className="sr-only">
              Cari materi
            </label>
            <input
              id="cari"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: daun padi menguning"
              className="border-brand-800/20 bg-cream focus:border-gold flex-1 rounded-full border px-5 py-3.5 outline-none"
            />
            <button
              type="submit"
              className="bg-maroon text-cream hover:bg-maroon-dark rounded-full px-7 py-3.5 text-center font-semibold transition"
            >
              Cari
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
