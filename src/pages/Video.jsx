import { useEffect, useState } from "react";
import { CATEGORIES, fetchVideos } from "../lib/content";

export default function Video() {
  const [category, setCategory] = useState("Semua");
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchVideos({
      category: category === "Semua" ? undefined : category,
      published: true
    })
      .then((rows) => {
        if (!active) return;
        setVideos(rows);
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
  }, [category]);

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-extrabold">Video Edukasi</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("Semua")}
          className="rounded-full border px-4 py-1.5 text-sm font-bold"
        >
          Semua
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.title)}
            className="rounded-full border px-4 py-1.5 text-sm font-bold"
          >
            {cat.title}
          </button>
        ))}
      </div>

      {loading && <p className="mt-6">Memuat video...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {videos.map((vid) => (
            <div key={vid.id} className="rounded-2xl border p-4">
              <p className="text-xs font-bold">{vid.category}</p>
              <h2 className="mt-1 font-bold">{vid.title}</h2>
              <p className="mt-1 text-sm">{vid.description}</p>
              {vid.youtube_id && (
                <p className="mt-2 text-xs text-neutral-600">
                  YouTube ID: {vid.youtube_id}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
