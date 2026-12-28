// @path e2e/login.spec.ts
// @why Uses user-facing locators, web-first assertions and a mocked API response.
import { expect, test } from '@playwright/test'

test.describe('login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('opens the dashboard after a valid login', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com')
    await page.getByLabel('Password').fill('correct horse battery staple')
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard')
  })

  test('shows an error when the server rejects the login', async ({ page }) => {
    await page.route('**/api/login', route => route.fulfill({
      json: { error: 'Wrong email or password' },
      status: 401,
    }))

    await page.getByLabel('Email').fill('ada@example.com')
    await page.getByLabel('Password').fill('wrong')
    const responsePromise = page.waitForResponse('**/api/login')
    await page.getByRole('button', { name: 'Log in' }).click()
    await responsePromise

    await expect(page.getByRole('alert')).toContainText('Wrong email or password')
    await expect(page.getByLabel('Password')).toBeFocused()
  })
})
