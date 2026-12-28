import { test, expect } from "@playwright/test";

test.describe("SHYN Memories End-to-End Smoke", () => {
  test("public invitation loads cleanly with zero horizontal overflow", async ({ page }) => {
    await page.goto("/w/riya-sanu");
    await expect(page.getByRole("heading", { name: /Riya.*Sanu/i })).toBeVisible();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(overflow).toBe(false);

    // Check unknown slug shows branded 404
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
