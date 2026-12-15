import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, register } from "../lib/auth";

const ROLES = [
  {
    value: "petani",
    title: "Petani",
    desc: "Belajar materi, menonton video, dan mencatat progres belajar.",
  },
  {
    value: "penyuluh",
    title: "Penyuluh Pertanian / Admin",
    desc: "Memvalidasi dan memoderasi konten agar tidak ada misinformasi.",
  },
];

const inputClass =
  "w-full rounded-xl border border-brand-800/20 bg-white px-4 py-3 text-base text-brand-900 placeholder:text-brand-700/50 focus:border-gold focus:outline-none";
const labelClass = "mb-1.5 block text-sm font-bold text-brand-900";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("masuk");
  const [role, setRole] = useState("petani");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    institution: "",
  });
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "daftar";

  function update(field) {
    return (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (isRegister && form.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (isRegister && form.password !== form.confirmPassword) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    if (isRegister && !consent) {
      setError("Anda perlu menyetujui Kode Etik & Kebijakan Privasi Data terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const result = await register({ ...form, role });
        if (result.pendingVerification) {
          setNotice(
            "Pendaftaran diterima. Akun Penyuluh memerlukan verifikasi kredensial oleh admin sebelum dapat masuk dan memoderasi konten.",
          );
          setMode("masuk");
          return;
        }
        navigate("/profil");
      } else {
        const user = await login(form);
        const from = location.state?.from;
        const fromAllowed = from && (from !== "/admin" || user.role === "penyuluh");
        navigate(fromAllowed ? from : user.role === "penyuluh" ? "/admin" : "/profil");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <div className="mx-auto max-w-xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-maroon">
          Tani Cerdas Deli Serdang
        </p>
        <h1 className="mt-2 text-center text-3xl font-extrabold tracking-tight text-brand-900">
          {isRegister ? "Daftar Akun" : "Masuk ke Tani Cerdas"}
        </h1>
        <p className="mt-3 text-center text-brand-700">
          {isRegister
            ? "Buat akun untuk mencatat progres belajar dan menjaga data Anda tetap aman."
            : "Masuk untuk melanjutkan progres belajar pertanian Anda."}
        </p>

        <div className="mt-8 grid grid-cols-2 rounded-full border border-brand-800/15 bg-sand p-1">
          {[
            { value: "masuk", label: "Masuk" },
            { value: "daftar", label: "Daftar" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => switchMode(tab.value)}
              className={`rounded-full py-2.5 text-sm font-bold transition-colors ${
                mode === tab.value ? "bg-brand-800 text-cream" : "text-brand-700 hover:text-maroon"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-3xl border border-brand-800/10 bg-white p-6 shadow-sm md:p-8"
        >
          {isRegister && (
            <fieldset>
              <legend className={labelClass}>Saya mendaftar sebagai</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {ROLES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRole(item.value)}
                    aria-pressed={role === item.value}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      role === item.value
                        ? "border-leaf bg-leaf-soft"
                        : "border-brand-800/15 bg-cream hover:border-brand-800/40"
                    }`}
                  >
                    <span className="block text-sm font-extrabold text-brand-900">{item.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-brand-700">{item.desc}</span>
                  </button>
                ))}
              </div>
              {role === "penyuluh" && (
                <p className="mt-3 rounded-xl bg-sand px-4 py-3 text-sm leading-relaxed text-brand-800">
                  Demi mencegah misinformasi dosis pupuk dan pestisida, akun Penyuluh memerlukan{" "}
                  <strong>verifikasi kredensial</strong> oleh admin sebelum dapat memvalidasi atau memoderasi konten.
                </p>
              )}
            </fieldset>
          )}

          <div className="mt-5 space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="name" className={labelClass}>
                  Nama lengkap
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="Contoh: Budi Santoso"
                  className={inputClass}
                />
              </div>
            )}

            {isRegister && role === "penyuluh" && (
              <div>
                <label htmlFor="institution" className={labelClass}>
                  Instansi / Balai Penyuluhan
                </label>
                <input
                  id="institution"
                  type="text"
                  required
                  value={form.institution}
                  onChange={update("institution")}
                  placeholder="Contoh: BPP Kecamatan Lubuk Pakam"
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={update("email")}
                placeholder="nama@email.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={form.password}
                onChange={update("password")}
                placeholder={isRegister ? "Minimal 8 karakter" : "Kata sandi Anda"}
                className={inputClass}
              />
            </div>

            {isRegister && (
              <div>
                <label htmlFor="confirmPassword" className={labelClass}>
                  Ulangi kata sandi
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={update("confirmPassword")}
                  placeholder="Ulangi kata sandi"
                  className={inputClass}
                />
              </div>
            )}
          </div>

          {isRegister && (
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-cream p-4 text-sm leading-relaxed text-brand-800">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#4f7a2a]"
              />
              <span>
                Saya menyetujui{" "}
                <Link to="/etika-privasi" className="font-bold text-maroon underline">
                  Kode Etik &amp; Kebijakan Privasi Data
                </Link>
                . Saya memahami bahwa data petani Deli Serdang, seperti lokasi lahan dan progres belajar, hanya
                digunakan untuk keperluan edukasi dan{" "}
                <strong>tidak akan disalahgunakan atau dijual ke pihak ketiga</strong>.
              </span>
            </label>
          )}

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-maroon/10 px-4 py-3 text-sm font-semibold text-maroon">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-5 rounded-xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-brand-800">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-full bg-maroon py-3.5 text-base font-extrabold text-cream transition-colors hover:bg-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Memproses..." : isRegister ? "Daftar Sekarang" : "Masuk"}
          </button>

          {!isRegister && (
            <div className="mt-5 rounded-2xl bg-sand px-4 py-3 text-sm leading-relaxed text-brand-800">
              <p className="font-bold">Akun demo untuk pengujian:</p>
              <p>Petani — petani@demo.tanicerdas.id / petani123</p>
              <p>Penyuluh — penyuluh@demo.tanicerdas.id / penyuluh123</p>
            </div>
          )}
        </form>

        <p className="mt-5 text-center text-sm text-brand-700">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
          <button
            type="button"
            onClick={() => switchMode(isRegister ? "masuk" : "daftar")}
            className="font-bold text-maroon hover:underline"
          >
            {isRegister ? "Masuk di sini" : "Daftar di sini"}
          </button>
        </p>
      </div>
    </section>
  );
}
