// @path e2e/checkout.spec.ts
// @why The web-first assertion is not awaited, so the test passes even if the message never appears.
import { expect, test } from '@playwright/test'

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products/coffee-beans')
    await page.getByRole('button', { name: 'Add to cart' }).click()
    await page.goto('/checkout')
  })

  test('shows a confirmation after a paid order', async ({ page }) => {
    await page.getByLabel('Email').fill('buyer@example.com')
    await page.getByLabel('Address').fill('Jl. Sudirman 1')
    await page.getByRole('button', { name: 'Place order' }).click()

    await expect(page).toHaveURL(/\/checkout\/success/)
    expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible() // BAD
  })

  test('requires an email address', async ({ page }) => {
    await page.getByRole('button', { name: 'Place order' }).click()

    await expect(page.getByText('Enter your email address')).toBeVisible()
  })
})
