import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-brand-800 text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold tracking-tight">TANI CERDAS</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/75">
            Belajar bertani yang baik dan benar, lewat video dan materi yang mudah dipahami.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-gold">Jelajahi</p>
          <ul className="mt-4 space-y-2 text-sm text-cream/85">
            <li>
              <Link to="/materi" className="hover:text-white">
                Materi
              </Link>
            </li>
            <li>
              <Link to="/video" className="hover:text-white">
                Video
              </Link>
            </li>
            <li>
              <Link to="/etika-privasi" className="hover:text-white">
                Kode Etik &amp; Privasi Data
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-gold">Tentang</p>
          <p className="mt-4 text-sm text-cream/85">Untuk petani Deli Serdang, Sumatera Utara.</p>
        </div>
      </div>
      <div className="border-t border-cream/15 px-5 py-5 text-center text-xs text-cream/60">
        © 2026 Tani Cerdas Deli Serdang
      </div>
    </footer>
  );
}
