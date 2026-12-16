import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BarChart from "../components/BarChart";
import { deleteAccount, getSession } from "../lib/auth";

const stats = [
  {
    label: "Materi dipelajari",
    value: "0",
    note: "Belum ada aktivitas tercatat"
  },
  { label: "Video ditonton", value: "0", note: "Belum ada aktivitas tercatat" },
  { label: "Sesi belajar", value: "0", note: "Belum ada aktivitas tercatat" },
  { label: "Hari belajar beruntun", value: "0", note: "hari" }
];

const progress = [
  { title: "Pengolahan Tanah", value: 0 },
  { title: "Bibit Unggul", value: 0 },
  { title: "Irigasi", value: 0 },
  { title: "Hama & Penyakit", value: 0 }
];

const weekly = [0, 0, 0, 0, 0, 0, 0];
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

  if (!user) return null;

  const displayName = savedProfile.name || user.name;
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const roleLabel = user.role === "penyuluh" ? "Penyuluh Pertanian" : "Petani";
  const location = savedProfile.kecamatan
    ? `${savedProfile.kecamatan}, Deli Serdang`
    : "Deli Serdang, Sumatera Utara";

  function handleSaveProfile(event) {
    event.preventDefault();
    const nextProfile = {
      name: form.name.trim(),
      kecamatan: form.kecamatan.trim()
    };
    localStorage.setItem(profileKey(user.email), JSON.stringify(nextProfile));
    setSavedProfile(nextProfile);
    setEditing(false);
    setNotice("Profil tersimpan di perangkat ini.");
  }

  async function handleDeleteAccount(event) {
    event.preventDefault();
    setDeleteError("");
    setDeleting(true);
    try {
      await deleteAccount({ email: user.email, password: deletePassword });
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
          <h2 className="text-brand-900 text-lg font-bold">Edit profil</h2>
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
            Perubahan ini tersimpan di perangkat ini saja. Data akun utama tetap
            dikelola server sesuai{" "}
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

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="border-brand-800/10 rounded-2xl border bg-white p-5"
          >
            <p className="text-brand-700 text-sm">{s.label}</p>
            <p className="text-brand-900 mt-2 text-3xl font-extrabold">
              {s.value}
            </p>
            <p className="text-brand-700 mt-1 text-xs font-semibold">
              {s.note}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="border-brand-800/10 rounded-2xl border bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Aktivitas minggu ini</h2>
          <p className="text-brand-700 text-sm">
            Jumlah materi dan video yang dipelajari per hari
          </p>
          <div className="mt-6">
            <BarChart data={weekly} labels={days} highlight={-1} />
          </div>
        </div>

        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Lencana</h2>
          <p className="text-brand-700 text-sm">Diraih dari belajar rutin</p>
          <p className="text-brand-700 mt-5 text-sm leading-relaxed">
            Belum ada lencana. Lencana akan muncul setelah aktivitas belajar
            tercatat.
          </p>
        </div>
      </div>

      <div id="riwayat" className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Progres per kategori</h2>
          <div className="mt-6 space-y-5">
            {progress.map((p) => (
              <div key={p.title}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{p.title}</span>
                  <span className="text-brand-700">{p.value}%</span>
                </div>
                <div className="bg-sand mt-2 h-2.5 overflow-hidden rounded-full">
                  <div
                    className="bg-gold h-full rounded-full"
                    style={{ width: `${p.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-brand-800/10 rounded-2xl border bg-white p-6">
          <h2 className="text-lg font-bold">Riwayat belajar</h2>
          <p className="text-brand-700 mt-3 text-sm leading-relaxed">
            Belum ada riwayat belajar yang tercatat untuk akun ini.
          </p>
          <Link
            to="/materi"
            className="bg-leaf text-cream mt-4 inline-block rounded-full px-5 py-2.5 text-sm font-extrabold transition-opacity hover:opacity-90"
          >
            Mulai belajar dari materi
          </Link>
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
