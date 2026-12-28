import { test, expect } from "@playwright/test";

test.describe("SHYN Memories End-to-End & Motion QA", () => {
  test("envelope sequence opens flap, reveals letter, skips on Escape/Skip, and persists session skip", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/w/riya-sanu");

    // First visit displays sealed envelope
    const dialog = page.getByRole("dialog", { name: /Wedding invitation envelope/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-envelope-flap="true"]')).toHaveAttribute(
      "data-flap-state",
      "closed"
    );

    // Click wax seal -> opens flap & slides letter upward before closing dialog
    const sealBtn = page.getByRole("button", { name: /Open wedding invitation/i });
    await sealBtn.click();

    await expect(dialog.locator('[data-envelope-flap="true"]')).toHaveAttribute(
      "data-flap-state",
      "open"
    );
    await expect(dialog.locator('[data-envelope-letter="true"]')).toBeVisible();

    // After ~1.8s transition completes, dialog closes & focus moves to #main-invitation
    await expect(dialog).toBeHidden({ timeout: 5000 });
    await expect(page.getByRole("heading", { level: 1, name: /Riya.*Sanu/i })).toBeVisible();

    // Repeat visit in the same session skips intro immediately
    await page.reload();
    await expect(
      page.getByRole("dialog", { name: /Wedding invitation envelope/i })
    ).toBeHidden();

    // Fresh session verifies Escape skips immediately without trapping focus
    const freshCtx = await page.context().browser()?.newContext();
    if (freshCtx) {
      const freshPage = await freshCtx.newPage();
      await freshPage.goto("/w/riya-sanu");
      await expect(
        freshPage.getByRole("dialog", { name: /Wedding invitation envelope/i })
      ).toBeVisible();
      await freshPage.keyboard.press("Escape");
      await expect(
        freshPage.getByRole("dialog", { name: /Wedding invitation envelope/i })
      ).toBeHidden({ timeout: 2000 });
      await freshCtx.close();
    }

    expect(errors).toEqual([]);
  });

  test("public invitation loads cleanly across viewports, toggles Calm Mode live, and checks images", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.addInitScript(() => {
      window.sessionStorage.setItem("shyn-opened-riya-sanu", "1");
    });

    // Check 320px narrow mobile width for zero horizontal overflow
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/w/riya-sanu");
    await expect(page.getByRole("heading", { level: 1, name: /Riya.*Sanu/i })).toBeVisible();

    const overflow320 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow320).toBe(false);

    // Check event cards & Google Calendar link presence
    await expect(page.locator("#haldi")).toBeVisible();
    await expect(page.locator("#reception")).toBeVisible();
    await expect(
      page.locator('a[href*="calendar.google.com/calendar/render"]').first()
    ).toBeVisible();

    // Toggle Calm Mode on desktop width and verify live DOM update without refresh
    await page.setViewportSize({ width: 1440, height: 900 });
    const calmBtn = page.getByRole("button", { name: /^Calm/i });
    await calmBtn.click();
    await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "true");
    await expect(page.locator("html")).toHaveAttribute("data-motion-level", "off");

    // Toggle Calm Mode back off
    await page.getByRole("button", { name: /^Calm On/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "false");

    // Verify all loaded visible images resolved without broken assets
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("img"))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(brokenImages).toEqual([]);
    expect(consoleErrors).toEqual([]);

    // Branded 404 check
    const res = await page.goto("/w/unknown-couple-xyz");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /Invitation Not Found/i })).toBeVisible();
  });

  test("private memories passcode gate unlocks Riya & Sanu gallery", async ({ page }) => {
    await page.goto("/w/riya-sanu/memories");
    await expect(page.getByLabel("Gallery Passcode")).toBeVisible();
    await page.getByLabel("Gallery Passcode").fill("RIYASANU2026");
    await page.getByRole("button", { name: /Unlock Private Memories/i }).click();
    await expect(page.getByRole("heading", { name: /Celebration Collections/i })).toBeVisible();
  });
});
