import { Product } from './Product';
import { Purchase } from './Purchase';
import { PurchaseItem } from './PurchaseItem';

Purchase.hasMany(PurchaseItem, {
  as: 'items',
  foreignKey: 'purchaseId',
  onDelete: 'CASCADE',
});
PurchaseItem.belongsTo(Purchase, {
  as: 'purchase',
  foreignKey: 'purchaseId',
});
PurchaseItem.belongsTo(Product, {
  as: 'product',
  foreignKey: 'productId',
});
Product.hasMany(PurchaseItem, {
  as: 'purchaseItems',
  foreignKey: 'productId',
});

export { Product, Purchase, PurchaseItem };
