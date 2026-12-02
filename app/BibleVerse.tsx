"use client";

import { useEffect, useState } from "react";

const expectedVerseCount = 31102;
const rotationIntervalMs = 80000;

type BibleVerseEntry = {
  text: string;
  reference: string;
};

function isBibleVerseList(value: unknown): value is BibleVerseEntry[] {
  if (!Array.isArray(value) || value.length !== expectedVerseCount) {
    return false;
  }

  const references = new Set<string>();

  for (const verse of value) {
    if (
      typeof verse !== "object" ||
      verse === null ||
      !("text" in verse) ||
      typeof verse.text !== "string" ||
      !verse.text.trim() ||
      !("reference" in verse) ||
      typeof verse.reference !== "string" ||
      !verse.reference.trim() ||
      references.has(verse.reference)
    ) {
      return false;
    }

    references.add(verse.reference);
  }

  return references.size === expectedVerseCount;
}

function shuffleVerses(
  verses: BibleVerseEntry[],
  previousReference?: string,
) {
  const shuffled = [...verses];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  if (previousReference && shuffled[0].reference === previousReference) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }

  return shuffled;
}

export default function BibleVerse() {
  const [currentVerse, setCurrentVerse] = useState<BibleVerseEntry | null>(
    null,
  );
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let intervalId: number | undefined;

    const loadBible = async () => {
      const response = await fetch("/data/bible-kjv.json", {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Bible data request failed: ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!isBibleVerseList(data)) {
        throw new Error("Bible data did not contain all 31,102 unique verses.");
      }

      if (controller.signal.aborted) {
        return;
      }

      let cycle = shuffleVerses(data);
      let currentIndex = 0;
      setCurrentVerse(cycle[currentIndex]);

      intervalId = window.setInterval(() => {
        if (currentIndex === cycle.length - 1) {
          cycle = shuffleVerses(data, cycle[currentIndex].reference);
          currentIndex = 0;
        } else {
          currentIndex += 1;
        }

        setCurrentVerse(cycle[currentIndex]);
      }, rotationIntervalMs);
    };

    void loadBible().catch((error: unknown) => {
      if (controller.signal.aborted) {
        return;
      }

      console.error("Unable to load the full KJV Bible verse list.", error);
      setLoadError(true);
    });

    return () => {
      controller.abort();

      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-gray-950 px-4 py-7 text-center text-white sm:py-9">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-yellow-400">
          ✦ Bible Verse of the Moment ✦
        </p>

        {loadError ? (
          <p role="alert" className="text-sm text-white/80">
            The Bible verses could not be loaded. Please try again later.
          </p>
        ) : currentVerse ? (
          <div key={currentVerse.reference} className="verse-appear">
            <p className="text-lg font-semibold leading-relaxed sm:text-xl lg:text-2xl">
              “{currentVerse.text}”
            </p>

            <p className="mt-3 text-sm font-bold tracking-wider text-yellow-400">
              — {currentVerse.reference}
            </p>
          </div>
        ) : (
          <p role="status" className="text-sm text-white/80">
            Loading Bible verses...
          </p>
        )}
      </div>
    </section>
  );
}
