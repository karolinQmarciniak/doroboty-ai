import { chromium, type Page, type Request, type Response } from "@playwright/test";
import { pathToFileURL } from "node:url";

// Return only a fixed category or an HTTP status. URLs, console messages and page text
// may contain participant data and must never appear in the probe output.
export async function checkStartup(page: Page, address: string, timeout = 10000) {
  let scriptFailure = "";
  const failed = (request: Request) => {
    if (request.resourceType() === "script" && !scriptFailure) scriptFailure = "script-unavailable";
  };
  const received = (response: Response) => {
    if (response.request().resourceType() === "script" && response.status() >= 400)
      scriptFailure = `script-http-${response.status()}`;
  };
  page.on("requestfailed", failed);
  page.on("response", received);
  try {
    let document;
    try {
      document = await page.goto(address, { waitUntil: "domcontentloaded", timeout });
    } catch {
      return "document-unavailable";
    }
    if (!document) return "document-unavailable";
    if (!document.ok()) return `document-http-${document.status()}`;
    try {
      await page
        .getByRole("heading", { name: "Praca dla ludzi, którzy dowożą z AI.", exact: true })
        .waitFor({ state: "visible", timeout });
      return "ready";
    } catch {
      return scriptFailure || "application-did-not-render";
    }
  } finally {
    page.off("requestfailed", failed);
    page.off("response", received);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const result = await checkStartup(page, process.argv[2]);
    console.log(result);
    process.exitCode = result === "ready" ? 0 : 1;
  } finally {
    await browser.close();
  }
}
