import { expect, test } from "@playwright/test";

const testEmail = process.env.E2E_TEST_EMAIL;
const testPassword = process.env.E2E_TEST_PASSWORD;
const publicUsername = process.env.E2E_PUBLIC_USERNAME;
const hasLiveAuthEnv = Boolean(testEmail && testPassword);

test.describe("Dev_Deck E2E Acceptance", () => {
  test("unauthenticated access to /dashboard redirects to /login", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login(\?next=%2Fdashboard)?/);
    await expect(
      page.getByRole("heading", { name: "Sign in to your account" })
    ).toBeVisible();
  });

  test("/login and /register render email/password forms cleanly", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

    await page.goto("/register");
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Confirm password")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Create account" })
    ).toBeVisible();
  });

  test("mobile viewport (375x812) has no horizontal overflow on public entry routes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    for (const route of ["/", "/login", "/register"]) {
      await page.goto(route);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    }
  });

  test("missing or private /u/__nonexistent_test_user__ returns 404", async ({
    page,
  }) => {
    const response = await page.goto("/u/__nonexistent_test_user__");
    expect(response?.status()).toBe(404);
  });

  test("live-env authenticated flow: dashboard template switch, Export PDF, and mobile portfolio", async ({
    page,
  }) => {
    test.skip(
      !hasLiveAuthEnv,
      "Requires E2E_TEST_EMAIL and E2E_TEST_PASSWORD with a live Supabase instance."
    );

    await page.goto("/login");
    await page.getByLabel("Email address").fill(testEmail!);
    await page.getByLabel("Password").fill(testPassword!);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard/);

    const cleanAtsBtn = page.getByRole("button", { name: "Clean ATS" });
    const modernTechBtn = page.getByRole("button", { name: "Modern Tech" });
    await expect(cleanAtsBtn).toBeVisible();
    await expect(modernTechBtn).toBeVisible();

    await modernTechBtn.click();
    await expect(modernTechBtn).toHaveAttribute("aria-pressed", "true");

    await cleanAtsBtn.click();
    await expect(cleanAtsBtn).toHaveAttribute("aria-pressed", "true");

    await expect(
      page.getByRole("button", { name: "Export PDF" })
    ).toBeVisible();

    if (publicUsername) {
      await page.setViewportSize({ width: 375, height: 812 });
      const portfolioRes = await page.goto(`/u/${publicUsername}`);
      expect(portfolioRes?.status()).toBe(200);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    }
  });
});
