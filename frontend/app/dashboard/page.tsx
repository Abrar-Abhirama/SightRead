import Link from "next/link";

import { BackendStatus } from "@/components/BackendStatus";

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <BackendStatus />
      <Link
        href="/scan"
        className="w-fit rounded-md bg-black px-6 py-3 text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Scan &amp; Read
      </Link>
      <Link href="/news" className="w-fit underline underline-offset-4">
        Berita
      </Link>
    </main>
  );
}
