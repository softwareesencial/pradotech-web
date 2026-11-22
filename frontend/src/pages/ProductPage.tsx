import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, WHATSAPP_NUMBER, fetchProduct, mediaUrl } from '../api';
import { formatBs } from '../format';
import { useAsync } from '../hooks/useAsync';
import { ProductArt } from '../components/ProductArt';

/** Product sheet: photo, price in Bs, description, WhatsApp inquiry and the ficha técnica. */
export function ProductPage() {
  const { productId = '' } = useParams();
  const state = useAsync((signal) => fetchProduct(productId, signal), `product-${productId}`);
  const [toast, setToast] = useState<string | null>(null);
  const [selected, setSelected] = useState(0);

  // Back to the cover when navigating to another product
  useEffect(() => setSelected(0), [productId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (state.status === 'ready') document.title = `${state.data.name} · PradoTech`;
    return () => {
      document.title = 'PradoTech';
    };
  }, [state]);

  if (state.status === 'loading') return <p className="empty" role="status">Cargando producto…</p>;

  if (state.status === 'error') {
    const notFound = state.error instanceof ApiError && state.error.status === 404;
    return (
      <section className="notice">
        <h1>{notFound ? 'Producto no disponible' : 'No pudimos cargar el producto'}</h1>
        <p className="lede">
          {notFound
            ? 'Este producto no está publicado en el catálogo.'
            : 'Revisa tu conexión e inténtalo de nuevo.'}
        </p>
        <div className="actions">
          {!notFound && <button className="btn" onClick={state.retry}>Reintentar</button>}
          <Link className="btn ghost" to="/">Volver al catálogo</Link>
        </div>
      </section>
    );
  }

  const p = state.data;
  const message = `Hola PradoTech, quisiera consultar la disponibilidad del producto ${p.idProduct}: ${p.name}.`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(p.idProduct);
      setToast(`ID ${p.idProduct} copiado`);
    } catch {
      setToast(`Selecciona el ID: ${p.idProduct}`);
    }
  };

  return (
    <>
      <Link className="back" to="/">← Catálogo</Link>
      <article className="pdp">
        <div className="gallery">
          <ProductArt
            className="stage"
            image={p.images[selected] ?? null}
            alt={p.name}
          />
          {p.images.length > 1 && (
            <ul className="thumbs" aria-label="Más imágenes del producto">
              {p.images.map((file, i) => (
                <li key={file}>
                  <button
                    className="thumb"
                    aria-label={`Ver imagen ${i + 1} de ${p.images.length}`}
                    aria-current={i === selected}
                    onClick={() => setSelected(i)}
                  >
                    <img src={mediaUrl(file)} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="id">
            {p.idProduct} · {p.groupName}
          </p>
          <h1 className="pname">{p.name}</h1>
          <div className="price-big">
            <span className="big">{formatBs(p.priceBs)}</span>
          </div>
          {p.description && <p className="desc">{p.description}</p>}
          <div className="actions">
            <a className="btn wa" href={waUrl} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c.6.3 1.1.4 1.5.5a3.6 3.6 0 0 0 1.7.1 2.8 2.8 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c0-.1-.2-.2-.4-.3z"
                />
              </svg>
              Consultar disponibilidad
            </a>
            <button className="btn ghost" onClick={copyId}>Copiar ID</button>
          </div>
          {p.specs.length > 0 && (
            <table className="spec-table">
              <caption>Ficha técnica</caption>
              <tbody>
                {p.specs.map((s, i) => (
                  <tr key={i}>
                    <th scope="row">{s.label}</th>
                    <td>{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </article>
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
