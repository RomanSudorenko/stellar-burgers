import { fetchIngredients, ingredientsSlice } from './ingredients';

import type { TIngredient } from '@utils-types';

const reducer = ingredientsSlice.reducer;

const ingredients: TIngredient[] = [
  {
    _id: '6acd6b8163765e371c0bd9eb',
    name: 'Краторная булка N-200i',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: 'https://norma.ffapi.ru/images/bun-02.png',
    image_large: 'https://norma.ffapi.ru/images/bun-02-large.png',
    image_mobile: 'https://norma.ffapi.ru/images/bun-02-mobile.png',
  },
  {
    _id: '6acd6b8163765e96530bd9f0',
    name: 'Биокотлета из марсианской Магнолии',
    type: 'main',
    proteins: 420,
    fat: 142,
    carbohydrates: 242,
    calories: 4242,
    price: 424,
    image: 'https://norma.ffapi.ru/images/meat-01.png',
    image_large: 'https://norma.ffapi.ru/images/meat-01-large.png',
    image_mobile: 'https://norma.ffapi.ru/images/meat-01-mobile.png',
  },
];

describe('редьюсер ingredients', () => {
  it('возвращает начальное состояние при неизвестном экшене', () => {
    const state = reducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual({
      ingredients: [],
      isLoading: true,
      error: null,
    });
  });

  it('при fetchIngredients.pending включает загрузку и сбрасывает ошибку', () => {
    const prevState = {
      ingredients: [],
      isLoading: false,
      error: { message: 'Ошибка' },
    };

    const state = reducer(prevState, fetchIngredients.pending('requestId'));

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('при fetchIngredients.fulfilled сохраняет ингредиенты и выключает загрузку', () => {
    const state = reducer(
      undefined,
      fetchIngredients.fulfilled(ingredients, 'requestId')
    );

    expect(state.isLoading).toBe(false);
    expect(state.ingredients).toEqual(ingredients);
    expect(state.error).toBeNull();
  });

  it('при fetchIngredients.rejected сохраняет ошибку и выключает загрузку', () => {
    const state = reducer(
      undefined,
      fetchIngredients.rejected(new Error('Не удалось загрузить'), 'requestId')
    );

    expect(state.isLoading).toBe(false);
    expect(state.ingredients).toEqual([]);
    expect(state.error?.message).toBe('Не удалось загрузить');
  });
});
