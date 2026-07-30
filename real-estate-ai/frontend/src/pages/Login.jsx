import { useState } from "react"
import axios from "axios"
import { Link, useNavigate } from "react-router-dom"
import { setAuthTokens } from "../api/session"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const login = async (event) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await axios.post(`${API_BASE_URL}/login`, form)
      setAuthTokens(res.data || {})
      navigate("/profile")
    } catch (err) {
      setError(err.response?.data?.error || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Login</h1>

        <form className="mt-6 space-y-4" onSubmit={login}>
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

          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <a
            href={`${API_BASE_URL}/auth/google/start`}
            className="inline-block rounded-2xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Continue with Google
          </a>

          <p className="text-sm text-slate-400">
            Forgot password?{" "}
            <Link to="/forgot-password" className="text-cyan-300 hover:text-cyan-200">
              Reset it
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}
