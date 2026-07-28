const { Pool } = require("pg")

// Prefer a single DATABASE_URL (managed DB providers) but fall back to
// individual PG_* env vars or sensible local defaults for development.
let pool

if (process.env.DATABASE_URL) {
  // For many hosted Postgres providers (Render, Heroku, Supabase) a
  // single DATABASE_URL is provided. Enable TLS but allow providers that
  // don't require strict cert checking by default.
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false },
  })
} else {
  pool = new Pool({
    user: process.env.PGUSER || "postgres",
    host: process.env.PGHOST || "localhost",
    database: process.env.PGDATABASE || "estate_ai",
    password: process.env.PGPASSWORD || "newpassword123",
    port: Number(process.env.PGPORT || 5432),
  })
}

module.exports = pool
