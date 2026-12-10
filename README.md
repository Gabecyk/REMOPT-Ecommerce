# REMOPT E-Commerce

Mercado online com API em Node.js, TypeScript, Express, Sequelize e PostgreSQL.

## Executar com Docker

Com o Docker Desktop aberto, na raiz do repositório, rode:

```sh
docker compose up --build
```

O Compose inicia o PostgreSQL e o backend. Na primeira inicialização, cria os bancos `ecommerce` e `ecommerce_test`; o backend cria as tabelas e insere dez produtos de exemplo, incluindo um sem estoque.

- **API:** http://localhost:4000
- **Verificação da API:** http://localhost:4000/health
- **Tela:** ainda será adicionada na etapa do frontend; a porta planejada é http://localhost:3000.

O PostgreSQL fica disponível apenas na rede interna do Docker, sem ocupar a porta PostgreSQL do computador. Os dados persistem no volume `postgres_data`.

Para encerrar os serviços, pressione `Ctrl+C` e rode `docker compose down`. Para apagar também os dados persistidos e recriar os bancos do zero:

```sh
docker compose down -v
```

> Os usuários e senhas definidos no Compose são apenas para desenvolvimento local. Não os use em produção.

## Executar testes no Docker

Com o banco de testes criado pelo Compose, execute em outro terminal:

```sh
docker compose run --build --rm tests
```

Os testes recriam as tabelas do banco `ecommerce_test`; não configure o serviço de testes para usar o banco `ecommerce`.

## Backend

Consulte [backend/README.md](./backend/README.md) para detalhes das rotas, configuração local e testes.
