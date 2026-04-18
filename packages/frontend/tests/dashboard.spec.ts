import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("should display dashboard with stats cards", async ({ page }) => {
    await page.goto("/");

    // Should show the page title
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // Should show stat cards
    await expect(page.getByText("Active Agents")).toBeVisible();
    await expect(page.getByText("Enabled Tasks")).toBeVisible();
    await expect(page.getByText("Executions (24h)")).toBeVisible();
    await expect(page.getByText("Total Cost")).toBeVisible();
  });

  test("should display agent status section", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Agent Status")).toBeVisible();
  });

  test("should navigate to agents page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/agents"]');
    await expect(page).toHaveURL("/agents");
    await expect(page.getByRole("heading", { name: "Agents" })).toBeVisible();
  });

  test("should navigate to tasks page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/tasks"]');
    await expect(page).toHaveURL("/tasks");
    await expect(
      page.getByRole("heading", { name: "Scheduled Tasks" }),
    ).toBeVisible();
  });

  test("should navigate to executions page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/executions"]');
    await expect(page).toHaveURL("/executions");
    await expect(
      page.getByRole("heading", { name: "Execution History" }),
    ).toBeVisible();
  });
});
