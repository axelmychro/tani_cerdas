import crypto from "node:crypto";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(":");
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;

  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

const ALLOWED_ROLES = new Set(["admin", "penyuluh", "petani"]);

function normalizeRole(role) {
  const val = String(role ?? "petani")
    .trim()
    .toLowerCase();
  if (val === "pengguna") return "petani";
  return ALLOWED_ROLES.has(val) ? val : "petani";
}

function toPublicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.role === "penyuluh" ? "terverifikasi" : "aktif",
    institution: ""
  };
}

export default async function authRoutes(fastify, options) {
  const { database } = options;

  fastify.post("/api/auth/register", function (request, reply) {
    const { name, email, password, role = "petani" } = request.body ?? {};

    if (!name || !email || !password) {
      return reply
        .code(400)
        .send({ error: "Nama, email, dan kata sandi wajib diisi." });
    }

    if (String(password).length < 8) {
      return reply.code(400).send({ error: "Kata sandi minimal 8 karakter." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const cleanName = String(name).trim();
    const safeRole = normalizeRole(role);

    const existing = database
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(normalizedEmail);

    if (existing) {
      return reply.code(409).send({
        error: "Email sudah terdaftar. Silakan masuk dengan akun tersebut."
      });
    }

    const passwordHash = hashPassword(String(password));
    const info = database
      .prepare(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES (?, ?, ?, ?)`
      )
      .run(cleanName, normalizedEmail, passwordHash, safeRole);

    const created = database
      .prepare(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?"
      )
      .get(info.lastInsertRowid);

    const pendingVerification = safeRole === "penyuluh";

    return reply.code(201).send({
      user: {
        ...toPublicUser(created),
        status: pendingVerification ? "menunggu_verifikasi" : "aktif"
      },
      pendingVerification
    });
  });

  fastify.get("/api/users", function (request, reply) {
    const rows = database
      .prepare(
        "SELECT id, name, email, role, created_at FROM users ORDER BY id ASC"
      )
      .all();

    return reply.send({ data: rows });
  });

  fastify.post("/api/auth/login", function (request, reply) {
    const { email, password } = request.body ?? {};

    if (!email || !password) {
      return reply
        .code(400)
        .send({ error: "Email dan kata sandi wajib diisi." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userRow = database
      .prepare(
        "SELECT id, name, email, password_hash, role FROM users WHERE email = ?"
      )
      .get(normalizedEmail);

    if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
      return reply
        .code(401)
        .send({ error: "Email atau kata sandi tidak sesuai." });
    }

    return reply.send({ user: toPublicUser(userRow) });
  });

  fastify.delete("/api/auth/account", function (request, reply) {
    const { email, password } = request.body ?? {};

    if (!email || !password) {
      return reply.code(400).send({
        error: "Email dan kata sandi wajib diisi untuk menghapus akun."
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userRow = database
      .prepare("SELECT id, password_hash FROM users WHERE email = ?")
      .get(normalizedEmail);

    if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
      return reply
        .code(401)
        .send({ error: "Email atau kata sandi tidak sesuai." });
    }

    database.prepare("DELETE FROM users WHERE id = ?").run(userRow.id);

    return reply.send({ deleted: true, id: userRow.id });
  });
}
