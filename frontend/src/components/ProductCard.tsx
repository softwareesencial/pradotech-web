import { Link } from 'react-router-dom';
import { formatBs } from '../format';
import type { CatalogProduct } from '../types';
import { ProductArt } from './ProductArt';

interface ProductCardProps {
  product: CatalogProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link className="card" to={`/producto/${product.productId}`}>
      <ProductArt
        className="art"
        image={product.images[0] ?? null}
        alt={product.name}
      />
      <div className="body">
        <span className="id">{product.idProduct}</span>
        <span className="name">{product.name}</span>
        <span className="prices">
          <span className="usd">{formatBs(product.priceBs)}</span>
        </span>
      </div>
    </Link>
  );
}
