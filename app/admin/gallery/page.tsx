
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SelectedPhoto = {
  file: File;
  preview: string;
  description: string;
};

type GalleryPhoto = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  image_path: string;
  created_at: string;
};

export default function AdminGalleryPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>([]);
  const selectedPreviews = useRef(new Set<string>());

  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventDate, setEventDate] = useState("");

  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [userId, setUserId] = useState("");

  const loadGalleryPhotos = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from("gallery_photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (loadError) {
      setError(loadError.message);
      return;
    }

    setGalleryPhotos((data || []) as GalleryPhoto[]);
  }, []);

  useEffect(() => {
    const previews = selectedPreviews.current;

    void supabase.auth
      .getUser()
      .then(async ({ data: { user }, error: authError }) => {
        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (
          profileError ||
          !profile ||
          !["admin", "super_admin"].includes(profile.role)
        ) {
          router.replace("/dashboard");
          return;
        }

        setUserId(user.id);
        await loadGalleryPhotos();
        setLoading(false);
      });

    return () => {
      previews.forEach((preview) =>
        URL.revokeObjectURL(preview)
      );
    };
  }, [loadGalleryPhotos, router]);

  function handlePhotoSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");
    setMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const validPhotos: SelectedPhoto[] = [];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setError(
          `${file.name} is not supported. Use JPG, PNG or WebP.`
        );
        continue;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError(
          `${file.name} is larger than the 10 MB limit.`
        );
        continue;
      }

      const preview = URL.createObjectURL(file);
      selectedPreviews.current.add(preview);

      validPhotos.push({
        file,
        preview,
        description: "",
      });
    }

    setPhotos((previous) => [...previous, ...validPhotos]);

    event.target.value = "";
  }

  function removeSelectedPhoto(index: number) {
    const photo = photos[index];

    if (photo) {
      URL.revokeObjectURL(photo.preview);
      selectedPreviews.current.delete(photo.preview);
    }

    setPhotos((previous) => {
      return previous.filter((_, i) => i !== index);
    });
  }

  function updatePhotoDescription(
    index: number,
    description: string
  ) {
    setPhotos((previous) =>
      previous.map((photo, i) =>
        i === index ? { ...photo, description } : photo
      )
    );
  }

  async function uploadPhotos() {
    if (!eventTitle.trim()) {
      setError("Please enter the event or service title.");
      return;
    }

    if (photos.length === 0) {
      setError("Please select at least one photograph.");
      return;
    }

    setUploading(true);
    setProgress(0);
    setError("");
    setMessage("");

    let successfulUploads = 0;

    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];

      const extension =
        photo.file.name.split(".").pop()?.toLowerCase() || "jpg";

      const imagePath =
        `${userId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("church-gallery")
        .upload(imagePath, photo.file, {
          contentType: photo.file.type,
          upsert: false,
        });

      if (uploadError) {
        setError(
          `Upload stopped at ${photo.file.name}: ${uploadError.message}`
        );
        break;
      }

      const { error: databaseError } = await supabase
        .from("gallery_photos")
        .insert({
          title: eventTitle.trim(),
          description:
            photo.description.trim() || eventDescription.trim(),
          event_date: eventDate || null,
          image_path: imagePath,
          created_by: userId,
        });

      if (databaseError) {
        await supabase.storage
          .from("church-gallery")
          .remove([imagePath]);

        setError(
          `Could not save ${photo.file.name}: ${databaseError.message}`
        );
        break;
      }

      successfulUploads++;
      setProgress(
        Math.round((successfulUploads / photos.length) * 100)
      );
    }

    if (successfulUploads > 0) {
      setMessage(
        `${successfulUploads} photograph(s) uploaded successfully!`
      );

      await loadGalleryPhotos();

      photos.slice(0, successfulUploads).forEach((photo) => {
        URL.revokeObjectURL(photo.preview);
        selectedPreviews.current.delete(photo.preview);
      });

      setPhotos((previous) =>
        previous.slice(successfulUploads)
      );
    }

    if (successfulUploads === photos.length) {
      setEventTitle("");
      setEventDescription("");
      setEventDate("");
      setPhotos([]);
    }

    setUploading(false);
  }

  async function deletePhoto(photo: GalleryPhoto) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this photograph?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: storageError } = await supabase.storage
      .from("church-gallery")
      .remove([photo.image_path]);

    if (storageError) {
      setError(storageError.message);
      return;
    }

    const { error: databaseError } = await supabase
      .from("gallery_photos")
      .delete()
      .eq("id", photo.id);

    if (databaseError) {
      setError(databaseError.message);
      return;
    }

    setMessage("Photograph deleted successfully.");
    await loadGalleryPhotos();
  }

  function getImageUrl(path: string) {
    return supabase.storage
      .from("church-gallery")
      .getPublicUrl(path).data.publicUrl;
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading Gallery Manager...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Church Photo Gallery
            </h1>
            <p className="mt-2 text-gray-600">
              Upload and manage photographs from church services
              and special events.
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Back to Admin Dashboard
          </Link>
        </div>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-2xl font-bold text-gray-900">
            Upload Event Photographs
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Event or Service Title *
              </label>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g. Sunday Worship Service"
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Event Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block font-semibold text-gray-700">
              General Event Description
            </label>
            <textarea
              value={eventDescription}
              onChange={(e) => setEventDescription(e.target.value)}
              rows={4}
              placeholder="Describe the service, celebration or event..."
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-700"
            />
            <p className="mt-1 text-sm text-gray-500">
              This description will be used for photographs
              without an individual description.
            </p>
          </div>

          <div className="mt-6 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-6 text-center">
            <div className="mb-3 text-4xl">📸</div>

            <h3 className="text-lg font-bold text-gray-900">
              Select Multiple Photographs
            </h3>

            <p className="mb-4 text-sm text-gray-600">
              Choose several JPG, PNG or WebP images at once.
              Maximum 10 MB per photograph.
            </p>

            <label className="inline-block cursor-pointer rounded-lg bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800">
              Choose Photographs
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handlePhotoSelection}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          {photos.length > 0 && (
            <div className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">
                  Selected Photographs ({photos.length})
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    photos.forEach((photo) => {
                      URL.revokeObjectURL(photo.preview);
                      selectedPreviews.current.delete(photo.preview);
                    });
                    setPhotos([]);
                  }}
                  disabled={uploading}
                  className="text-sm font-semibold text-red-600"
                >
                  Remove All
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo, index) => (
                  <div
                    key={photo.preview}
                    className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                  >
                    <Image
                      src={photo.preview}
                      alt={photo.file.name}
                      width={640}
                      height={384}
                      unoptimized
                      className="h-48 w-full object-cover"
                    />

                    <div className="p-3">
                      <p className="truncate text-sm font-semibold text-gray-800">
                        {photo.file.name}
                      </p>

                      <p className="mb-3 text-xs text-gray-500">
                        {(photo.file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>

                      <textarea
                        value={photo.description}
                        onChange={(e) =>
                          updatePhotoDescription(index, e.target.value)
                        }
                        disabled={uploading}
                        rows={2}
                        placeholder="Individual photo description (optional)"
                        className="w-full rounded-lg border border-gray-300 p-2 text-sm text-gray-900"
                      />

                      <button
                        type="button"
                        onClick={() => removeSelectedPhoto(index)}
                        disabled={uploading}
                        className="mt-3 text-sm font-semibold text-red-600"
                      >
                        Remove Photograph
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {uploading && (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm font-semibold text-gray-700">
                <span>Uploading photographs...</span>
                <span>{progress}%</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {message && (
            <p className="mt-5 rounded-lg bg-green-100 p-3 text-green-800">
              {message}
            </p>
          )}

          {error && (
            <p className="mt-5 rounded-lg bg-red-100 p-3 text-red-800">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={uploadPhotos}
            disabled={uploading || photos.length === 0}
            className="mt-6 w-full rounded-lg bg-blue-900 px-6 py-4 font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Uploading..."
              : `Upload ${photos.length} Photograph(s)`}
          </button>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Uploaded Photographs
              </h2>
              <p className="mt-1 text-gray-600">
                {galleryPhotos.length} photograph(s) in the gallery
              </p>
            </div>

            <button
              type="button"
              onClick={loadGalleryPhotos}
              className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Refresh Gallery
            </button>
          </div>

          {galleryPhotos.length === 0 ? (
            <div className="rounded-xl bg-gray-50 p-10 text-center">
              <p className="text-lg font-semibold text-gray-700">
                No photographs uploaded yet.
              </p>
              <p className="mt-2 text-gray-500">
                Your uploaded event photographs will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryPhotos.map((photo) => (
                <article
                  key={photo.id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  <Image
                    src={getImageUrl(photo.image_path)}
                    alt={photo.title}
                    width={800}
                    height={600}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="h-56 w-full object-cover"
                  />

                  <div className="p-4">
                    <h3 className="font-bold text-gray-900">
                      {photo.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-600">
                      {photo.description || "No description provided."}
                    </p>

                    {photo.event_date && (
                      <p className="mt-2 text-sm text-gray-500">
                        Event date: {photo.event_date}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => deletePhoto(photo)}
                      className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Delete Photograph
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
