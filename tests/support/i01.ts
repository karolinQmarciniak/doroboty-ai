import { expect, type Page } from "@playwright/test";

export async function completeI01(page: Page) {
  await page.goto("/#/app/eksperyment/i01");
  const variantA = page.getByRole("button", { name: /Opis swobodny/ });
  const variantB = page.getByRole("button", { name: /Pytania i odpowiedzi/ });
  const saveReview = page.getByRole("button", { name: "Zapisz ocenę", exact: true });

  await variantB.click();
  await page.getByRole("radio", { name: "Nie mam pewności", exact: true }).check();
  await page.getByRole("radio", { name: "Częściowo", exact: true }).check();
  await page.getByRole("combobox", { name: "Temat do rozmowy na podstawie wariantu B" }).click();
  await page.getByRole("option", { name: "Pomiar rezultatu" }).click();

  await variantA.click();
  await page.getByRole("radio", { name: "Tak, zapraszam", exact: true }).check();
  await page.getByRole("radio", { name: "Tak", exact: true }).check();
  await page.getByRole("combobox", { name: "Temat do rozmowy na podstawie wariantu A" }).click();
  await page.getByRole("option", { name: "Własny wkład" }).click();
  await saveReview.click();
  await expect(page.getByText("Zapisano ocenę wariantu A.", { exact: true })).toBeVisible();
  await variantB.click();
  await expect(page.getByRole("radio", { name: "Nie mam pewności", exact: true })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Częściowo", exact: true })).toBeChecked();
  await expect(
    page.getByRole("combobox", { name: "Temat do rozmowy na podstawie wariantu B" }),
  ).toContainText("Pomiar rezultatu");
  await saveReview.click();
  await page.getByRole("button", { name: "Rozpocznij fikcyjną rozmowę" }).click();
  await page.getByLabel("Notatka z rozmowy").fill("Fikcyjna notatka z rozmowy.");
  await page.getByRole("button", { name: "Zapisz przebieg i zakończ rozmowę" }).click();
  await page.getByRole("radio", { name: "Kontynuuję do kolejnego etapu" }).check();
  await page.getByRole("button", { name: "Zapisz decyzję", exact: true }).click();
  await expect(page.getByText("Kolejny etap zapisany")).toBeVisible();
  return { variantA, variantB };
}
