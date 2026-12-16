import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BarChart from "../components/BarChart";
import { deleteAccount, getSession } from "../lib/auth";

const stats = [
  { label: "Materi dipelajari", value: "0", note: "Belum ada aktivitas tercatat" },
  { label: "Video ditonton", value: "0", note: "Belum ada aktivitas tercatat" },
  { label: "Sesi belajar", value: "0", note: "Belum ada aktivitas tercatat" },
  { label: "Hari belajar beruntun", value: "0", note: "hari" },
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
  const [savedProfile, setSavedProfile] = useState(() => (user ? readProfile(user.email) : {}));
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: savedProfile.name ?? user?.name ?? "",
    kecamatan: savedProfile.kecamatan ?? "",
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
  const location = savedProfile.kecamatan ? `${savedProfile.kecamatan}, Deli Serdang` : "Deli Serdang, Sumatera Utara";

  function handleSaveProfile(event) {
    event.preventDefault();
    const nextProfile = {
      name: form.name.trim(),
      kecamatan: form.kecamatan.trim(),
    };
    localStorage.setItem(profileKey(user.email), JSON.stringify(nextProfile));
    setSavedProfile(nextProfile);
    setEditing(false);
    setNotice("Profil tersimpan di perangkat ini. Penyimpanan profil ke server menunggu endpoint dari tim backend.");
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
      <div className="flex flex-col gap-6 rounded-3xl bg-brand-800 p-8 text-cream md:flex-row md:items-center md:justify-between md:p-10">
        <div className="flex items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-gold text-2xl font-extrabold text-brand-950">
            {initials}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Profil {roleLabel}</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">{displayName}</h1>
            <p className="text-sm text-cream/75">{location}</p>
            <p className="text-sm text-cream/60">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <a
            href="#riwayat"
            className="rounded-full border border-cream/40 px-5 py-2.5 text-sm font-semibold hover:bg-cream/10"
          >
            Lihat riwayat
          </a>
          <button
            type="button"
            onClick={() => setEditing((value) => !value)}
            className="rounded-full bg-cream px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-white"
          >
            Edit profil
          </button>
        </div>
      </div>

      {notice && (
        <p role="status" className="mt-6 rounded-xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-brand-800">
          {notice}
        </p>
      )}

      {editing && (
        <form onSubmit={handleSaveProfile} className="mt-6 rounded-2xl border border-brand-800/10 bg-white p-6">
          <h2 className="text-lg font-bold text-brand-900">Edit profil</h2>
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
                onChange={(event) => setForm({ ...form, name: event.target.value })}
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
                onChange={(event) => setForm({ ...form, kecamatan: event.target.value })}
                placeholder="Contoh: Lubuk Pakam"
                className={inputClass}
              />
            </div>
          </div>
          <p className="mt-3 text-sm text-brand-700">
            Perubahan ini tersimpan di perangkat ini saja. Data akun utama tetap dikelola server sesuai{" "}
            <Link to="/etika-privasi" className="font-bold text-maroon underline">
              Kebijakan Privasi Data
            </Link>
            .
          </p>
          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              className="rounded-full bg-maroon px-5 py-2.5 text-sm font-extrabold text-cream transition-colors hover:bg-maroon-dark"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-brand-800/20 px-5 py-2.5 text-sm font-bold text-brand-800 hover:bg-sand"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-brand-800/10 bg-white p-5">
            <p className="text-sm text-brand-700">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-brand-900">{s.value}</p>
            <p className="mt-1 text-xs font-semibold text-brand-700">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-brand-800/10 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Aktivitas minggu ini</h2>
          <p className="text-sm text-brand-700">
            Jumlah materi dan video yang dipelajari per hari. Pencatatan aktivitas belajar belum terhubung ke server.
          </p>
          <div className="mt-6">
            <BarChart data={weekly} labels={days} highlight={-1} />
          </div>
        </div>

        <div className="rounded-2xl border border-brand-800/10 bg-white p-6">
          <h2 className="text-lg font-bold">Lencana</h2>
          <p className="text-sm text-brand-700">Diraih dari belajar rutin</p>
          <p className="mt-5 text-sm leading-relaxed text-brand-700">
            Belum ada lencana. Lencana akan muncul setelah aktivitas belajar tercatat.
          </p>
        </div>
      </div>

      <div id="riwayat" className="mt-6 rounded-2xl border border-brand-800/10 bg-white p-6">
        <h2 className="text-lg font-bold">Riwayat belajar</h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-700">
          Belum ada riwayat belajar yang tercatat untuk akun ini.
        </p>
        <Link
          to="/materi"
          className="mt-4 inline-block rounded-full bg-leaf px-5 py-2.5 text-sm font-extrabold text-cream transition-opacity hover:opacity-90"
        >
          Mulai belajar dari materi
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-maroon/25 bg-white p-6">
        <h2 className="text-lg font-bold text-maroon">Hapus akun</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-700">
          Sesuai komitmen privasi kami, Anda berhak menghapus akun dan data pribadi Anda dari server Tani Cerdas.
          Tindakan ini tidak dapat dibatalkan. Masukkan kata sandi untuk konfirmasi.
        </p>
        <form onSubmit={handleDeleteAccount} className="mt-4 flex flex-col gap-3 sm:flex-row">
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
            className="rounded-full bg-maroon px-5 py-3 text-sm font-extrabold text-cream transition-colors hover:bg-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Menghapus..." : "Hapus akun saya"}
          </button>
        </form>
        {deleteError && (
          <p role="alert" className="mt-3 rounded-xl bg-maroon/10 px-4 py-3 text-sm font-semibold text-maroon">
            {deleteError}
          </p>
        )}
      </div>
    </section>
  );
}
