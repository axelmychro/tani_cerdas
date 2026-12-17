import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CATEGORIES, fetchCategories, fetchCourses } from "../lib/content";

export default function Materi() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "Semua";
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES.map((c) => c.title));

  useEffect(() => {
    fetchCategories()
      .then((names) => {
        if (names.length) setCategories(names);
      })
      .catch(() => {});
  }, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchCourses({
      status: "published",
      category: category === "Semua" ? undefined : category,
      q: q.trim() || undefined
    })
      .then((rows) => {
        if (!active) return;
        setArticles(rows);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, q]);

  function selectCategory(nextCategory) {
    const next = new URLSearchParams(searchParams);
    if (!nextCategory || nextCategory === "Semua") {
      next.delete("category");
    } else {
      next.set("category", nextCategory);
    }
    setSearchParams(next);
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-extrabold">Materi Edukasi</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectCategory("Semua")}
          className="rounded-full border px-4 py-1.5 text-sm font-bold"
        >
          Semua
        </button>
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => selectCategory(name)}
            className="rounded-full border px-4 py-1.5 text-sm font-bold"
          >
            {name}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari materi..."
        className="mt-4 w-full max-w-md rounded-xl border px-4 py-2"
      />

      {loading && <p className="mt-6">Memuat materi...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {articles.map((item) => (
            <Link
              key={item.id}
              to={`/materi/${item.slug}`}
              className="rounded-2xl border p-4"
            >
              <p className="text-xs font-bold">{item.category}</p>
              <h2 className="mt-1 font-bold">{item.title}</h2>
              <p className="mt-1 text-sm">{item.excerpt}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
