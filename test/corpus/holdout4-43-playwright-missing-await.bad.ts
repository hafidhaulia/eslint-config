// @path e2e/checkout.spec.ts
// @why The assertion is not awaited, so the test ends before the check and passes when the message is missing.
import { expect, test } from '@playwright/test'

test.describe('checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop')
    await page.getByRole('button', { name: 'Add to cart' }).first().click()
  })

  test('places an order as a guest', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByLabel('Email').fill('guest@example.com')
    await page.getByLabel('Address').fill('1 Main Street')
    await page.getByRole('button', { name: 'Place order' }).click()

    await expect(page).toHaveURL(/\/orders\/\w+/)
    expect(page.getByRole('heading', { name: 'Thank you' })).toBeVisible() // BAD
  })

  test('shows an error for an empty address', async ({ page }) => {
    await page.goto('/checkout')
    await page.getByLabel('Email').fill('guest@example.com')
    await page.getByRole('button', { name: 'Place order' }).click()

    await expect(page.getByText('Enter an address')).toBeVisible()
  })
})
