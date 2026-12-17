import crypto from "node:crypto";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

const localPackage = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")
);
const dbPath =
  process.env.DB_PATH ??
  new URL(`../${localPackage.name}.db`, import.meta.url).pathname;

const name = process.env.ADMIN_NAME.trim();
const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || password.length < 8) {
  console.error(
    "Set ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 8 karakter) sebelum menjalankan skrip."
  );
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(password, salt, 64).toString("hex");
const passwordHash = `${salt}:${derived}`;

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON;");

const existing = db
  .prepare("SELECT id, role FROM users WHERE email = ?")
  .get(email);

if (existing) {
  db.prepare(
    "UPDATE users SET role = 'penyuluh', password_hash = ? WHERE id = ?"
  ).run(passwordHash, existing.id);
  console.log(`Akun ${email} (id=${existing.id}) diperbarui menjadi penyuluh.`);
} else {
  const info = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES (?, ?, ?, 'penyuluh')`
    )
    .run(name, email, passwordHash);
  console.log(`Akun penyuluh dibuat: ${email} (id=${info.lastInsertRowid}).`);
}
