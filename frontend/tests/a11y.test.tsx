import { render } from "@testing-library/react";
import axe from "axe-core";
import { beforeEach, describe, expect, it } from "vitest";

import { SiteNav, SkipLink } from "@/components/SiteNav";
import { AccessibilityProvider } from "@/features/accessibility/AccessibilityProvider";
import { SettingsView } from "@/features/settings/SettingsView";
import { OcrHistoryList } from "@/features/history/OcrHistoryList";
import { SavedList } from "@/features/news/SavedList";
import { NewsFilters } from "@/features/news/NewsFilters";

async function expectNoViolations(element: HTMLElement) {
  const results = await axe.run(element, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  const summary = results.violations.map((violation) => `${violation.id}: ${violation.help}`);
  expect(summary).toEqual([]);
}

describe("accessibility audit (axe)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("settings page has no violations", async () => {
    const { container } = render(
      <AccessibilityProvider>
        <SettingsView />
      </AccessibilityProvider>,
    );
    await expectNoViolations(container);
  });

  it("navigation and skip link have no violations", async () => {
    const { container } = render(
      <>
        <SkipLink />
        <SiteNav />
      </>,
    );
    await expectNoViolations(container);
  });

  it("history page list has no violations", async () => {
    const { container } = render(<OcrHistoryList />);
    await expectNoViolations(container);
  });

  it("saved news list has no violations", async () => {
    const { container } = render(<SavedList />);
    await expectNoViolations(container);
  });

  it("news filters have no violations", async () => {
    const { container } = render(
      <NewsFilters
        query=""
        category={null}
        categories={["Nasional"]}
        onQueryChange={() => undefined}
        onCategoryChange={() => undefined}
      />,
    );
    await expectNoViolations(container);
  });
});

describe("keyboard access", () => {
  it("skip link targets the main content and is the first control", () => {
    const { container } = render(
      <>
        <SkipLink />
        <SiteNav />
      </>,
    );
    const first = container.querySelector("a");

    expect(first?.getAttribute("href")).toBe("#konten");
  });

  it("settings radio groups share one name per group", () => {
    const { container } = render(
      <AccessibilityProvider>
        <SettingsView />
      </AccessibilityProvider>,
    );
    const sizeRadios = container.querySelectorAll('input[name="font-size"]');

    expect(sizeRadios).toHaveLength(3);
    expect(container.querySelectorAll('input[type="radio"]:checked').length).toBeGreaterThan(0);
  });
});
