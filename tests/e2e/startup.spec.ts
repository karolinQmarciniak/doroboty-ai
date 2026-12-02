import { expect, test } from "@playwright/test";
import { checkStartup } from "../../scripts/check-startup";

test("startup probe confirms the home page rendered", async ({ page, baseURL }) => {
  expect(await checkStartup(page, baseURL!)).toBe("ready");
});

test("startup probe reports an unreachable document", async ({ page, baseURL }) => {
  await page.route(baseURL! + "/", (route) => route.abort());
  expect(await checkStartup(page, baseURL!)).toBe("document-unavailable");
});

test("startup probe reports the HTTP status when the host is unavailable", async ({
  page,
  baseURL,
}) => {
  await page.route(baseURL! + "/", (route) =>
    route.fulfill({ status: 503, body: "Synthetic host error" }),
  );
  expect(await checkStartup(page, baseURL!)).toBe("document-http-503");
});

test("startup probe detects a missing JavaScript bundle behind a healthy HTML response", async ({
  page,
  baseURL,
}) => {
  await page.route("**/*.js", (route) =>
    route.fulfill({ status: 404, contentType: "text/javascript", body: "" }),
  );
  expect(await checkStartup(page, baseURL!, 2000)).toBe("script-http-404");
});
