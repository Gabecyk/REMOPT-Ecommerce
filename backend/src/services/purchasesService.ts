import { Transaction } from 'sequelize';
import { sequelize } from '../config/database';
import { ApiError } from '../errors/ApiError';
import { Product, Purchase, PurchaseItem } from '../models';
import { RequestedItem } from '../types/PurchaseRequest';

export type CreatedPurchase = {
  purchase: Purchase;
  items: Array<{
    product: Product;
    productId: string;
    quantity: number;
    unitPriceCents: number;
  }>;
};

export function getPurchases(): Promise<Purchase[]> {
  return Purchase.findAll({
    include: [
      {
        model: PurchaseItem,
        as: 'items',
        include: [{ model: Product, as: 'product' }],
      },
    ],
    order: [
      ['createdAt', 'DESC'],
      [{ model: PurchaseItem, as: 'items' }, 'createdAt', 'ASC'],
    ],
  });
}

export async function createPurchase(items: RequestedItem[]): Promise<CreatedPurchase> {
  return sequelize.transaction(async (transaction) => {
    const productIds = items.map(({ productId }) => productId).sort();

    const products = await Product.findAll({
      where: { id: productIds },
      order: [['id', 'ASC']],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const productsById = new Map(products.map((product) => [product.id, product]));
    ensureProductsExist(items, productsById);
    ensureStockAvailable(items, productsById);

    const purchaseItems = buildPurchaseItems(items, productsById);
    const totalCents = calculateTotal(purchaseItems);
    const purchase = await Purchase.create({ totalCents }, { transaction });

    await PurchaseItem.bulkCreate(
      purchaseItems.map(({ productId, quantity, unitPriceCents }) => ({
        purchaseId: purchase.id,
        productId,
        quantity,
        unitPriceCents,
      })),
      { transaction },
    );

    await decreaseStock(purchaseItems, transaction);

    return { purchase, items: purchaseItems };
  });
}

function ensureProductsExist(
  items: RequestedItem[],
  productsById: Map<string, Product>,
): void {
  const missingProduct = items.find(({ productId }) => !productsById.has(productId));

  if (missingProduct) {
    throw new ApiError(
      404,
      'PRODUCT_NOT_FOUND',
      'Um ou mais produtos não foram encontrados.',
      { productId: missingProduct.productId },
    );
  }
}

function ensureStockAvailable(
  items: RequestedItem[],
  productsById: Map<string, Product>,
): void {
  const unavailableItem = items.find(({ productId, quantity }) => {
    const product = productsById.get(productId);
    return product !== undefined && product.stock < quantity;
  });

  if (!unavailableItem) {
    return;
  }

  const product = productsById.get(unavailableItem.productId);

  throw new ApiError(
    409,
    'INSUFFICIENT_STOCK',
    `Estoque insuficiente para ${product?.name ?? 'o produto'}.`,
    {
      productId: unavailableItem.productId,
      productName: product?.name,
      requested: unavailableItem.quantity,
      available: product?.stock,
    },
  );
}

function buildPurchaseItems(
  items: RequestedItem[],
  productsById: Map<string, Product>,
): CreatedPurchase['items'] {
  return items.map(({ productId, quantity }) => {
    const product = productsById.get(productId);

    if (!product) {
      throw new Error('Produto não encontrado após a validação do checkout.');
    }

    return {
      product,
      productId,
      quantity,
      unitPriceCents: product.priceCents,
    };
  });
}

function calculateTotal(items: CreatedPurchase['items']): number {
  const totalCents = items.reduce(
    (total, item) => total + item.unitPriceCents * item.quantity,
    0,
  );

  if (!Number.isSafeInteger(totalCents) || totalCents > 2_147_483_647) {
    throw new ApiError(400, 'PURCHASE_TOTAL_TOO_LARGE', 'O valor total da compra é inválido.');
  }

  return totalCents;
}

async function decreaseStock(
  items: CreatedPurchase['items'],
  transaction: Transaction,
): Promise<void> {
  for (const { product, quantity } of items) {
    product.stock -= quantity;
    await product.save({
      transaction,
      fields: ['stock'],
    });
  }
}
