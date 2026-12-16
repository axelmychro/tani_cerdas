import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCourseBySlug } from "../lib/content";

export default function MateriDetail() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError("");

    fetchCourseBySlug(slug)
      .then((data) => {
        if (!active) return;
        setCourse(data);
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
  }, [slug]);

  if (loading) {
    return <p className="mx-auto max-w-4xl px-5 py-12">Memuat materi...</p>;
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-12">
        <p className="text-red-600">{error || "Materi tidak ditemukan."}</p>
        <Link to="/materi" className="mt-4 inline-block underline">
          Kembali ke daftar materi
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-5 py-12">
      <Link to="/materi" className="text-sm underline">
        ← Kembali ke Materi
      </Link>
      <p className="mt-4 text-xs font-bold uppercase">{course.category}</p>
      <h1 className="mt-1 text-3xl font-extrabold">{course.title}</h1>
      {course.excerpt && <p className="mt-3 font-medium">{course.excerpt}</p>}
      <div className="mt-6 leading-relaxed whitespace-pre-line">
        {course.body_markdown}
      </div>
    </article>
  );
}
