import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AUTH_EVENT, getSession, logout } from "../lib/auth";
import logo from '../assets/logo-tani-cerdas.png'

const links = [
  { to: "/", label: "Beranda", end: true },
  { to: "/materi", label: "Materi" },
  { to: "/video", label: "Video" },
  { to: "/profil", label: "Profil" },
  { to: "/admin", label: "Admin" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(() => getSession());

  useEffect(() => {
    const syncUser = () => setUser(getSession());
    window.addEventListener(AUTH_EVENT, syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener(AUTH_EVENT, syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive ? "text-maroon" : "text-brand-700 hover:text-maroon"}`;

  const visibleLinks = links.filter((l) => {
    if (l.to === "/profil") return Boolean(user);
    if (l.to === "/admin") return user?.role === "penyuluh" && user?.status === "terverifikasi";
    return true;
  });

  const profilePath = user?.role === "penyuluh" ? "/admin" : "/profil";
  const initials = user
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "";

  function handleLogout() {
    logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-800/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
            <img
              src={logo}
              alt="Tani Cerdas"
              className="!h-full !w-full rounded-full object-cover"
            />
          </div>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-brand-900">TANI CERDAS</span>
            <span className="block text-xs text-brand-700">Deli Serdang</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {visibleLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={profilePath}
                className="flex items-center gap-2 rounded-full border border-brand-800/20 py-1.5 pl-1.5 pr-4 transition-colors hover:bg-sand"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-xs font-extrabold text-cream">
                  {initials}
                </span>
                <span className="leading-tight">
                  <span className="block max-w-32 truncate text-sm font-bold text-brand-900">{user.name}</span>
                  <span className="block text-xs capitalize text-brand-700">{user.role}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-semibold text-brand-700 transition-colors hover:text-maroon"
              >
                Keluar
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-maroon px-5 py-2.5 text-sm font-extrabold text-cream transition-colors hover:bg-maroon-dark"
            >
              Masuk
            </Link>
          )}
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
          {visibleLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-semibold text-brand-800 hover:bg-sand"
            >
              {l.label}
            </NavLink>
          ))}

          {user ? (
            <>
              <Link
                to={profilePath}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-semibold text-brand-800 hover:bg-sand"
              >
                Profil saya ({user.name})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-3 py-3 text-left text-base font-semibold text-maroon hover:bg-sand"
              >
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-maroon px-5 py-3 text-center text-base font-extrabold text-cream"
            >
              Masuk / Daftar
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
