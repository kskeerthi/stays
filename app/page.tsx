import { sampleStay } from "../lib/stay";

export default function Home() {
  const s = sampleStay;
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">{s.name}</h1>
      <p className="mt-2 text-lg">{s.place}</p>
      <p className="mt-4">From ₹{s.pricePerNight} per night</p>
      <p className="mt-1">Call: {s.phone}</p>
      <p className="mt-1">Status: {s.verified}</p>
    </main>
  );
}