import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import { ApiError } from '../errors/ApiError';
import { Product, PurchaseItem } from '../models';
import {
  ProductInput,
  ProductSearchQuery,
} from '../types/ProductRequest';

export async function getProducts({ search }: ProductSearchQuery): Promise<Product[]> {
  const where = search
    ? {
        name: {
          [Op.iLike]: `%${search.replace(/[\\%_]/g, '\\$&')}%`,
        },
      }
    : undefined;

  return Product.findAll({
    where,
    order: [
      ['name', 'ASC'],
      ['id', 'ASC'],
    ],
  });
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { name, priceCents, stock } = input;

  if (name === undefined || priceCents === undefined || stock === undefined) {
    throw new ApiError(
      400,
      'INVALID_REQUEST',
      'Informe name, price e stock para cadastrar um produto.',
    );
  }

  return Product.create({
    name,
    description: input.description ?? '',
    priceCents,
    stock,
  });
}

export async function updateProduct(
  productId: string,
  input: ProductInput,
): Promise<Product> {
  validateProductId(productId);

  const product = await Product.findByPk(productId);

  if (!product) {
    throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Produto não encontrado.', {
      productId,
    });
  }

  await product.update(input);
  return product;
}

export async function deleteProduct(productId: string): Promise<void> {
  validateProductId(productId);

  await sequelize.transaction(async (transaction) => {
    const product = await Product.findByPk(productId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!product) {
      throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Produto não encontrado.', {
        productId,
      });
    }

    const purchaseCount = await PurchaseItem.count({
      where: { productId },
      transaction,
    });

    if (purchaseCount > 0) {
      throw new ApiError(
        409,
        'PRODUCT_HAS_PURCHASES',
        'O produto não pode ser removido porque está associado ao histórico de compras.',
        { productId },
      );
    }

    await product.destroy({ transaction });
  });
}

function validateProductId(productId: string): void {
  const isValidUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      productId,
    );

  if (!isValidUuid) {
    throw new ApiError(400, 'INVALID_PRODUCT_ID', 'O identificador do produto é inválido.');
  }
}
