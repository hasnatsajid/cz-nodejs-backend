// config.js
export default {
  db: {
    user: "postgres",
    host: "localhost",
    database: "cz_core",
    password: "mac123",
    port: 5432,
  },
  jwtSecret: "my-core_secret-circumz",
  accessTokenSecret: "cz-core_secret-access-token-circumz",
  refreshTokenSecret: "cz-core_secret-refresh-token-circumz",
};
