export default function PropertyCard({
  property,
  showInterestedAction = false,
  onAddInterest,
  addingInterest = false,
}) {
  return (
    <article className="glass-card glow-hover elevated-card group rounded-3xl p-5 hover:-translate-y-1 hover:border-cyan-300/30">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-cyan-300/80">
            {property.property_type || "Property"}
          </p>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
            {property.location || "Unknown location"}
          </h3>
        </div>
        <div className="rounded-2xl bg-cyan-400/10 px-3 py-2 text-right ring-1 ring-cyan-300/20">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Price</p>
          <p className="mt-1 text-base font-semibold text-cyan-300">Rs. {property.price}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-950/60 p-4 ring-1 ring-white/5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Area</p>
          <p className="mt-2 text-lg font-medium text-slate-100">{property.area || "NA"} sqft</p>
        </div>
        <div className="rounded-2xl bg-slate-950/60 p-4 ring-1 ring-white/5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">BHK</p>
          <p className="mt-2 text-lg font-medium text-slate-100">{property.bhk || "NA"}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
        <div className="rounded-2xl bg-white/[0.03] px-4 py-3">
          <span className="text-slate-500">Furnishing</span>
          <p className="mt-1 font-medium text-slate-100">{property.furnishing || "NA"}</p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] px-4 py-3">
          <span className="text-slate-500">Age</span>
          <p className="mt-1 font-medium text-slate-100">{property.age || "NA"} years</p>
        </div>
      </div>

      {showInterestedAction && (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => onAddInterest?.(property.id)}
            disabled={addingInterest}
            className="rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {addingInterest ? "Saving..." : "Interested"}
          </button>
        </div>
      )}
    </article>
  )
}
