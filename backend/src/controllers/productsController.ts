import { Request, Response } from 'express';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../services/productsService';
import {
  ProductSearchQueryLocals,
  ProductRequestLocals,
} from '../types/ProductRequest';
import {
  presentProduct,
  presentProducts,
} from '../views/productView';

export async function listProducts(
  _request: Request,
  response: Response<unknown, ProductSearchQueryLocals>,
): Promise<void> {
  const products = await getProducts(response.locals.productSearchQuery);
  response.json(presentProducts(products));
}

export async function createProductController(
  _request: Request,
  response: Response<unknown, ProductRequestLocals>,
): Promise<void> {
  const product = await createProduct(response.locals.productInput);
  response.status(201).json({ product: presentProduct(product) });
}

export async function updateProductController(
  request: Request<{ id: string }>,
  response: Response<unknown, ProductRequestLocals>,
): Promise<void> {
  const product = await updateProduct(request.params.id, response.locals.productInput);
  response.json({ product: presentProduct(product) });
}

export async function deleteProductController(
  request: Request<{ id: string }>,
  response: Response,
): Promise<void> {
  await deleteProduct(request.params.id);
  response.status(204).end();
}
