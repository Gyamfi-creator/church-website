
import { cacheLife } from "next/cache";



const ministries = [
  {
    number: "01",
    title: "Youth Ministry",
    description:
      "Empowering young people to grow in faith, purpose and leadership.",
  },
  {
    number: "02",
    title: "Women's Ministry",
    description:
      "Building strong women through fellowship, prayer and service.",
  },
  {
    number: "03",
    title: "Men's Ministry",
    description:
      "Encouraging men to lead with faith, integrity and commitment.",
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <main className="min-h-screen bg-white text-slate-900">
     
<section
  id="home"
  className="relative isolate scroll-mt-28 overflow-hidden bg-blue-950 text-white"
  style={{
    backgroundImage: "url('/images/worship-background.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
>
  {/* Dark overlay */}
  <div className="absolute inset-0 -z-10 bg-blue-950/75" />

  <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">
    <div>
       <p className="mx-auto mb-5 flex max-w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-[13px] font-bold uppercase leading-relaxed tracking-[0.15em] text-yellow-400 animate-[fadeUp_0.8s_ease-out_both] sm:flex-row sm:flex-wrap sm:gap-2 sm:text-lg md:text-xl sm:tracking-[0.2em]">
  <span className="relative flex h-2 w-2 shrink-0">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-75"></span>
    <span className="relative inline-flex h-2 w-2 rounded-full bg-yellow-400"></span>
  </span>
  
  <span className="leading-relaxed">
    Welcome to C.O.P Nsesereso District, Ghana
  </span>
</p>

          
  


      <p className="hero-sub">
        Join a family where faith grows, lives are transformed, and everyone belongs.
      </p>

      <div className="hero-buttons">
        <button className="btn-yellow">Join Us This Sunday</button>
        <button className="btn-outline">Watch Online</button>
      </div>

 


  
      <p className="mt-6 max-w-lg text-lg leading-8 text-white">
        A place to worship, connect, serve and grow.
        Join our church family as we build stronger
        relationships and strengthen our faith together.
      </p>

      <div className="mt-9 flex flex-wrap gap-4">
        <a
          href="#join"
          className="rounded-lg bg-yellow-500 px-7 py-4 font-bold text-blue-950 transition duration-300 hover:scale-105 hover:bg-yellow-400"
        >
          Become a Member
        </a>

        <a
          href="#about"
          className="rounded-lg border border-white/60 px-7 py-4 transition duration-300 hover:bg-white hover:text-blue-950"
        >
          Learn More
        </a>
      </div>
    </div>

    <div className="flex min-h-80 items-center justify-center rounded-3xl border border-white/20 bg-blue-950/50 p-10 backdrop-blur-sm">
      <div className="text-center">
        <div className="mb-5 text-7xl text-yellow-400">✝</div>
        <h3 className="text-3xl font-bold">One Family</h3>
        <p className="mt-3 text-blue-100">
          United in Christ, Connected in Love.
        </p>
      </div>
    </div>
  </div>
</section>


      {/* About Section */}
      <section
        id="about"
        className="mx-auto max-w-7xl px-6 py-20 text-center"
      >
        <p className="font-bold uppercase tracking-widest text-yellow-600">
          Who We Are
        </p>

        <h2 className="mt-3 text-3xl font-extrabold text-blue-950">
          Welcome to Our Church Family
        </h2>

        <p className="mx-auto mt-5 max-w-3xl leading-8 text-slate-600">
          C.O.P, Nsesereso District,Ghana brings our church community together In worship, fellowship and service. We are a family of believers who support one another, grow in faith and share God's love with our communities.
          Discover our ministries, participate in church activities,
          connect with members and grow spiritually.
        </p>
      </section>

      {/* Ministries Section */}
      <section id="ministries" className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-center text-3xl font-extrabold text-blue-950">
            Our Ministries
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {ministries.map((ministry) => (
              <article
                key={ministry.number}
                className="rounded-2xl border bg-white p-8 shadow-sm"
              >
                <p className="text-3xl font-extrabold text-yellow-600">
                  {ministry.number}
                </p>

                <h3 className="mt-5 text-xl font-bold text-blue-950">
                  {ministry.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {ministry.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Join Us Section */}
     
<section
  className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950 px-6 py-24 text-white"
>
  {/* Decorative background elements */}
  <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-yellow-400/10 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

  <div
  id="contact"
  className="scroll-mt-28 relative mx-auto max-w-6xl"
>
    <div className="mx-auto max-w-3xl text-center">
      <p className="mb-5 font-bold uppercase tracking-[0.25em] text-yellow-400">
        A Place to Belong
      </p>

      <h2 className="animate-[fadeInUp_1s_ease-out] text-4xl font-extrabold leading-tight md:text-6xl">
        You're Always
        <span className="mt-2 block text-yellow-400">
          Welcome Here.
        </span>
      </h2>

      <p className="mx-auto mt-8 max-w-2xl text-lg leading-9 text-blue-100 md:text-xl">
        No matter where you are in your journey of faith,
        there is a place for you here. You are loved, you
        are valued, and you are welcome in God's family.
      </p>

      <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-200">
        Come as you are and experience the joy of worship,
        the warmth of fellowship, and the power of growing
        together in Christ. We cannot wait to welcome you!
      </p>

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        <a
          href="/contact"
          className="rounded-xl bg-yellow-500 px-8 py-4 font-bold text-blue-950 shadow-lg transition duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-yellow-400"
        >
          Plan Your Visit →
        </a>

        <a
          href="/register"
          className="rounded-xl border-2 border-white/60 px-8 py-4 font-bold text-white transition duration-300 hover:-translate-y-1 hover:border-yellow-400 hover:bg-white/10"
        >
          Join Our Church Family
        </a>
      </div>
    </div>

    {/* Church information */}
    <div className="mt-20 grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-white/10 p-8 shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:bg-white/15">
        <div className="mb-5 text-4xl text-yellow-400">✝</div>
        <h3 className="text-2xl font-bold">Join Us for Worship</h3>
        <p className="mt-4 leading-7 text-blue-100">
          Come together with us in prayer, praise, worship
          and the Word of God.
        </p>

        <div className="mt-6 space-y-3 text-blue-100">
          <p>
            <strong className="text-yellow-400">Sunday Service:</strong>
            <br />
            [Add Sunday service time]
          </p>
          <p>
            <strong className="text-yellow-400">Midweek Service:</strong>
            <br />
            [Add midweek service time]
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/10 p-8 shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:bg-white/15">
        <div className="mb-5 text-4xl text-yellow-400">📍</div>
        <h3 className="text-2xl font-bold">Find Our Church</h3>
        <p className="mt-4 leading-7 text-blue-100">
          We would love to meet you in person. Come and
          experience a welcoming community of believers.
        </p>

        <div className="mt-6">
          <p className="font-semibold text-yellow-400">
            Church Location
          </p>
          <p className="mt-2 leading-7 text-blue-100">
            [Add your church address and town]
          </p>

          <a
            href="/contact"
            className="mt-5 inline-block font-bold text-yellow-400 transition duration-300 hover:translate-x-2 hover:text-yellow-300"
          >
            Get Directions →
          </a>
        </div>
      </div>
    </div>

    <p className="mt-14 text-center text-sm italic text-blue-200">
      "For where two or three gather in my name, there am I with them."
      <span className="mt-2 block font-semibold text-yellow-400">
        Matthew 18:20
      </span>
    </p>
  </div>
</section>


      {/* Footer */}
      <footer
         id="footer"
        className="bg-slate-950 px-6 py-10 text-center text-slate-300"
      >
        <h2 className="text-xl font-bold text-white">
          Church<span className="text-yellow-500">Connect</span>
        </h2>

        <p className="mt-3 text-sm">
          Faith. Fellowship. Community.
        </p>

        <p className="mt-6 text-xs text-slate-500">
          © {currentYear} ChurchConnect. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
