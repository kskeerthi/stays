"use client";

import { useState } from "react";

export default function ListYourStay() {
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [phone, setPhone] = useState("");
  const [price, setPrice] = useState("");

  return (
    <main className="mx-auto grid max-w-4xl gap-8 p-8 md:grid-cols-2">
      <form className="space-y-4">
        <h1 className="text-2xl font-bold">List your stay</h1>

        <label className="block">
          Name of your stay
          <input
            className="mt-1 w-full rounded border p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="block">
          Place (town and state)
          <input
            className="mt-1 w-full rounded border p-2"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />
        </label>

        <label className="block">
          Phone number
          <input
            className="mt-1 w-full rounded border p-2"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>

        <label className="block">
          Price per night (₹)
          <input
            className="mt-1 w-full rounded border p-2"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
      </form>

      <section aria-live="polite" className="rounded border p-6">
        <p className="text-sm opacity-70">Your page, live preview</p>
        <h2 className="mt-2 text-3xl font-bold">{name || "Your stay name"}</h2>
        <p className="mt-2 text-lg">{place || "Your town"}</p>
        {price && <p className="mt-4">From ₹{price} per night</p>}
        {phone && <p className="mt-1">Call: {phone}</p>}
      </section>
    </main>
  );
}