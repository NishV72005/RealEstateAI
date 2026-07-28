import { useEffect, useRef, useState } from "react"
import { Link, NavLink } from "react-router-dom"
import { getAccessToken } from "../api/session"

const navLinkClass = ({ isActive }) =>
  `transition ${isActive ? "text-white" : "text-slate-300 hover:text-white"}`

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [warning, setWarning] = useState("")
  const isLoggedIn = Boolean(getAccessToken())
  const toolsRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!toolsRef.current || toolsRef.current.contains(event.target)) {
        return
      }

      setOpen(false)
      setWarning("")
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleToolsClick = () => {
    if (!isLoggedIn) {
      setWarning("You need to log in first to access this service.")
      return
    }

    setWarning("")
    setOpen(!open)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/75 shadow-[0_8px_28px_rgba(2,6,23,0.45)] backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-400/15 text-sm font-semibold text-cyan-300 ring-1 ring-cyan-300/20">
            EA
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-white">EstateAI</p>
            <p className="text-xs text-slate-400">Smart real estate insights</p>
          </div>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/login" className={navLinkClass}>
            Login
          </NavLink>
          <NavLink to="/register" className={navLinkClass}>
            Register
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            Profile
          </NavLink>

          <div ref={toolsRef} className="relative">
            <button
              onClick={handleToolsClick}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200 transition hover:border-cyan-300/30 hover:bg-white/10 hover:text-white"
            >
              Tools
            </button>

            {warning && (
              <div className="absolute right-0 top-14 w-72 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100 shadow-2xl">
                {warning}
              </div>
            )}

            {open && isLoggedIn && (
              <div className="glass-card absolute right-0 top-14 min-w-60 rounded-2xl p-2 shadow-2xl shadow-cyan-950/30">
                <NavLink
                  to="/predictor"
                  className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  onClick={() => setOpen(false)}
                >
                  Best Prop Rate Decider
                </NavLink>
                <NavLink
                  to="/heatmap"
                  className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  onClick={() => setOpen(false)}
                >
                  Location Heatmap
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
