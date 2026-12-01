
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "../lib/supabase";

type GalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  image_path: string;
  created_at: string;
};

export default function PublicGalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] =
    useState<GalleryPhoto | null>(null);

  useEffect(() => {
    loadPhotos();
  }, []);

  async function loadPhotos() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("gallery_photos")
      .select("*")
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setPhotos([]);
    } else {
      setPhotos((data || []) as GalleryPhoto[]);
    }

    setLoading(false);
  }

  function getImageUrl(path: string) {
    return supabase.storage
      .from("church-gallery")
      .getPublicUrl(path).data.publicUrl;
  }

  function formatDate(date: string | null) {
    if (!date) return "Date not provided";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#101d49] px-5 py-20 text-center text-white sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-[#17295e] to-blue-900 opacity-95" />

        <div className="relative mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
            C.O.P Nsesereso District, Ghana
          </p>

          <h1 className="text-4xl font-extrabold sm:text-6xl">
            Our Church Gallery
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
            Celebrating faith, fellowship and unforgettable
            moments in the presence of God. Explore memories
            from our worship services, church programmes
            and special celebrations.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href="#photos"
              className="rounded-full bg-yellow-400 px-7 py-3 font-bold text-blue-950 transition hover:bg-yellow-300"
            >
              Explore Photos
            </a>

            <Link
              href="/"
              className="rounded-full border border-white/50 px-7 py-3 font-bold text-white transition hover:bg-white hover:text-blue-950"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section
        id="photos"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8"
      >
        <div className="mb-10 text-center">
          <p className="font-bold uppercase tracking-widest text-blue-800">
            Moments Together
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Memories of Our Fellowship
          </h2>

          <p className="mt-4 text-gray-600">
            Every photograph tells a story of faith, love and
            community.
          </p>
        </div>

        {loading && (
          <div className="py-20 text-center">
            <p className="text-lg font-semibold text-gray-600">
              Loading church photographs...
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-100 p-5 text-center text-red-700">
            Unable to load photographs: {error}
            <button
              onClick={loadPhotos}
              className="ml-3 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && photos.length === 0 && (
          <div className="rounded-2xl bg-white px-5 py-20 text-center shadow-sm">
            <div className="text-6xl">📸</div>

            <h3 className="mt-5 text-2xl font-bold text-gray-900">
              Our Gallery Is Growing
            </h3>

            <p className="mt-3 text-gray-600">
              Church photographs will appear here as they
              are uploaded by our administrators.
            </p>
          </div>
        )}

        {!loading && photos.length > 0 && (
          <>
            <div className="mb-7 flex items-center justify-between">
              <p className="font-semibold text-gray-700">
                {photos.length} photograph(s)
              </p>

              <button
                onClick={loadPhotos}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                Refresh Gallery
              </button>
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <article
                  key={photo.id}
                  className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    className="relative block w-full overflow-hidden text-left"
                    aria-label={`View ${photo.title}`}
                  >
                    <Image
                      src={getImageUrl(photo.image_path)}
                      alt={photo.title}
                      width={800}
                      height={600}
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
                      <span className="rounded-full bg-white/90 px-5 py-2 font-semibold text-gray-900 opacity-0 transition group-hover:opacity-100">
                        View Photograph
                      </span>
                    </div>
                  </button>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-800">
                      {formatDate(photo.event_date)}
                    </p>

                    <h3 className="text-xl font-bold text-gray-900">
                      {photo.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                      {photo.description ||
                        "A memorable moment from our church fellowship."}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedPhoto(photo)}
                      className="mt-5 font-bold text-blue-800 hover:text-blue-950"
                    >
                      View More →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* PHOTO VIEWER */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/90 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative my-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photograph"
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-2xl text-white hover:bg-black"
            >
              ×
            </button>

            <Image
              src={getImageUrl(selectedPhoto.image_path)}
              alt={selectedPhoto.title}
              width={1600}
              height={1200}
              sizes="100vw"
              className="max-h-[65vh] w-full bg-black object-contain"
            />

            <div className="p-6">
              <p className="text-sm font-bold uppercase tracking-wider text-blue-800">
                {formatDate(selectedPhoto.event_date)}
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                {selectedPhoto.title}
              </h2>

              <p className="mt-4 whitespace-pre-wrap leading-8 text-gray-600">
                {selectedPhoto.description ||
                  "A memorable moment from our church fellowship."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#101d49] px-5 py-8 text-center text-white">
        <p className="font-semibold">
          C.O.P Nsesereso District, Ghana
        </p>

        <p className="mt-2 text-sm text-blue-200">
          Win Souls Populate Heaven
        </p>

        <p className="mt-3 text-xs text-blue-200">
          © 2026 ChurchConnect. All rights reserved.
        </p>
      </footer>

    </main>
  );
}
