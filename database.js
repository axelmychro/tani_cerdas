import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";

const localPackage = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

const isDevEnv = process.env.NODE_DEV === "1";

const database = new DatabaseSync(`${localPackage.name}.db`, {
  timeout: 5000
});

database.exec("PRAGMA foreign_keys = ON;");

const schemaSql = fs.readFileSync(
  new URL("./sql/schema.sql", import.meta.url),
  "utf8"
);
database.exec(schemaSql);

if (isDevEnv) {
  console.log(`SQLite ready via node:sqlite -> ${localPackage.name}.db`);
}

export default database;
