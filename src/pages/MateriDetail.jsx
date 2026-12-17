import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchCourseBySlug } from "../lib/content";
import { getAuthHeaders, getAuthToken } from "../lib/auth";
import { marked } from "marked";
import DOMPurify from "dompurify";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

export default function MateriDetail() {
  const { slug } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progressMessage, setProgressMessage] = useState("");

  useEffect(() => {
    if (!slug) return;

    let active = true;

    async function loadCourse() {
      setLoading(true);
      setError("");
      setProgressMessage("");
      setIsCompleted(false);

      try {
        const data = await fetchCourseBySlug(slug);

        if (!active) return;
        setCourse(data);

        if (getAuthToken()) {
          try {
            // Ambil status progres dari database.
            const progressResponse = await fetch(
              `${API_BASE}/api/progress/materials/${data.id}`,
              {
                headers: getAuthHeaders()
              }
            );

            if (!progressResponse.ok) {
              throw new Error("Gagal mengambil progres materi.");
            }

            const progressData = await progressResponse.json();

            if (active) {
              setIsCompleted(
                progressData.data?.isCompleted === true
              );
            }

            // Catat aktivitas membuka materi.
            const openResponse = await fetch(
              `${API_BASE}/api/progress/materials/${data.id}/open`,
              {
                method: "POST",
                headers: getAuthHeaders()
              }
            );

            if (!openResponse.ok) {
              console.error("Gagal mencatat aktivitas membuka materi.");
            }
          } catch (progressError) {
            console.error("Gagal mengambil progres:", progressError);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Gagal memuat materi.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCourse();

    return () => {
      active = false;
    };
  }, [slug]);

  async function markAsCompleted() {
    if (!getAuthToken()) {
      setProgressMessage(
        "Silakan login terlebih dahulu untuk menyimpan progres."
      );
      return;
    }

    if (!course) return;

    setSaving(true);
    setProgressMessage("");

    try {
      const response = await fetch(
        `${API_BASE}/api/progress/materials/${course.id}/complete`,
        {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({})
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Gagal menyimpan progres."
        );
      }

      setIsCompleted(true);
      setProgressMessage("Materi berhasil ditandai selesai!");
    } catch (err) {
      setProgressMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="mx-auto max-w-4xl px-5 py-12">
        Memuat materi...
      </p>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-12">
        <p className="text-red-600">
          {error || "Materi tidak ditemukan."}
        </p>

        <Link to="/materi" className="mt-4 inline-block underline">
          Kembali ke daftar materi
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-5 py-12">
      <Link to="/materi" className="text-sm underline">
        &larr; Kembali ke daftar materi
      </Link>

      <div className="mt-6">
        <p className="text-sm font-bold text-[#32746D]">
          {course.category || "Materi Edukasi"}
        </p>

        <h1 className="mt-2 text-3xl font-extrabold">
          {course.title}
        </h1>

        {course.excerpt && (
          <p className="mt-4 text-gray-600">
            {course.excerpt}
          </p>
        )}
      </div>    
      <div
        className="
          material-content mt-8 max-w-none text-base text-gray-800
          [&_p]:mb-5 [&_p]:leading-8
          [&_h1]:mb-5 [&_h1]:mt-8 [&_h1]:text-3xl [&_h1]:font-bold
          [&_h2]:mb-4 [&_h2]:mt-7 [&_h2]:text-2xl [&_h2]:font-bold
          [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-bold
          [&_strong]:font-bold
          [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-7
          [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-7
          [&_li]:mb-2 [&_li]:pl-1 [&_li]:leading-8
          [&_blockquote]:my-5 [&_blockquote]:border-l-4
          [&_blockquote]:border-green-700 [&_blockquote]:pl-4
        "
        dangerouslySetInnerHTML={{
          __html: DOMPurify.sanitize(
            marked.parse(course.body_markdown || "Belum ada isi materi.", {
              breaks: true,
              gfm: true
            }),
            { USE_PROFILES: { html: true } }
          )
        }}
      />
      <div className="mt-10 rounded-2xl border p-5">
        <h2 className="text-lg font-bold">
          Progres Belajar
        </h2>

        {isCompleted ? (
          <p className="mt-3 font-semibold text-[#32746D]">
            Materi ini sudah selesai kamu pelajari.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-gray-600">
              Tandai materi ini selesai setelah kamu selesai mempelajarinya.
            </p>

            <button
              type="button"
              onClick={markAsCompleted}
              disabled={saving}
              className="mt-4 rounded-xl bg-[#32746D] px-5 py-2.5 font-bold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Tandai Selesai"}
            </button>
          </>
        )}

        {progressMessage && (
          <p className="mt-3 text-sm">
            {progressMessage}
          </p>
        )}
      </div>

      <Link
        to="/materi"
        className="mt-8 inline-block rounded-xl border px-5 py-2.5 text-sm font-bold"
      >
        Kembali ke Daftar Materi
      </Link>
    </article>
  );
}
