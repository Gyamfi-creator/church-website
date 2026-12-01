
import Link from "next/link";
import Image from "next/image";
import BibleVerse from "./BibleVerse";
import TenetsCarousel from "./TenetsCarousel";
import { cacheLife } from "next/cache";

const ministries = [
  {
    number: "01",
    title: "Youth Ministry",
    description:
      "Empowering young people to grow in faith, discover their purpose, and serve God with passion.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Men's Ministry",
    description:
      "Building godly men who lead their families, serve the church, and positively impact society.",
    icon: "✝",
  },
  {
    number: "03",
    title: "Women's Ministry",
    description:
      "Encouraging women to grow spiritually, support one another, and fulfil their God-given purpose.",
    icon: "♡",
  },
  {
    number: "04",
    title: "Children's Ministry",
    description:
      "Teaching children biblical values and helping them build a strong foundation in Christ.",
    icon: "☀",
  },
  {
    number: "05",
    title: "Evangelism Ministry",
    description:
      "Sharing the Gospel of Jesus Christ and reaching communities with the message of salvation.",
    icon: "◎",
  },
  {
    number: "06",
    title: "Prayer Ministry",
    description:
      "Strengthening the church through prayer, intercession, and fellowship with God.",
    icon: "🙏",
  },
];

const churchTheme =
  "The Church Unleashed to Transform Society Through the Gospel and the Power of the Holy Spirit.";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <main className="overflow-x-hidden bg-white text-gray-900">

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative flex min-h-screen items-center bg-cover bg-center py-8 sm:py-12 lg:min-h-[760px] lg:py-20"
        style={{
          backgroundImage: "url('/images/worship-background.png')",
        }}
      >
        <div className="absolute inset-0 bg-[#071426]/85" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-10 px-5 py-6 sm:gap-12 sm:px-8 sm:py-10 lg:grid-cols-2 lg:gap-16 lg:px-10">

          {/* LEFT SIDE */}
          <div className="block w-full text-center opacity-100 lg:text-left">

            <div className="mx-auto mb-5 flex w-full flex-col items-center lg:mx-0">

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

            {/* MOVING CHURCH THEME */}
            <div className="mx-auto mb-7 flex max-w-full items-center overflow-hidden rounded-md border border-yellow-400/30 bg-black/30 py-2 lg:mx-0">

              <span className="z-10 shrink-0 bg-yellow-400 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-gray-950 sm:text-xs">
                THEME
              </span>

              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="news-ticker-track flex w-max items-center">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <span
                      key={index}
                      className="whitespace-nowrap px-5 text-xs font-semibold text-white sm:text-sm"
                    >
                      {churchTheme}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* MAIN HEADING */}
            <h1 className="hero-heading-reveal mx-auto block w-full max-w-3xl font-serif text-xl font-semibold leading-relaxed tracking-wide text-white/95 sm:text-2xl md:text-3xl lg:mx-0 lg:text-3xl xl:text-4xl">
              Empowered by the Holy Spirit and grounded in the Gospel, we are
              called to raise disciples, transform lives, and shine the light
              of Jesus Christ in every sphere of society.
            </h1>

            {/* HERO BUTTONS */}
            <div className="mt-7 flex flex-wrap justify-center gap-4 lg:justify-start">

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

            <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-white/10 p-5 text-center shadow-2xl backdrop-blur-md sm:p-7">

              {/* NEW NSESERESO DISTRICT LOGO */}
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg sm:h-24 sm:w-24">
                <Image
                  src="/images/nsesereso-district-logo.png"
                  alt="The Church of Pentecost Nsesereso District logo"
                  width={96}
                  height={96}
                  className="h-full w-full object-contain"
                />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-yellow-400">
                One Church, One Family
              </p>

              <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                Growing Together in Christ
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-200">
                A family united in faith, love, worship, and service.
                There is a place for you here.
              </p>

              <div className="my-5 h-px bg-white/20" />

              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-yellow-400">
                Word of God
              </p>

              <BibleVerse />

              <Link
                href="/register"
                className="mt-5 inline-block rounded-lg bg-yellow-400 px-6 py-2.5 text-sm font-bold text-gray-950 transition hover:bg-yellow-300"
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
        className="bg-white px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-yellow-600">
              About Our Church
            </p>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
              Welcome to C.O.P Nsesereso District
            </h2>

            <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base">
              We are a Christ-centred church committed to preaching the
              Gospel, nurturing believers, and making a positive difference
              in our communities through the power of the Holy Spirit.
            </p>

            <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
              Our desire is to see individuals and families experience
              God&apos;s love, grow in faith, and become active in the work
              of His Kingdom.
            </p>

            <Link
              href="/register"
              className="mt-7 inline-block rounded-lg bg-gray-900 px-7 py-3 text-sm font-bold text-white transition hover:bg-yellow-500 hover:text-gray-950"
            >
              Connect With Us
            </Link>
          </div>

          <div className="rounded-2xl bg-gray-50 p-7 shadow-sm sm:p-10">

            <div className="mb-5 text-4xl text-yellow-500">
              ✝
            </div>

            <h3 className="text-2xl font-extrabold text-gray-900">
              Our Mission
            </h3>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              To proclaim the Gospel of Jesus Christ, make disciples,
              empower believers through the Holy Spirit, and transform
              society through Christian values and service.
            </p>

            <div className="my-7 h-px bg-gray-200" />

            <h3 className="text-2xl font-extrabold text-gray-900">
              Our Vision
            </h3>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              To be a Spirit-filled church raising faithful believers
              who influence their communities and the world for Christ.
            </p>

          </div>
        </div>
      </section>

      {/* TENETS OF THE CHURCH OF PENTECOST */}
      <TenetsCarousel />

      {/* MINISTRIES SECTION */}
      <section
        id="ministries"
        className="bg-gray-50 px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-12 max-w-2xl text-center">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-yellow-600">
              Serve and Grow
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Our Ministries
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
              Discover opportunities to grow in faith, build relationships,
              and serve God through our church ministries.
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {ministries.map((ministry) => (
              <div
                key={ministry.number}
                className="group rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                <div className="flex items-center justify-between">

                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-yellow-100 text-xl text-yellow-700">
                    {ministry.icon}
                  </span>

                  <span className="text-sm font-bold text-gray-300">
                    {ministry.number}
                  </span>

                </div>

                <h3 className="mt-5 text-lg font-extrabold text-gray-900">
                  {ministry.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {ministry.description}
                </p>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CONTACT / JOIN SECTION */}
      <section
        id="contact"
        className="bg-[#0b192b] px-5 py-16 text-white sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-4xl text-center">

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-yellow-400">
            You Are Welcome Here
          </p>

          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Be Part of Our Church Family
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base">
            Whether you are new to the faith or looking for a church
            family, we welcome you. Come and worship, grow, and serve
            with us.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">

            <Link
              href="/register"
              className="rounded-lg bg-yellow-400 px-7 py-3 text-sm font-bold text-gray-950 transition hover:bg-yellow-300 sm:text-base"
            >
              Register With Us
            </Link>

            <Link
              href="/login"
              className="rounded-lg border border-white/50 px-7 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-gray-950"
            >
              Member Login
            </Link>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#06101d] px-5 py-7 text-center text-gray-400 sm:px-8">

        <p className="text-sm font-semibold text-white">
          C.O.P Nsesereso District, Ghana
        </p>

        <p className="mt-2 text-xs">
          {churchTheme}
        </p>

        <div className="mx-auto my-5 h-px max-w-5xl bg-white/10" />

        <p className="text-xs">
          © {currentYear} C.O.P Nsesereso District. All rights reserved.
        </p>

      </footer>
    </main>
  );
}
