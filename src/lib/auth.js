const USERS_KEY = "taniCerdas.users";
const SESSION_KEY = "taniCerdas.session";
export const AUTH_EVENT = "tani-cerdas:auth-changed";

const DEMO_USERS = [
  {
    id: "demo-petani",
    name: "Petani Demo",
    email: "petani@demo.tanicerdas.id",
    passwordHash: null,
    demoPassword: "petani123",
    role: "petani",
    status: "aktif",
    institution: "",
  },
  {
    id: "demo-penyuluh",
    name: "Penyuluh Demo",
    email: "penyuluh@demo.tanicerdas.id",
    passwordHash: null,
    demoPassword: "penyuluh123",
    role: "penyuluh",
    status: "terverifikasi",
    institution: "Dinas Pertanian Kabupaten Deli Serdang",
  },
];

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    institution: user.institution ?? "",
  };
}

function startSession(user) {
  const session = publicUser(user);
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(AUTH_EVENT));
  return session;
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
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  const exists =
    users.some((user) => user.email === normalizedEmail) || DEMO_USERS.some((user) => user.email === normalizedEmail);

  if (exists) {
    throw new Error("Email sudah terdaftar. Silakan masuk dengan akun tersebut.");
  }

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    role,
    status: role === "penyuluh" ? "menunggu_verifikasi" : "aktif",
    institution: role === "penyuluh" ? institution.trim() : "",
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, user]);

  if (user.status === "menunggu_verifikasi") {
    return { user: publicUser(user), pendingVerification: true };
  }

  return { user: startSession(user), pendingVerification: false };
}

export async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const demoUser = DEMO_USERS.find((user) => user.email === normalizedEmail);

  if (demoUser) {
    if (password !== demoUser.demoPassword) {
      throw new Error("Email atau kata sandi tidak sesuai.");
    }
    return startSession(demoUser);
  }

  const user = readUsers().find((item) => item.email === normalizedEmail);
  if (!user || user.passwordHash !== (await hashPassword(password))) {
    throw new Error("Email atau kata sandi tidak sesuai.");
  }

  if (user.status === "menunggu_verifikasi") {
    throw new Error(
      "Akun Penyuluh Anda masih menunggu verifikasi kredensial oleh admin. Anda akan dapat masuk setelah terverifikasi.",
    );
  }

  return startSession(user);
}
