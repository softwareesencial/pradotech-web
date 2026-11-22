import type { CatalogResponse, ProductDetail } from './types';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';

/** URL of a product image served by the web backend. */
export const mediaUrl = (fileName: string): string => `${BASE_URL}/media/${fileName}`;

export const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '59177587417';

/** Thrown for non-2xx responses so pages can tell "not found" from "server down". */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { signal });
  if (!res.ok) throw new ApiError(res.status, `Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export const fetchCatalog = (signal?: AbortSignal) =>
  get<CatalogResponse>('/catalog', signal);

export const fetchProduct = (productId: string, signal?: AbortSignal) =>
  get<ProductDetail>(`/catalog/${encodeURIComponent(productId)}`, signal);
