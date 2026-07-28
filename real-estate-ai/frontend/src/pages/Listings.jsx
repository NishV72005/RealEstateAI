import { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"
import FilterBar from "../components/FilterBar"
import PropertyCard from "../components/PropertyCard"
import http from "../api/http"
import { getAccessToken } from "../api/session"

export default function Listings() {
  const [filters, setFilters] = useState({})
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [interestMessage, setInterestMessage] = useState("")
  const [interestError, setInterestError] = useState("")
  const [savingInterestId, setSavingInterestId] = useState(null)
  const isLoggedIn = Boolean(getAccessToken())

  useEffect(() => {
    const controller = new AbortController()

    const loadProperties = async () => {
      setLoading(true)
      setError("")

      try {
        const res = await axios.get("http://localhost:5000/properties", {
          params: {
            ...filters,
            page,
            pageSize: 12,
          },
          signal: controller.signal,
        })

        setData(res.data.items || [])
        setTotal(res.data.total || 0)
        setPage(res.data.page || 1)
        setTotalPages(res.data.totalPages || 1)
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return
        }

        setError("Unable to load properties right now.")
        setData([])
      } finally {
        setLoading(false)
      }
    }

    loadProperties()

    return () => {
      controller.abort()
    }
  }, [filters, page])

  const updateFilters = (nextFilters) => {
    setPage(1)
    setFilters(nextFilters)
  }

  const addInterest = async (propertyId) => {
    setInterestError("")
    setInterestMessage("")
    setSavingInterestId(propertyId)

    try {
      const response = await http.post("/add-interest", { property_id: propertyId })
      setInterestMessage(response.data?.message === "saved" ? "Saved to Interested In." : "Saved.")
    } catch (err) {
      setInterestError(err.response?.data?.error || "Could not save interest.")
    } finally {
      setSavingInterestId(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="glass-card surface-grid rounded-[36px] p-6 shadow-[0_30px_120px_rgba(8,15,35,0.45)] sm:p-8 lg:p-10">
        <div className="relative z-10 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300/85">
            Property Explorer
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Available Properties
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Explore all 1,000 dataset entries with category filters, clean pagination,
            and a layout designed for fast scanning.
          </p>
          <Link
            to={
              filters.location
                ? `/heatmap?location=${encodeURIComponent(filters.location)}`
                : "/heatmap"
            }
            className="mt-6 inline-flex rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
          >
            View Location Heatmap
          </Link>
        </div>

        <div className="relative z-10 mt-8">
          <FilterBar onChange={updateFilters} />
        </div>

        {interestMessage && (
          <div className="relative z-10 mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {interestMessage}
          </div>
        )}

        {interestError && (
          <div className="relative z-10 mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {interestError}
          </div>
        )}

        {loading && (
          <div className="glass-card relative z-10 mt-8 rounded-3xl px-6 py-10 text-center text-slate-300">
            Loading properties...
          </div>
        )}

        {!loading && error && (
          <div className="relative z-10 mt-8 rounded-3xl border border-red-600/30 bg-red-600/10 px-6 py-10 text-center text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && data.length > 0 && (
          <>
            <div className="relative z-10 mb-4 flex flex-wrap gap-2">
              {Object.entries(filters).map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-100"
                >
                  {k}: {v}
                </span>
              ))}
            </div>

            <div className="relative z-10 mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {data.map((property, index) => (
                <PropertyCard
                  key={`${property.location || "property"}-${property.price}-${index}`}
                  property={property}
                  showInterestedAction={isLoggedIn}
                  onAddInterest={addInterest}
                  addingInterest={savingInterestId === property.id}
                />
              ))}
            </div>

            <div className="glass-card relative z-10 mt-8 flex flex-col gap-4 rounded-3xl px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">
                Page {page} of {totalPages}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(current - 1, 1))}
                  disabled={page <= 1}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
                  disabled={page >= totalPages}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}

        {!loading && !error && data.length === 0 && (
          <div className="glass-card relative z-10 mt-8 rounded-3xl border-dashed px-6 py-10 text-center text-slate-400">
            No properties match the current filters.
          </div>
        )}
      </div>
    </section>
  )
}
