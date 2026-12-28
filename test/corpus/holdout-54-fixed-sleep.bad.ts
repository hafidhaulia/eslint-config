// @path e2e/upload.spec.ts
// @why A fixed sleep makes the test slow on fast machines and flaky on slow ones.
import { expect, test } from '@playwright/test'

test('lists the uploaded file', async ({ page }) => {
  await page.goto('/files')
  await page.getByLabel('Choose a file').setInputFiles('e2e/fixtures/report.pdf')
  await page.waitForTimeout(3000) // BAD

  await expect(page.getByRole('listitem').filter({ hasText: 'report.pdf' })).toBeVisible()
})
