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
  /** File names, cover first; build the URL with mediaUrl() */
  images: string[];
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
