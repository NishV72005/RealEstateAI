import { useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"
import AuthShell from "../components/AuthShell"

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
    <AuthShell
      eyebrow="Create Your Account"
      title="Join EstateAI"
      description="Create your account to save interests, verify properties, and access your profile from anywhere."
      points={[
        "Explore properties with filters and location insights.",
        "Save listings to your profile and revisit them later.",
        "Verify your account using email or the manual token box.",
      ]}
    >
      <div className="mb-6">
        <h2 className="text-3xl font-semibold text-white">Register</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Fill in the details below and we’ll send a verification message to your email.
        </p>
      </div>

      <form className="space-y-4" onSubmit={register}>
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-300">Name</span>
          <input
            type="text"
            placeholder="Your full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            autoComplete="name"
            required
          />
        </label>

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
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            autoComplete="new-password"
            required
          />
          <p className="text-xs text-slate-400">Use at least 6 characters.</p>
        </label>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-3 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <div className="flex flex-col gap-2 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Already verified?{" "}
            <Link to="/login" className="text-cyan-300 hover:text-cyan-200">
              Login here
            </Link>
          </p>
          <p>
            Need password help?{" "}
            <Link to="/forgot-password" className="text-cyan-300 hover:text-cyan-200">
              Reset password
            </Link>
          </p>
        </div>
      </form>

      {success && (
        <div className="mt-6 border-t border-white/10 pt-6">
          <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
            If the email doesn’t open on your phone, paste the verification token below.
          </div>

          <form className="mt-4 space-y-4" onSubmit={verifyByToken}>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-300">Verification token</span>
              <input
                type="text"
                placeholder="Paste verification token"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
                required
              />
            </label>
            <button
              type="submit"
              disabled={verifyingToken}
              className="w-full rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-3 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifyingToken ? "Verifying..." : "Verify Token"}
            </button>
          </form>
        </div>
      )}
    </AuthShell>
  )
}
