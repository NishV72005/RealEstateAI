const pool = require("../db")

async function main() {
  const tableResult = await pool.query("SELECT to_regclass('public.interests') as interests_table")
  const usersColumns = await pool.query(
    "SELECT column_name FROM information_schema.columns WHERE table_name='users' ORDER BY ordinal_position"
  )
  console.log(
    JSON.stringify({
      interestsTable: tableResult.rows[0]?.interests_table || null,
      userColumns: usersColumns.rows.map((r) => r.column_name),
    })
  )
  await pool.end()
}

main().catch(async (err) => {
  console.error(err.message)
  try {
    await pool.end()
  } catch {}
  process.exit(1)
})
