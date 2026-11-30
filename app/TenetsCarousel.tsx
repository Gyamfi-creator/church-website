"use client";

import { useEffect, useState } from "react";

const tenets = [
  {
    number: "01",
    title: "The Bible",
    description:
      "We believe in the divine inspiration and authority of the Holy Scriptures. The Bible is infallible, final in authority, comprehensive and all-sufficient.",
    scriptures: "2 Timothy 3:16–17; 2 Peter 1:20–21",
  },
  {
    number: "02",
    title: "The One True God",
    description:
      "We believe in the One True God, Elohim, Maker of the universe, revealed as the Triune God: Father, Son and Holy Spirit. He is Omnipotent, Omnipresent and Omniscient.",
    scriptures:
      "Genesis 1:1, 26; Matthew 3:16–17; Matthew 28:19; 2 Corinthians 13:14",
  },
  {
    number: "03",
    title: "The Depraved Nature of Humanity",
    description:
      "We believe that all have sinned and fallen short of God's glory. Humanity needs repentance and regeneration and is subject to eternal punishment without salvation.",
    scriptures:
      "Genesis 3:1–19; Isaiah 53:6; Romans 3:23; Romans 6:23; Acts 2:38; John 3:3, 5; Titus 3:5",
  },
  {
    number: "04",
    title: "The Saviour",
    description:
      "We believe humanity's need for a Saviour has been met in Jesus Christ through His Deity, Virgin Birth, Atoning Death, Resurrection, Ascension, abiding Intercession and Second Coming.",
    scriptures:
      "Matthew 1:21; John 4:42; Philippians 2:6–11; Isaiah 7:14; Hebrews 9:22; Matthew 28:5–7; Acts 1:9–11; Hebrews 7:25",
  },
  {
    number: "05",
    title: "Repentance, Justification and Sanctification",
    description:
      "We believe all people must repent and confess their sins before God. Through faith in the death of Jesus Christ, believers are justified and sanctified by the Holy Spirit and receive eternal life.",
    scriptures:
      "Luke 15:7; Acts 2:38; Acts 3:19; Romans 4:25; Romans 5:1; 1 Corinthians 1:30; John 17:2–3",
  },
  {
    number: "06",
    title: "The Ordinances of Baptism and the Lord's Supper",
    description:
      "We believe in water baptism by immersion for converts who have attained a responsible age, and in the Lord's Supper or Holy Communion for members in full fellowship.",
    scriptures:
      "Matthew 3:16; Matthew 28:19; Mark 16:16; Acts 2:38; Mark 10:13–16; Luke 22:19–20; 1 Corinthians 11:23–33",
  },
  {
    number: "07",
    title: "Baptism, Gifts and Fruit of the Holy Spirit",
    description:
      "We believe in the baptism of the Holy Spirit for all believers, with speaking in tongues as the initial evidence, and in the operation of the gifts and fruit of the Holy Spirit.",
    scriptures:
      "Joel 2:28–29; Acts 2:3–4, 38–39; Acts 10:44–46; Acts 19:16; Romans 12:6–8; Galatians 5:22–23; 1 Corinthians 12:8–11",
  },
  {
    number: "08",
    title: "Divine Healing",
    description:
      "We believe healing from sicknesses and diseases is provided for God's people through the atonement. The Church is not opposed to medication by qualified medical practitioners.",
    scriptures:
      "Isaiah 53:4–5; Matthew 8:7–17; Mark 16:17–18; Luke 13:10–16; Acts 10:38; James 5:14–16",
  },
  {
    number: "09",
    title: "Tithes and Offerings",
    description:
      "We believe in tithing and giving freewill offerings to advance the Kingdom of God. We also believe that God blesses a cheerful giver.",
    scriptures:
      "Genesis 14:18–20; Malachi 3:6–10; Matthew 23:23; Acts 20:35; Hebrews 7:1–4; 2 Corinthians 9:1–9",
  },
  {
    number: "10",
    title: "The Second Coming and the Next Life",
    description:
      "We believe in the Second Coming of Christ and the resurrection of both the saved and the unsaved: the saved to eternal life and the unsaved to damnation.",
    scriptures:
      "Daniel 12:2; Mark 13:26; John 5:28–29; Acts 1:11; Acts 10:42; Romans 2:7–11; Romans 6:23",
  },
  {
    number: "11",
    title: "Marriage and Family Life",
    description:
      "We believe marriage is ordained by God as a lifelong union between a man and a woman. It provides mutual help, fellowship and comfort, and a foundation for raising children in love, obedience to God and responsible citizenship.",
    scriptures:
      "Genesis 2:18, 21–25; Matthew 19:4–6; 1 Corinthians 7:1–2",
  },
];

