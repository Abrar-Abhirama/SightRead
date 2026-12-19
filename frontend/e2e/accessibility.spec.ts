import path from "node:path";

import { expect, test } from "@playwright/test";

const AXE_PATH = path.resolve(__dirname, "../node_modules/axe-core/axe.min.js");

const PAGES = ["/", "/dashboard", "/scan", "/news", "/bookmarks", "/history", "/settings"];

for (const route of PAGES) {
  test(`axe tidak menemukan pelanggaran WCAG AA di ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.addScriptTag({ path: AXE_PATH });

    const violations = await page.evaluate(async () => {
      const axeGlobal = (
        window as unknown as {
          axe: {
            run: (
              context: Document,
              options: unknown,
            ) => Promise<{
              violations: {
                id: string;
                impact: string | null;
                help: string;
                nodes: { target: string[] }[];
              }[];
            }>;
          };
        }
      ).axe;
      const result = await axeGlobal.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      });
      return result.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        targets: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
      }));
    });

    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
}
