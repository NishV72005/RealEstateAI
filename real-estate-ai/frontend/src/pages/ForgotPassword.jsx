import { useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const res = await axios.post(`${API_BASE_URL}/forgot-password`, { email })
      setSuccess(res.data?.message || "If that email exists, a reset link has been sent.")
      setEmail("")
    } catch (err) {
      setError(err.response?.data?.error || "Could not send reset email")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Forgot Password</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            {loading ? "Sending..." : "Send reset link"}
          </button>

          <p className="text-sm text-slate-400">
            Back to{" "}
            <Link to="/login" className="text-cyan-300 hover:text-cyan-200">
              Login
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}

