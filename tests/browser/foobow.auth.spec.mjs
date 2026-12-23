import { test, expect } from "./app-fixture.mjs";

test.beforeEach(async ({ page, appBase }) => {
  await page.goto(`${appBase}/app/`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator(".app-shell").waitFor();
  await page.locator(".bottom-nav .nav-item[data-target='profile']").click();
  await page.locator('#sub a[href*="page=account"]').click();
  await expect(page.locator("#screen-profile")).toHaveClass(/active/);
});

test.describe("Foobow optional account preview", () => {
  test("profile screen defaults to guest mode with SSO sign-in options", async ({ page }) => {
    // Profile head defaults
    const profileTitle = page.locator("#profile-title");
    await expect(profileTitle).toContainText("Quiet Helper");

    const profileAvatar = page.locator("#profileAvatar");
    await expect(profileAvatar).toHaveText("F");

    // Account card guest state
    const accountCard = page.locator("#accountCard");
    await expect(accountCard).toBeVisible();

    const statusLabel = page.locator("#accountStatusLabel");
    await expect(statusLabel).toBeHidden();
    await expect(page.locator("#accountCardTitle")).toHaveText("Signing in is optional");
    await expect(page.locator("#accountPreview")).toContainText("sample account");
    await expect(page.locator("#accountPreview")).toContainText("Nothing is sent and nothing is synced");

    const syncPill = page.locator("#accountSyncPill");
    await expect(syncPill).toBeHidden();

    // SSO buttons visible
    const googleBtn = page.locator("#ssoGoogleBtn");
    await expect(googleBtn).toBeVisible();
    await expect(googleBtn).toContainText("Google");

    const appleBtn = page.locator("#ssoAppleBtn");
    await expect(appleBtn).toBeVisible();
    await expect(appleBtn).toContainText("Apple");

    const emailInput = page.locator("#ssoEmailInput");
    await expect(emailInput).toBeVisible();

    const demoBtn = page.locator("#ssoDemoBtn");
    await expect(demoBtn).toBeVisible();
  });

  test("demo sign-in shows a sample session without claiming verification or sync", async ({ page }) => {
    // Click demo sign in
    await page.locator("#ssoDemoBtn").click();

    // Account card switches to logged-in view
    const loggedInView = page.locator("#accountLoggedInView");
    await expect(loggedInView).toBeVisible();

    const guestView = page.locator("#accountGuestView");
    await expect(guestView).toBeHidden();

    // User details match demo user
    const userName = page.locator("#profile-title");
    await expect(userName).toHaveText("Alex Tan");

    const userEmail = page.locator("#profileUserEmail");
    await expect(userEmail).toHaveText("demo@foobow.local");

    const userAvatar = page.locator("#profileAvatar");
    await expect(userAvatar).toHaveText("A");

    // Profile header updates
    await expect(page.locator("#profile-title")).toHaveText("Alex Tan");
    await expect(page.locator("#profileAvatar")).toHaveText("A");

    // A sample must never imply verified identity or cloud synchronization.
    const syncPill = page.locator("#accountSyncPill");
    await expect(syncPill).toBeHidden();
    await expect(page.locator("#accountStatusLabel")).toBeVisible();
    await expect(page.locator("#accountStatusLabel")).toContainText("Sample account");
    await expect(page.locator("#accountStatusLabel")).not.toContainText(/Synced|Verified/);

    // Account avatar reflects the signed-in session.
    await expect(page.locator("#profileAvatar")).toHaveText("A");

    // Cloud actions stay unavailable for the sample session.
    await expect(page.locator("#accountSyncNowBtn")).toBeHidden();
    const syncMsg = page.locator("#accountSyncMessage");
    await expect(syncMsg).toBeHidden();

    // Sign out reverts to guest mode cleanly
    await page.locator("#accountSignOutBtn").click();
    await expect(loggedInView).toBeHidden();
    await expect(guestView).toBeVisible();
    await expect(page.locator("#profile-title")).toHaveText("Quiet Helper");
    await expect(page.locator("#profileAvatar")).toHaveText("F");
    await expect(syncPill).toBeHidden();
  });

  test("email sign-in creates personalized user session", async ({ page }) => {
    // Fill email and submit
    await page.locator("#ssoEmailInput").fill("lotus.friend@example.com");
    await page.locator("#ssoEmailSubmitBtn").click();

    // Logged in view active
    const loggedInView = page.locator("#accountLoggedInView");
    await expect(loggedInView).toBeVisible();

    const userName = page.locator("#profile-title");
    await expect(userName).toContainText("Lotus Friend");

    const userEmail = page.locator("#profileUserEmail");
    await expect(userEmail).toHaveText("lotus.friend@example.com");
    await expect(page.locator("#accountStatusLabel")).toContainText("Sample account");
    await expect(page.locator("#accountStatusLabel")).not.toContainText(/Synced|Verified/);
    await expect(page.locator("#accountSyncPill")).toBeHidden();

    // Account page reflects the session and exposes sign-out.
    const account = page.locator("#accountCard");
    await expect(account).toBeVisible();
    const signOut = page.locator("#accountSignOutBtn");
    await expect(signOut).toBeVisible();

    await signOut.click();
    await expect(loggedInView).toBeHidden();
    await expect(page.locator("#accountGuestView")).toBeVisible();
  });
});
