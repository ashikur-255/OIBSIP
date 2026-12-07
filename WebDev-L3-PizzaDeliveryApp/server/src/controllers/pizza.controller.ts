import type { Request, Response } from 'express';
import { pizzaService } from '../services';
import { asyncHandler, sendSuccess } from '../utils';
import type { IngredientCategory, PizzaCategory } from '../types';

export const pizzaController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const category = req.query.category as PizzaCategory | undefined;
    const availableOnly = req.query.availableOnly === 'true';
    const pizzas = await pizzaService.getAllPizzas({ category, availableOnly });
    sendSuccess(res, pizzas, 'Pizzas fetched');
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const pizza = await pizzaService.getPizzaById(req.params.id);
    sendSuccess(res, pizza, 'Pizza fetched');
  }),

  getIngredients: asyncHandler(async (req: Request, res: Response) => {
    const category = req.query.category as IngredientCategory | undefined;
    const ingredients = await pizzaService.getBuilderIngredients(category);
    sendSuccess(res, ingredients, 'Builder ingredients fetched');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const created = await pizzaService.createPizza(req.body);
    sendSuccess(res, created, 'Pizza created', 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const updated = await pizzaService.updatePizza(req.params.id, req.body);
    sendSuccess(res, updated, 'Pizza updated');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await pizzaService.deletePizza(req.params.id);
    sendSuccess(res, null, 'Pizza deleted');
  }),
};
