import { test, expect, chromium } from "@playwright/test";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
test("panel controls operate the simulator, verify insertion, pause and clear", async () => {
  const ext = resolve("output/test-extension");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  try {
    let worker = context.serviceWorkers()[0];
    if (!worker) worker = await context.waitForEvent("serviceworker");
    const id = new URL(worker.url()).host;
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173");
    const opened = context.waitForEvent("page");
    await worker.evaluate(async (url) => {
      await chrome.windows.create({
        url,
        type: "popup",
        width: 450,
        height: 900,
      });
    }, `chrome-extension://${id}/panel.html`);
    const panel = await opened;
    await panel.setViewportSize({ width: 390, height: 844 });
    await expect(panel.locator("#capture")).toBeDisabled();
    await expect(panel.locator("#start")).toBeEnabled();
    await expect(panel.locator("#start")).toHaveClass(/btn-primary/);
    await expect(panel.locator("#action-guidance")).toContainText(
      "Start fresh task",
    );
    await panel.locator("#profile").selectOption("strict");
    await panel.locator("#start").click();
    await expect(panel.locator("#capture")).toBeEnabled();
    await expect(panel.locator("#capture")).toHaveClass(/btn-primary/);
    await expect(panel.locator("#action-guidance")).toContainText("Task ready");
    await mkdir("output/playwright", { recursive: true });
    await panel.screenshot({
      path: "output/playwright/panel.png",
    });
    await panel.locator("#purpose").selectOption("summarize-page");
    await expect(panel.locator("#config-dirty")).toBeVisible();
    await expect(panel.locator("#action-guidance")).toContainText(
      "Settings changed",
    );
    await expect(panel.locator("#start")).toHaveClass(/btn-primary/);
    await expect(panel.locator("#capture")).toBeDisabled();
    await panel.locator("#purpose").selectOption("fill-approved-fields");
    await expect(panel.locator("#config-dirty")).toBeHidden();
    await expect(panel.locator("#capture")).toBeEnabled();
    await page.bringToFront();
    await panel.locator("#capture").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText("Capture ready");
    await expect(panel.locator("#action-guidance")).toContainText(
      "Page captured",
    );
    await expect(panel.locator("#original")).toBeHidden();
    await expect(panel.locator("#target option")).toHaveCount(3);
    await panel.locator("#target").selectOption("field-2");
    await panel.locator("#value").fill("panel@example.test");
    await panel.locator("#approve").click();
    await expect(panel.locator("#value")).toHaveValue("");
    expect(await panel.locator("#payload").inputValue()).not.toContain(
      "panel@example.test",
    );
    await panel.locator("#review").click();
    await panel.locator("#propose").click();
    await expect(panel.locator("#proposal")).toContainText("Not executed yet");
    await page.bringToFront();
    await panel.locator("#execute").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText(
      "Insertion verified locally",
    );
    await expect(page.locator("[name=email]")).toHaveValue(
      "panel@example.test",
    );
    await panel.locator("#pause").click();
    await expect(panel.locator("#state")).toHaveText("paused");
    await panel.locator("#resume").click();
    await expect(panel.locator("#capture")).toBeEnabled();
    await panel.locator("#abort").click();
    await expect(panel.locator("#state")).toHaveText("aborted");
    await expect(panel.locator("#payload")).toHaveValue("");
    await panel.locator("#clear").click();
    await expect(panel.locator("#receipts li")).toHaveCount(0);
    expect(
      await panel.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  } finally {
    await context.close();
  }
});

test("selective panel applies private phrases and downloads the reviewed text", async () => {
  const ext = resolve("output/test-extension");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    acceptDownloads: true,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  try {
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    const id = new URL(worker.url()).host;
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173");
    await page.evaluate(() => {
      document.body.innerHTML =
        "<h1>Public policy</h1><p>Returns accepted within 14 days.</p><p>contact@example.test</p>";
    });
    const opened = context.waitForEvent("page");
    await worker.evaluate(async (url) => {
      await chrome.windows.create({
        url,
        type: "popup",
        width: 800,
        height: 1000,
      });
    }, `chrome-extension://${id}/panel.html`);
    const panel = await opened;
    await panel.locator("#purpose").selectOption("summarize-page");
    await panel.locator("#start").click();
    await page.bringToFront();
    await panel.locator("#capture").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText("Capture ready");
    await panel
      .getByText("Protect extra phrases — kept local", { exact: true })
      .click();
    await panel.locator("#private-terms").fill("14 days");
    await panel.locator("#apply-privacy").click();
    await expect(panel.locator("#review")).toBeEnabled();
    expect(await panel.locator("#payload").inputValue()).not.toContain(
      "14 days",
    );
    await panel.locator("#review").click();
    const download = panel.waitForEvent("download", { timeout: 10000 });
    await panel.locator("#export-text").click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("ghostmask-masked.txt");
    await panel.screenshot({
      path: "output/playwright/reviewed-panel.png",
      fullPage: true,
    });
  } finally {
    await context.close();
  }
});

test("panel batch values stay staged until review, proposal, and execute", async () => {
  const ext = resolve("output/test-extension");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  try {
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    const id = new URL(worker.url()).host;
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173");
    const opened = context.waitForEvent("page");
    await worker.evaluate(async (url) => {
      await chrome.windows.create({
        url,
        type: "popup",
        width: 450,
        height: 900,
      });
    }, `chrome-extension://${id}/panel.html`);
    const panel = await opened;
    await panel.setViewportSize({ width: 390, height: 844 });
    await expect(panel.locator("#capture")).toBeDisabled();
    await expect(panel.locator("#start")).toBeEnabled();
    await panel.locator("#profile").selectOption("strict");
    await panel.locator("#start").click();
    await expect(panel.locator("#capture")).toBeEnabled();
    await page.bringToFront();
    await panel.locator("#capture").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText("Capture ready");
    await expect(panel.locator("#batch-autofill-section")).toBeVisible();
    await expect(
      panel.locator(".batch-check[data-target='field-1']"),
    ).not.toBeChecked();
    await expect(
      panel.locator(".batch-check[data-target='field-2']"),
    ).not.toBeChecked();
    await expect(
      panel.locator(".batch-check[data-target='field-3']"),
    ).toBeDisabled();
    await expect(panel.locator("#batch-autofill-btn")).toBeDisabled();
    await panel
      .locator(".batch-input[data-target='field-1']")
      .fill("Alex Synthetic");
    await panel.locator(".batch-check[data-target='field-1']").check();
    await panel
      .locator(".batch-input[data-target='field-2']")
      .fill("batch@example.test");
    await panel.locator(".batch-check[data-target='field-2']").check();
    await expect(panel.locator("#batch-autofill-btn")).toBeEnabled();
    await page.bringToFront();
    await panel.locator("#batch-autofill-btn").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText(
      "Values approved locally",
    );
    await expect(page.locator("[name=contactName]")).toHaveValue(
      "Taylor Example",
    );
    await expect(page.locator("[name=email]")).toHaveValue("");
    await panel.locator("#review").click();
    await panel.locator("#propose").click();
    await expect(panel.locator("#proposal")).toContainText("Not executed yet");
    await expect(page.locator("[name=contactName]")).toHaveValue(
      "Taylor Example",
    );
    await expect(page.locator("[name=email]")).toHaveValue("");
    await page.bringToFront();
    await panel.locator("#execute").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText(
      "Insertion verified locally",
    );
    await expect(page.locator("[name=contactName]")).toHaveValue(
      "Alex Synthetic",
    );
    await expect(page.locator("[name=email]")).toHaveValue(
      "batch@example.test",
    );
    expect(
      await panel.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  } finally {
    await context.close();
  }
});

test("selective mode preserves upgraded demo portal policy while masking secrets and guiding paused/locked states", async () => {
  const ext = resolve("output/test-extension");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  try {
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    const id = new URL(worker.url()).host;
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173");
    await page.screenshot({
      path: "output/playwright/demo-portal.png",
      fullPage: true,
    });
    const opened = context.waitForEvent("page");
    await worker.evaluate(async (url) => {
      await chrome.windows.create({
        url,
        type: "popup",
        width: 450,
        height: 900,
      });
    }, `chrome-extension://${id}/panel.html`);
    const panel = await opened;
    await panel.setViewportSize({ width: 390, height: 844 });
    await panel.locator("#profile").selectOption("reviewed");
    await panel.locator("#start").click();
    await page.bringToFront();
    await panel.locator("#capture").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText("Capture ready");
    await expect(panel.locator("#sanitized-text")).toContainText(
      "Public reimbursement policy",
    );
    await expect(panel.locator("#sanitized-text")).not.toContainText(
      "SYNTH-PRIVATE-NOTE-44",
    );
    await expect(panel.locator("#sanitized-text")).not.toContainText(
      "taylor@example.test",
    );
    expect(await panel.locator("#payload").inputValue()).not.toContain(
      "data:image/png",
    );
    await panel.locator("#target").selectOption("field-3");
    await expect(panel.locator("#target-hint")).toBeVisible();
    await expect(panel.locator("#approve")).toBeDisabled();
    await panel.locator("#target").selectOption("field-1");
    await panel.locator("#value").fill("Judge Demo Name");
    await expect(panel.locator("#approve")).toBeEnabled();
    await panel.locator("#approve").click();
    await expect(panel.locator("#status")).toContainText(
      "One local insertion approved",
    );
    await panel.locator("#target").selectOption("field-2");
    await expect(panel.locator("#target-hint")).toBeHidden();
    await panel.locator("#value").fill("judge@example.test");
    await expect(panel.locator("#approve")).toBeEnabled();
    await panel.locator("#approve").click();
    await expect(panel.locator("#grants")).toContainText("field-1, field-2");
    await panel.locator("#review").click();
    await panel.locator("#propose").click();
    await expect(panel.locator("#proposal")).toContainText(
      "field-1, field-2",
    );
    await page.bringToFront();
    await panel.locator("#execute").dispatchEvent("click");
    await expect(panel.locator("#status")).toContainText(
      "Insertion verified locally",
    );
    await expect(page.locator("[name=contactName]")).toHaveValue(
      "Judge Demo Name",
    );
    await expect(page.locator("[name=email]")).toHaveValue("judge@example.test");
    await panel.screenshot({
      path: "output/playwright/selective-demo-panel.png",
      fullPage: true,
    });
    await panel.locator("#pause").click();
    await expect(panel.locator("#action-guidance")).toContainText("Resume");
    await expect(panel.locator("#capture")).toBeDisabled();
    await expect(panel.locator("#resume")).toHaveClass(/btn-primary/);
    expect(
      await panel.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  } finally {
    await context.close();
  }
});
