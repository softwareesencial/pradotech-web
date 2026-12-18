import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErpDbService } from '../erp-db/erp-db.service';
import { CATEGORY_ORDER, categoryOf } from './categories';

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
  /** File names inside MEDIA_DIR, cover first. Served at /api/media/<file> */
  images: string[];
  specs: WebSpec[];
}

interface ProductRow {
  id: number;
  id_product: string;
  name: string;
  price: string;
  group_name: string | null;
  description: string | null;
  images: string[] | null;
  specs: unknown;
}

const DEFAULT_EXCHANGE_RATE = 6.96;

// Only published, active products are ever selected. Cost and stock are never read.
const PUBLISHED_PRODUCTS_SQL = `
  SELECT p.id, p.id_product, p.name, p.price, g.name AS group_name,
         w.description, w.specs,
         COALESCE((SELECT json_agg(i.file_name ORDER BY i.position, i.id)
                   FROM product_web_image i WHERE i.product_web_id = w.id), '[]'::json) AS images
  FROM product p
  JOIN product_web w ON w.product_id = p.id
  LEFT JOIN product_group g ON g.id = p.group_id
  WHERE w.published = true AND p.status = 'ACTIVE' AND p.deleted_at IS NULL
  ORDER BY p.id_product ASC`;

// exchangeRate (USD -> Bs) and webPriceMarkupPercent (extra % on public prices) are both set from the ERP.
const SETTINGS_SQL = `SELECT key, value FROM settings WHERE key IN ('exchangeRate', 'webPriceMarkupPercent')`;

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
    const [rows, settingRows] = await Promise.all([
      this.db.query<ProductRow>(PUBLISHED_PRODUCTS_SQL),
      this.db.query<{ key: string; value: string }>(SETTINGS_SQL),
    ]);
    const setting = (key: string) => settingRows.find((s) => s.key === key)?.value ?? '';

    const parsedRate = parseFloat(setting('exchangeRate'));
    const exchangeRate = parsedRate > 0 ? parsedRate : DEFAULT_EXCHANGE_RATE;

    // Markup is applied here so the ERP base price never leaves the API. Invalid or <= 0 => no markup.
    const markup = parseFloat(setting('webPriceMarkupPercent'));
    const priceFactor = Number.isFinite(markup) && markup > 0 ? 1 + markup / 100 : 1;

    const products = rows.map((r): CatalogProduct => {
      // The public price already includes the markup; the ERP base price is never sent out.
      const priceUsd = Math.round(Number(r.price) * priceFactor * 100) / 100;
      return {
        productId: r.id,
        idProduct: r.id_product,
        name: r.name,
        groupName: categoryOf(r.group_name, r.name),
        priceUsd,
        priceBs: Math.round(Number(r.price) * priceFactor * exchangeRate * 100) / 100,
        description: r.description,
        images: Array.isArray(r.images) ? r.images : [],
        specs: Array.isArray(r.specs) ? (r.specs as WebSpec[]) : [],
      };
    });

    this.cache = { loadedAt: Date.now(), products, exchangeRate };
    return this.cache;
  }

  /** Published products grouped by general category, in the fixed order of CATEGORY_ORDER (empty ones omitted). */
  async getCatalog() {
    const { products } = await this.load();
    const byCategory = new Map<string, Omit<CatalogProduct, 'groupName'>[]>();
    for (const { groupName, ...product } of products) {
      byCategory.set(groupName, [...(byCategory.get(groupName) ?? []), product]);
    }
    return {
      categories: CATEGORY_ORDER.filter((name) => byCategory.has(name)).map((name) => ({
        name,
        products: byCategory.get(name)!,
      })),
    };
  }

  async getProduct(productId: number): Promise<CatalogProduct> {
    const { products } = await this.load();
    const product = products.find((p) => p.productId === productId);
    if (!product) throw new NotFoundException(`Product ${productId} not found`);
    return product;
  }
}
