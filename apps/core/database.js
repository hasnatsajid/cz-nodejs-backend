import pg from "pg";
const { Pool } = pg;
import db_config from "./config.js";

const pool = new Pool({
  //   connectionString: process.env.DATABASE_URL,
  ssl: false,
  idleTimeoutMillis: 30000,
  ...db_config.db,
});

pool.on("connect", () => {
  console.log("Connected to the PostgreSQL database");
});

// pool.on("release", () => {
//   console.log("Released from the PostgreSQL database Pool");
// });

// pool.on("remove", () => {
//   console.log("Disconnected from the PostgreSQL database Pool");
// });

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
  process.exit(-1);
});

export default {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
};
