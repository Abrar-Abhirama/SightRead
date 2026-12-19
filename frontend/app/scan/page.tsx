import { ScanWorkflow } from "@/features/ocr/ScanWorkflow";

export default function ScanPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Scan &amp; Read</h1>
      <ScanWorkflow />
    </main>
  );
}
