import { sequelize } from '../config/database';
import { seedProducts } from '../data/seedProducts';
import { Product } from '../models';

export async function initializeDatabase(): Promise<void> {
  await sequelize.authenticate();
  await sequelize.sync();

  if ((await Product.count()) === 0) {
    await Product.bulkCreate(seedProducts);
  }
}
