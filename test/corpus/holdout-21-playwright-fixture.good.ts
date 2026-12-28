// @path e2e/fixtures.ts
// @why The Playwright fixture pattern, where the callback named use is not a React hook.
import type { Locator, Page } from '@playwright/test'
import { test as base, expect } from '@playwright/test'

class TodoPage {
  readonly input: Locator
  readonly items: Locator

  constructor(private readonly page: Page) {
    this.input = page.getByPlaceholder('What needs to be done?')
    this.items = page.getByTestId('todo-item')
  }

  async goto() {
    await this.page.goto('/todos')
  }

  async add(text: string) {
    await this.input.fill(text)
    await this.input.press('Enter')
  }

  async removeAll() {
    while ((await this.items.count()) > 0) {
      await this.items.first().getByRole('button', { name: 'Delete' }).click()
    }
  }
}

export const test = base.extend<{ todoPage: TodoPage }>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page)
    await todoPage.goto()
    await todoPage.add('Buy milk')

    await use(todoPage)

    await todoPage.removeAll()
  },
})

export { expect }
