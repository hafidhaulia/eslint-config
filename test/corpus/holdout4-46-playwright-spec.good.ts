// @path e2e/files.spec.ts
// @why Each action and each web assertion is awaited, and the response promise is made before the click on purpose.
import { expect, test } from '@playwright/test'

test.describe('file manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/files')
    await expect(page.getByRole('heading', { name: 'Files' })).toBeVisible()
  })

  test('uploads a text file', async ({ page }) => {
    const responsePromise = page.waitForResponse('**/api/files')
    await page.getByLabel('Upload').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello'),
    })
    const response = await responsePromise

    expect(response.status()).toBe(201)
    await expect(page.getByRole('row', { name: /notes\.txt/ })).toBeVisible()
  })

  test('asks before it deletes a file', async ({ page }) => {
    const row = page.getByRole('row', { name: /report\.pdf/ })
    await row.getByRole('button', { name: 'Delete' }).click()

    const dialog = page.getByRole('dialog', { name: 'Delete file' })
    await dialog.getByRole('button', { name: 'Cancel' }).click()

    await expect(dialog).toBeHidden()
    await expect(row).toBeVisible()
  })
})
