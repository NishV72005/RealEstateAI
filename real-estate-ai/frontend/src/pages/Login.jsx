import { useState } from "react"
import axios from "axios"
import { Link, useNavigate } from "react-router-dom"
import { setAuthTokens } from "../api/session"
import AuthShell from "../components/AuthShell"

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
    <AuthShell
      eyebrow="Secure Access"
      title="Welcome back"
      description="Log in to save interests, check your profile, and continue where you left off."
      points={[
        "View your saved properties and profile history.",
        "Use Google sign-in or your email and password.",
        "Recover your account quickly with password reset.",
      ]}
    >
      <div className="mb-6">
        <h2 className="text-3xl font-semibold text-white">Login</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Enter your account details below to continue.
        </p>
      </div>

      <form className="space-y-4" onSubmit={login}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-300">Email</span>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            autoComplete="email"
            required
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-300">Password</span>
          <input
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-3 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <a
          href={`${API_BASE_URL}/auth/google/start`}
          className="flex w-full items-center justify-center rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          Continue with Google
        </a>

        <div className="flex flex-col gap-2 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Forgot password?{" "}
            <Link to="/forgot-password" className="text-cyan-300 hover:text-cyan-200">
              Reset it
            </Link>
          </p>
          <p>
            New here?{" "}
            <Link to="/register" className="text-cyan-300 hover:text-cyan-200">
              Create account
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  )
}
