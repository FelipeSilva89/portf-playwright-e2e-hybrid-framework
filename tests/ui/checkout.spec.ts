import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

test.describe('Fluxo Crítico de E-commerce (E2E)', () => {
  test('Deve realizar login e concluir compra com sucesso', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');

    // Valida redirecionamento e adiciona item ao carrinho
    await expect(page).toHaveURL(/inventory.html/);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addBackpackToCart();
    await inventoryPage.openCart();

    // Checkout
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="firstName"]').fill('Felipe');
    await page.locator('[data-test="lastName"]').fill('Silva');
    await page.locator('[data-test="postalCode"]').fill('18200-000');
    await page.locator('[data-test="continue"]').click();
    await page.locator('[data-test="finish"]').click();

    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });

  test('Deve bloquear usuário bloqueado e exibir regra de negócio', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.assertErrorMessage('Sorry, this user has been locked out.');
  });
});