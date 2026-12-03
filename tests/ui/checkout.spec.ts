import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('QA Store - Fluxos E2E e Regras de Negócio', () => {
  test('Deve realizar login, adicionar produtos, validar total e concluir pedido', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await expect(page).toHaveURL(/store.html/);

    // Adiciona 2 produtos e valida cálculo automático
    await page.locator('[data-test="add-teclado"]').click();
    await page.locator('[data-test="add-mouse"]').click();
    await expect(page.locator('[data-test="cart-badge"]')).toContainText('2');
    await expect(page.locator('[data-test="cart-total"]')).toHaveText('R$ 500,00');

    // Remove 1 produto e valida recálculo
    await page.locator('[data-test="remove-item-1"]').click();
    await expect(page.locator('[data-test="cart-total"]')).toHaveText('R$ 300,00');

    // Conclui checkout
    await page.locator('[data-test="checkout-name"]').fill('Felipe Rodrigo');
    await page.locator('[data-test="checkout-cep"]').fill('18200-000');
    await page.locator('[data-test="finish-order"]').click();

    await expect(page.locator('[data-test="order-success"]')).toHaveText(
      'Pedido confirmado com sucesso para Felipe Rodrigo!'
    );
  });

  test('Deve impedir acesso de usuário bloqueado', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('locked_user', '123456');
    await loginPage.assertErrorMessage('Usuário bloqueado por regras de segurança.');
  });
});