import { useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [verifyToken, setVerifyToken] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const [verifyingToken, setVerifyingToken] = useState(false)

  const register = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      await axios.post(`${API_BASE_URL}/register`, form)
      setSuccess("Verification email sent. Use link from email or paste token below.")
      setForm({ name: "", email: "", password: "" })
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  const verifyByToken = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    setVerifyingToken(true)

    try {
      const res = await axios.post(`${API_BASE_URL}/verify-token`, {
        token: verifyToken,
      })

      setSuccess(res.data?.message || "Email verified successfully. You can now login.")
      setVerifyToken("")
    } catch (err) {
      setError(err.response?.data?.error || "Token verification failed")
    } finally {
      setVerifyingToken(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Register</h1>

        <form className="mt-6 space-y-4" onSubmit={register}>
          <input
            type="text"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            required
          />

          {error && <p className="text-sm text-red-300">{error}</p>}
          {success && <p className="text-sm text-emerald-300">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <p className="text-sm text-slate-400">
            Already verified?{" "}
            <Link to="/login" className="text-cyan-300 hover:text-cyan-200">
              Login here
            </Link>
          </p>
        </form>

        {success && (
          <form className="mt-6 space-y-4 border-t border-white/10 pt-6" onSubmit={verifyByToken}>
            <input
              type="text"
              placeholder="Paste verification token"
              value={verifyToken}
              onChange={(e) => setVerifyToken(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
              required
            />
            <button
              type="submit"
              disabled={verifyingToken}
              className="rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:opacity-50"
            >
              {verifyingToken ? "Verifying..." : "Verify Token"}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
