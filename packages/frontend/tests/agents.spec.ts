import { test, expect } from "@playwright/test";

test.describe("Agents", () => {
  test("should display agents page with create button", async ({ page }) => {
    await page.goto("/agents");

    await expect(page.getByRole("heading", { name: "Agents" })).toBeVisible();
    await expect(page.getByText("New Agent")).toBeVisible();
  });

  test("should navigate to new agent form", async ({ page }) => {
    await page.goto("/agents");
    await page.click("text=New Agent");

    await expect(page).toHaveURL("/agents/new");
    await expect(
      page.getByRole("heading", { name: "New Agent" }),
    ).toBeVisible();
  });

  test("should show agent form fields", async ({ page }) => {
    await page.goto("/agents/new");

    await expect(page.getByText("Name *")).toBeVisible();
    await expect(page.getByText("Description")).toBeVisible();
    await expect(page.getByText("Feishu App ID *")).toBeVisible();
    await expect(page.getByText("Feishu App Secret *")).toBeVisible();
    await expect(page.getByText("Model")).toBeVisible();
    await expect(page.getByText("Soul (Personality)")).toBeVisible();
  });

  test("should validate required fields on submit", async ({ page }) => {
    await page.goto("/agents/new");

    await page.click("button:text('Create')");

    // Should show validation errors
    await expect(page.getByText("Name is required")).toBeVisible();
  });
});
