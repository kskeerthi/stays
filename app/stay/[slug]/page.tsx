import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublishedStay } from "../../../lib/stays";

export default function StayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<main className="mx-auto max-w-2xl p-8">Loading…</main>}
    >
      <StayContent params={params} />
    </Suspense>
  );
}

async function StayContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = await getPublishedStay(slug);
  if (!s) notFound();

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">{s.name}</h1>
      <p className="mt-1 opacity-80">{s.place}</p>

      {s.photos.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {s.photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={`${s.name}, photo ${i + 1}`}
              loading="lazy"
              className="aspect-square w-full rounded object-cover"
            />
          ))}
        </div>
      )}

      <p className="mt-4 text-lg">From ₹{s.pricePerNight} per night</p>
      <p className="mt-1">
        <a className="underline" href={`tel:${s.phone}`}>
          Call {s.phone}
        </a>
      </p>
      <p className="mt-4 text-sm opacity-70">Status: {s.verified}</p>
    </main>
  );
}