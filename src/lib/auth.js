const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");
const SESSION_KEY = "taniCerdas.session";
export const AUTH_EVENT = "tani-cerdas:auth-changed";

function startSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
  return user;
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export async function register({ name, email, password, role, institution }) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role, institution })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Pendaftaran gagal.");
  }

  if (data.pendingVerification) {
    return { user: data.user, pendingVerification: true };
  }

  return { user: startSession(data.user), pendingVerification: false };
}

export async function login({ email, password }) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Email atau kata sandi tidak sesuai.");
  }

  return startSession(data.user);
}

export async function deleteAccount({ email, password }) {
  const res = await fetch(`${API_BASE}/api/auth/account`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Gagal menghapus akun.");
  }

  logout();
  return data;
}
