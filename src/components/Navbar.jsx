import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Beranda", end: true },
  { to: "/materi", label: "Materi" },
  { to: "/video", label: "Video" },
  { to: "/profil", label: "Profil" },
  { to: "/admin", label: "Admin" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive ? "text-maroon" : "text-brand-700 hover:text-maroon"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-800/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-800 text-sm font-extrabold text-cream">TC</span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-brand-900">TANI CERDAS</span>
            <span className="block text-xs text-brand-700">Deli Serdang</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Buka menu"
          className="rounded-full border border-brand-800/20 px-4 py-2 text-sm font-semibold lg:hidden"
        >
          Menu
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-brand-800/10 px-5 py-3 lg:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-semibold text-brand-800 hover:bg-sand">
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
