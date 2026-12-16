import db from "./database.js";

const tables = db.prepare(`
  SELECT name
  FROM sqlite_master
  WHERE type = 'table'
  ORDER BY name
`).all();

console.log("DAFTAR TABEL DATABASE:");
console.table(tables);

db.close();
