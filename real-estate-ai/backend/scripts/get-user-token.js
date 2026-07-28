const pool = require("../db")

async function main() {
  const email = process.argv[2]
  const field = process.argv[3]

  if (!email || !field) {
    process.exit(1)
  }

  if (!["verify_token", "reset_token"].includes(field)) {
    process.exit(1)
  }

  const result = await pool.query(
    `SELECT ${field} FROM users WHERE email = $1`,
    [String(email).trim().toLowerCase()]
  )

  console.log(result.rows[0]?.[field] || "")
  await pool.end()
}

main().catch(() => {
  process.exit(1)
})

