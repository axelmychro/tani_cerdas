import db from "../database.js";

const sessions = db
  .prepare(
    `
  SELECT user_id, expires_at, created_at
  FROM user_sessions
`
  )
  .all();

console.log("Data sesi pengguna:");
console.log(sessions);

db.close();
