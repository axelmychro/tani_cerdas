import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BarChart from "../components/BarChart";
import {
  deleteAccount,
  getAuthHeaders,
  getSession
} from "../lib/auth";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const inputClass =
  "w-full rounded-xl border border-brand-800/20 bg-white px-4 py-3 text-base text-brand-900 placeholder:text-brand-700/50 focus:border-gold focus:outline-none";

const labelClass = "mb-1.5 block text-sm font-bold text-brand-900";

function profileKey(email) {
  return `taniCerdas.profile.${email}`;
}

function readProfile(email) {
  try {
    return JSON.parse(localStorage.getItem(profileKey(email))) ?? {};
  } catch {
    return {};
  }
}

function getWeeklyActivity(activities) {
  const result = [0, 0, 0, 0, 0, 0, 0];
  const today = new Date();
  const monday = new Date(today);
  const day = today.getDay();
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
  monday.setHours(0, 0, 0, 0);

  activities.forEach((activity) => {
    if (!activity.created_at) return;

    const date = new Date(activity.created_at.replace(" ", "T"));
    if (Number.isNaN(date.getTime())) return;

    const difference = Math.floor(
      (date.setHours(0, 0, 0, 0) - monday.getTime()) /
        (24 * 60 * 60 * 1000)
    );

    if (difference >= 0 && difference < 7) {
      result[difference] += 1;
    }
  });

  return result;
}

