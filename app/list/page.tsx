"use client";

import { useState, useActionState, useTransition } from "react";
import dynamic from "next/dynamic";
import type { Pos } from "./MapPicker";
import { createStay, type FormState } from "./actions";
import { compressImage } from "../../lib/compress";

const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });

const KINDS = [
  { value: "hotel", label: "Hotel" },
  { value: "guesthouse", label: "Guesthouse" },
  { value: "homestay", label: "Homestay" },
  { value: "pg", label: "PG" },
];

const MAX_PHOTOS = 10;
const MAX_TOTAL_BYTES = 3_800_000;
const initial: FormState = { error: "" };

type Photo = { file: File; url: string };

export default function ListYourStay() {
  const [state, formAction, pending] = useActionState(createStay, initial);
  const [, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [kind, setKind] = useState("guesthouse");
  const [place, setPlace] = useState("");
  const [phone, setPhone] = useState("");
  const [price, setPrice] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [allowed, setAllowed] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoMsg, setPhotoMsg] = useState("");

  async function addPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    setPhotoMsg("Preparing your photos…");
    try {
      const picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
      const shrunk = await Promise.all(picked.map((f) => compressImage(f)));
      const next = [
        ...photos,
        ...shrunk.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ].slice(0, MAX_PHOTOS);
      const total = next.reduce((sum, p) => sum + p.file.size, 0);
      if (total > MAX_TOTAL_BYTES) {
        setPhotoMsg("These photos are too big together. Please add fewer.");
        return;
      }
      setPhotos(next);
      setPhotoMsg("");
    } catch {
      setPhotoMsg("One of the photos could not be read. Try a different one.");
    }
  }

  function removePhoto(i: number) {
    setPhotos((old) => old.filter((_, idx) => idx !== i));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photos");
    photos.forEach((p) => fd.append("photos", p.file));
    startTransition(() => formAction(fd));
  }

  const kindLabel = KINDS.find((k) => k.value === kind)?.label;

  return (
    <main className="mx-auto grid max-w-5xl gap-8 p-8 md:grid-cols-2">
      <form onSubmit={onSubmit} className="space-y-4">
        <h1 className="text-2xl font-bold">List your stay</h1>

        <label className="block">
          Name of your stay
          <input
            name="name"
            required
            className="mt-1 w-full rounded border p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="block">
          Type of stay
          <select
            name="kind"
            className="mt-1 w-full rounded border p-2"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          Place (town and state)
          <input
            name="place"
            required
            className="mt-1 w-full rounded border p-2"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />
        </label>

        <label className="block">
          Phone number (10-digit mobile)
          <input
            name="phone"
            required
            className="mt-1 w-full rounded border p-2"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>

        <label className="block">
          Price per night (₹)
          <input
            name="price"
            required
            className="mt-1 w-full rounded border p-2"
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>

        <label className="block">
          Google Maps link (optional)
          <input
            name="mapsLink"
            className="mt-1 w-full rounded border p-2"
            type="url"
            placeholder="https://maps.google.com/..."
            value={mapsLink}
            onChange={(e) => setMapsLink(e.target.value)}
          />
        </label>

        <MapPicker value={pos} onChange={setPos} />
        <input type="hidden" name="lat" value={pos?.lat ?? ""} />
        <input type="hidden" name="lng" value={pos?.lng ?? ""} />

        <label className="block">
          Photos (up to {MAX_PHOTOS})
          <input
            className="mt-1 block w-full"
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <p role="status" className="text-sm opacity-80">
          {photoMsg || `${photos.length} of ${MAX_PHOTOS} photos added`}
        </p>

        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            name="allowed"
            className="mt-1"
            checked={allowed}
            onChange={(e) => setAllowed(e.target.checked)}
          />
          <span>I confirm I am allowed to host paying guests at this property.</span>
        </label>

        {state.error && (
          <p role="alert" className="rounded border p-3 font-medium">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded border px-5 py-2 font-semibold"
        >
          {pending ? "Saving…" : "Save my stay"}
        </button>
      </form>

      <section aria-live="polite" className="rounded border p-6">
        <p className="text-sm opacity-70">Your page, live preview</p>
        <h2 className="mt-2 text-3xl font-bold">{name || "Your stay name"}</h2>
        <p className="mt-1 opacity-80">
          {kindLabel}
          {place ? ` · ${place}` : ""}
        </p>

        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {photos.map((p, i) => (
              <div key={p.url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.url}
                  alt={`${name || "Stay"} photo ${i + 1}`}
                  className="aspect-square w-full rounded object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  aria-label={`Remove photo ${i + 1}`}
                  className="absolute right-1 top-1 rounded border bg-white px-2 text-black"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {price && <p className="mt-4 text-lg">From ₹{price} per night</p>}
        {phone && (
          <p className="mt-1">
            <a className="underline" href={`tel:${phone}`}>
              Call {phone}
            </a>
          </p>
        )}
        {mapsLink && (
          <p className="mt-1">
            <a
              className="underline"
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              See it on Google Maps
            </a>
          </p>
        )}
        {pos && (
          <p className="mt-1 text-sm">
            Pin: {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}
          </p>
        )}
      </section>
    </main>
  );
}