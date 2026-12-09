import { CreatedPurchase } from '../services/purchasesService';
import { Purchase } from '../models';
import { formatMoney } from '../utils/money';

export function presentCreatedPurchase({ purchase, items }: CreatedPurchase) {
  return {
    purchase: {
      id: purchase.id,
      createdAt: purchase.createdAt,
      total: formatMoney(purchase.totalCents),
      items: items.map(({ product, productId, quantity, unitPriceCents }) => ({
        productId,
        productName: product.name,
        quantity,
        unitPrice: formatMoney(unitPriceCents),
        subtotal: formatMoney(unitPriceCents * quantity),
        stock: product.stock,
      })),
    },
  };
}

export function presentPurchases(purchases: Purchase[]) {
  return {
    purchases: purchases.map((purchase) => ({
      id: purchase.id,
      createdAt: purchase.createdAt,
      total: formatMoney(purchase.totalCents),
      items: (purchase.items ?? []).map((item) => ({
        productId: item.productId,
        productName: item.product?.name ?? 'Produto removido',
        quantity: item.quantity,
        unitPrice: formatMoney(item.unitPriceCents),
        subtotal: formatMoney(item.unitPriceCents * item.quantity),
      })),
    })),
  };
}
