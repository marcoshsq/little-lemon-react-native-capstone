import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
async function onboard(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("textbox", { name: "First name *", exact: true })
    .fill("Alex");
  await page
    .getByRole("textbox", { name: "Email *", exact: true })
    .fill("alex@example.com");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Open profile" }),
  ).toBeVisible();
}
test("complete onboarding, search, categories, profile draft/save/discard, photos, restore and logout", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await onboard(page);
  await expect(page.getByText("Greek Salad", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mains", exact: true }).click();
  await expect(page.getByText("Grilled Fish", { exact: true })).toBeVisible();
  await expect(page.getByText("Greek Salad", { exact: true })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search menu" }).fill("pasta");
  await expect(page.getByText("Pasta", { exact: true })).toBeVisible();
  await expect(page.getByText("Grilled Fish", { exact: true })).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search menu" }).fill("zzzz");
  await expect(page.getByText("No dishes found.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("button", { name: "Open profile" }).click();
  const name = page.getByRole("textbox", { name: "First name *", exact: true });
  await expect(name).toHaveValue("Alex");
  await name.fill("Taylor");
  await page
    .getByRole("button", { name: "Discard Changes", exact: true })
    .click();
  await expect(name).toHaveValue("Alex");
  await name.fill("Taylor");
  await page
    .getByRole("textbox", { name: "Last name", exact: true })
    .fill("Green");
  await page
    .getByRole("textbox", { name: "Phone number", exact: true })
    .fill("+1 312 555 0100");
  await page.getByRole("switch", { name: "Newsletters", exact: true }).click();
  await page.getByRole("button", { name: "Save Changes", exact: true }).click();
  await expect(page.getByText("Changes saved. You’re all set.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open profile" }).click();
  await expect(name).toHaveValue("Taylor");
  await expect(
    page.getByRole("textbox", { name: "Last name", exact: true }),
  ).toHaveValue("Green");
  await expect(
    page.getByRole("switch", { name: "Newsletters", exact: true }),
  ).toBeChecked();
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Choose photo" }).click();
  await (await chooser).setFiles(path.resolve("assets/icon.png"));
  await expect(
    page.getByRole("button", { name: "Change photo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save Changes", exact: true }).click();
  await expect(page.getByText("Changes saved. You’re all set.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open profile" }).click();
  await expect(
    page.getByRole("button", { name: "Change photo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remove photo" }).click();
  await page.getByRole("button", { name: "Save Changes", exact: true }).click();
  await expect(page.getByText("Changes saved. You’re all set.")).toBeVisible();
  await name.fill("Unsaved");
  await page.getByRole("button", { name: "Back to menu" }).click();
  await expect(page.getByText("Discard your changes?")).toBeVisible();
  await page.getByRole("button", { name: "Keep editing" }).click();
  await expect(name).toHaveValue("Unsaved");
  await page.getByRole("button", { name: "Back to menu" }).click();
  await page.getByRole("button", { name: "Discard and leave" }).click();
  await page.getByRole("button", { name: "Open profile" }).click();
  await expect(name).toHaveValue("Taylor");
  await page.getByRole("button", { name: "Log Out", exact: true }).click();
  await page.getByRole("button", { name: "Log out and clear profile" }).click();
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("@little-lemon/profile:v1")),
  ).toBeNull();
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "First name *", exact: true }),
  ).toHaveValue("");
  expect(errors).toEqual([]);
});
test("captures real screens and adapts to small phones, landscape, tablet and reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/onboarding.png" });
  await onboard(page);
  await expect(page.getByText("Greek Salad", { exact: true })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/home.png" });
  await page.getByRole("button", { name: "Open profile" }).click();
  await page.screenshot({ path: "docs/screenshots/profile.png" });
  await page
    .getByRole("button", { name: "Log Out", exact: true })
    .scrollIntoViewIfNeeded();
  await page.screenshot({ path: "docs/screenshots/profile-preferences.png" });
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 844, height: 390 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(viewport);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Back to menu" }).click();
    await expect(
      page.getByRole("button", { name: "Open profile" }),
    ).toBeVisible();
    await page.screenshot({
      path: `docs/screenshots/home-${viewport.width}.png`,
    });
    await page.getByRole("button", { name: "Open profile" }).click();
  }
});
test("corrupt saved data offers recovery and reset returns to onboarding", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("@little-lemon/profile:v1", "corrupted"),
  );
  await page.reload();
  await expect(
    page.getByText(/could not read your saved profile/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset local profile" }).click();
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeVisible();
});