function activityLabel(type) {
  const labels = {
    material_open: "Membuka materi",
    material_complete: "Menyelesaikan materi",
    video_complete: "Menyelesaikan video",
    quiz_attempt: "Mengerjakan kuis"
  };

  return labels[type] || "Aktivitas belajar";
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function Profil() {
  const navigate = useNavigate();
  const user = getSession();

  const [savedProfile, setSavedProfile] = useState(() =>
    user ? readProfile(user.email) : {}
  );

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: savedProfile.name ?? user?.name ?? "",
    kecamatan: savedProfile.kecamatan ?? ""
  });

  const [notice, setNotice] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [progressData, setProgressData] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState("");

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function fetchProgress() {
      setLoadingProgress(true);
      setProgressError("");

      try {
        const response = await fetch(`${API_BASE}/api/progress`, {
          method: "GET",
          headers: {
            ...getAuthHeaders(),
            Accept: "application/json"
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Gagal mengambil data progres."
          );
        }

        if (!cancelled) {
          setProgressData(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          setProgressError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingProgress(false);
        }
      }
    }

    fetchProgress();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  if (!user) return null;

  const materials = progressData?.materials ?? {
    total: 0,
    completed: 0
  };

  const videos = progressData?.videos ?? {
    total: 0,
    completed: 0,
    watch_seconds: 0
  };

  const quizzes = progressData?.quizzes ?? {
    attempts: 0,
    average_score: 0
  };

  const categories = progressData?.categories ?? [];
  const activities = progressData?.activities ?? [];

  const weekly = getWeeklyActivity(activities);

  const stats = [
    {
      label: "Materi selesai",
      value: materials.completed ?? 0,
      note: `Dari ${materials.total ?? 0} materi dibuka`
    },
    {
      label: "Video selesai",
      value: videos.completed ?? 0,
      note: "Video yang sudah diselesaikan"
    },
    {
      label: "Kuis dikerjakan",
      value: quizzes.attempts ?? 0,
      note: `Rata-rata nilai ${Math.round(
        quizzes.average_score ?? 0
      )}%`
    },
    {
      label: "Aktivitas terbaru",
      value: activities.length,
      note: "Maksimal 100 aktivitas terakhir"
    }
  ];

  const displayName = savedProfile.name || user.name;

  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const roleLabel =
    user.role === "penyuluh" ? "Penyuluh Pertanian" : "Petani";

  const location = savedProfile.kecamatan
    ? `${savedProfile.kecamatan}, Deli Serdang`
    : "Deli Serdang, Sumatera Utara";

  function handleSaveProfile(event) {
    event.preventDefault();

    const nextProfile = {
      name: form.name.trim(),
      kecamatan: form.kecamatan.trim()
    };

    localStorage.setItem(
      profileKey(user.email),
      JSON.stringify(nextProfile)
    );

    setSavedProfile(nextProfile);
    setEditing(false);
    setNotice("Profil tersimpan di perangkat ini.");
  }

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setDeleteError("");
    setDeleting(true);

    try {
      await deleteAccount({
        email: user.email,
        password: deletePassword
      });

      localStorage.removeItem(profileKey(user.email));
      navigate("/");
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <div className="bg-brand-800 text-cream flex flex-col gap-6 rounded-3xl p-8 md:flex-row md:items-center md:justify-between md:p-10">
        <div className="flex items-center gap-5">
          <div className="bg-gold text-brand-950 grid h-20 w-20 place-items-center rounded-full text-2xl font-extrabold">
            {initials}
          </div>

          <div>
            <p className="text-gold text-xs font-bold tracking-[0.18em] uppercase">
              Profil {roleLabel}
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
              {displayName}
            </h1>

            <p className="text-cream/75 text-sm">{location}</p>
            <p className="text-cream/60 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <a
            href="#riwayat"
            className="border-cream/40 hover:bg-cream/10 rounded-full border px-5 py-2.5 text-sm font-semibold"
          >
            Lihat riwayat
          </a>

          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            className="bg-cream text-brand-900 rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-white"
          >
            Edit profil
          </button>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="bg-leaf-soft text-brand-800 mt-6 rounded-xl px-4 py-3 text-sm font-semibold"
        >
          {notice}
        </p>
      )}

      {editing && (
        <form
          onSubmit={handleSaveProfile}
          className="border-brand-800/10 mt-6 rounded-2xl border bg-white p-6"
        >
          <h2 className="text-brand-900 text-lg font-bold">
            Edit profil
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={labelClass}>
                Nama tampilan
              </label>

              <input
                id="profile-name"
                type="text"
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="profile-kecamatan" className={labelClass}>
                Kecamatan
              </label>

              <input
                id="profile-kecamatan"
                type="text"
                value={form.kecamatan}
                onChange={(event) =>
                  setForm({ ...form, kecamatan: event.target.value })
                }
                placeholder="Contoh: Lubuk Pakam"
                className={inputClass}
              />
            </div>
          </div>

          <p className="text-brand-700 mt-3 text-sm">
            Perubahan ini tersimpan di perangkat ini saja. Data akun utama
            tetap dikelola server sesuai{" "}
            <Link
              to="/etika-privasi"
              className="text-maroon font-bold underline"
            >
              Kebijakan Privasi Data
            </Link>
            .
          </p>

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              className="bg-maroon text-cream hover:bg-maroon-dark rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors"
            >
              Simpan
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              className="border-brand-800/20 text-brand-800 hover:bg-sand rounded-full border px-5 py-2.5 text-sm font-bold"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {progressError && (
        <div
          role="alert"
          className="bg-maroon/10 text-maroon mt-6 rounded-xl px-4 py-3 text-sm font-semibold"
        >
          Gagal memuat progres: {progressError}
        </div>
      )}

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="border-brand-800/10 rounded-2xl border bg-white p-5"
          >
            <p className="text-brand-700 text-sm">{stat.label}</p>

            <p className="text-brand-900 mt-2 text-3xl font-extrabold">
              {loadingProgress ? "..." : stat.value}
            </p>

            <p className="text-brand-700 mt-1 text-xs font-semibold">
              {stat.note}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="border-brand-800/10 rounded-2xl border bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Aktivitas minggu ini</h2>

          <p className="text-brand-700 text-sm">
            Jumlah aktivitas belajar dari Senin sampai Minggu.
          </p>

          <div className="mt-6">
            <BarChart
              data={weekly}
              labels={days}
              highlight={-1}
            />
          </div>
        </div>

        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Lencana</h2>

          <p className="text-brand-700 text-sm">
            Pencapaian dari aktivitas belajar.
          </p>

          <div className="text-brand-700 mt-5 space-y-3 text-sm">
            {materials.completed >= 1 && (
              <p>🏅 Pembelajar Pertama — menyelesaikan materi pertama.</p>
            )}

            {videos.completed >= 1 && (
              <p>🎬 Penikmat Video — menyelesaikan video pertama.</p>
            )}

            {quizzes.attempts >= 1 && (
              <p>📝 Peserta Kuis — mengerjakan kuis pertama.</p>
            )}

            {materials.completed < 1 &&
              videos.completed < 1 &&
              quizzes.attempts < 1 && (
                <p>
                  Belum ada lencana. Mulai belajar untuk mendapatkan
                  pencapaian pertama.
                </p>
              )}
          </div>
        </div>
      </div>

      <div id="riwayat" className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Progres per kategori</h2>

          {loadingProgress ? (
            <p className="text-brand-700 mt-5 text-sm">
              Memuat progres kategori...
            </p>
          ) : categories.length > 0 ? (
            <div className="mt-6 space-y-5">
              {categories.map((category) => {
                const total = Number(category.total) || 0;
                const completed = Number(category.completed) || 0;
                const percentage =
                  total > 0
                    ? Math.round((completed / total) * 100)
                    : 0;

                return (
                  <div key={category.name}>
                    <div className="flex justify-between gap-3 text-sm font-semibold">
                      <span>{category.name || "Tanpa kategori"}</span>

                      <span className="text-brand-700">
                        {percentage}%
                      </span>
                    </div>

                    <div className="bg-sand mt-2 h-2.5 overflow-hidden rounded-full">
                      <div
                        className="bg-gold h-full rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="text-brand-700 mt-1 text-xs">
                      {completed} dari {total} materi selesai
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-brand-700 mt-5 text-sm">
              Belum ada materi dalam kategori yang tersedia.
            </p>
          )}
        </div>

        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Riwayat belajar</h2>

          {loadingProgress ? (
            <p className="text-brand-700 mt-5 text-sm">
              Memuat riwayat belajar...
            </p>
          ) : activities.length > 0 ? (
            <div className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-3">
              {activities.slice(0, 20).map((activity, index) => (
                <div
                  key={`${activity.activity_type}-${activity.created_at}-${index}`}
                  className="border-brand-800/10 border-b pb-4 last:border-0"
                >
                  <p className="text-brand-900 text-sm font-bold">
                    {activityLabel(activity.activity_type)}
                  </p>

                  <p className="text-brand-700 mt-1 text-sm">
                    {activity.description || "Aktivitas belajar"}
                  </p>

                  <p className="text-brand-700 mt-1 text-xs">
                    {formatDate(activity.created_at)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <>
              <p className="text-brand-700 mt-3 text-sm leading-relaxed">
                Belum ada riwayat belajar yang tercatat untuk akun ini.
              </p>

              <Link
                to="/materi"
                className="bg-leaf text-cream mt-4 inline-block rounded-full px-5 py-2.5 text-sm font-extrabold transition-opacity hover:opacity-90"
              >
                Mulai belajar dari materi
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="border-maroon/25 mt-6 rounded-2xl border bg-white p-6">
        <h2 className="text-maroon text-lg font-bold">Hapus akun</h2>

        <p className="text-brand-700 mt-2 max-w-2xl text-sm leading-relaxed">
          Sesuai komitmen privasi kami, Anda berhak menghapus akun dan data
          pribadi Anda dari server Tani Cerdas. Tindakan ini tidak dapat
          dibatalkan. Masukkan kata sandi untuk konfirmasi.
        </p>

        <form
          onSubmit={handleDeleteAccount}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="password"
            required
            autoComplete="current-password"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
            placeholder="Kata sandi Anda"
            aria-label="Kata sandi untuk konfirmasi hapus akun"
            className={`${inputClass} sm:max-w-xs`}
          />

          <button
            type="submit"
            disabled={deleting}
            className="bg-maroon text-cream hover:bg-maroon-dark rounded-full px-5 py-3 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Menghapus..." : "Hapus akun saya"}
          </button>
        </form>

        {deleteError && (
          <p
            role="alert"
            className="bg-maroon/10 text-maroon mt-3 rounded-xl px-4 py-3 text-sm font-semibold"
          >
            {deleteError}
          </p>
        )}
      </div>
    </section>
  );
}