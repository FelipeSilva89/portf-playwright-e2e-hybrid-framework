import { Locator, Page } from '@playwright/test';

export class InventoryPage {
  readonly backpackAddButton: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.backpackAddButton = page.locator(
      '[data-test="add-to-cart-sauce-labs-backpack"]'
    );
    this.cartLink = page.locator('.shopping_cart_link');
  }

  async addBackpackToCart() {
    await this.backpackAddButton.click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}