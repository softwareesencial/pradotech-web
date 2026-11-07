import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CatalogService } from './catalog.service';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  /** GET /api/catalog */
  @Get()
  getCatalog() {
    return this.catalog.getCatalog();
  }

  /** GET /api/catalog/:productId */
  @Get(':productId')
  getProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.catalog.getProduct(productId);
  }
}