export default function TenetsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % tenets.length);
    }, 60000);

    return () => window.clearInterval(timer);
  }, []);

  const currentTenet = tenets[activeIndex];

  const previousTenet = () => {
    setActiveIndex(
      (current) => (current - 1 + tenets.length) % tenets.length
    );
  };

  const nextTenet = () => {
    setActiveIndex((current) => (current + 1) % tenets.length);
  };

  return (
    <section
      id="tenets"
      className="bg-white px-4 py-12 sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-5xl">
        {/* SECTION HEADING */}
        <div className="mb-6 text-center sm:mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-yellow-600 sm:text-sm">
            Our Foundation of Faith
          </p>

          <h2 className="text-2xl font-extrabold uppercase leading-tight text-[#0b192b] sm:text-3xl md:text-4xl">
            The Tenets of The Church of Pentecost
          </h2>

          <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-yellow-500" />
        </div>

        {/* TENET CARD */}
        <div className="relative overflow-hidden rounded-2xl border border-yellow-200 bg-[#0b192b] p-5 text-white shadow-xl sm:p-7">
          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border-[25px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full border-[25px] border-yellow-400/10" />

          <div className="relative z-10">
            {/* CARD TOP */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full border border-yellow-400/40 bg-yellow-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-yellow-300">
                Tenet {currentTenet.number} of 11
              </span>

              <span className="text-xs font-medium text-white/60">
                The Church of Pentecost
              </span>
            </div>

            {/* TENET CONTENT */}
            <div
              key={currentTenet.number}
              className="animate-fade-in-up"
              aria-live="polite"
            >
              <h3 className="mb-3 text-xl font-extrabold leading-snug text-yellow-400 sm:text-2xl md:text-3xl">
                {currentTenet.title}
              </h3>

              <p className="max-w-4xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7">
                {currentTenet.description}
              </p>

              {/* SCRIPTURE REFERENCES */}
              <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-yellow-400">
                  Biblical References
                </p>

                <p className="text-sm leading-6 text-white/80">
                  {currentTenet.scriptures}
                </p>
              </div>
            </div>

            {/* NAVIGATION */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={previousTenet}
                className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-yellow-400 hover:bg-yellow-400 hover:text-[#0b192b]"
              >
                ← Previous
              </button>

              <span className="text-xs font-medium text-white/60">
                Automatically changes every 1 minute
              </span>

              <button
                type="button"
                onClick={nextTenet}
                className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-bold text-[#0b192b] transition hover:bg-yellow-300"
              >
                Next →
              </button>
            </div>

            {/* PROGRESS DOTS */}
            <div className="mt-4 flex justify-center gap-2">
              {tenets.map((tenet, index) => (
                <button
                  key={tenet.number}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show tenet ${tenet.number}: ${tenet.title}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeIndex === index
                      ? "w-7 bg-yellow-400"
                      : "w-2 bg-white/30 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* FOOTNOTE */}
        <p className="mt-4 text-center text-xs leading-5 text-gray-500">
          Rooted in the Word of God. Standing firm in the faith.
        </p>
      </div>
    </section>
  );
}