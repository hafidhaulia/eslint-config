// @path e2e/a.spec.ts
// @why The assertion is not awaited
import { expect, test } from '@playwright/test'

test('opens', async ({ page }) => {
  await page.goto('/')
  expect(page).toHaveTitle('x') // BAD
})
