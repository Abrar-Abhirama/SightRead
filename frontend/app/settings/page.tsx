import { SettingsView } from "@/features/settings/SettingsView";

export default function SettingsPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Pengaturan aksesibilitas</h1>
      <SettingsView />
    </main>
  );
}
