import {
  addIngredient,
  burgerConstructorSlice,
  moveIngredient,
  removeIngredient,
} from './burger-constructor';
import { createOrder } from './order';

import type { TConstructorIngredient, TIngredient, TOrder } from '@utils-types';

const reducer = burgerConstructorSlice.reducer;

const bun: TIngredient = {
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
};

const main: TIngredient = {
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
};

const sauce: TIngredient = {
  _id: '6acd6b8163765e05c50bd9f1',
  name: 'Соус Spicy-X',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'https://norma.ffapi.ru/images/sauce-02.png',
  image_large: 'https://norma.ffapi.ru/images/sauce-02-large.png',
  image_mobile: 'https://norma.ffapi.ru/images/sauce-02-mobile.png',
};

const constructorMain: TConstructorIngredient = { ...main, id: '1' };
const constructorSauce: TConstructorIngredient = { ...sauce, id: '2' };

describe('редьюсер burgerConstructor', () => {
  it('возвращает начальное состояние при неизвестном экшене', () => {
    const state = reducer(undefined, { type: 'UNKNOWN' });

    expect(state).toEqual({ bun: null, ingredients: [] });
  });

  describe('addIngredient', () => {
    it('добавляет булку', () => {
      const state = reducer(undefined, addIngredient(bun));

      expect(state.bun).toMatchObject(bun);
      expect(typeof state.bun?.id).toBe('string');
      expect(state.ingredients).toHaveLength(0);
    });

    it('добавляет начинку в конец списка', () => {
      let state = reducer(undefined, addIngredient(main));
      state = reducer(state, addIngredient(sauce));

      expect(state.bun).toBeNull();
      expect(state.ingredients).toHaveLength(2);
      expect(state.ingredients[0]).toMatchObject(main);
      expect(state.ingredients[1]).toMatchObject(sauce);
    });
  });

  it('removeIngredient удаляет начинку по id', () => {
    const prevState = {
      bun: null,
      ingredients: [constructorMain, constructorSauce],
    };

    const state = reducer(prevState, removeIngredient('1'));

    expect(state.ingredients).toEqual([constructorSauce]);
  });

  it('moveIngredient меняет порядок начинок', () => {
    const prevState = {
      bun: null,
      ingredients: [constructorMain, constructorSauce],
    };

    const state = reducer(prevState, moveIngredient({ from: 0, to: 1 }));

    expect(state.ingredients).toEqual([constructorSauce, constructorMain]);
  });

  it('очищает конструктор после успешного создания заказа', () => {
    const prevState = {
      bun: { ...bun, id: '0' },
      ingredients: [constructorMain, constructorSauce],
    };
    const order: TOrder = {
      _id: '6923d0b2a64177001b31e8a1',
      status: 'done',
      name: 'Краторный био-марсианский бургер',
      createdAt: '2026-11-30T10:00:00.000Z',
      updatedAt: '2026-11-30T10:00:01.000Z',
      number: 12345,
      ingredients: [bun._id, main._id, bun._id],
    };

    const state = reducer(
      prevState,
      createOrder.fulfilled(order, 'requestId', [bun._id, main._id, bun._id])
    );

    expect(state).toEqual({ bun: null, ingredients: [] });
  });
});
