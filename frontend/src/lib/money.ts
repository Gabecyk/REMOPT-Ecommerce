export function formatCurrency(value: string | number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(typeof value === 'number' ? value : Number(value));
}

export function priceToCents(price: string): number {
  const normalizedPrice = price.includes('.') ? price : `${price}.00`;
  const [wholePart, fractionalPart = ''] = normalizedPrice.split('.');
  return Number(wholePart) * 100 + Number(fractionalPart.padEnd(2, '0'));
}

export function centsToPrice(cents: number): string {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}
