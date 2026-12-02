import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { preview } from "vite";
import { checkStartup } from "../../scripts/check-startup";
import { STORAGE_KEY } from "../../src/features/prototype/storage";
import { completeI01 } from "../support/i01";

function serve(directory: string, port: number) {
  return preview({
    configFile: false,
    logLevel: "silent",
    build: { outDir: resolve(directory) },
    preview: {
      host: "127.0.0.1",
      port,
      strictPort: true,
      headers: { "Cache-Control": "no-store" },
    },
  });
}

test("same-origin rollback preserves unread I01 data until a legacy write; candidate restores the backup", async ({
  browser,
}) => {
  const { PREVIOUS_DIST, RELEASE_DIST } = process.env;
  if (!PREVIOUS_DIST || !RELEASE_DIST)
    throw new Error("Provide PREVIOUS_DIST and RELEASE_DIST for the rehearsal.");
  let server = await serve(PREVIOUS_DIST, 0);
  const address = server.resolvedUrls!.local[0];
  const port = Number(new URL(address).port);
  const page = await browser.newPage({ baseURL: address });
  const switchBuild = async (directory: string) => {
    await server.close();
    server = await serve(directory, port);
    await page.goto("about:blank");
    expect(await checkStartup(page, address)).toBe("ready");
  };
  const readStored = () => page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  try {
    await test.step("Create a baseline save and open it in the packaged candidate", async () => {
      await page.goto("/#/auth/sign-in");
      await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska" }).click();
      await expect.poll(readStored).not.toBeNull();
      const baseline = JSON.parse((await readStored())!);
      expect(baseline.i01).toBeUndefined();
      expect(baseline.applications[0].events.length).toBeGreaterThan(0);
      await switchBuild(RELEASE_DIST);
      await completeI01(page);
      expect(JSON.parse((await readStored())!).applications).toEqual(baseline.applications);
    });
    await page.goto("/#/app/settings");
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: "Eksportuj dane" }).click();
    const backup = await readFile((await (await downloaded).path())!);
    const saved = JSON.parse(backup.toString());
    expect(saved.i01.reviews.paragraph.savedAt).toBeTruthy();
    expect(saved.i01.reviews.questions.savedAt).toBeTruthy();
    expect(saved.i01.decision.outcome).toBe("continue");

    await test.step("Opening the old build leaves the original bytes intact", async () => {
      await switchBuild(PREVIOUS_DIST);
      expect(await readStored()).toBe(backup.toString());
    });
    await test.step("A legacy save removes I01 and retains application histories", async () => {
      await page.goto("/#/auth/sign-in");
      await page.getByRole("button", { name: "Wejdź jako Anna Kowalska" }).click();
      await expect
        .poll(async () => JSON.parse((await readStored())!).activePersonId)
        .toBe("candidate-anna");
      const legacySave = JSON.parse((await readStored())!);
      expect(legacySave.i01).toBeUndefined();
      expect(legacySave.applications).toEqual(saved.applications);
    });
    await test.step("Restore both reviews, conversation, decision and history from the downloaded JSON", async () => {
      await switchBuild(RELEASE_DIST);
      await page.goto("/#/auth/sign-in");
      await page.getByRole("button", { name: "Wejdź jako Karolina Wiśniewska" }).click();
      await page.goto("/#/app/eksperyment/i01");
      await expect(page.getByRole("button", { name: /Opis swobodny/ })).toBeVisible();
      await expect(page.getByLabel("Ocena zapisana")).toHaveCount(0);
      await page.goto("/#/app/settings");
      await page
        .getByLabel("Importuj plik scenariusza")
        .setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: backup });
      await page.getByRole("button", { name: "Importuj", exact: true }).click();
      await expect(page.getByText("Dane zostały zaimportowane.")).toBeVisible();
      await page.reload();
      expect(JSON.parse((await readStored())!)).toEqual(saved);
      await page.goto("/#/app/eksperyment/i01");
      await expect(page.getByLabel("Ocena zapisana")).toHaveCount(2);
      await expect(page.getByText("Kolejny etap zapisany")).toBeVisible();
    });
  } finally {
    await page.close();
    await server.close();
  }
});
