import { test, expect } from "@playwright/test";

test.describe("Tasks", () => {
  test("should display tasks page with create button", async ({ page }) => {
    await page.goto("/tasks");

    await expect(
      page.getByRole("heading", { name: "Scheduled Tasks" }),
    ).toBeVisible();
    await expect(page.getByText("New Task")).toBeVisible();
  });

  test("should navigate to new task form", async ({ page }) => {
    await page.goto("/tasks");
    await page.click("text=New Task");

    await expect(page).toHaveURL("/tasks/new");
    await expect(
      page.getByRole("heading", { name: "New Task" }),
    ).toBeVisible();
  });

  test("should show task form fields", async ({ page }) => {
    await page.goto("/tasks/new");

    await expect(page.getByText("Name *")).toBeVisible();
    await expect(page.getByText("Cron Expression *")).toBeVisible();
    await expect(page.getByText("Agent *")).toBeVisible();
    await expect(page.getByText("Prompt *")).toBeVisible();
    await expect(page.getByText("Target Chat ID *")).toBeVisible();
  });
});
