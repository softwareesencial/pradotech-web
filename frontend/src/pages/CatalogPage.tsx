import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCatalog } from '../api';
import { accentFor } from '../format';
import { useAsync } from '../hooks/useAsync';
import { ProductCard } from '../components/ProductCard';

const norm = (s: string) => s.toLowerCase();

/**
 * Home: hero, category chips, search. Without filters each category is a horizontal rail;
 * with a category or a search term the results become a wrapping grid.
 */
export function CatalogPage() {
  const state = useAsync((signal) => fetchCatalog(signal), 'catalog');
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria') ?? 'todas';
  const q = params.get('q') ?? '';

  const setParam = (key: string, value: string, emptyValue = '') => {
    const next = new URLSearchParams(params);
    if (value && value !== emptyValue) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
  };

  const categories = state.status === 'ready' ? state.data.categories : [];

  const sections = useMemo(() => {
    const term = norm(q.trim());
    return categories
      .map((cat, index) => ({
        ...cat,
        index,
        products: cat.products.filter(
          (p) => !term || norm(p.name).includes(term) || norm(p.idProduct).includes(term),
        ),
      }))
      .filter((cat) => cat.products.length > 0);
  }, [categories, q]);

  const filtering = q.trim() !== '' || categoria !== 'todas';
  const showHero = !filtering;
  const visible = filtering
    ? sections.filter((s) => categoria === 'todas' || s.name === categoria)
    : sections;

  return (
    <>
      {showHero && (
        <section className="hero">
          <p className="eyebrow">PradoTech · La Paz</p>
          <h1>Todo lo que tu oficina necesita imprimir.</h1>
          <p className="lede">
            Impresoras, tinta, tóner, repuestos y accesorios electrónicos. Precios en bolivianos.
          </p>
        </section>
      )}

      <nav className="chips" aria-label="Categorías">
        {[{ name: 'todas', label: 'Todo' }, ...categories.map((c) => ({ name: c.name, label: c.name }))].map(
          (c) => (
            <button
              key={c.name}
              className="chip"
              aria-pressed={categoria === c.name}
              onClick={() => setParam('categoria', c.name, 'todas')}
            >
              {c.label}
            </button>
          ),
        )}
      </nav>

      <div className="search">
        <input
          type="search"
          placeholder="Buscar impresora, tinta, tóner o ID"
          aria-label="Buscar productos"
          value={q}
          onChange={(e) => setParam('q', e.target.value)}
        />
      </div>

      {state.status === 'loading' && <p className="empty" role="status">Cargando catálogo…</p>}

      {state.status === 'error' && (
        <div className="notice">
          <p className="lede">No pudimos cargar el catálogo. Revisa tu conexión e inténtalo de nuevo.</p>
          <button className="btn ghost" onClick={state.retry}>Reintentar</button>
        </div>
      )}

      {state.status === 'ready' && visible.length === 0 && (
        <p className="empty">
          {categories.length === 0
            ? 'No hay productos publicados.'
            : `No encontramos productos${q.trim() ? ` para “${q}”` : ''}.`}
        </p>
      )}

      {state.status === 'ready' &&
        visible.map((cat) => (
          <section className="cat" key={cat.name} style={{ '--c': accentFor(cat.index) } as React.CSSProperties}>
            <header className="cat-head">
              <span className="swatch" aria-hidden="true" />
              <h2>{cat.name}</h2>
              <span className="count">
                {cat.products.length} {cat.products.length === 1 ? 'producto' : 'productos'}
              </span>
              {!filtering && (
                <button className="see-all" onClick={() => setParam('categoria', cat.name, 'todas')}>
                  Ver todos →
                </button>
              )}
            </header>
            <div
              className={filtering ? 'grid' : 'rail'}
              {...(!filtering && {
                tabIndex: 0,
                'aria-label': `Productos de ${cat.name}, desliza para ver más`,
              })}
            >
              {cat.products.map((p) => (
                <ProductCard key={p.productId} product={p} accent={accentFor(cat.index)} artIndex={cat.index} />
              ))}
            </div>
          </section>
        ))}
    </>
  );
}
