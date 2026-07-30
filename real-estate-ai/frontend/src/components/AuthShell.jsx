export default function AuthShell({
  eyebrow,
  title,
  description,
  points = [],
  children,
  footer,
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch">
        <aside className="glass-card relative overflow-hidden rounded-[32px] p-6 shadow-[0_30px_120px_rgba(8,15,35,0.45)] sm:p-8 lg:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.16),transparent_36%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.18),transparent_32%)]" />
          <div className="relative z-10">
            <p className="text-sm font-medium uppercase tracking-[0.35em] text-cyan-300/80">
              {eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">{description}</p>

            {points.length > 0 && (
              <ul className="mt-8 space-y-3 text-sm text-slate-200">
                {points.map((point) => (
                  <li
                    key={point}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <div className="glass-card rounded-[32px] p-6 shadow-[0_30px_120px_rgba(8,15,35,0.45)] sm:p-8 lg:p-10">
          {children}
          {footer && <div className="mt-6 border-t border-white/10 pt-6">{footer}</div>}
        </div>
      </div>
    </section>
  )
}