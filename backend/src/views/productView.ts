import { Product } from '../models';
import { formatMoney } from '../utils/money';

export function presentProduct(product: Product) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: formatMoney(product.priceCents),
    stock: product.stock,
  };
}

export function presentProducts(products: Product[]) {
  return {
    products: products.map(presentProduct),
  };
}
