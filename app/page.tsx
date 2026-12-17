import Link from "next/link";

const steps = [
  {
    title: "Tell us about your stay",
    text: "Your phone number, a few details, photos, your price and your spot on the map.",
  },
  {
    title: "We build your page",
    text: "One clear page, with your own address, written so people and AI agents understand it.",
  },
  {
    title: "Guests contact you directly",
    text: "You set the price and take the booking yourself, with no commission.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-4xl font-bold">
          Your small stay, easy to find for guests and AI agents
        </h1>
        <p className="mt-4 text-lg">
          Hotels, guesthouses, homestays and PGs without a website can still be
          found, understood and booked directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/list" className="rounded border px-5 py-3 font-semibold">
            List your stay
          </Link>
          <Link href="/stay/lakshmi-stay" className="px-5 py-3 underline">
            See an example page
          </Link>
        </div>
      </section>

      <section aria-labelledby="how" className="mx-auto max-w-3xl px-6 pb-16">
        <h2 id="how" className="text-2xl font-bold">
          How it works
        </h2>
        <ol className="mt-6 space-y-6">
          {steps.map((s, i) => (
            <li key={s.title}>
              <h3 className="text-lg font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-1">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-sm opacity-70">
          Early build. Nothing is saved yet, and the example page uses invented
          details.
        </p>
      </section>
    </main>
  );
}