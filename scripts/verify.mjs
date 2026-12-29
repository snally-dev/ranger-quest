import { chromium, webkit } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
const url = "http://localhost:4173/ranger-quest/";
const guide = JSON.parse(readFileSync("src/data/guide.json", "utf8"));
const placeCount = guide.adventures.length;
const places = (n) => n + (n === 1 ? " place" : " places");
const engine = process.env.BROWSER === "webkit" ? "webkit" : "chromium";
const browser =
  engine === "webkit"
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
      });
const context = await browser.newContext({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
});
const p = await context.newPage();
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("dialog", async (d) => {
  errors.push(d.message());
  await d.dismiss();
});
p.on("request", (r) => {
  if (!r.url().startsWith(url) && !r.url().startsWith("blob:")) errors.push(r.url());
});
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const nav = (name) => p.getByRole("navigation").getByText(name, { exact: true }).click();
const snap = async (name) => {
  await p.evaluate(() => document.fonts.ready);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "Overflow " + name,
  );
  await p.screenshot({
    path: "temp/qa/" + engine + "-" + name + "-" + p.viewportSize().height + ".png",
  });
};
async function checkTabletRestore(buffer) {
  const tablet = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1032, height: 1376 },
  });
  try {
    const page = await tablet.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url + "#settings");
    await page.getByText(/^Ready offline/).waitFor({ timeout: 30000 });
    await tablet.setOffline(true);
    await page.reload();
    await page.getByText("Restore a backup", { exact: true }).tap();
    await page.getByLabel("Choose JSON backup").setInputFiles({
      buffer,
      name: "phone.json",
      mimeType: "application/json",
    });
    await page.getByRole("button", { name: "Replace passport" }).tap();
    await page.getByText("Passport restored.").waitFor();
    await page.getByRole("navigation").getByText("Journal").tap();
    await page.getByText("Test memory", { exact: true }).waitFor();
    await page.getByText("Edit entry", { exact: true }).tap();
    const memory = page.getByLabel("My favorite memory");
    await memory.tap();
    await memory.fill("Updated on a tablet");
    for (const [width, height] of [
      [1376, 1032],
      [375, 1024],
      [834, 1210],
    ]) {
      await page.setViewportSize({ width, height });
      await memory.tap();
      assert.equal(await memory.inputValue(), "Updated on a tablet");
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.screenshot({ path: "temp/qa/" + engine + "-tablet-edit.png" });
    await page.getByRole("button", { name: "Save entry" }).tap();
    await page.getByText("Updated on a tablet", { exact: true }).waitFor();
    await page.reload();
    await page.getByText("Updated on a tablet", { exact: true }).waitFor();
    assert.equal(await page.locator(".entry").count(), 1);
    await page.locator(".private summary").tap();
    await page.getByText("Synthetic private note").waitFor();
  } finally {
    await tablet.close();
  }
}
mkdirSync("temp/qa", { recursive: true });
try {
  await p.goto(url);
  assert.equal(await p.locator('link[rel="apple-touch-icon"]').count(), 1);
  const manifest = JSON.parse(readFileSync("dist/branding/manifest.webmanifest", "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.equal(new URL(manifest.start_url, url).href, url);
  await p.waitForSelector("h1");
  const scope = await p.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  assert.equal(scope, url);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const cached = await p.evaluate(async () => {
    const keys = await caches.keys();
    const cache = await caches.open(keys.find((k) => k.startsWith("snally-ranger-quest-")));
    return (await cache.keys()).map((r) => r.url);
  });
  for (const f of readdirSync("dist", { recursive: true, withFileTypes: true }).filter(
    (e) => e.isFile() && e.name !== "sw.js",
  )) {
    const name = f.parentPath.replace(/^dist\/?/, "");
    assert(cached.includes(url + (name ? name + "/" : "") + f.name), "Not cached " + f.name);
  }
  await context.setOffline(true);
  // Losing even one launch file must clear readiness. Reconnect, repair the
  // cache, then prove a cold offline launch works with the repaired copy.
  await p.evaluate(async () => {
    const key = (await caches.keys()).find((k) => k.startsWith("snally-ranger-quest-"));
    const cache = await caches.open(key);
    for (const path of ["index.html", "art/cato.webp"]) {
      if (!(await cache.delete(new URL(path, location.href).href))) throw Error("Missing " + path);
    }
  });
  await nav("Settings");
  await p.getByText(/^Offline guide incomplete/).waitFor();
  await context.setOffline(false);
  await p.getByText(/^Ready offline/).waitFor({ timeout: 20000 });
  await nav("Home");
  await p.waitForSelector(".cover");
  await context.setOffline(true);
  await p.reload();
  await p.waitForSelector("h1");
  await snap("phone");
  const stale = await context.newPage();
  await stale.goto(url + "#settings");
  await stale.getByText(/^Ready offline/).waitFor();
  await p.bringToFront();
  assert.equal(await p.getByText(/Next adventure|Park happenings/i).count(), 0);
  await nav("Adventures");
  await p.waitForSelector("article");
  await snap("browse");
  await p.getByRole("heading", { name: "Catoctin Mountain Park" }).click();
  await p.waitForSelector(".detail");
  await snap("park");
  await click("View full map");
  await p.keyboard.press("Escape");
  await p.getByText("Record visit", { exact: true }).click();
  await p.getByLabel("Family and friends").fill("Grandma");
  await click("Happy");
  await click("Disliked it");
  await p.getByLabel("My favorite memory").fill("Test memory");
  await p.getByLabel("Private notes").fill("Synthetic private note");
  await p.getByLabel("Junior Ranger badge", { exact: true }).first().check();
  await p.locator("h1").scrollIntoViewIfNeeded();
  await snap("editor");
  await click("Save entry");
  await p.waitForSelector("dialog[open]");
  await snap("award");
  await click("Keep exploring");
  await p.waitForSelector(".entry");
  await p.reload();
  await p.getByText("Test memory", { exact: true }).waitFor();
  await snap("journal");
  await p.locator(".private summary").click();
  await click("New entry");
  await p.getByText("Synthetic private note").waitFor();
  await p.emulateMedia({ media: "print" });
  assert.equal(await p.locator(".private").isVisible(), false);
  assert.equal(await p.getByLabel("Choose an adventure").isVisible(), false);
  assert.equal(await p.getByText("Test memory", { exact: true }).isVisible(), true);
  await p.emulateMedia({ media: "screen" });
  await stale.bringToFront();
  const [fresh] = await Promise.all([
    stale.waitForEvent("download"),
    stale.getByRole("button", { name: "Export JSON" }).click(),
  ]);
  assert.equal(JSON.parse(readFileSync(await fresh.path())).visits[0].memory, "Test memory");
  await stale.getByText(/changes from another window/).waitFor();
  await stale.close();
  await p.bringToFront();
  await nav("Collection");
  await click("Official awards");
  await p.getByText(/toward the quest · 1 of/).waitFor();
  assert.equal(await p.getByLabel("Active ranger").count(), 0);
  await click("In my book");
  await p.getByText("1 place", { exact: true }).waitFor();
  assert.equal(await p.locator(".album.badges > a").count(), 1);
  await click("Still to discover");
  await p.getByText(places(placeCount - 1), { exact: true }).waitFor();
  assert.equal(await p.locator(".album.badges > a").count(), placeCount - 1);
  await click("All places");
  await p.getByText(places(placeCount), { exact: true }).waitFor();
  assert.equal(await p.locator(".album.badges > a").count(), placeCount);
  await snap("collection");
  await nav("Settings");
  await p.getByText(/^Ready offline/).waitFor();
  assert.equal(await p.getByLabel(/Ranger name/i).count(), 0);
  assert.equal(await p.getByText("Distance from home").count(), 0);
  const [file] = await Promise.all([p.waitForEvent("download"), click("Export JSON")]);
  const buffer = readFileSync(await file.path());
  const exported = JSON.parse(buffer);
  assert.equal(exported.visits.length, 1);
  assert.equal(exported.visits[0].family, "Grandma");
  assert.equal(exported.profile.name, undefined);
  assert.equal(exported.distances, undefined);
  await checkTabletRestore(buffer);
  await p.bringToFront();
  await p.getByText("Restore a backup", { exact: true }).click();
  await p
    .getByLabel("Choose JSON backup")
    .setInputFiles({ buffer, name: "test.json", mimeType: "application/json" });
  await click("Replace passport");
  await p.getByText("Passport restored.").waitFor();
  await nav("Journal");
  await p.getByText("Test memory", { exact: true }).waitFor();
  await p.getByText("Edit entry", { exact: true }).tap();
  await p.getByLabel("My favorite memory").tap();
  await p.setViewportSize({ width: 844, height: 390 });
  await p.getByLabel("My favorite memory").tap();
  await snap("landscape-editor");
  await p.getByRole("button", { name: "Save entry" }).tap();
  await p.getByText("Test memory", { exact: true }).waitFor();
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [430, 932],
    [932, 430],
    [844, 390],
    [507, 1024],
    [834, 1210],
    [1210, 834],
    [1032, 1376],
    [1376, 1032],
    [1024, 1366],
    [1366, 1024],
    [820, 1180],
    [1180, 820],
    [1024, 768],
    [1440, 1000],
  ]) {
    await p.setViewportSize({ width, height });
    for (const name of ["Home", "Adventures", "Collection", "Journal", "Settings"]) {
      await nav(name);
      await p.waitForFunction(
        (n) => document.querySelector("nav [aria-current]")?.textContent === n,
        name,
      );
      await snap(name + width);
    }
  }
  await nav("Adventures");
  await p.getByLabel("Search adventures").fill("Eisenhower");
  await p.locator("article h3").click();
  await p.getByText("Eisenhower National Historic Site Junior Ranger", { exact: true }).waitFor();
  await p.locator(".back-link").click();
  await p.locator("article").first().waitFor();
  assert.equal(await p.locator("article").count(), 1);
  await click("Clear filters");
  assert.equal(await p.locator("article").count(), guide.adventures.length);
  for (const [width, height] of [
    [834, 1210],
    [1376, 1032],
  ]) {
    await p.setViewportSize({ width, height });
    await p.getByRole("heading", { name: "Oxon Cove Park & Oxon Hill Farm" }).click();
    await p.waitForSelector(".detail");
    await snap("farm" + width);
    await p.getByText("Record visit", { exact: true }).click();
    await p.waitForSelector(".record-page");
    await snap("farm-entry" + width);
    await nav("Adventures");
  }
  for (const adventure of guide.adventures) {
    await p.evaluate((id) => {
      location.hash = "adventure/" + id;
    }, adventure.id);
    const hero = p.locator('.detail img[src$="/art/' + adventure.art + '.webp"]');
    await hero.waitFor();
    await hero.evaluate((img) => img.decode());
    await p.getByText("A little history", { exact: true }).waitFor();
    for (const item of guide.collectibles.filter(
      (c) => c.adventure === adventure.id && c.details,
    )) {
      await p.locator(".park-keepsakes").getByText(item.details, { exact: true }).waitFor();
    }
    if (adventure.id === "adv-co-canal") {
      await p.locator(".park-keepsakes").scrollIntoViewIfNeeded();
      await snap("stamp-locations");
    }
    const disclosures = p.locator(".story details");
    assert.equal(await disclosures.count(), 6, "Field-guide sections " + adventure.id);
    await disclosures.nth(0).locator("summary").click();
    await disclosures.nth(0).locator("a").first().waitFor();
    assert.equal(await p.getByText("Park happenings").count(), 0);
    assert(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      adventure.id,
    );
  }
  // Exercise a completed legacy passport without entering real family data.
  const completed = {
    ...exported,
    profile: { name: "Legacy test nickname", memory: "A family walk" },
    distances: { "adv-catoctin": 12.5 },
    visits: guide.adventures.map((a, i) => ({
      id: "review-" + i,
      adventure: a.id,
      awards: guide.collectibles
        .filter(
          (c) =>
            c.adventure === a.id && c.status === "confirmed" && ["badge", "patch"].includes(c.type),
        )
        .map((c) => ({ item: c.id, type: c.type })),
    })),
  };
  await nav("Settings");
  await p.getByText("Restore a backup", { exact: true }).click();
  await p.getByLabel("Choose JSON backup").setInputFiles({
    buffer: Buffer.from(JSON.stringify(completed)),
    name: "earlier.json",
    mimeType: "application/json",
  });
  await click("Replace passport");
  await p.getByText("Passport restored.").waitFor();
  await nav("Collection");
  await p.getByText("View and print certificate", { exact: true }).click();
  await p.getByText("Presented to", { exact: true }).waitFor();
  assert.equal(await p.getByText("Legacy test nickname").count(), 0);
  await p.locator("blockquote").filter({ hasText: "A family walk" }).waitFor();
  await p.setViewportSize({ width: 1024, height: 1366 });
  await snap("certificate");
  await p.emulateMedia({ media: "print" });
  assert.equal(await p.locator("form").isVisible(), false);
  assert.equal(await p.locator(".recipient-line").isVisible(), true);
  if (engine === "chromium") {
    const pdf = await p.pdf({
      format: "Letter",
      margin: { top: "0.5in", bottom: "0.5in", left: "0.5in", right: "0.5in" },
    });
    assert.equal(
      pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length,
      1,
      "Certificate pages",
    );
  }
  await p.emulateMedia({ media: "screen" });
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("certificate");
  assert.deepEqual(errors, []);
  console.log(
    "Offline checks passed for " +
      cached.length +
      " resources, cache repair, solo entry, award, reload, multi-window backup/restore, navigation, journal privacy and certificate.",
  );
} finally {
  await browser.close();
}
