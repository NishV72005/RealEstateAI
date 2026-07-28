import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import http from "../api/http"
import { clearAuthTokens, getAccessToken, getRefreshToken } from "../api/session"
import PropertyCard from "../components/PropertyCard"

export default function Profile() {
  const [user, setUser] = useState(null)
  const [interests, setInterests] = useState([])
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const token = getAccessToken()

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        navigate("/login")
        return
      }

      try {
        const [userRes, interestRes] = await Promise.all([
          http.get("/me"),
          http.get("/my-interests"),
        ])

        setUser(userRes.data)
        setInterests(interestRes.data || [])
      } catch (err) {
        setError(err.response?.data?.error || "Unable to load profile")
      }
    }

    loadProfile()
  }, [navigate, token])

  const logout = () => {
    const refreshToken = getRefreshToken()

    http.post("/logout", { refreshToken })
      .catch(() => {})
      .finally(() => {
        clearAuthTokens()
        navigate("/login")
      })
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-white">My Profile</h1>
            <p className="mt-2 text-slate-300">{user?.name || "User"}</p>
            <p className="text-sm text-slate-400">{user?.email || ""}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-2xl border border-red-400/35 bg-red-400/10 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-400/20"
          >
            Sign Out
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <h2 className="mt-8 text-xl font-semibold text-white">Interested In</h2>
        {interests.length === 0 ? (
          <p className="mt-3 text-slate-400">No interested properties yet.</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {interests.map((property, index) => (
              <PropertyCard
                key={`${property.id || `${property.location}-${property.price}`}-${index}`}
                property={property}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
