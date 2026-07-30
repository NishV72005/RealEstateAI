import { useEffect, useState } from "react"
import axios from "axios"
import { Link, useParams } from "react-router-dom"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://estate-ai-backend-wbfh.onrender.com"

export default function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState("Verifying your email...")
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let mounted = true

    const verify = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/verify/${token}`)

        if (!mounted) {
          return
        }

        setStatus(
          typeof res.data === "string"
            ? res.data
            : "Email verified successfully. You can now login."
        )
      } catch (err) {
        if (!mounted) {
          return
        }

        setFailed(true)
        setStatus(err.response?.data || "Verification failed")
      }
    }

    verify()

    return () => {
      mounted = false
    }
  }, [token])

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Email Verification</h1>
        <p className={`mt-4 text-sm ${failed ? "text-red-300" : "text-emerald-300"}`}>{status}</p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-2xl border border-cyan-300/30 bg-cyan-400/15 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/25"
        >
          Go to Login
        </Link>
      </div>
    </section>
  )
}

