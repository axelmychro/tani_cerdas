import crypto from "node:crypto";
import database from "../database.js";

const name = "Administrator";
const email = "admin@tanicerdas.test";
const password = "AdminTani123!";

const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(password, salt, 64).toString("hex");
const passwordHash = `${salt}:${derived}`;

const existing = database
  .prepare("SELECT id FROM users WHERE email = ?")
  .get(email);

if (existing) {
  console.log("Akun Admin sudah tersedia.");
} else {
  database
    .prepare(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`
    )
    .run(name, email, passwordHash, "admin");

  console.log("Akun Admin berhasil dibuat.");
}

database.close();
