import { test, expect } from '@playwright/test';

test.describe('API Restful-Booker - Validação de Contrato e CRUD', () => {
  const baseURL = 'https://restful-booker.herokuapp.com';

  test('Deve criar uma reserva (POST) e validar schema de retorno', async ({ request }) => {
    const response = await request.post(`${baseURL}/booking`, {
      data: {
        firstname: 'Felipe',
        lastname: 'QA',
        totalprice: 250,
        depositpaid: true,
        bookingdates: {
          checkin: '2026-12-10',
          checkout: '2026-12-15'
        },
        additionalneeds: 'Breakfast'
      }
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('bookingid');
    expect(body.booking.firstname).toBe('Felipe');
    expect(body.booking.depositpaid).toBeTruthy();
  });
});