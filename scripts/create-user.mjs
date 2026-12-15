import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const baseUrl = process.env.BASE_URL ?? "http://127.0.0.1:7457";
const rl = readline.createInterface({ input, output });

try {
  console.log("=== Tambah Akun Baru (via /api/auth/register) ===");
  const name = (await rl.question("Nama lengkap: ")).trim();
  const email = (await rl.question("Email: ")).trim();

  console.log("Pilih role:");
  console.log("  1) admin");
  console.log("  2) pengguna");
  const roleChoice = (await rl.question("Pilihan [1/2]: ")).trim();
  const role =
    roleChoice === "1" || roleChoice.toLowerCase() === "admin"
      ? "admin"
      : "pengguna";

  const password = await rl.question("Kata sandi (min. 8 karakter): ");

  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Gagal (${res.status}):`, data.error ?? data);
    process.exitCode = 1;
  } else {
    console.log("Berhasil membuat akun:");
    console.log(JSON.stringify(data, null, 2));
  }
} finally {
  rl.close();
}
