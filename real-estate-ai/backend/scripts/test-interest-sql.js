const bcrypt = require("bcryptjs")
const pool = require("../db")

async function main() {
  const email = `direct_interest_${Date.now()}@example.com`
  const password = await bcrypt.hash("Pass1234!", 10)
  const userRes = await pool.query(
    "INSERT INTO users(name,email,password,is_verified) VALUES ($1,$2,$3,true) RETURNING id",
    ["Direct Interest", email, password]
  )
  const userId = userRes.rows[0].id

  const insert = await pool.query(
    "INSERT INTO interests (user_id,property_id) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING user_id, property_id",
    [userId, 10]
  )

  const fetch = await pool.query("SELECT * FROM interests WHERE user_id=$1", [userId])

  console.log(JSON.stringify({ userId, inserted: insert.rows, rows: fetch.rows }))
  await pool.end()
}

main().catch(async (err) => {
  console.error(err)
  try { await pool.end() } catch {}
  process.exit(1)
})
