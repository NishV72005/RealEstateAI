require("dotenv").config()
const express = require("express")
const axios = require("axios")
const cors = require("cors")
const fs = require("fs")
const path = require("path")
const crypto = require("crypto")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const nodemailer = require("nodemailer")
const { v4: uuidv4 } = require("uuid")
const { OAuth2Client } = require("google-auth-library")
const pool = require("./db")

const app = express()
const PORT = Number(process.env.PORT || 5000)
const SECRET = process.env.JWT_SECRET || "secret123"
const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || "15m"
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7)
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173"
const VERIFICATION_LINK_BASE =
  process.env.VERIFICATION_LINK_BASE || `${FRONTEND_URL}/verify-email`
const RESET_LINK_BASE = process.env.RESET_LINK_BASE || `${FRONTEND_URL}/reset-password`

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || ""
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || ""
const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI || "http://localhost:5000/auth/google/callback"
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || ""

const DATASET_PATH = path.join(__dirname, "..", "datasets", "bangalore_house_prices.csv")
const NUMERIC_FIELDS = ["area", "bhk", "bath", "balcony", "parking", "age", "price"]
const FILTER_FIELDS = [
  "location",
  "bhk",
  "bath",
  "balcony",
  "parking",
  "furnishing",
  "property_type",
  "age",
]
const DEFAULT_PAGE_SIZE = 12
const LOCATION_COORDINATES = {
  Banashankari: { lat: 12.9255, lng: 77.5468 },
  "Bannerghatta Road": { lat: 12.8939, lng: 77.5967 },
  Bellandur: { lat: 12.9352, lng: 77.6762 },
  "BTM Layout": { lat: 12.9166, lng: 77.6101 },
  "Electronic City": { lat: 12.8399, lng: 77.677 },
  Hebbal: { lat: 13.0352, lng: 77.597 },
  "HSR Layout": { lat: 12.9116, lng: 77.6474 },
  Indiranagar: { lat: 12.9719, lng: 77.6412 },
  Jayanagar: { lat: 12.925, lng: 77.5938 },
  "JP Nagar": { lat: 12.9063, lng: 77.5857 },
  Kengeri: { lat: 12.9137, lng: 77.4786 },
  Koramangala: { lat: 12.9352, lng: 77.6245 },
  "KR Puram": { lat: 13.008, lng: 77.6962 },
  Malleshwaram: { lat: 13.0034, lng: 77.5708 },
  Marathahalli: { lat: 12.9591, lng: 77.6974 },
  Rajajinagar: { lat: 12.9917, lng: 77.5553 },
  "Sarjapur Road": { lat: 12.9008, lng: 77.6838 },
  Uttarahalli: { lat: 12.9056, lng: 77.5455 },
  Whitefield: { lat: 12.9698, lng: 77.7499 },
  Yelahanka: { lat: 13.1007, lng: 77.5963 },
}

const googleClient = GOOGLE_CLIENT_ID
  ? new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI)
  : null

function parseCsv(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").trim()
  const [headerLine, ...lines] = raw.split(/\r?\n/)
  const headers = headerLine.split(",")

  return lines.map((line, index) => {
    const values = line.split(",")
    const row = { id: index + 1 }

    headers.forEach((header, index) => {
      const value = values[index]
      row[header] = NUMERIC_FIELDS.includes(header) ? Number(value) : value
    })

    return row
  })
}

function sortFilterValues(field, values) {
  const sortedValues = [...values]

  if (["bhk", "bath", "balcony", "parking", "age"].includes(field)) {
    return sortedValues.sort((a, b) => Number(a) - Number(b))
  }

  return sortedValues.sort((a, b) => String(a).localeCompare(String(b)))
}

function hasPlaceholderValue(value) {
  const normalized = String(value || "").trim().toLowerCase()
  return (
    !normalized ||
    normalized.includes("yourgmail") ||
    normalized.includes("your_gmail_app_password") ||
    normalized.includes("your_smtp_") ||
    normalized.includes("your_mailtrap_")
  )
}

function hasSmtpConfig() {
  return (
    !hasPlaceholderValue(process.env.SMTP_HOST) &&
    !hasPlaceholderValue(process.env.SMTP_USER) &&
    !hasPlaceholderValue(process.env.SMTP_PASS)
  )
}

