export type ProductInput = {
  name?: string;
  description?: string;
  priceCents?: number;
  stock?: number;
};

export type ProductRequestLocals = {
  productInput: ProductInput;
};

export type ProductSearchQuery = {
  search?: string;
};

export type ProductSearchQueryLocals = {
  productSearchQuery: ProductSearchQuery;
};
