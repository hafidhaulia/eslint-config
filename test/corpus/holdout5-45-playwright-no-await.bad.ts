// @path e2e/onboarding.spec.ts
// @why The web-first assertion is not awaited, so the test can pass before the heading appears.
import { expect, test } from '@playwright/test'

test.describe('onboarding', () => {
  test('creates a workspace', async ({ page }) => {
    await page.goto('/onboarding')

    await page.getByLabel('Workspace name').fill('Acme')
    await page.getByRole('button', { name: 'Create workspace' }).click()

    expect(page.getByRole('heading', { name: 'Welcome, Acme' })).toBeVisible() // BAD
  })

  test('requires a name', async ({ page }) => {
    await page.goto('/onboarding')

    await page.getByRole('button', { name: 'Create workspace' }).click()

    await expect(page.getByRole('alert')).toHaveText('Name is required')
  })
})
