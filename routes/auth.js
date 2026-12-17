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

function createSession(database, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  database
    .prepare(
      `INSERT INTO user_sessions (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`
    )
    .run(userId, tokenHash, expiresAt);

  return token;
}

export function authenticateRequest(database, request, reply) {
  const authorization = request.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    reply.code(401).send({ error: "Silakan login terlebih dahulu." });
    return;
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const session = database
    .prepare(
      `SELECT users.id, users.name, users.email, users.role,
              user_sessions.expires_at
       FROM user_sessions
       JOIN users ON users.id = user_sessions.user_id
       WHERE user_sessions.token_hash = ?`
    )
    .get(tokenHash);

  if (!session || new Date(session.expires_at).getTime() <= Date.now()) {
    database
      .prepare("DELETE FROM user_sessions WHERE token_hash = ?")
      .run(tokenHash);

    reply.code(401).send({ error: "Sesi tidak valid atau sudah kedaluwarsa." });
    return;
  }

  request.user = toPublicUser(session);
}

export default async function authRoutes(fastify, options) {
  const { database } = options;

  fastify.post("/api/auth/register", function (request, reply) {
    const { name, email, password, role } = request.body ?? {};

    if (!name || !email || !password) {
      return reply.code(400).send({
        error: "Nama, email, dan kata sandi wajib diisi."
      });
    }

    if (String(password).length < 8) {
      return reply.code(400).send({
        error: "Kata sandi minimal 8 karakter."
      });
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
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(info.lastInsertRowid);

    const token = createSession(database, created.id);

    return reply.code(201).send({
      user: toPublicUser(created),
      token,
      pendingVerification: safeRole === "penyuluh"
    });
  });

  fastify.put("/api/users/:id", function (request, reply) {
    const id = Number(request.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return reply.code(400).send({ error: "ID pengguna tidak valid." });
    }

    const existing = database
      .prepare(
        "SELECT id, name, email, role, password_hash FROM users WHERE id = ?"
      )
      .get(id);

    if (!existing) {
      return reply.code(404).send({ error: "Pengguna tidak ditemukan." });
    }

    const { name, email, role, password } = request.body ?? {};
    const nextName = name !== undefined ? String(name).trim() : existing.name;
    const nextEmail =
      email !== undefined ? String(email).trim().toLowerCase() : existing.email;
    const nextRole = role !== undefined ? normalizeRole(role) : existing.role;

    if (!nextName || !nextEmail) {
      return reply.code(400).send({ error: "Nama dan email wajib diisi." });
    }

    const duplicate = database
      .prepare("SELECT id FROM users WHERE email = ? AND id != ?")
      .get(nextEmail, id);
    if (duplicate) {
      return reply
        .code(409)
        .send({ error: "Email sudah digunakan oleh akun lain." });
    }

    if (password !== undefined && String(password).length > 0) {
      if (String(password).length < 8) {
        return reply
          .code(400)
          .send({ error: "Kata sandi baru minimal 8 karakter." });
      }
      const nextHash = hashPassword(String(password));
      database
        .prepare(
          "UPDATE users SET name = ?, email = ?, role = ?, password_hash = ? WHERE id = ?"
        )
        .run(nextName, nextEmail, nextRole, nextHash, id);
    } else {
      database
        .prepare("UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?")
        .run(nextName, nextEmail, nextRole, id);
    }

    const updated = database
      .prepare(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?"
      )
      .get(id);

    return reply.send({ data: updated });
  });

  fastify.delete("/api/users/:id", function (request, reply) {
    const id = Number(request.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return reply.code(400).send({ error: "ID pengguna tidak valid." });
    }

    const existing = database
      .prepare("SELECT id FROM users WHERE id = ?")
      .get(id);
    if (!existing) {
      return reply.code(404).send({ error: "Pengguna tidak ditemukan." });
    }

    database.prepare("DELETE FROM users WHERE id = ?").run(id);
    return reply.send({ deleted: true, id });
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
      return reply.code(400).send({
        error: "Email dan kata sandi wajib diisi."
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const userRow = database
      .prepare(
        "SELECT id, name, email, password_hash, role FROM users WHERE email = ?"
      )
      .get(normalizedEmail);

    if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
      return reply.code(401).send({
        error: "Email atau kata sandi tidak sesuai."
      });
    }

    const token = createSession(database, userRow.id);

    return reply.send({
      user: toPublicUser(userRow),
      token
    });
  });

  fastify.post("/api/auth/logout", function (request, reply) {
    authenticateRequest(database, request, reply);
    if (reply.sent) return;

    const token = request.headers.authorization.split(" ")[1];
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    database
      .prepare("DELETE FROM user_sessions WHERE token_hash = ?")
      .run(tokenHash);

    return reply.send({ loggedOut: true });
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
      return reply.code(401).send({
        error: "Email atau kata sandi tidak sesuai."
      });
    }

    database.prepare("DELETE FROM users WHERE id = ?").run(userRow.id);

    return reply.send({ deleted: true, id: userRow.id });
  });
}
