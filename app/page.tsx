
import Link from "next/link";
import Image from "next/image";
import BibleVerse from "./BibleVerse";
import TenetsCarousel from "./TenetsCarousel";
import ChurchThemeProvider, {
  ChurchThemeBanner,
  ChurchHeroHeadline,
  ChurchThemeFooter,
} from "./ChurchTheme";
import { cacheLife } from "next/cache";

const ministries = [
  {
    number: "01",
    title: "Youth Ministry",
    description:
      "Empowering young people to grow in faith, discover their purpose, and serve God with passion.",
    icon: "✦",
    image: "/images/ministries/youth.jpg",
    imageAlt: "Young people gathered together for a youth fellowship",
  },
  {
    number: "02",
    title: "Men's Ministry",
    description:
      "Building godly men who lead their families, serve the church, and positively impact society.",
    icon: "✝",
    image: "/images/ministries/men-in-church.jpg",
    imageAlt: "A group of men seated inside a church listening to a pastor",
  },
  {
    number: "03",
    title: "Women's Ministry",
    description:
      "Encouraging women to grow spiritually, support one another, and fulfil their God-given purpose.",
    icon: "♡",
    image: "/images/ministries/women.jpg",
    imageAlt: "A woman worshipping with her hand raised in church",
  },
  {
    number: "04",
    title: "Children's Ministry",
    description:
      "Teaching children biblical values and helping them build a strong foundation in Christ.",
    icon: "☀",
    image: "/images/ministries/children-in-church.jpg",
    imageAlt: "Children raising their hands during a church ministry lesson",
  },
  {
    number: "05",
    title: "Evangelism Ministry",
    description:
      "Sharing the Gospel of Jesus Christ and reaching communities with the message of salvation.",
    icon: "◎",
    image: "/images/ministries/evangelism-preaching.jpg",
    imageAlt: "A man preaching to people outdoors with a Bible",
  },
  {
    number: "06",
    title: "Prayer Ministry",
    description:
      "Strengthening the church through prayer, intercession, and fellowship with God.",
    icon: "🙏",
    image: "/images/worship-background.png",
    imageAlt: "Church congregation worshipping together",
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <ChurchThemeProvider>
      <main className="overflow-x-hidden bg-white text-gray-900">

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative flex min-h-screen items-center bg-cover bg-center py-4 sm:py-8 lg:min-h-[760px] lg:py-20"
        style={{
          backgroundImage: "url('/images/worship-background.png')",
        }}
      >
        <div className="absolute inset-0 bg-[#071426]/85" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-6 px-4 py-4 sm:gap-10 sm:px-8 sm:py-8 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-10">

          {/* LEFT SIDE */}
          <div className="block w-full text-center opacity-100 lg:text-left">

            <div className="mx-auto mb-4 flex w-full flex-col items-center sm:mb-5 lg:mx-0">

              <span
                className="relative mb-3 flex h-4 w-4 items-center justify-center"
                aria-label="Welcome indicator"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-30" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.5)]" />
              </span>

              <p className="w-full text-center text-base font-extrabold uppercase leading-relaxed tracking-[0.10em] text-yellow-400 sm:text-xl lg:text-2xl xl:text-3xl">
                Welcome to C.O.P Nsesereso District, Ghana
              </p>
            </div>

            <ChurchThemeBanner />

            {/* MAIN HEADING */}
            <ChurchHeroHeadline />

            {/* HERO BUTTONS */}
            <div className="mt-6 flex flex-wrap justify-center gap-4 sm:mt-7 lg:justify-start">

              <Link
                href="/register"
                className="rounded-lg bg-yellow-400 px-7 py-3 text-sm font-bold text-gray-950 shadow-lg transition hover:bg-yellow-300 sm:text-base"
              >
                Join Our Church
              </Link>

              <Link
                href="#about"
                className="rounded-lg border border-white/70 px-7 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-gray-900 sm:text-base"
              >
                Learn More
              </Link>

            </div>
          </div>

          {/* ONE FAMILY CARD */}
          <div className="flex w-full justify-center lg:justify-end">

            <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-white/10 p-4 text-center shadow-2xl backdrop-blur-md sm:p-7">

              {/* NEW NSESERESO DISTRICT LOGO */}
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg sm:mb-4 sm:h-24 sm:w-24">
                <Image
                  src="/images/nsesereso-district-logo.png"
                  alt="The Church of Pentecost Nsesereso District logo"
                  width={96}
                  height={96}
                  className="h-full w-full object-contain"
                />
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-yellow-400 sm:text-xs sm:tracking-[0.25em]">
                One Church, One Family
              </p>

              <h2 className="mt-2 text-xl font-extrabold text-white sm:mt-3 sm:text-3xl">
                Growing Together in Christ
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-200">
                A family united in faith, love, worship, and service.
                There is a place for you here.
              </p>

              <div className="my-4 h-px bg-white/20 sm:my-5" />

              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-yellow-400">
                Word of God
              </p>

              <BibleVerse />

              <Link
                href="/register"
                className="mt-4 inline-block rounded-lg bg-yellow-400 px-6 py-2.5 text-sm font-bold text-gray-950 transition hover:bg-yellow-300 sm:mt-5"
              >
                Become Part of Us
              </Link>

            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="relative isolate overflow-hidden bg-gradient-to-br from-amber-50 via-white to-blue-50 px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-8 h-64 w-64 rounded-full bg-yellow-200/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-yellow-700 shadow-sm sm:text-xs">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-yellow-500"
              />
              About Our Church
            </p>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-blue-950 sm:text-4xl lg:text-5xl">
              <span className="block text-slate-700">Welcome to</span>
              C.O.P Nsesereso District
            </h2>

            <div className="mt-5 h-1 w-16 rounded-full bg-yellow-400" />

            <p className="mt-6 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              We are a Christ-centred church committed to preaching the
              Gospel, nurturing believers, and making a positive difference
              in our communities through the power of the Holy Spirit.
            </p>

            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Our desire is to see individuals and families experience
              God&apos;s love, grow in faith, and become active in the work
              of His Kingdom.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-blue-950 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-yellow-400 hover:text-blue-950"
            >
              Connect With Us
              <span aria-hidden="true" className="text-lg leading-none">
                →
              </span>
            </Link>
          </div>

          <div className="grid gap-4">
            <article className="rounded-3xl bg-blue-950 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-400 text-2xl text-blue-950 shadow-md">
                <span aria-hidden="true">✝</span>
              </div>
              <h3 className="text-2xl font-extrabold">Our Mission</h3>
              <p className="mt-3 text-sm leading-7 text-blue-100 sm:text-base">
                To proclaim the Gospel of Jesus Christ, make disciples,
                empower believers through the Holy Spirit, and transform
                society through Christian values and service.
              </p>
            </article>

            <article className="rounded-3xl border border-blue-100 bg-white/90 p-6 shadow-lg shadow-blue-950/5 sm:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-2xl text-yellow-700">
                <span aria-hidden="true">✦</span>
              </div>
              <h3 className="text-2xl font-extrabold text-blue-950">
                Our Vision
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                To be a Spirit-filled church raising faithful believers
                who influence their communities and the world for Christ.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* TENETS OF THE CHURCH OF PENTECOST */}
      <TenetsCarousel />

      {/* MINISTRIES SECTION */}
      <section
        id="ministries"
        className="bg-slate-50 px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <p className="inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-yellow-700 shadow-sm sm:text-xs">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-yellow-500"
              />
              Serve and Grow
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl lg:text-5xl">
              Our Ministries
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Discover opportunities to grow in faith, build relationships,
              and serve God through our church ministries.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map((ministry) => (
              <article
                key={ministry.number}
                className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-blue-950">
                  <Image
                    src={ministry.image}
                    alt={ministry.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-blue-950/70 via-blue-950/5 to-transparent"
                  />
                  <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-xl text-yellow-700 shadow-md backdrop-blur-sm">
                    {ministry.icon}
                  </span>
                  <span className="absolute bottom-4 right-4 text-sm font-extrabold tracking-widest text-white drop-shadow">
                    {ministry.number}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="text-xl font-extrabold text-blue-950">
                    {ministry.title}
                  </h3>
                  <div className="mt-3 h-1 w-12 rounded-full bg-yellow-400 transition-all duration-300 group-hover:w-16" />
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {ministry.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT / JOIN SECTION */}
      <section
        id="contact"
        className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#0b192b_0%,#102743_55%,#0b192b_100%)] px-5 py-16 text-white sm:px-8 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />
          <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-yellow-400/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-11 text-center shadow-2xl shadow-black/20 backdrop-blur-sm sm:px-12 sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-yellow-300/25 bg-yellow-300/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-yellow-300 sm:text-xs">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-yellow-300" />
            You Are Welcome Here
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Be Part of Our{" "}
            <span className="text-yellow-300">Church Family</span>
          </h2>

          <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-yellow-400" />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Whether you are new to the faith or looking for a church family,
            we welcome you. Come and worship, grow, and serve with us.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/register"
              className="group inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-yellow-400 px-7 py-3.5 text-sm font-extrabold text-gray-950 shadow-lg shadow-yellow-950/20 transition duration-200 hover:-translate-y-0.5 hover:bg-yellow-300 sm:w-auto sm:text-base"
            >
              Register With Us
              <span
                aria-hidden="true"
                className="text-lg leading-none transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>

            <Link
              href="/login"
              className="inline-flex min-h-14 w-full items-center justify-center rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition duration-200 hover:border-yellow-300/50 hover:bg-white/10 sm:w-auto sm:text-base"
            >
              Member Login
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#06101d] px-5 py-8 text-slate-400 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center gap-6 border-b border-white/10 pb-7 text-center md:flex-row md:justify-between md:text-left">
            <div className="flex items-center gap-3">
              <Image
                src="/images/nsesereso-district-logo.png"
                alt="The Church of Pentecost Nsesereso District logo"
                width={48}
                height={48}
                className="rounded-full bg-white p-1"
              />
              <div>
                <p className="text-sm font-extrabold tracking-wide text-white sm:text-base">
                  C.O.P Nsesereso District
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  The Church of Pentecost · Ghana
                </p>
              </div>
            </div>

            <ChurchThemeFooter />
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row sm:text-left">
            <p className="text-xs">
              © {currentYear} C.O.P Nsesereso District. All rights reserved.
            </p>
            <Link
              href="#home"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 transition hover:text-yellow-300"
            >
              Back to top <span aria-hidden="true">↑</span>
            </Link>
          </div>
        </div>
      </footer>
      </main>
    </ChurchThemeProvider>
  );
}
