
const ministries = [
  {
    number: "01",
    title: "Youth Ministry",
    description:
      "Empowering young people to grow spiritually, discover their purpose and become leaders.",
  },
  {
    number: "02",
    title: "Women's Ministry",
    description:
      "Building strong women through fellowship, prayer, encouragement and service.",
  },
  {
    number: "03",
    title: "Men's Ministry",
    description:
      "Encouraging men to demonstrate faith, integrity, responsibility and leadership.",
  },
  {
    number: "04",
    title: "Children's Ministry",
    description:
      "Helping children discover God's love through teaching, prayer and fellowship.",
  },
  {
    number: "05",
    title: "Worship Ministry",
    description:
      "Leading the congregation into meaningful worship through music and praise.",
  },
  {
    number: "06",
    title: "Evangelism Ministry",
    description:
      "Sharing the message of Christ and reaching out to our communities.",
  },
];

export default function Ministries() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="bg-blue-950 px-6 py-24 text-center text-white">
        <p className="font-semibold uppercase tracking-widest text-yellow-400">
          Serving Together
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
          Our Ministries
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-blue-100">
          Discover your gifts, connect with others and find
          opportunities to serve God and our community.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {ministries.map((ministry) => (
            <article
              key={ministry.number}
              className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <p className="text-3xl font-extrabold text-yellow-600">
                {ministry.number}
              </p>

              <h2 className="mt-5 text-xl font-bold text-blue-950">
                {ministry.title}
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                {ministry.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
