export type RequestedItem = {
  productId: string;
  quantity: number;
};

export type PurchaseRequestLocals = {
  purchaseItems: RequestedItem[];
};
