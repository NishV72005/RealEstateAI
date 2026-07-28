import { useState } from "react"

export default function FilterBar({ onChange }) {
  const [filters, setFilters] = useState({})

  const change = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
  }

  const apply = () => {
    onChange(filters)
  }

  const clear = () => {
    setFilters({})
    onChange({})
  }

  return (
    <div className="mb-6 rounded border border-lime-300/50 bg-gradient-to-br from-lime-400 to-lime-500 p-4 shadow-[0_18px_44px_rgba(101,163,13,0.35)]">
      <div className="grid grid-cols-4 gap-4">
        <input
          name="location"
          placeholder="Location"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950 placeholder-lime-700"
          onChange={change}
        />

        <input
          name="minPrice"
          placeholder="Min Price"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950 placeholder-lime-700"
          onChange={change}
        />

        <input
          name="maxPrice"
          placeholder="Max Price"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950 placeholder-lime-700"
          onChange={change}
        />

        <input
          name="minArea"
          placeholder="Min Area"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950 placeholder-lime-700"
          onChange={change}
        />

        <input
          name="maxArea"
          placeholder="Max Area"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950 placeholder-lime-700"
          onChange={change}
        />

        <select
          name="sortBy"
          className="border border-lime-700 bg-lime-100 p-2 text-lime-950"
          onChange={change}
        >
          <option>Sort</option>
          <option value="price_asc">Price Up</option>
          <option value="price_desc">Price Down</option>
          <option value="area_asc">Area Up</option>
          <option value="area_desc">Area Down</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="mt-3">
        <button onClick={apply} className="mr-3 bg-lime-900 px-4 py-2 text-lime-100">
          Apply
        </button>

        <button
          onClick={clear}
          className="border border-lime-900 bg-lime-200 px-4 py-2 text-lime-950"
        >
          Clear
        </button>
      </div>
    </div>
  )
}
