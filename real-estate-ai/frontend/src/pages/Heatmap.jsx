import { useEffect, useState } from "react"
import axios from "axios"
import { useSearchParams } from "react-router-dom"

function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(Math.round(value))
}

export default function Heatmap() {
  const [searchParams] = useSearchParams()
  const queryLocation = searchParams.get("location") || ""

  const [points, setPoints] = useState([])
  const [maxCount, setMaxCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    const loadHeatmap = async () => {
      setLoading(true)
      setError("")

      try {
        const res = await axios.get("http://localhost:5000/heatmap", {
          params: {
            location: queryLocation || undefined,
          },
          signal: controller.signal,
        })

        setPoints(res.data.points || [])
        setMaxCount(res.data.maxCount || 0)
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return
        }

        setError("Unable to load heatmap data right now.")
        setPoints([])
      } finally {
        setLoading(false)
      }
    }

    loadHeatmap()

    return () => {
      controller.abort()
    }
  }, [queryLocation])

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="rounded-[36px] border border-white/10 bg-[linear-gradient(135deg,rgba(15,23,42,0.92),rgba(15,23,42,0.72))] p-6 shadow-[0_30px_120px_rgba(8,15,35,0.45)] backdrop-blur-xl sm:p-8 lg:p-10">
        <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300/85">
          Location Intelligence
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Bangalore Location Heatmap
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          See which locations are hottest based on listing concentration, and open each
          area directly in Google Maps.
        </p>

        {queryLocation && (
          <p className="mt-4 inline-flex rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">
            Filtered by: {queryLocation}
          </p>
        )}

        {loading && (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-10 text-center text-slate-300">
            Loading heatmap...
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 rounded-3xl border border-red-600/30 bg-red-600/10 px-6 py-10 text-center text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && points.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-white/10 bg-white/[0.03] px-6 py-10 text-center text-slate-400">
            No heatmap locations found for this filter.
          </div>
        )}

        {!loading && !error && points.length > 0 && (
          <div className="mt-8 grid gap-4">
            {points.map((point) => {
              const intensity = maxCount > 0 ? point.count / maxCount : 0
              const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.location}, Bangalore`)}`

              return (
                <article
                  key={point.location}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-white">{point.location}</h2>
                      <p className="mt-2 text-sm text-slate-300">
                        Listings: {point.count} | Avg. Price: Rs. {formatNumber(point.avgPrice)} |
                        Avg. Area: {formatNumber(point.avgArea)} sqft
                      </p>
                    </div>

                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/20"
                    >
                      Open Map Link
                    </a>
                  </div>

                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-900/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime-400 via-yellow-300 to-red-400"
                      style={{ width: `${Math.max(8, intensity * 100)}%` }}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
