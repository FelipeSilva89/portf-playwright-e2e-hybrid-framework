import { Page, Locator, expect } from '@playwright/test';

export class StorePage {
  readonly page: Page;
  readonly sessionUser: Locator;
  readonly sessionWarning: Locator;
  readonly logoutButton: Locator;
  readonly cartBadge: Locator;
  readonly subtotalText: Locator;
  readonly discountText: Locator;
  readonly totalText: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponFeedback: Locator;
  readonly nameInput: Locator;
  readonly cepInput: Locator;
  readonly finishOrderButton: Locator;
  readonly checkoutError: Locator;
  readonly orderSuccess: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sessionUser = page.locator('[data-test="session-user"]');
    this.sessionWarning = page.locator('[data-test="session-warning"]');
    this.logoutButton = page.locator('[data-test="logout-btn"]');
    this.cartBadge = page.locator('[data-test="cart-badge"]');
    this.subtotalText = page.locator('[data-test="cart-subtotal"]');
    this.discountText = page.locator('[data-test="cart-discount"]');
    this.totalText = page.locator('[data-test="cart-total"]');
    this.couponInput = page.locator('[data-test="coupon-input"]');
    this.applyCouponButton = page.locator('[data-test="apply-coupon"]');
    this.couponFeedback = page.locator('[data-test="coupon-feedback"]');
    this.nameInput = page.locator('[data-test="checkout-name"]');
    this.cepInput = page.locator('[data-test="checkout-cep"]');
    this.finishOrderButton = page.locator('[data-test="finish-order"]');
    this.checkoutError = page.locator('[data-test="checkout-error"]');
    this.orderSuccess = page.locator('[data-test="order-success"]');
  }

  async gotoStoreDirect() {
    await this.page.goto('/store.html');
  }

  async addKeyboard() {
    await this.page.locator('[data-test="add-teclado"]').click();
  }

  async addMouse() {
    await this.page.locator('[data-test="add-mouse"]').click();
  }

  async removeItemAt(index: number) {
    await this.page.locator(`[data-test="remove-item-${index}"]`).click();
  }

  async applyCoupon(code: string) {
    await this.couponInput.fill(code);
    await this.applyCouponButton.click();
  }

  async fillCheckout(name: string, cep: string) {
    await this.nameInput.fill(name);
    await this.cepInput.fill(cep);
  }

  async finishOrder() {
    await this.finishOrderButton.click();
  }

  async logout() {
    await this.logoutButton.click();
  }

  async assertTotals(subtotal: string, discount: string, total: string) {
    await expect(this.subtotalText).toHaveText(subtotal);
    await expect(this.discountText).toHaveText(discount);
    await expect(this.totalText).toHaveText(total);
  }
}