function hasGmailConfig() {
  return (
    !hasPlaceholderValue(process.env.MAIL_USER) &&
    !hasPlaceholderValue(process.env.MAIL_PASS)
  )
}

function createMailerTransport() {
  if (hasSmtpConfig()) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
    })
  }

  if (hasGmailConfig()) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    })
  }

  return nodemailer.createTransport({ jsonTransport: true })
}

const transporter = createMailerTransport()
const usingMailFallback = !hasSmtpConfig() && !hasGmailConfig()

function getMailFrom() {
  return process.env.MAIL_FROM || process.env.MAIL_USER || "noreply@estateai.local"
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

function createAccessToken(userId) {
  return jwt.sign({ id: userId, type: "access" }, SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  })
}

function createRefreshToken() {
  return crypto.randomBytes(48).toString("hex")
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase()
}

async function sendEmail({ to, subject, html }) {
  const info = await transporter.sendMail({
    from: getMailFrom(),
    to,
    subject,
    html,
  })

  if (info && info.message) {
    console.log("Mail preview:", info.message.toString())
  }

  return info
}

async function issueTokens(userId) {
  const accessToken = createAccessToken(userId)
  const refreshToken = createRefreshToken()
  const refreshTokenHash = hashToken(refreshToken)
  const refreshExpiresAt = new Date(
    Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  )

  await pool.query(
    `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
    `,
    [userId, refreshTokenHash, refreshExpiresAt]
  )

  return {
    token: accessToken,
    accessToken,
    refreshToken,
    tokenType: "Bearer",
    accessTokenTtl: ACCESS_TOKEN_TTL,
  }
}

function auth(req, res, next) {
  const header = req.headers.authorization || ""
  const token = header.startsWith("Bearer ") ? header.slice(7) : header

  if (!token) {
    return res.status(401).json({ error: "No token" })
  }

  try {
    const decoded = jwt.verify(token, SECRET)

    if (decoded.type && decoded.type !== "access") {
      return res.status(401).json({ error: "Invalid token type" })
    }

    req.user = decoded
    return next()
  } catch {
    return res.status(401).json({ error: "Invalid token" })
  }
}

function getGoogleAuthUrl() {
  if (!googleClient || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REDIRECT_URI) {
    return null
  }

  return googleClient.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["openid", "email", "profile"],
  })
}

async function verifyGoogleIdToken(idToken) {
  if (!googleClient || !GOOGLE_CLIENT_ID) {
    throw new Error("Google OAuth is not configured")
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: GOOGLE_CLIENT_ID,
  })

  const payload = ticket.getPayload()
  if (!payload || !payload.email || !payload.sub || !payload.email_verified) {
    throw new Error("Invalid Google identity token")
  }

  return payload
}

async function upsertGoogleUser(payload) {
  const email = normalizeEmail(payload.email)
  const name = payload.name || payload.given_name || "Google User"
  const googleId = payload.sub

  const existingResult = await pool.query(
    "SELECT id, google_id FROM users WHERE email = $1",
    [email]
  )

  if (existingResult.rows.length === 0) {
    const placeholderPassword = await bcrypt.hash(uuidv4(), 10)
    const inserted = await pool.query(
      `
        INSERT INTO users (name, email, password, is_verified, google_id)
        VALUES ($1, $2, $3, true, $4)
        RETURNING id
      `,
      [name, email, placeholderPassword, googleId]
    )

    return inserted.rows[0].id
  }

  const user = existingResult.rows[0]
  await pool.query(
    `
      UPDATE users
      SET name = $1,
          google_id = $2,
          is_verified = true,
          verify_token = NULL,
          verify_token_expires_at = NULL
      WHERE id = $3
    `,
    [name, googleId, user.id]
  )

  return user.id
}

const properties = parseCsv(DATASET_PATH)
const filterOptions = FILTER_FIELDS.reduce((acc, field) => {
  acc[field] = sortFilterValues(field, [...new Set(properties.map((property) => property[field]))])
  return acc
}, {})

const allowedOrigins = [
  FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
]

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error("Not allowed by CORS"))
    },
  })
)
app.use(express.json())

