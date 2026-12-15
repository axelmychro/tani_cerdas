import fs from "node:fs";
import Database from "better-sqlite3";

const localPackage = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

const isDevEnv = process.env.NODE_DEV === "1";

const database = new Database(`${localPackage.name}.db`, {
  verbose: isDevEnv ? console.log : undefined
});

database.pragma("foreign_keys = ON");

const schemaSql = fs.readFileSync(
  new URL("./schema.sql", import.meta.url),
  "utf8"
);
database.exec(schemaSql);

export default database;
