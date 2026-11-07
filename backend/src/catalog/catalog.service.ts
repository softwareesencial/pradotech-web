import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErpDbService } from '../erp-db/erp-db.service';

export interface WebSpec {
  label: string;
  value: string;
}

export interface CatalogProduct {
  productId: number;
  idProduct: string;
  name: string;
  groupName: string;
  priceUsd: number;
  priceBs: number;
  description: string | null;
  imageUrl: string | null;
  specs: WebSpec[];
}

interface ProductRow {
  id: number;
  id_product: string;
  name: string;
  price: string;
  group_name: string | null;
  description: string | null;
  image_url: string | null;
  specs: unknown;
}

const DEFAULT_EXCHANGE_RATE = 6.96;
const UNCATEGORIZED = 'Otros';

// Only published, active products are ever selected. Cost and stock are never read.
const PUBLISHED_PRODUCTS_SQL = `
  SELECT p.id, p.id_product, p.name, p.price, g.name AS group_name,
         w.description, w.image_url, w.specs
  FROM product p
  JOIN product_web w ON w.product_id = p.id
  LEFT JOIN product_group g ON g.id = p.group_id
  WHERE w.published = true AND p.status = 'ACTIVE' AND p.deleted_at IS NULL
  ORDER BY p.id_product ASC`;

const EXCHANGE_RATE_SQL = `SELECT value FROM settings WHERE key = 'exchangeRate'`;

/**
 * Builds the public catalog from the ERP database (product_web + product + settings).
 * Results are cached in memory for CATALOG_CACHE_SECONDS so public traffic does not hit the ERP DB.
 */
@Injectable()
export class CatalogService {
  private cache: { loadedAt: number; products: CatalogProduct[]; exchangeRate: number } | null = null;
  private inflight: Promise<NonNullable<CatalogService['cache']>> | null = null;
  private readonly ttlMs: number;

  constructor(
    private readonly db: ErpDbService,
    config: ConfigService,
  ) {
    this.ttlMs = Number(config.get('CATALOG_CACHE_SECONDS') ?? 30) * 1000;
  }

  private async load() {
    if (this.cache && Date.now() - this.cache.loadedAt < this.ttlMs) return this.cache;
    // Concurrent requests share one query
    this.inflight ??= this.refresh().finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  private async refresh() {
    const [rows, rateRows] = await Promise.all([
      this.db.query<ProductRow>(PUBLISHED_PRODUCTS_SQL),
      this.db.query<{ value: string }>(EXCHANGE_RATE_SQL),
    ]);
    const parsedRate = parseFloat(rateRows[0]?.value ?? '');
    const exchangeRate = parsedRate > 0 ? parsedRate : DEFAULT_EXCHANGE_RATE;

    const products = rows.map((r): CatalogProduct => {
      const priceUsd = Number(r.price);
      return {
        productId: r.id,
        idProduct: r.id_product,
        name: r.name,
        groupName: r.group_name ?? UNCATEGORIZED,
        priceUsd,
        priceBs: Math.round(priceUsd * exchangeRate * 100) / 100,
        description: r.description,
        imageUrl: r.image_url,
        specs: Array.isArray(r.specs) ? (r.specs as WebSpec[]) : [],
      };
    });

    this.cache = { loadedAt: Date.now(), products, exchangeRate };
    return this.cache;
  }

  /** Published products grouped by category, in order of first appearance. */
  async getCatalog() {
    const { products } = await this.load();
    const byCategory = new Map<string, Omit<CatalogProduct, 'groupName'>[]>();
    for (const { groupName, ...product } of products) {
      byCategory.set(groupName, [...(byCategory.get(groupName) ?? []), product]);
    }
    return {
      categories: [...byCategory.entries()].map(([name, items]) => ({ name, products: items })),
    };
  }

  async getProduct(productId: number): Promise<CatalogProduct> {
    const { products } = await this.load();
    const product = products.find((p) => p.productId === productId);
    if (!product) throw new NotFoundException(`Product ${productId} not found`);
    return product;
  }
}
