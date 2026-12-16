import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

const localPackage = JSON.parse(
  fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")
);
const dbPath =
  process.env.DB_PATH ??
  new URL(`../${localPackage.name}.db`, import.meta.url).pathname;

const db = new DatabaseSync(dbPath, { readOnly: true });
const rows = db
  .prepare(
    `SELECT id, title, slug, youtube_id, category, duration_seconds, is_published, author_id, created_at
     FROM videos
     ORDER BY id ASC`
  )
  .all();

console.table(rows);
