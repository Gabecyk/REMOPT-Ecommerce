export type Product = {
  id: string;
  name: string;
  description: string;
  price: string;
  stock: number;
};

export type PurchaseItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
};

export type Purchase = {
  id: string;
  createdAt: string;
  total: string;
  items: PurchaseItem[];
};

export type ProductInput = {
  name: string;
  description: string;
  price: string;
  stock: number;
};

type ApiErrorResponse = {
  error?: {
    message?: string;
  };
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
      cache: 'no-store',
    });
  } catch {
    throw new Error(
      'Não foi possível conectar à API. Verifique se o backend está em execução.',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json();

  if (!response.ok) {
    const errorBody = body as ApiErrorResponse;
    const message = errorBody.error?.message;

    throw new Error(message ?? `A solicitação falhou (HTTP ${response.status}).`);
  }

  return body as T;
}

export function fetchProducts(search = ''): Promise<{ products: Product[] }> {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : '';

  return request(`/products${query}`);
}

export function fetchPurchases(): Promise<{ purchases: Purchase[] }> {
  return request('/purchases');
}

export function submitPurchase(
  items: Array<{ productId: string; quantity: number }>,
): Promise<{ purchase: Purchase }> {
  return request('/purchases', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export function createProduct(product: ProductInput): Promise<{ product: Product }> {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  });
}

export function updateProduct(
  productId: string,
  product: ProductInput,
): Promise<{ product: Product }> {
  return request(`/products/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify(product),
  });
}

export function deleteProduct(productId: string): Promise<void> {
  return request(`/products/${productId}`, { method: 'DELETE' });
}
