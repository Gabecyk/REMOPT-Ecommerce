# Frontend

Interface em Next.js, React, TypeScript e Material UI (MUI).

## Executar localmente

1. Inicie o backend na porta `4000`.
2. Na pasta `frontend`, instale as dependências e inicie o Next.js:

   ```sh
   npm install
   npm run dev
   ```

Abra http://localhost:3000. O endereço da API pode ser configurado em `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Funcionalidades

- Catálogo de produtos, busca por nome e indicação de estoque.
- Carrinho com quantidades e subtotais, persistido no `localStorage` do navegador.
- Finalização da compra pela API e histórico de compras.
- Administração local em `/admin`, com cadastro, edição e remoção de produtos.

A área administrativa não tem autenticação e deve ser usada apenas em ambiente local.

Para executar o sistema completo com Docker, consulte o README da raiz do repositório.
