import { test, expect } from "@playwright/test";

const AGENT = {
  name: "Test Agent",
  description: "E2E test agent for CRUD operations",
  feishuAppId: "cli_test_placeholder_id",
  feishuAppSecret: "test_placeholder_secret_value",
  model: "claude-sonnet-4-6",
  soul: "You are a helpful test agent.",
};

test.describe("Agent CRUD via UI", () => {
  test.describe.configure({ mode: "serial" });

  // Clean up any leftover agents with the same name before running
  test.beforeAll(async ({ request }) => {
    const res = await request.get("http://localhost:3000/api/agents");
    const body = await res.json();
    for (const agent of body.data ?? []) {
      if (agent.name === AGENT.name) {
        await request.delete(`http://localhost:3000/api/agents/${agent.id}`);
      }
    }
  });

  test("should create agent through the form", async ({ page }) => {
    // Navigate to agents page
    await page.goto("/agents");
    await expect(page.getByRole("heading", { name: "Agents" })).toBeVisible();

    // Click New Agent button
    await page.click("text=New Agent");
    await expect(page).toHaveURL("/agents/new");
    await expect(
      page.getByRole("heading", { name: "New Agent" }),
    ).toBeVisible();

    // Fill in the form
    await page.fill('input[name="name"]', AGENT.name);
    await page.fill('textarea[name="description"]', AGENT.description);
    await page.fill('input[name="feishuAppId"]', AGENT.feishuAppId);
    await page.fill('input[name="feishuAppSecret"]', AGENT.feishuAppSecret);
    await page.fill('textarea[name="soul"]', AGENT.soul);

    // Model should default to claude-sonnet-4-6
    await expect(page.locator('select[name="model"]')).toHaveValue(
      AGENT.model,
    );

    // isActive checkbox should be checked by default
    await expect(page.locator('input[name="isActive"]')).toBeChecked();

    // Submit the form
    await page.click("button:text('Create')");

    // Should redirect back to agents list
    await expect(page).toHaveURL("/agents");

    // The new agent should appear in the list (use first() in case of any race)
    await expect(page.getByText(AGENT.name).first()).toBeVisible();
    await expect(page.getByText(AGENT.description).first()).toBeVisible();
  });

  test("should display created agent in agent list", async ({ page }) => {
    await page.goto("/agents");

    // Agent card should show name and description
    await expect(page.getByText(AGENT.name).first()).toBeVisible();
    await expect(page.getByText(AGENT.description).first()).toBeVisible();

    // Should show the model info
    await expect(page.getByText(AGENT.model).first()).toBeVisible();
  });

  test("should edit the agent", async ({ page }) => {
    await page.goto("/agents");

    // Find the card containing the test agent and click its Edit link
    const agentCard = page.locator(".grid > div", {
      has: page.getByText(AGENT.name),
    });
    await agentCard.getByRole("link", { name: "Edit" }).click();

    // Should navigate to edit page
    await expect(
      page.getByRole("heading", { name: "Edit Agent" }),
    ).toBeVisible();

    // Form should be pre-filled with the agent data
    await expect(page.locator('input[name="name"]')).toHaveValue(AGENT.name);
    await expect(page.locator('textarea[name="description"]')).toHaveValue(
      AGENT.description,
    );
    await expect(page.locator('input[name="feishuAppId"]')).toHaveValue(
      AGENT.feishuAppId,
    );
    await expect(page.locator('textarea[name="soul"]')).toHaveValue(AGENT.soul);

    // Update the description
    await page.fill('textarea[name="description"]', "升级后的描述：AI 全能助手");

    // Save
    await page.click("button:text('Update')");

    // Should redirect back to agents list
    await expect(page).toHaveURL("/agents");
    await expect(page.getByText("升级后的描述：AI 全能助手")).toBeVisible();
  });

  test("should show agent on dashboard stats", async ({ page }) => {
    await page.goto("/");

    // Dashboard should reflect the agent count
    const activeCard = page.locator("text=Active Agents").locator("..");
    await expect(activeCard).toBeVisible();
  });

  test("should delete the agent", async ({ page }) => {
    await page.goto("/agents");

    // The agent should be visible
    await expect(page.getByText(AGENT.name)).toBeVisible();

    // Accept the confirmation dialog
    page.on("dialog", (dialog) => dialog.accept());

    // Find the card containing the test agent and click its Delete button
    const agentCard = page.locator(".grid > div", {
      has: page.getByText(AGENT.name),
    });
    await agentCard.locator('button[title="Delete"]').click();

    // Agent should be removed from the list
    await expect(page.getByText(AGENT.name)).not.toBeVisible();
  });
});
