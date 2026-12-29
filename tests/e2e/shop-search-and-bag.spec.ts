import { test, expect, type Page } from "@playwright/test";

// Catalog constants below (product names) come from the application's own
// catalog as served on /shop. The environment is read-only, so nothing is seeded.
const WATCH_PRODUCT = "Rolex Cellini Date Black Dial";
const SHIRT_PRODUCT = "Blue & Black Check Shirt";

async function signIn(page: Page) {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) throw new Error("TEST_USER_EMAIL / TEST_USER_PASSWORD are not set");
  await page.goto("/sign-in");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account/);
}

test.beforeEach(async ({ page }) => {
  await signIn(page);
});

// covers: TC-1
test("a shopper searches for watch from the header and sees matching pieces with See all", async ({ page }) => {
  const term = "watch";
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "All products", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Search" }).click();
  const input = page.getByPlaceholder(/search/i);
  await expect(input).toBeVisible();

  const searched = page.waitForResponse((response) =>
    response.url().includes(`/api/products?q=${encodeURIComponent(term)}`),
  );
  await input.fill(term);
  await searched;
  await expect(input).toHaveValue(term);

  await expect(page.getByText(WATCH_PRODUCT).first()).toBeVisible();
  const seeAll = page.getByText("See all");
  await expect(seeAll).toBeVisible();

  await seeAll.click();
  await expect(page).toHaveURL(/[?&]q=watch/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`“${term}”`);
  await expect(page.getByRole("link", { name: WATCH_PRODUCT, exact: true })).toBeVisible();
});

// covers: TC-2
test("a shopper adds a shirt in size M to the bag and finds it in the bag", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "All products", level: 1 })).toBeVisible();

  await page.getByRole("link", { name: SHIRT_PRODUCT, exact: true }).click();
  await expect(page).toHaveURL(/\/shop\/blue-black-check-shirt/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(SHIRT_PRODUCT);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Shirts");

  await page.getByRole("button", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: /Add to bag/ }).click();

  await expect(page.getByText(`Added to bag: ${SHIRT_PRODUCT}`)).toBeVisible();
  await expect(page.getByText(/· M$/).first()).toBeVisible();

  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your bag", level: 1 })).toBeVisible();
  await expect(page.getByRole("main")).toContainText(SHIRT_PRODUCT);
  await expect(page.getByRole("main")).toContainText(/Size M/);
});
