# REMOPT E-Commerce

Mercado online com API em Node.js, TypeScript, Express, Sequelize e PostgreSQL.

## Executar com Docker

Com o Docker Desktop aberto, na raiz do repositório, rode:

```sh
docker compose up --build
```

O Compose inicia o PostgreSQL, o backend e o frontend. Na primeira inicialização, cria os bancos `ecommerce` e `ecommerce_test`; o backend cria as tabelas e insere dez produtos de exemplo, incluindo um sem estoque.

- **Tela:** http://localhost:3000
- **API:** http://localhost:4000
- **Verificação da API:** http://localhost:4000/health

O PostgreSQL fica disponível apenas na rede interna do Docker, sem ocupar a porta PostgreSQL do computador. Os dados persistem no volume `postgres_data`.

Para encerrar os serviços, pressione `Ctrl+C` e rode `docker compose down`. Para apagar também os dados persistidos e recriar os bancos do zero:

```sh
docker compose down -v
```

## Executar testes no Docker

Com o banco de testes criado pelo Compose, execute em outro terminal:

```sh
docker compose run --build --rm tests
```

Os testes recriam as tabelas do banco `ecommerce_test`; não configure o serviço de testes para usar o banco `ecommerce`.

## Backend

Consulte [backend/README.md](./backend/README.md) para detalhes das rotas, configuração local e testes.

## Frontend

Consulte [frontend/README.md](./frontend/README.md) para executar a interface localmente e conhecer suas funcionalidades.

## Rotas da API

Prefixos e formatos:

- Todas as rotas de recursos usam o prefixo `/api`.
- Os preços são recebidos e devolvidos em formato decimal como `string`, por exemplo `"24.90"`.
- O backend representa internamente os preços em centavos para evitar problemas de arredondamento.
- Erros seguem o formato `{ "error": { "code": "...", "message": "...", "details": {} } }`.

| Método | Caminho | O que recebe | O que devolve |
| --- | --- | --- | --- |
| `GET` | `/health` | Nada. | `200` com `{ "status": "ok" }`. |
| `GET` | `/api/products` | Query opcional `search` com até 100 caracteres. Aceita somente este parâmetro. Exemplo: `/api/products?search=arroz`. | `200` com `{ "products": [...] }`. Cada produto contém `id`, `name`, `description`, `price` e `stock`. |
| `POST` | `/api/products` | Corpo JSON com `name`, `description` opcional, `price` como texto decimal e `stock` inteiro não negativo. Exemplo: `{ "name": "Arroz", "description": "Pacote de 5 kg", "price": "24.90", "stock": 10 }`. Campos desconhecidos são rejeitados. | `201` com `{ "product": { "id", "name", "description", "price", "stock" } }`. |
| `PATCH` | `/api/products/:id` | `id` do produto na URL e pelo menos um campo permitido no corpo: `name`, `description`, `price` ou `stock`. | `200` com `{ "product": { "id", "name", "description", "price", "stock" } }`. |
| `DELETE` | `/api/products/:id` | `id` do produto na URL. | `204` sem corpo. Não remove produtos associados a compras; nessa situação retorna `409`. |
| `POST` | `/api/purchases` | Corpo JSON com uma lista `items` não vazia. Cada item contém `productId` e uma `quantity` inteira positiva. Exemplo: `{ "items": [{ "productId": "UUID", "quantity": 2 }] }`. Itens duplicados são somados. | `201` com a compra criada: `id`, `createdAt`, `total` e itens contendo `productId`, `productName`, `quantity`, `unitPrice`, `subtotal` e `stock` atual. |
| `GET` | `/api/purchases` | Nada. | `200` com `{ "purchases": [...] }`, ordenado da compra mais recente para a mais antiga. Cada compra contém `id`, `createdAt`, `total` e seus itens. |

Os principais erros são `400` para requisições inválidas, `404` para recursos não encontrados, `409` para estoque insuficiente ou produto vinculado ao histórico e `500` para falha interna.

## Decisões tomadas e por quê

- **Preços em centavos no backend:** os valores são armazenados como inteiros (`price_cents` e `unit_price_cents`) para evitar erros de ponto flutuante. A API apresenta os valores como strings em reais.
- **Preço de compra preservado no item:** `PurchaseItem` guarda o preço unitário usado na compra. Assim, alterar o preço de um produto depois não modifica o histórico anterior.
- **Compra em transação:** criação da compra, dos itens e redução de estoque acontecem dentro de uma transação do Sequelize. Isso evita registrar uma compra sem atualizar o estoque.
- **Produtos com compras não podem ser apagados:** o item de compra mantém uma referência ao produto e o histórico precisa continuar íntegro. O backend devolve um conflito em vez de excluir esse histórico.
- **Docker completo:** PostgreSQL, backend, frontend e perfil de testes são iniciados pelo Compose, reduzindo diferenças entre ambientes.
- **Banco separado para testes:** `ecommerce_test` é recriado pelo teste e protegido por uma validação no próprio código contra o uso de outro banco.
- **Next.js com MUI no frontend:** Next.js fornece as páginas e rotas; MUI acelera componentes responsivos consistentes.
- **Carrinho no `localStorage`:** permite que o carrinho sobreviva a atualizações da página sem exigir sessão ou banco adicional nesta versão.
- **Área administrativa local:** cadastro, edição e exclusão são disponibilizados em `/admin`, mas não incluem autenticação nesta entrega.

## O que ficou faltando ou faria com mais tempo

- Implementar autenticação, autorização e papéis separados para cliente e administrador (JWT).
- Testes adicionais, teste em adição de produtos, alteração e testes no front-end.
- Implementar paginação e ordenação no catálogo e no histórico.
- Fazer upload e armazenamento real de imagens dos produtos.
- Melhorar observação da aplicação com logs estruturados, métricas e rastreamento.

## Uso de IA

Sim. Neste projeto, a IA foi usada como apoio para:

- revisar a estrutura da API e sugerir documentação para o README;
- organizar as seções de decisões técnicas, limitações e próximos passos;
- resumir o conteúdo já existente nos arquivos de backend, frontend e testes.

Tudo que a IA produziu foi conferido contra a implementação real: rotas em `backend/src/routes/api.ts`, montagem da aplicação em `backend/src/app.ts`, controladores e views, validações, serviços, modelos, testes e configuração do Docker Compose. Quando havia divergência possível, o README foi escrito a partir dos arquivos de código em vez de assumir comportamentos ou respostas. As regras de negócio, tipos e comandos não foram considerados válidos apenas pela sugestão da IA; eles foram comparados diretamente com a implementação e os testes existentes.


