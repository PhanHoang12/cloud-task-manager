import { expect, test } from "./test";

test.beforeEach(async ({ context }) => {
  for (const [module, exports] of [
    ["convex_react", "useConvex,useQuery,useMutation,Authenticated,Unauthenticated,AuthLoading"],
    ["@clerk_react", "useUser,useAuth,useClerk,SignInButton,SignUpButton,SignOutButton,SignIn,SignUp"],
  ]) await context.route("**/node_modules/.vite/deps/" + module + ".js*", route => route.fulfill({
    contentType: "application/javascript", body: 'export {' + exports + '} from "/tests/ui/experience-mock.ts";',
  }));
  await context.route("**/*", async route => {
    if (!route.request().isNavigationRequest() || new URL(route.request().url()).origin !== "http://127.0.0.1:4178") return route.fallback();
    const response = await route.fetch({ url: "http://127.0.0.1:4178/tests/ui/popup-fixture.html" });
    await route.fulfill({ response, body: (await response.text()).replace('src="./popup-fixture.tsx"', 'src="/tests/ui/popup-fixture.tsx"') });
  });
});

test("sidebar collapse persists across navigation and refresh without changing history", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 760, "Desktop and tablet rail");
  await page.goto("/workspaces");
  const content = page.locator(".ctp-content");
  const before = await content.boundingBox();
  const url = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Expand sidebar", exact: true })).toHaveAttribute("aria-expanded", "false");
  expect((await page.locator(".ctp-sidebar").boundingBox())?.width).toBe(72);
  expect((await content.boundingBox())!.width).toBeGreaterThan(before!.width);
  expect(page.url()).toBe(url);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  const personal = page.getByRole("navigation").getByRole("button", { name: "My tasks", exact: true });
  await personal.focus(); await page.keyboard.press("Enter");
  await expect(page.locator(".personal-dashboard")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Expand sidebar", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Expand sidebar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Collapse sidebar", exact: true })).toBeVisible();
  expect((await page.locator(".ctp-sidebar").boundingBox())!.width).toBeGreaterThan(72);
});

test("sidebar preferences are scoped to the signed-in account", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 760, "Desktop and tablet rail");
  await page.goto("/personal");
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await page.evaluate(() => window.experienceRegression.switchIdentity());
  await expect(page.getByRole("button", { name: "Collapse sidebar", exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cloudtask:sidebar:user-fixture"))).toBe("collapsed");
  expect(await page.evaluate(() => localStorage.getItem("cloudtask:sidebar:other-fixture"))).toBeNull();
});

test("sidebar remains usable when browser storage is unavailable", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 760, "Desktop and tablet rail");
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Disabled", "SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Disabled", "SecurityError"); };
  });
  await page.goto("/personal");
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await page.getByRole("button", { name: "Expand sidebar", exact: true }).click();
  await expect(page.locator(".personal-dashboard")).toBeVisible();
});

test("resizing a collapsed rail preserves the mobile menu and desktop preference", async ({ page }) => {
  await page.goto("/personal");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Expand sidebar", exact: true })).toBeHidden();
  await page.getByRole("button", { name: "Open navigation", exact: true }).click();
  const profile = page.getByRole("navigation").getByRole("button", { name: "Profile", exact: true });
  await expect(profile).toBeVisible(); await expect(profile.locator(".ctp-nav-copy")).toBeVisible();
  await profile.click();
  await expect(page.locator(".profile-form")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.getByRole("button", { name: "Expand sidebar", exact: true })).toBeVisible();
  expect((await page.locator(".ctp-sidebar").boundingBox())?.width).toBe(72);
});

test("collapsing the sidebar retains profile drafts and navigation discard guards", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 760, "Desktop and tablet rail");
  await page.goto("/profile");
  const name = page.getByLabel("Full name");
  await name.fill("Draft for presentation");
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await expect(name).toHaveValue("Draft for presentation");
  page.once("dialog", dialog => dialog.dismiss());
  await page.getByRole("navigation").getByRole("button", { name: "My tasks", exact: true }).click();
  await expect(name).toHaveValue("Draft for presentation");
  await expect(page).toHaveURL(/\/profile$/);
});
