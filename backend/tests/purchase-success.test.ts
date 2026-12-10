import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import request from 'supertest';

let app: typeof import('../src/app').app;
let sequelize: typeof import('../src/config/database').sequelize;
let Product: typeof import('../src/models').Product;
let Purchase: typeof import('../src/models').Purchase;
let PurchaseItem: typeof import('../src/models').PurchaseItem;

before(async () => {
  const testDatabaseUrl = process.env.TEST_DATABASE_URL;

  if (!testDatabaseUrl) {
    throw new Error(
      'Configure TEST_DATABASE_URL com a URL de um banco exclusivo para testes.',
    );
  }

  let testDatabaseName: string;

  try {
    testDatabaseName = decodeURIComponent(new URL(testDatabaseUrl).pathname.slice(1));
  } catch {
    throw new Error('TEST_DATABASE_URL não contém uma URL válida.');
  }

  if (testDatabaseName !== 'ecommerce_test') {
    throw new Error(
      'Os testes podem usar somente o banco ecommerce_test, para proteger os dados da aplicação.',
    );
  }

  process.env.DATABASE_URL = testDatabaseUrl;

  ({ sequelize } = await import('../src/config/database'));
  ({ Product, Purchase, PurchaseItem } = await import('../src/models'));
  ({ app } = await import('../src/app'));

  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

after(async () => {
  await sequelize?.close();
});

test('registra uma compra e diminui o estoque do produto', async () => {
  const product = await Product.create({
    name: 'Produto para teste de compra',
    description: 'Produto criado exclusivamente pelo teste.',
    priceCents: 1234,
    stock: 5,
  });

  const response = await request(app)
    .post('/api/purchases')
    .send({
      items: [{ productId: product.id, quantity: 2 }],
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.purchase.total, '24.68');
  assert.equal(response.body.purchase.items[0].unitPrice, '12.34');
  assert.equal(response.body.purchase.items[0].quantity, 2);

  await product.reload();
  assert.equal(product.stock, 3);

  const savedPurchase = await Purchase.findByPk(response.body.purchase.id);
  assert.ok(savedPurchase);

  const savedItems = await PurchaseItem.findAll({
    where: { purchaseId: response.body.purchase.id },
  });
  assert.equal(savedItems.length, 1);
});

test('recusa a compra sem estoque e não altera os dados', async () => {
  const product = await Product.create({
    name: 'Produto para teste de estoque insuficiente',
    description: 'Produto criado exclusivamente pelo teste.',
    priceCents: 500,
    stock: 2,
  });

  const purchaseCountBefore = await Purchase.count();
  const purchaseItemCountBefore = await PurchaseItem.count();

  const response = await request(app)
    .post('/api/purchases')
    .send({
      items: [{ productId: product.id, quantity: 3 }],
    });

  assert.equal(response.status, 409);
  assert.equal(response.body.error.code, 'INSUFFICIENT_STOCK');
  assert.equal(response.body.error.details.productId, product.id);
  assert.equal(response.body.error.details.requested, 3);
  assert.equal(response.body.error.details.available, 2);

  await product.reload();
  assert.equal(product.stock, 2);
  assert.equal(await Purchase.count(), purchaseCountBefore);
  assert.equal(await PurchaseItem.count(), purchaseItemCountBefore);
});

test('recusa compras com dados inválidos sem alterar os dados', async () => {
  const product = await Product.create({
    name: 'Produto para teste de dados inválidos',
    description: 'Produto criado exclusivamente pelo teste.',
    priceCents: 750,
    stock: 5,
  });

  const purchaseCountBefore = await Purchase.count();
  const purchaseItemCountBefore = await PurchaseItem.count();

  const invalidRequests = [
    {
      body: { items: [] },
      status: 400,
      code: 'INVALID_ITEMS',
    },
    {
      body: { items: [{ productId: product.id, quantity: 0 }] },
      status: 400,
      code: 'INVALID_ITEM',
    },
    {
      body: { items: [{ productId: product.id, quantity: -1 }] },
      status: 400,
      code: 'INVALID_ITEM',
    },
    {
      body: { items: [{ productId: 'nao-e-um-uuid', quantity: 1 }] },
      status: 400,
      code: 'INVALID_ITEM',
    },
    {
      body: { items: [{ productId: randomUUID(), quantity: 1 }] },
      status: 404,
      code: 'PRODUCT_NOT_FOUND',
    },
  ];

  for (const invalidRequest of invalidRequests) {
    const response = await request(app)
      .post('/api/purchases')
      .send(invalidRequest.body);

    assert.equal(response.status, invalidRequest.status);
    assert.equal(response.body.error.code, invalidRequest.code);
  }

  await product.reload();
  assert.equal(product.stock, 5);
  assert.equal(await Purchase.count(), purchaseCountBefore);
  assert.equal(await PurchaseItem.count(), purchaseItemCountBefore);
});
