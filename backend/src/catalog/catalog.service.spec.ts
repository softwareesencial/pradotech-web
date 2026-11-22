import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CatalogService } from './catalog.service';
import { ErpDbService } from '../erp-db/erp-db.service';

const row = (over: Record<string, unknown> = {}) => ({
  id: 1,
  id_product: 'P-101',
  name: 'Impresora',
  price: '100.00',
  group_name: 'Impresoras',
  description: null,
  images: ['b.jpg', 'a.png'],
  specs: [{ label: 'Formato', value: 'A4' }],
  ...over,
});

describe('CatalogService', () => {
  let query: jest.Mock;
  let service: CatalogService;

  const build = (ttlSeconds = '30') => {
    query = jest.fn((sql: string) =>
      Promise.resolve(sql.includes('FROM settings') ? [{ value: '6.96' }] : [row(), row({ id: 2, id_product: 'P-900', group_name: null, specs: null, images: null })]),
    );
    service = new CatalogService(
      { query } as unknown as ErpDbService,
      { get: () => ttlSeconds } as unknown as ConfigService,
    );
  };

  beforeEach(() => build());

  it('computes Bs from the ERP exchange rate and groups by category', async () => {
    const { categories } = await service.getCatalog();

    expect(categories.map((c) => c.name)).toEqual(['Impresoras y escáneres', 'Otros']);
    expect(categories[0].products[0]).toMatchObject({ priceUsd: 100, priceBs: 696, specs: [{ label: 'Formato', value: 'A4' }] });
    expect(categories[0].products[0].images).toEqual(['b.jpg', 'a.png']); // cover first, order from DB
    expect(categories[1].products[0].specs).toEqual([]);
    expect(categories[1].products[0].images).toEqual([]);
    expect(categories[0].products[0]).not.toHaveProperty('groupName');
  });

  it('falls back to 6.96 when the exchange rate is missing', async () => {
    query.mockImplementation((sql: string) =>
      Promise.resolve(sql.includes('FROM settings') ? [] : [row()]),
    );
    const product = await service.getProduct(1);
    expect(product.priceBs).toBe(696);
  });

  it('only selects published, active products and never reads cost', async () => {
    await service.getCatalog();
    const sql = query.mock.calls.map(([s]) => s).join('\n');
    expect(sql).toContain('w.published = true');
    expect(sql).toContain("p.status = 'ACTIVE'");
    expect(sql).not.toMatch(/\bcost\b/);
  });

  it('serves repeated requests from the cache and shares concurrent loads', async () => {
    await Promise.all([service.getCatalog(), service.getCatalog(), service.getProduct(1)]);
    await service.getCatalog();
    expect(query).toHaveBeenCalledTimes(2); // products + settings, once
  });

  it('reloads after the cache expires', async () => {
    build('0');
    await service.getCatalog();
    await service.getCatalog();
    expect(query).toHaveBeenCalledTimes(4);
  });

  it('throws NotFoundException for an unpublished product', async () => {
    await expect(service.getProduct(999)).rejects.toThrow(NotFoundException);
  });
});
