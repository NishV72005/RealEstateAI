import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { setAuthTokens } from "../api/session"

export default function OAuthSuccess() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    const accessToken = searchParams.get("accessToken") || ""
    const refreshToken = searchParams.get("refreshToken") || ""

    if (!accessToken || !refreshToken) {
      navigate("/login", { replace: true })
      return
    }

    setAuthTokens({ accessToken, refreshToken })
    navigate("/profile", { replace: true })
  }, [navigate, searchParams])

  return (
    <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h1 className="text-3xl font-semibold text-white">Signing you in...</h1>
        <p className="mt-4 text-sm text-slate-300">Completing Google authentication.</p>
      </div>
    </section>
  )
}

