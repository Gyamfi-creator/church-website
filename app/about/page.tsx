
export default function About() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="bg-blue-950 px-6 py-24 text-center text-white">
        <p className="font-semibold uppercase tracking-widest text-yellow-400">
          Discover C.O.P Nsesereso District,Ghana &nbsp;
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
          About Our Church
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-blue-100">
          A family united in worship, faith, love and service.
          Discover who we are and what we stand for.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-extrabold text-blue-950">
          Our Story
        </h2>

        <p className="mt-5 max-w-3xl leading-8 text-slate-600">
          THE CHURCH OF PENTECOST is a church community committed to bringing
          people together through worship, fellowship, spiritual
          growth and service.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <article className="rounded-2xl bg-slate-50 p-8">
            <h3 className="text-2xl font-bold text-blue-950">
              Our Vision
            </h3>
            <p className="mt-4 leading-7 text-slate-600">
              To build a united community of believers who grow
              in faith and share God&apos;s love.
            </p>
          </article>

          <article className="rounded-2xl bg-slate-50 p-8">
            <h3 className="text-2xl font-bold text-blue-950">
              Our Mission
            </h3>
            <p className="mt-4 leading-7 text-slate-600">
              To worship God, make disciples, serve our communities
              and strengthen relationships through Christ.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
