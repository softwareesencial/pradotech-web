export interface WebSpec {
  label: string;
  value: string;
}

export interface CatalogProduct {
  productId: number;
  idProduct: string;
  name: string;
  priceUsd: number;
  priceBs: number;
  description: string | null;
  imageUrl: string | null;
  specs: WebSpec[];
}

export interface CatalogCategory {
  name: string;
  products: CatalogProduct[];
}

export interface CatalogResponse {
  categories: CatalogCategory[];
}

/** Product sheet = catalog product + its category name */
export interface ProductDetail extends CatalogProduct {
  groupName: string;
}
