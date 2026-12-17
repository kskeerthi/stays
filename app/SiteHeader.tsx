import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between p-4"
      >
        <Link href="/" className="font-bold">
          Small stays
        </Link>
        <ul className="flex items-center gap-6">
          <li>
            <Link href="/stay/lakshmi-stay" className="hover:underline">
              Example page
            </Link>
          </li>
          <li>
            <Link href="/list" className="rounded border px-3 py-1 font-medium">
              List your stay
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}