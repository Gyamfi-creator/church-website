
"use client";

import { useEffect, useState } from "react";

const verses = [
  {
    text: "For we walk by faith, not by sight.",
    reference: "2 Corinthians 5:7",
  },
  {
    text: "I can do all things through Christ which strengtheneth me.",
    reference: "Philippians 4:13",
  },
  {
    text: "The Lord is my shepherd; I shall not want.",
    reference: "Psalm 23:1",
  },
  {
    text: "Be strong and of a good courage; be not afraid.",
    reference: "Joshua 1:9",
  },
  {
    text: "With God all things are possible.",
    reference: "Matthew 19:26",
  },
  {
    text: "But they that wait upon the Lord shall renew their strength.",
    reference: "Isaiah 40:31",
  },
  {
    text: "The joy of the Lord is your strength.",
    reference: "Nehemiah 8:10",
  },
];

export default function BibleVerse() {
  const [currentVerse, setCurrentVerse] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVerse((previous) => (previous + 1) % verses.length);
    }, 120000);

    return () => clearInterval(interval);
  }, []);

  const verse = verses[currentVerse];

  return (
    <section className="relative overflow-hidden bg-gray-950 px-4 py-7 text-center text-white sm:py-9">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-yellow-400">
          ✦ Bible Verse of the Moment ✦
        </p>

        <div key={currentVerse} className="verse-appear">
          <p className="text-lg font-semibold leading-relaxed sm:text-xl lg:text-2xl">
            “{verse.text}”
          </p>

          <p className="mt-3 text-sm font-bold tracking-wider text-yellow-400">
            — {verse.reference}
          </p>
        </div>
      </div>
    </section>
  );
}
