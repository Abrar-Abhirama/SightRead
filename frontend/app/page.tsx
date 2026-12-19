import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">SightRead</h1>
      <p className="max-w-xl text-lg">
        Platform pembaca informasi yang mengubah teks dalam gambar menjadi teks digital dan suara.
      </p>
      <Link
        href="/dashboard"
        className="rounded-md bg-black px-6 py-3 text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Buka Dashboard
      </Link>
    </main>
  );
}
