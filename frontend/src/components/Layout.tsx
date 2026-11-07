import { Link, Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <div className="wrap">
      <header className="top">
        <Link className="brand" to="/">
          <span className="marks" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          PradoTech
        </Link>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
