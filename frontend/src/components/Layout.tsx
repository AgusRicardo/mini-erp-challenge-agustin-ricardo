import { Link, Outlet } from "react-router-dom";
import styles from "./Layout.module.css";

export default function Layout() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mini ERP</h1>
        <nav className={styles.nav}>
          <Link to="/">Presupuestos</Link>
          <Link to="/nuevo">Nuevo Presupuesto</Link>
          <Link to="/reportes/top-articulos">Reporte Top</Link>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        Mini ERP - SurisCode Challenger - Agustin Ricardo
      </footer>
    </div>
  );
}
