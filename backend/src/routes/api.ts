import { Router } from 'express';
import {
  createProductController,
  deleteProductController,
  listProducts,
  updateProductController,
} from '../controllers/productsController';
import {
  createPurchaseController,
  listPurchases,
} from '../controllers/purchasesController';
import {
  validateNewProduct,
  validateProductUpdate,
} from '../middleware/validateProductInput';
import { validateProductSearch } from '../middleware/validateProductSearch';
import { validatePurchaseRequest } from '../middleware/validatePurchaseRequest';

export const apiRouter = Router();

apiRouter.get('/products', validateProductSearch, listProducts);
apiRouter.post('/products', validateNewProduct, createProductController);
apiRouter.patch('/products/:id', validateProductUpdate, updateProductController);
apiRouter.delete('/products/:id', deleteProductController);
apiRouter.get('/purchases', listPurchases);
apiRouter.post(
  '/purchases',
  validatePurchaseRequest,
  createPurchaseController,
);
