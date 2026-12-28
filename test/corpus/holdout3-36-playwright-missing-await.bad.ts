// @path e2e/checkout.spec.ts
// @why The web-first assertion is not awaited, so the test can pass before the check runs.
import { expect, test } from '@playwright/test'

test.describe('checkout', () => {
  test('shows a confirmation after paying', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByLabel('Card number').fill('4242424242424242')
    await page.getByLabel('Expiry').fill('12/30')
    await page.getByLabel('CVC').fill('123')
    await page.getByRole('button', { name: 'Pay' }).click()

    expect(page.getByRole('heading', { name: 'Payment received' })).toBeVisible() // BAD
  })

  test('requires a card number', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByRole('button', { name: 'Pay' }).click()

    await expect(page.getByText('Card number is required')).toBeVisible()
  })
})
