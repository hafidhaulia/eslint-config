// @path e2e/a.spec.ts
// @why A fixed wait makes the test flaky
import { expect, test } from '@playwright/test'

test('opens', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(3000) // BAD
  await expect(page).toHaveTitle('x')
})