async function ensureAuthSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false`)
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verify_token TEXT`)
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verify_token_expires_at TIMESTAMPTZ`)
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT`)
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMPTZ`)
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT`)

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS users_google_id_unique
    ON users(google_id)
    WHERE google_id IS NOT NULL
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id BIGSERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      revoked_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  await pool.query(
    `CREATE INDEX IF NOT EXISTS refresh_tokens_user_id_idx ON refresh_tokens(user_id)`
  )

  await pool.query(`
    CREATE TABLE IF NOT EXISTS interests (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      property_id INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, property_id)
    )
  `)
  await pool.query(
    `ALTER TABLE interests ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
  )

  await pool.query(`
    DO $$
    DECLARE
      constraint_name text;
    BEGIN
      SELECT tc.constraint_name
      INTO constraint_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
       AND tc.table_schema = kcu.table_schema
      WHERE tc.table_name = 'interests'
        AND tc.constraint_type = 'FOREIGN KEY'
        AND kcu.column_name = 'property_id'
      LIMIT 1;

      IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE interests DROP CONSTRAINT %I', constraint_name);
      END IF;
    END $$;
  `)
}

app.get("/auth/google/url", (req, res) => {
  const url = getGoogleAuthUrl()

  if (!url) {
    return res.status(400).json({ error: "Google OAuth is not configured" })
  }

  return res.json({ url })
})

app.get("/mail-status", (req, res) => {
  if (String(process.env.NODE_ENV || "").toLowerCase() === "production") {
    return res.status(404).json({ error: "Not found" })
  }

  return res.json({
    configured: !usingMailFallback,
    mode: usingMailFallback ? "jsonTransport (no real delivery)" : "smtp/gmail",
    from: getMailFrom(),
  })
})

app.get("/auth/google/start", (req, res) => {
  const url = getGoogleAuthUrl()

  if (!url) {
    return res.status(400).send("Google OAuth is not configured")
  }

  return res.redirect(url)
})

app.get("/auth/google/callback", async (req, res) => {
  try {
    if (!googleClient || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      return res.status(400).send("Google OAuth is not configured")
    }

    const { code, error } = req.query

    if (error) {
      return res.status(400).send(`Google OAuth failed: ${error}`)
    }

    if (!code) {
      return res.status(400).send("Missing Google authorization code")
    }

    const tokenResponse = await googleClient.getToken(String(code))
    const idToken = tokenResponse.tokens.id_token

    if (!idToken) {
      return res.status(400).send("Google did not return an ID token")
    }

    const payload = await verifyGoogleIdToken(idToken)
    const userId = await upsertGoogleUser(payload)
    const tokens = await issueTokens(userId)

    const redirectUrl =
      `${FRONTEND_URL}/oauth-success?accessToken=${encodeURIComponent(tokens.accessToken)}` +
      `&refreshToken=${encodeURIComponent(tokens.refreshToken)}`

    return res.redirect(redirectUrl)
  } catch {
    return res.status(500).send("Google login failed")
  }
})

app.post("/auth/google", async (req, res) => {
  try {
    const idToken = String(req.body.idToken || "")

    if (!idToken) {
      return res.status(400).json({ error: "idToken is required" })
    }

    const payload = await verifyGoogleIdToken(idToken)
    const userId = await upsertGoogleUser(payload)
    const tokens = await issueTokens(userId)

    return res.json(tokens)
  } catch (error) {
    return res.status(400).json({ error: error.message || "Google login failed" })
  }
})

app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" })
    }

    const normalizedEmail = normalizeEmail(email)
    const hashed = await bcrypt.hash(password, 10)
    const verifyToken = uuidv4()
    const verifyTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

    const existing = await pool.query(
      "SELECT id, is_verified FROM users WHERE email = $1",
      [normalizedEmail]
    )

    if (existing.rows.length > 0 && existing.rows[0].is_verified) {
      return res.status(400).json({ error: "User already exists" })
    }

    if (existing.rows.length > 0) {
      await pool.query(
        `
          UPDATE users
          SET name = $1,
              password = $2,
              verify_token = $3,
              verify_token_expires_at = $4,
              is_verified = false
          WHERE id = $5
        `,
        [name, hashed, verifyToken, verifyTokenExpiry, existing.rows[0].id]
      )
    } else {
      await pool.query(
        `
          INSERT INTO users (name, email, password, verify_token, verify_token_expires_at, is_verified)
          VALUES ($1, $2, $3, $4, $5, false)
        `,
        [name, normalizedEmail, hashed, verifyToken, verifyTokenExpiry]
      )
    }

    const verificationLink = `${VERIFICATION_LINK_BASE}/${verifyToken}`

    await sendEmail({
      to: normalizedEmail,
      subject: "Verify your EstateAI account",
      html: `<h3>Verify your account</h3><p>Click the link below:</p><a href="${verificationLink}">${verificationLink}</a><p>Or use this token:</p><h3>${verifyToken}</h3><p>Token expires in 24 hours.</p>`,
    })

    return res.json({
      message: "Verification email sent. Use the link or token to activate your account.",
    })
  } catch {
    return res.status(500).json({ error: "Registration failed" })
  }
})

app.post("/verify-token", async (req, res) => {
  try {
    const token = String(req.body.token || "").trim()

    if (!token) {
      return res.status(400).json({ error: "Token is required" })
    }

    const result = await pool.query(
      "SELECT id, verify_token_expires_at FROM users WHERE verify_token = $1",
      [token]
    )

    const user = result.rows[0]
    if (!user) {
      return res.status(400).json({ error: "Invalid token" })
    }

    if (!user.verify_token_expires_at || new Date(user.verify_token_expires_at) < new Date()) {
      return res.status(400).json({ error: "Token expired" })
    }

    await pool.query(
      `
        UPDATE users
        SET is_verified = true,
            verify_token = NULL,
            verify_token_expires_at = NULL
        WHERE id = $1
      `,
      [user.id]
    )

    return res.json({ message: "Email verified successfully. You can now login." })
  } catch {
    return res.status(500).json({ error: "Verification failed" })
  }
})

app.get("/verify/:token", async (req, res) => {
  try {
    const token = String(req.params.token || "")

    if (!token) {
      return res.status(400).send("Invalid verification token")
    }

    const result = await pool.query(
      "SELECT id, verify_token_expires_at FROM users WHERE verify_token = $1",
      [token]
    )

    const user = result.rows[0]

    if (!user) {
      return res.status(400).send("Invalid verification link")
    }

    if (!user.verify_token_expires_at || new Date(user.verify_token_expires_at) < new Date()) {
      return res.status(400).send("Verification link expired")
    }

    await pool.query(
      `
        UPDATE users
        SET is_verified = true,
            verify_token = NULL,
            verify_token_expires_at = NULL
        WHERE id = $1
      `,
      [user.id]
    )

    return res.send("Email verified successfully. You can now login.")
  } catch {
    return res.status(500).send("Verification failed")
  }
})

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const normalizedEmail = normalizeEmail(email)
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [normalizedEmail])

    const user = result.rows[0]
    if (!user) {
      return res.status(400).json({ error: "User not found" })
    }

    if (!user.is_verified) {
      return res.status(400).json({ error: "Email not verified" })
    }

    if (!user.password) {
      return res.status(400).json({ error: "Use Google login for this account" })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(400).json({ error: "Invalid password" })
    }

    const tokens = await issueTokens(user.id)
    return res.json(tokens)
  } catch {
    return res.status(500).json({ error: "Login failed" })
  }
})

app.post("/token/refresh", async (req, res) => {
  try {
    const incomingToken = String(req.body.refreshToken || "")

    if (!incomingToken) {
      return res.status(400).json({ error: "refreshToken is required" })
    }

    const tokenHash = hashToken(incomingToken)

    const result = await pool.query(
      `
        SELECT rt.id, rt.user_id, rt.expires_at, rt.revoked_at, u.is_verified
        FROM refresh_tokens rt
        JOIN users u ON u.id = rt.user_id
        WHERE rt.token_hash = $1
      `,
      [tokenHash]
    )

    const row = result.rows[0]

    if (!row || row.revoked_at || new Date(row.expires_at) < new Date()) {
      return res.status(401).json({ error: "Invalid refresh token" })
    }

    if (!row.is_verified) {
      return res.status(401).json({ error: "Email not verified" })
    }

    await pool.query(`UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`, [row.id])
    const tokens = await issueTokens(row.user_id)

    return res.json(tokens)
  } catch {
    return res.status(500).json({ error: "Could not refresh token" })
  }
})

app.post("/logout", async (req, res) => {
  try {
    const incomingToken = String(req.body.refreshToken || "")

    if (incomingToken) {
      const tokenHash = hashToken(incomingToken)
      await pool.query(
        `
          UPDATE refresh_tokens
          SET revoked_at = NOW()
          WHERE token_hash = $1 AND revoked_at IS NULL
        `,
        [tokenHash]
      )
    }

    return res.json({ message: "Logged out" })
  } catch {
    return res.status(500).json({ error: "Logout failed" })
  }
})

app.post("/forgot-password", async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email)

    if (!email) {
      return res.status(400).json({ error: "Email is required" })
    }

    const userResult = await pool.query(
      "SELECT id, is_verified FROM users WHERE email = $1",
      [email]
    )

    if (userResult.rows.length > 0 && userResult.rows[0].is_verified) {
      const token = uuidv4()
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000)

      await pool.query(
        `
          UPDATE users
          SET reset_token = $1,
              reset_token_expires_at = $2
          WHERE id = $3
        `,
        [token, expiresAt, userResult.rows[0].id]
      )

      const resetLink = `${RESET_LINK_BASE}/${token}`
      await sendEmail({
        to: email,
        subject: "Reset your EstateAI password",
        html: `<h3>Password reset request</h3><p>Use this link within 1 hour:</p><a href="${resetLink}">${resetLink}</a>`,
      })
    }

    return res.json({ message: "If that email exists, a reset link has been sent." })
  } catch {
    return res.status(500).json({ error: "Could not process password reset request" })
  }
})

app.post("/reset-password", async (req, res) => {
  try {
    const token = String(req.body.token || "")
    const newPassword = String(req.body.newPassword || "")

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and newPassword are required" })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" })
    }

    const userResult = await pool.query(
      "SELECT id, reset_token_expires_at FROM users WHERE reset_token = $1",
      [token]
    )

    const user = userResult.rows[0]
    if (!user) {
      return res.status(400).json({ error: "Invalid reset token" })
    }

    if (!user.reset_token_expires_at || new Date(user.reset_token_expires_at) < new Date()) {
      return res.status(400).json({ error: "Reset token expired" })
    }

    const hashed = await bcrypt.hash(newPassword, 10)

    await pool.query(
      `
        UPDATE users
        SET password = $1,
            reset_token = NULL,
            reset_token_expires_at = NULL,
            is_verified = true
        WHERE id = $2
      `,
      [hashed, user.id]
    )

    return res.json({ message: "Password reset successful" })
  } catch {
    return res.status(500).json({ error: "Could not reset password" })
  }
})

app.get("/me", auth, (req, res) => {
  pool.query("SELECT id, name, email FROM users WHERE id=$1", [req.user.id])
    .then((result) => {
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "User not found" })
      }

      return res.json(result.rows[0])
    })
    .catch(() => {
      return res.status(500).json({ error: "Could not fetch profile" })
    })
})

app.post("/add-interest", auth, async (req, res) => {
  try {
    const propertyId = Number(req.body.property_id)
    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return res.status(400).json({ error: "Valid property_id is required" })
    }

    const propertyExists = properties.some((property) => property.id === propertyId)
    if (!propertyExists) {
      return res.status(400).json({ error: "Property not found" })
    }

    await pool.query(
      "INSERT INTO interests (user_id,property_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [req.user.id, propertyId]
    )

    return res.json({ message: "saved" })
  } catch {
    return res.status(500).json({ error: "Could not save interest" })
  }
})

app.get("/my-interests", auth, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT property_id FROM interests WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    )
    const propertyIds = result.rows.map((row) => Number(row.property_id))
    const propertyMap = new Map(properties.map((property) => [property.id, property]))
    const seen = new Set()
    const matchedProperties = []

    for (const id of propertyIds) {
      const property = propertyMap.get(id)
      if (!property || seen.has(id)) {
        continue
      }

      seen.add(id)
      matchedProperties.push(property)
    }

    return res.json(matchedProperties)
  } catch {
    return res.status(500).json({ error: "Could not fetch interests" })
  }
})

app.get("/my-listings", auth, (req, res) => {
  const myListings = properties.filter((property) => property.userId === req.user.id)
  return res.json(myListings)
})

app.get("/properties", (req, res) => {
  const {
    location = "",
    bhk,
    bath,
    balcony,
    parking,
    furnishing,
    property_type,
    age,
    minPrice,
    maxPrice,
    minArea,
    maxArea,
    sortBy,
  } = req.query

  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1)
  const pageSize = Math.max(Number.parseInt(req.query.pageSize, 10) || DEFAULT_PAGE_SIZE, 1)

  const filteredProperties = properties.filter((property) => {
    if (location && !property.location.toLowerCase().includes(String(location).toLowerCase())) {
      return false
    }

    if (bhk && String(property.bhk) !== String(bhk)) {
      return false
    }

    if (bath && String(property.bath) !== String(bath)) {
      return false
    }

    if (balcony && String(property.balcony) !== String(balcony)) {
      return false
    }

    if (parking && String(property.parking) !== String(parking)) {
      return false
    }

    if (furnishing && property.furnishing !== furnishing) {
      return false
    }

    if (property_type && property.property_type !== property_type) {
      return false
    }

    if (age && String(property.age) !== String(age)) {
      return false
    }

    if (minPrice && property.price < Number(minPrice)) {
      return false
    }

    if (maxPrice && property.price > Number(maxPrice)) {
      return false
    }

    if (minArea && property.area < Number(minArea)) {
      return false
    }

    if (maxArea && property.area > Number(maxArea)) {
      return false
    }

    return true
  })

  if (sortBy === "price_asc") {
    filteredProperties.sort((a, b) => a.price - b.price)
  }

  if (sortBy === "price_desc") {
    filteredProperties.sort((a, b) => b.price - a.price)
  }

  if (sortBy === "area_asc") {
    filteredProperties.sort((a, b) => a.area - b.area)
  }

  if (sortBy === "area_desc") {
    filteredProperties.sort((a, b) => b.area - a.area)
  }

  if (sortBy === "newest") {
    filteredProperties.sort((a, b) => a.age - b.age)
  }

  const total = filteredProperties.length
  const totalPages = Math.max(Math.ceil(total / pageSize), 1)
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const items = filteredProperties.slice(startIndex, startIndex + pageSize)

  res.json({
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    filterOptions,
  })
})

app.get("/heatmap", (req, res) => {
  const { location = "" } = req.query
  const search = String(location).toLowerCase()

  const grouped = properties.reduce((acc, property) => {
    const locationName = property.location

    if (search && !String(locationName).toLowerCase().includes(search)) {
      return acc
    }

    if (!acc[locationName]) {
      acc[locationName] = { count: 0, totalPrice: 0, totalArea: 0 }
    }

    acc[locationName].count += 1
    acc[locationName].totalPrice += property.price
    acc[locationName].totalArea += property.area
    return acc
  }, {})

  const points = Object.entries(grouped)
    .map(([locationName, stats]) => {
      const coordinates = LOCATION_COORDINATES[locationName] || { lat: 12.9716, lng: 77.5946 }
      return {
        location: locationName,
        count: stats.count,
        avgPrice: Number((stats.totalPrice / stats.count).toFixed(2)),
        avgArea: Number((stats.totalArea / stats.count).toFixed(2)),
        lat: coordinates.lat,
        lng: coordinates.lng,
      }
    })
    .sort((a, b) => b.count - a.count)

  const maxCount = points.length > 0 ? points[0].count : 0

  res.json({
    points,
    maxCount,
    totalLocations: points.length,
  })
})

app.post("/predict", async (req, res) => {
  try {
    if (!ML_SERVICE_URL) {
      return res.status(503).json({ error: "ML service is not configured" })
    }

    const response = await axios.post(`${ML_SERVICE_URL}/predict-price`, req.body)

    res.json(response.data)
  } catch {
    res.status(500).json({ error: "ML service failed" })
  }
})

async function bootstrap() {
  await ensureAuthSchema()

  pool.query("SELECT NOW()", (err, result) => {
    if (err) {
      console.log(err)
    } else {
      console.log("DB Connected:", result.rows)
    }
  })

  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`)
  })
}

bootstrap().catch((error) => {
  console.error("Failed to start backend:", error)
  process.exit(1)
})
