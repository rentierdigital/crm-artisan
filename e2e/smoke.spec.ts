import { test, expect } from "@playwright/test";

test.describe("Smoke test", () => {
  test("login page loads with email and password fields", async ({ page }) => {
    await page.goto("/login");

    // Page should have loaded successfully
    await expect(page).toHaveURL(/\/login/);

    // Verify email field exists and is visible
    const emailInput = page.locator('input[id="email"]');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute("type", "email");

    // Verify password field exists and is visible
    const passwordInput = page.locator('input[id="password"]');
    await expect(passwordInput).toBeVisible();
    await expect(passwordInput).toHaveAttribute("type", "password");

    // Verify submit button exists
    const submitButton = page.getByRole("button", { name: /log in/i });
    await expect(submitButton).toBeVisible();
  });
});
