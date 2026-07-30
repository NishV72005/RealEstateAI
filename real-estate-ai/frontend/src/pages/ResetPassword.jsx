import { useState } from "react"
import axios from "axios"
import { Link, useNavigate, useParams } from "react-router-dom"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      const res = await axios.post(`${API_BASE_URL}/reset-password`, {
        token,
        newPassword,
      })

      setSuccess(res.data?.message || "Password updated.")
      setTimeout(() => {
        navigate("/login")
      }, 1000)
    } catch (err) {
      setError(err.response?.data?.error || "Could not reset password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Reset Password</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-100 placeholder:text-slate-400"
            required
            minLength={6}
          />

          {error && <p className="text-sm text-red-300">{error}</p>}
          {success && <p className="text-sm text-emerald-300">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25 disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update password"}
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

