import Link from "next/link";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/scan", label: "Scan & Read" },
  { href: "/news", label: "Berita" },
  { href: "/bookmarks", label: "Simpanan" },
  { href: "/history", label: "Riwayat OCR" },
  { href: "/settings", label: "Pengaturan" },
];

export function SiteNav() {
  return (
    <header className="border-b-2 border-current px-6 py-4">
      <nav aria-label="Navigasi utama">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
          <li>
            <Link href="/" className="font-semibold underline-offset-4 hover:underline">
              SightRead
            </Link>
          </li>
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="underline-offset-4 hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function SkipLink() {
  return (
    <a
      href="#konten"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-black focus:px-4 focus:py-2 focus:text-white"
    >
      Lewati ke konten utama
    </a>
  );
}
