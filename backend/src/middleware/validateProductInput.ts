import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../errors/ApiError';
import { ProductInput, ProductRequestLocals } from '../types/ProductRequest';

const PRODUCT_FIELDS = ['name', 'description', 'price', 'stock'];
const MAX_INTEGER_VALUE = 2_147_483_647;

function parseName(value: unknown): string {
  if (typeof value !== 'string') {
    throw new ApiError(400, 'INVALID_NAME', 'O nome do produto deve ser um texto.');
  }

  const name = value.trim();
  if (name.length === 0 || name.length > 120) {
    throw new ApiError(
      400,
      'INVALID_NAME',
      'O nome do produto deve ter entre 1 e 120 caracteres.',
    );
  }

  return name;
}

function parseDescription(value: unknown): string {
  if (typeof value !== 'string' || value.length > 500) {
    throw new ApiError(
      400,
      'INVALID_DESCRIPTION',
      'A descrição deve ter no máximo 500 caracteres.',
    );
  }

  return value.trim();
}

function parsePrice(value: unknown): number {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new ApiError(
      400,
      'INVALID_PRICE',
      'O preço deve ser um valor decimal não negativo, com até duas casas decimais.',
    );
  }

  const [wholePart, fractionalPart = ''] = value.split('.');
  const cents = Number(wholePart) * 100 + Number(fractionalPart.padEnd(2, '0'));

  if (!Number.isSafeInteger(cents) || cents > MAX_INTEGER_VALUE) {
    throw new ApiError(400, 'INVALID_PRICE', 'O preço informado está fora do limite permitido.');
  }

  return cents;
}

function parseStock(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_INTEGER_VALUE
  ) {
    throw new ApiError(
      400,
      'INVALID_STOCK',
      'O estoque deve ser um número inteiro entre zero e 2147483647.',
    );
  }

  return value;
}

function parseProductInput(body: unknown, isPartial: boolean): ProductInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_REQUEST', 'O corpo da requisição deve ser um objeto.');
  }

  const input = body as Record<string, unknown>;
  const unknownFields = Object.keys(input).filter(
    (field) => !PRODUCT_FIELDS.includes(field),
  );

  if (unknownFields.length > 0) {
    throw new ApiError(400, 'UNKNOWN_FIELDS', 'A requisição contém campos não permitidos.', {
      fields: unknownFields,
    });
  }

  if (!isPartial && (!('name' in input) || !('price' in input) || !('stock' in input))) {
    throw new ApiError(
      400,
      'INVALID_REQUEST',
      'Informe name, price e stock para cadastrar um produto.',
    );
  }

  if (isPartial && Object.keys(input).length === 0) {
    throw new ApiError(400, 'INVALID_REQUEST', 'Informe ao menos um campo para atualizar.');
  }

  const product: ProductInput = {};

  if ('name' in input) {
    product.name = parseName(input.name);
  }

  if ('description' in input) {
    product.description = parseDescription(input.description);
  }

  if ('price' in input) {
    product.priceCents = parsePrice(input.price);
  }

  if ('stock' in input) {
    product.stock = parseStock(input.stock);
  }

  return product;
}

function validateProductInput(isPartial: boolean) {
  return (
    request: Request,
    response: Response<unknown, ProductRequestLocals>,
    next: NextFunction,
  ): void => {
    response.locals.productInput = parseProductInput(request.body, isPartial);
    next();
  };
}

export const validateNewProduct = validateProductInput(false);
export const validateProductUpdate = validateProductInput(true);
