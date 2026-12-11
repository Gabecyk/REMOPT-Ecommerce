# Backend

API REST em Node.js, TypeScript, Express e Sequelize, com PostgreSQL.

## Organização do código

- `src/models`: modelos Sequelize e relacionamentos do banco.
- `src/views`: formato das respostas JSON da API.
- `src/controllers`: recebem as requisições e devolvem as respostas HTTP.
- `src/services`: consultas e regras de negócio, incluindo o checkout transacional.
- `src/middleware`: tratamento de erros e validação das requisições.
- `src/routes`: associação dos caminhos HTTP aos middlewares e controllers.

## Executar localmente

1. Inicie uma instância PostgreSQL e crie um banco chamado `ecommerce`.
2. Copie `.env.example` para `.env` e ajuste `DATABASE_URL` se necessário.
3. Na pasta `backend`, execute:

   ```sh
   npm install
   npm run dev
   ```

Na inicialização, o Sequelize cria as tabelas e inclui dez produtos de exemplo quando o catálogo está vazio. A API fica disponível em `http://localhost:4000`.

## Executar com Docker

Na raiz do repositório, execute `docker compose up --build`. O Compose inicia PostgreSQL, backend e frontend. A API responde em `http://localhost:4000`, o health check em `http://localhost:4000/health` e a tela em `http://localhost:3000`. O banco cria as tabelas e carrega os produtos de exemplo automaticamente na primeira inicialização da aplicação.

## Testes

Crie no PostgreSQL um banco separado chamado `ecommerce_test` e configure a variável `TEST_DATABASE_URL` no arquivo `.env`. O teste de integração recria as tabelas desse banco; nunca aponte essa variável para o banco usado pela aplicação.

Para executar os testes de integração:

```sh
npm run test:purchases
```

Também é possível executá-los no Docker, a partir da raiz do repositório, com `docker compose run --build --rm tests`.

Os testes verificam uma compra bem-sucedida com redução do estoque, uma compra recusada por estoque insuficiente e requisições com dados inválidos. Nos casos recusados, também confirmam que estoque e registros de compra permanecem inalterados.

## Rotas

| Método | Caminho | Entrada | Resposta |
| --- | --- | --- | --- |
| `GET` | `/health` | — | Estado da API |
| `GET` | `/api/products?search=arroz` | Parâmetro opcional `search` | Lista completa de produtos, filtrada pelo nome quando informado |
| `POST` | `/api/products` | `{ "name": "Arroz", "description": "Pacote de 5 kg", "price": "24.90", "stock": 10 }` | Produto criado (HTTP `201`) |
| `PATCH` | `/api/products/:id` | Um ou mais campos `name`, `description`, `price`, `stock` | Produto atualizado |
| `DELETE` | `/api/products/:id` | UUID do produto no caminho | Produto removido (HTTP `204`); retorna `409` se houver compras associadas |
| `POST` | `/api/purchases` | `{ "items": [{ "productId": "UUID", "quantity": 2 }] }` | Compra registrada e itens com preços calculados pelo backend |
| `GET` | `/api/purchases` | — | Histórico de compras com data, total e itens |


As rotas `POST`, `PATCH` e `DELETE` de produtos não têm autenticação nesta versão e devem ser usadas apenas em ambiente local de desenvolvimento. Produtos associados a compras não podem ser removidos para preservar o histórico.

