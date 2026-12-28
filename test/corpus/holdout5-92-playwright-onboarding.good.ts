// @path e2e/onboarding.spec.ts
// @why Web-first assertions are awaited and the response promise is created before the click.
import { expect, test } from '@playwright/test'

test.describe('onboarding', () => {
  test('creates a workspace', async ({ page }) => {
    await page.goto('/onboarding')
    await page.getByLabel('Workspace name').fill('Acme')

    const responsePromise = page.waitForResponse('**/api/workspaces')
    await page.getByRole('button', { name: 'Create workspace' }).click()
    const response = await responsePromise

    expect(response.ok()).toBe(true)
    await expect(
      page.getByRole('heading', { name: 'Welcome, Acme' }),
    ).toBeVisible()
  })

  test('requires a name', async ({ page }) => {
    await page.goto('/onboarding')
    await page.getByRole('button', { name: 'Create workspace' }).click()

    await expect(page.getByRole('alert')).toHaveText('Name is required')
  })
})
