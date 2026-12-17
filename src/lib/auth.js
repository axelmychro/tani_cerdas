
const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

const SESSION_KEY = "taniCerdas.session";
const TOKEN_KEY = "taniCerdas.token";

export const AUTH_EVENT = "tani-cerdas:auth-changed";

function startSession(user, token) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);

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

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthHeaders() {
  const token = getAuthToken();

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export function logout() {
  const token = getAuthToken();

  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);

  window.dispatchEvent(new Event(AUTH_EVENT));

  if (token) {
    fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).catch(() => {});
  }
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
    return {
      user: data.user,
      pendingVerification: true
    };
  }

  return {
    user: startSession(data.user, data.token),
    pendingVerification: false
  };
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

  return startSession(data.user, data.token);
}

export async function deleteAccount({ email, password }) {
  const res = await fetch(`${API_BASE}/api/auth/account`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders()
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Gagal menghapus akun.");
  }

  logout();
  return data;
}
