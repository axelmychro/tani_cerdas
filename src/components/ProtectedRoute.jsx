import { Link, Navigate, useLocation } from "react-router-dom";
import { getSession } from "../lib/auth";

export default function ProtectedRoute({ roles, children }) {
  const location = useLocation();
  const user = getSession();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const roleAllowed = !roles || roles.includes(user.role);
  const penyuluhVerified = user.role !== "penyuluh" || user.status === "terverifikasi";

  if (!roleAllowed || !penyuluhVerified) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="mx-auto max-w-xl rounded-3xl border border-brand-800/10 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-maroon">
            Akses Terbatas
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-900">
            Halaman ini khusus Penyuluh terverifikasi
          </h1>
          <p className="mt-3 leading-relaxed text-brand-700">
            Panel admin digunakan untuk memvalidasi materi dan video pertanian.
            Demi mencegah misinformasi dosis pupuk dan pestisida, hanya Penyuluh
            Pertanian yang kredensialnya sudah terverifikasi yang dapat mengaksesnya.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/profil"
              className="rounded-full bg-maroon px-5 py-2.5 text-sm font-extrabold text-cream transition-colors hover:bg-maroon-dark"
            >
              Ke Profil Saya
            </Link>
            <Link
              to="/"
              className="rounded-full border border-brand-800/20 px-5 py-2.5 text-sm font-bold text-brand-800 transition-colors hover:bg-sand"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
