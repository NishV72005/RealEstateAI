const axios = require("axios")
const bcrypt = require("bcryptjs")
const pool = require("../db")

async function main() {
  const base = "http://127.0.0.1:5000"
  const email = `interest_check_${Date.now()}@example.com`
  const password = "Pass1234!"
  const hashed = await bcrypt.hash(password, 10)

  await pool.query(
    "INSERT INTO users(name,email,password,is_verified) VALUES ($1,$2,$3,true)",
    ["Interest Check", email, hashed]
  )

  const loginRes = await axios.post(`${base}/login`, { email, password })
  const token = loginRes.data.accessToken || loginRes.data.token

  await axios.post(
    `${base}/add-interest`,
    { property_id: 10 },
    { headers: { authorization: `Bearer ${token}` } }
  )

  const interestsRes = await axios.get(`${base}/my-interests`, {
    headers: { authorization: `Bearer ${token}` },
  })

  const interests = interestsRes.data || []
  const found = interests.some((p) => Number(p.id) === 10)

  console.log(
    JSON.stringify({
      email,
      interestedCount: interests.length,
      hasProperty10: found,
      sample: interests[0] || null,
    })
  )

  await pool.end()
}

main().catch(async (err) => {
  console.error(err.response?.data || err.message || err)
  try {
    await pool.end()
  } catch {}
  process.exit(1)
})
