import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../errors/ApiError';
import { PurchaseRequestLocals, RequestedItem } from '../types/PurchaseRequest';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parsePurchaseItems(body: unknown): RequestedItem[] {
  if (typeof body !== 'object' || body === null || !('items' in body)) {
    throw new ApiError(400, 'INVALID_REQUEST', 'O campo items é obrigatório.');
  }

  const { items } = body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'INVALID_ITEMS', 'O carrinho não pode estar vazio.');
  }

  const quantitiesByProduct = new Map<string, number>();

  for (const item of items) {
    const isValidItem =
      typeof item === 'object' &&
      item !== null &&
      'productId' in item &&
      typeof item.productId === 'string' &&
      UUID_PATTERN.test(item.productId) &&
      'quantity' in item &&
      typeof item.quantity === 'number' &&
      Number.isSafeInteger(item.quantity) &&
      item.quantity > 0;

    if (!isValidItem) {
      throw new ApiError(
        400,
        'INVALID_ITEM',
        'Cada item deve ter um productId válido e uma quantidade inteira positiva.',
      );
    }

    const previousQuantity = quantitiesByProduct.get(item.productId) ?? 0;
    const combinedQuantity = previousQuantity + item.quantity;

    if (!Number.isSafeInteger(combinedQuantity)) {
      throw new ApiError(400, 'INVALID_QUANTITY', 'A quantidade solicitada é inválida.');
    }

    quantitiesByProduct.set(item.productId, combinedQuantity);
  }

  return Array.from(quantitiesByProduct, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function validatePurchaseRequest(
  request: Request,
  response: Response<unknown, PurchaseRequestLocals>,
  next: NextFunction,
): void {
  response.locals.purchaseItems = parsePurchaseItems(request.body);
  next();
}
