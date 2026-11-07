import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="producto/:productId" element={<ProductPage />} />
        <Route
          path="*"
          element={
            <section className="notice">
              <h1>Página no encontrada</h1>
              <Link className="btn ghost" to="/">Volver al catálogo</Link>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
