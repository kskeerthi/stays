import Link from "next/link";

export default function Saved() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Your stay is saved</h1>
      <p className="mt-4 text-lg">
        Thank you. Your page isn&apos;t public yet. The next step is to verify
        your phone number, and we&apos;ll add that soon.
      </p>
      <p className="mt-6">
        <Link href="/" className="underline">
          Back to the home page
        </Link>
      </p>
    </main>
  );
}