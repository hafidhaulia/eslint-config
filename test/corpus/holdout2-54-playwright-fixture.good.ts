// @path e2e/fixtures/todo-page.ts
// @why The use function here is the Playwright fixture callback, not the React hook.
import type { Locator, Page } from '@playwright/test'
import { test as base } from '@playwright/test'

export class TodoPage {
  readonly items: Locator
  private readonly input: Locator

  constructor(private readonly page: Page) {
    this.items = page.getByRole('listitem')
    this.input = page.getByPlaceholder('What needs to be done?')
  }

  async goto() {
    await this.page.goto('/todos')
  }

  async add(title: string) {
    await this.input.fill(title)
    await this.input.press('Enter')
  }

  async remove(title: string) {
    const item = this.items.filter({ hasText: title })
    await item.hover()
    await item.getByRole('button', { name: 'Delete' }).click()
  }
}

export const test = base.extend<{ todoPage: TodoPage }>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page)
    await todoPage.goto()
    await todoPage.add('Buy milk')
    await use(todoPage)
  },
})

export { expect } from '@playwright/test'
