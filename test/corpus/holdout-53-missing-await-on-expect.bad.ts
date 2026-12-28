// @path e2e/checkout.spec.ts
// @why The web-first assertion is not awaited, so the test ends before it is checked.
import { expect, test } from '@playwright/test'

test('shows a confirmation after checkout', async ({ page }) => {
  await page.goto('/checkout')
  await page.getByLabel('Card holder').fill('Ada Lovelace')
  await page.getByRole('button', { name: 'Pay now' }).click()

  expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible() // BAD
})
