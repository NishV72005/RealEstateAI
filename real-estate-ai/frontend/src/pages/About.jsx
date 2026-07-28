function About() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/30">
        <img
          src="https://source.unsplash.com/1600x600/?bangalore,india,city"
          alt="Welcome to Bangalore"
          className="h-72 w-full object-cover sm:h-80"
        />

        <div className="p-6 sm:p-8">
          <h2 className="text-3xl font-semibold text-white">Welcome to Bangalore</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">
            RegionEstate AI helps people explore Bangalore properties with practical filters,
            quick price comparisons, and data-backed insights in one place.
          </p>
          <p className="mt-3 text-base leading-7 text-slate-300">
            The purpose of this website is to make property decisions faster and clearer for
            buyers, renters, and researchers by combining listing exploration, price prediction,
            and location-focused tools.
          </p>
        </div>
      </div>
    </section>
  )
}

export default About
