import fs from "node:fs";
import Database from "better-sqlite3";
import Fastify from "fastify";

const localPackage = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

const isDevEnv = process.env.NODE_DEV === "1";

isDevEnv
  ? console.log("Hello, world. This is a development environment.")
  : null;

/*
 * Database
 */

const db = new Database(`${localPackage.name}.db`, {
  verbose: isDevEnv ? console.log : undefined
});
db.pragma("foreign_keys = ON");

const schemaSql = fs.readFileSync(
  new URL("./schema.sql", import.meta.url),
  "utf8"
);
db.exec(schemaSql);

/*
 * REST API
 */

const fastify = Fastify({
  logger: true
});
// Declare a route
fastify.get("/", function (request, reply) {
  reply.send({ hello: "world" });
});
// Run the server!
fastify.listen({ port: 7457 }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  // Server is now listening on ${address}
});
