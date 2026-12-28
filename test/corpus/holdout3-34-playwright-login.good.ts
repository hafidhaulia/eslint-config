// @path e2e/login.spec.ts
// @why Actions and web-first assertions are awaited, and locator creation needs no await.
import { expect, test } from '@playwright/test'

test.describe('login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('signs in with valid credentials', async ({ page }) => {
    const submit = page.getByRole('button', { name: 'Sign in' })

    await page.getByLabel('Email').fill('merchant@example.com')
    await page.getByLabel('Password').fill('test-password')
    await submit.click()

    await expect(page).toHaveURL(/\/dashboard/)
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible()
  })

  test('downloads the export', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('link', { name: 'Export sample' }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toContain('.csv')
  })
})
