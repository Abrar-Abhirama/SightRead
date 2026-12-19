import path from "node:path";

import { expect, test } from "@playwright/test";

const FIXTURE = path.resolve(__dirname, "../../backend/tests/fixtures/label_clear.png");

test("unggah gambar, proses OCR, lalu hasil tersimpan di riwayat", async ({ page }) => {
  await page.goto("/scan");

  await page.locator("#ocr-file").setInputFiles(FIXTURE);
  await page.getByRole("button", { name: "Proses gambar" }).click();

  const editor = page.getByLabel(/Teks hasil ekstraksi/);
  await expect(editor).toHaveValue(/PARACETAMOL/i);

  await page.goto("/history");
  await page
    .getByText(/Lihat teks/)
    .first()
    .click();
  await expect(page.locator("pre").first()).toContainText(/PARACETAMOL/i);
});

test("ukuran file tidak didukung ditolak di sisi klien", async ({ page }) => {
  await page.goto("/scan");

  await page.locator("#ocr-file").setInputFiles({
    name: "catatan.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bukan gambar"),
  });

  await expect(page.locator("p[role='alert']")).toHaveText(/Format gambar/);
});
