import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { StorePage } from '../../pages/StorePage';

test.describe('QA Store - Cenários de Borda, Acessibilidade e Fluxos E2E', () => {
  test('Deve normalizar espaços e letras no cupom e remover desconto se cupom inválido for aplicado depois', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.addKeyboard(); // R$ 300,00
    await storePage.applyCoupon('  qa10  ');
    await expect(storePage.couponFeedback).toContainText('Cupom QA10 aplicado');
    await storePage.assertTotals('R$ 300,00', 'R$ 30,00', 'R$ 270,00');

    // Troca para cupom inválido e valida reversão do desconto
    await storePage.applyCoupon('INVALIDO');
    await expect(storePage.couponFeedback).toContainText('Cupom inválido.');
    await storePage.assertTotals('R$ 300,00', 'R$ 0,00', 'R$ 300,00');
  });

  test('Deve preservar o carrinho se a API de pedido retornar erro 500', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await page.route('**/api/orders', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.addKeyboard(); // R$ 300,00
    await storePage.fillCheckout('Felipe Rodrigo', '18200-000');
    await storePage.finishOrder();

    await expect(storePage.checkoutError).toContainText('Falha ao processar pedido (HTTP 500)');
    // Carrinho deve continuar preservado para nova tentativa
    await expect(storePage.cartBadge).toContainText('1');
    await storePage.assertTotals('R$ 300,00', 'R$ 0,00', 'R$ 300,00');
  });

  test('Deve exibir estado de processamento durante latência de rede e concluir após resposta', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await page.route('**/api/orders', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ orderId: 'ORD-1001' })
      });
    });

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.addMouse(); // R$ 200,00
    await storePage.fillCheckout('Felipe Rodrigo', '18200-000');

    await storePage.finishOrderButton.click();
    await expect(storePage.finishOrderButton).toBeDisabled();
    await expect(storePage.finishOrderButton).toHaveText('Processando...');

    await expect(storePage.orderSuccess).toHaveText(
      'Pedido confirmado com sucesso para Felipe Rodrigo! Total pago: R$ 200,00.'
    );
    await expect(storePage.finishOrderButton).toBeEnabled();
    await expect(storePage.finishOrderButton).toHaveText('Finalizar Compra');
  });

  test('Deve rejeitar nome composto apenas por espaços em branco', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.addMouse();
    await storePage.fillCheckout('     ', '18200-000');
    await storePage.finishOrder();

    await expect(storePage.checkoutError).toHaveAttribute('role', 'alert');
    await expect(storePage.checkoutError).toContainText('pelo menos 3 caracteres');
  });

  test('Deve expor rótulos acessíveis e papéis semânticos nos controles principais', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await expect(page.getByRole('button', { name: 'Adicionar Teclado Mecânico RGB' })).toBeVisible();
    await expect(page.getByLabel('Nome completo')).toBeVisible();
    await expect(page.getByLabel('CEP')).toBeVisible();
    await expect(page.getByLabel('Cupom promocional')).toBeVisible();
  });

  test('Deve manter carrinho e desconto QA10 após reload e limpar após compra', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');
    await expect(page).toHaveURL(/store.html/);
    await expect(storePage.sessionUser).toHaveText('qa_user');

    await storePage.addKeyboard(); // R$ 300,00
    await storePage.addMouse();    // R$ 200,00
    await storePage.applyCoupon('QA10');
    await storePage.assertTotals('R$ 500,00', 'R$ 50,00', 'R$ 450,00');

    await page.reload();
    await expect(storePage.cartBadge).toContainText('2');
    await storePage.assertTotals('R$ 500,00', 'R$ 50,00', 'R$ 450,00');

    await storePage.fillCheckout('Felipe Rodrigo', '18200-000');
    await storePage.finishOrder();

    await expect(storePage.orderSuccess).toHaveText(
      'Pedido confirmado com sucesso para Felipe Rodrigo! Total pago: R$ 450,00.'
    );
    await expect(storePage.cartBadge).toContainText('0');
    await storePage.assertTotals('R$ 0,00', 'R$ 0,00', 'R$ 0,00');

    await page.reload();
    await expect(storePage.cartBadge).toContainText('0');
  });

  test('Deve exibir aviso de sessão quando acessado sem login e permitir logout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await storePage.gotoStoreDirect();
    await expect(storePage.sessionUser).toHaveText('Visitante');
    await expect(storePage.sessionWarning).toBeVisible();

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');
    await expect(storePage.sessionUser).toHaveText('qa_user');

    await storePage.logout();
    await expect(page).toHaveURL(/index.html/);
  });

  test('Deve bloquear checkout quando carrinho está vazio ou dados são inválidos', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.finishOrder();
    await expect(storePage.checkoutError).toContainText('Adicione ao menos um item ao carrinho');

    await storePage.addKeyboard();
    await storePage.fillCheckout('Fe', '123');
    await storePage.finishOrder();
    await expect(storePage.checkoutError).toContainText('pelo menos 3 caracteres');

    await storePage.fillCheckout('Felipe Rodrigo', '123');
    await storePage.finishOrder();
    await expect(storePage.checkoutError).toContainText('CEP válido com 8 dígitos');
  });

  test('Deve recalcular valores ao remover item do carrinho', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const storePage = new StorePage(page);

    await loginPage.goto();
    await loginPage.login('qa_user', '123456');

    await storePage.addKeyboard();
    await storePage.addMouse();
    await storePage.removeItemAt(1);

    await storePage.assertTotals('R$ 300,00', 'R$ 0,00', 'R$ 300,00');
  });

  test('Deve impedir acesso de usuário bloqueado', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('locked_user', '123456');
    await loginPage.assertErrorMessage('Usuário bloqueado por regras de segurança.');
  });
});