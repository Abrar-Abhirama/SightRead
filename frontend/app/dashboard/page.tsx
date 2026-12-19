import { BackendStatus } from "@/components/BackendStatus";

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <BackendStatus />
    </main>
  );
}
