import { Request, Response } from 'express';
import { PurchaseRequestLocals } from '../types/PurchaseRequest';
import { createPurchase, getPurchases } from '../services/purchasesService';
import {
  presentCreatedPurchase,
  presentPurchases,
} from '../views/purchaseView';

export async function createPurchaseController(
  _request: Request,
  response: Response<unknown, PurchaseRequestLocals>,
): Promise<void> {
  const purchase = await createPurchase(response.locals.purchaseItems);
  response.status(201).json(presentCreatedPurchase(purchase));
}

export async function listPurchases(
  _request: Request,
  response: Response,
): Promise<void> {
  const purchases = await getPurchases();
  response.json(presentPurchases(purchases));
}
