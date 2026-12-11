'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Product } from '@/lib/api';
import { priceToCents } from '@/lib/money';

export type CartItem = {
  productId: string;
  name: string;
  price: string;
  stock: number;
  quantity: number;
};

const STORAGE_KEY = 'remopt-ecommerce-cart';

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'productId' in value &&
    typeof value.productId === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'price' in value &&
    typeof value.price === 'string' &&
    /^\d+(?:\.\d{1,2})?$/.test(value.price) &&
    'stock' in value &&
    typeof value.stock === 'number' &&
    Number.isSafeInteger(value.stock) &&
    value.stock >= 0 &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isSafeInteger(value.quantity) &&
    value.quantity > 0
  );
}

export function usePersistentCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(STORAGE_KEY);
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        setItems(Array.isArray(parsed) ? parsed.filter(isCartItem) : []);
      }
    } catch {
      setStorageError('Não foi possível recuperar o carrinho salvo neste navegador.');
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    try {
      if (items.length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      }
    } catch {
      setStorageError('Não foi possível salvar o carrinho neste navegador.');
    }
  }, [isReady, items]);

  const addProduct = useCallback(
    (product: Product): string | undefined => {
      const existing = items.find((item) => item.productId === product.id);

      if (product.stock === 0) {
        return `${product.name} está esgotado.`;
      }

      if (existing && existing.quantity >= product.stock) {
        return `Estoque máximo de ${product.name}: ${product.stock}.`;
      }

      const updatedItem: CartItem = {
        productId: product.id,
        name: product.name,
        price: product.price,
        stock: product.stock,
        quantity: (existing?.quantity ?? 0) + 1,
      };

      setItems(
        existing
          ? items.map((item) =>
              item.productId === product.id ? updatedItem : item,
            )
          : [...items, updatedItem],
      );

      return undefined;
    },
    [items],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number): string | undefined => {
      const item = items.find((cartItem) => cartItem.productId === productId);

      if (!item) {
        return undefined;
      }

      if (quantity > item.stock) {
        return `Estoque máximo de ${item.name}: ${item.stock}.`;
      }

      setItems(
        quantity <= 0
          ? items.filter((cartItem) => cartItem.productId !== productId)
          : items.map((cartItem) =>
              cartItem.productId === productId
                ? { ...cartItem, quantity }
                : cartItem,
            ),
      );

      return undefined;
    },
    [items],
  );

  const removeProduct = useCallback((productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalCents = useMemo(
    () =>
      items.reduce(
        (total, item) => total + priceToCents(item.price) * item.quantity,
        0,
      ),
    [items],
  );

  return {
    items,
    isReady,
    storageError,
    totalCents,
    addProduct,
    updateQuantity,
    removeProduct,
    clearCart,
  };
}
