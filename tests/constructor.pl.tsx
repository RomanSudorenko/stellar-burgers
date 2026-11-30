import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const BUN = 'Краторная булка N-200i';
const MAIN = 'Биокотлета из марсианской Магнолии';
const SAUCE = 'Соус Spicy-X';

const USER_NAME = 'Тестовый пользователь';
const ORDER_NUMBER = '98765';

const getIngredientCard = (page: Page, name: string) =>
  page.getByTestId('ingredient-card').filter({ hasText: name });

const addIngredient = async (page: Page, name: string) => {
  await getIngredientCard(page, name).getByRole('button', { name: 'Добавить' }).click();
};

const openIngredientModal = async (page: Page, name: string) => {
  await getIngredientCard(page, name).getByRole('link').click();
  await expect(page.getByTestId('modal')).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', {
    url: '**/api/ingredients',
    notFound: 'abort',
  });
});

test.describe('добавление ингредиентов в конструктор', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('булка добавляется в конструктор сверху и снизу', async ({ page }) => {
    const bunTop = page.getByTestId('constructor-bun-top');
    const bunBottom = page.getByTestId('constructor-bun-bottom');

    await expect(bunTop).toHaveCount(0);
    await expect(bunBottom).toHaveCount(0);

    await addIngredient(page, BUN);

    await expect(bunTop).toContainText(`${BUN} (верх)`);
    await expect(bunBottom).toContainText(`${BUN} (низ)`);
  });

  test('начинка и соус добавляются в список начинок', async ({ page }) => {
    const fillings = page.getByTestId('constructor-ingredient');

    await expect(fillings).toHaveCount(0);

    await addIngredient(page, MAIN);
    await addIngredient(page, SAUCE);

    await expect(fillings).toHaveCount(2);
    await expect(fillings.nth(0)).toContainText(MAIN);
    await expect(fillings.nth(1)).toContainText(SAUCE);
  });
});

test.describe('модальное окно ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('открывается по клику и показывает данные выбранного ингредиента', async ({
    page,
  }) => {
    await expect(page.getByTestId('modal')).toHaveCount(0);

    await openIngredientModal(page, MAIN);

    const modal = page.getByTestId('modal');
    await expect(modal.getByTestId('ingredient-details-name')).toHaveText(MAIN);
    await expect(modal).toContainText('4242');
    await expect(page).toHaveURL(/\/ingredients\/6acd6b8163765e96530bd9f0$/);
  });

  test('закрывается по клику на крестик', async ({ page }) => {
    await openIngredientModal(page, BUN);

    await page.getByTestId('modal-close-button').click();

    await expect(page.getByTestId('modal')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await openIngredientModal(page, BUN);

    await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });

    await expect(page.getByTestId('modal')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});

test.describe('оформление заказа', () => {
  test.beforeEach(async ({ page, context, baseURL }) => {
    await page.routeFromHAR('tests/hars/user.har', {
      url: '**/api/auth/user',
      notFound: 'abort',
    });
    await page.routeFromHAR('tests/hars/order.har', {
      url: '**/api/orders',
      notFound: 'abort',
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: encodeURIComponent('Bearer test-access-token'),
        url: baseURL,
      },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    await page.goto('/');

    await expect(page.getByText(USER_NAME)).toBeVisible();
  });

  test('заказ оформляется, номер показывается в модальном окне, конструктор очищается', async ({
    page,
  }) => {
    await addIngredient(page, BUN);
    await addIngredient(page, MAIN);
    await addIngredient(page, SAUCE);

    await expect(page.getByTestId('constructor-bun-top')).toBeVisible();
    await expect(page.getByTestId('constructor-ingredient')).toHaveCount(2);

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByTestId('order-number')).toHaveText(ORDER_NUMBER);

    await expect(page.getByTestId('constructor-bun-top')).toHaveCount(0);
    await expect(page.getByTestId('constructor-bun-bottom')).toHaveCount(0);
    await expect(page.getByTestId('constructor-ingredient')).toHaveCount(0);

    await page.getByTestId('modal-close-button').click();

    await expect(modal).toHaveCount(0);
  });
});
