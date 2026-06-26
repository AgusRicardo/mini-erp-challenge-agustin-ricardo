import type { PresupuestoDto } from "../types";
import styles from "./PresupuestoTable.module.css";

interface Props {
  presupuestos: PresupuestoDto[];
  onFacturar: (id: number) => void;
  onEliminar: (id: number) => void;
  onDuplicar: (id: number) => void;
  facturando: number | null;
}

export default function PresupuestoTable({
  presupuestos,
  onFacturar,
  onEliminar,
  onDuplicar,
  facturando,
}: Props) {
  return (
    <table className={styles.table} cellPadding={8}>
      <thead>
        <tr>
          <th>Número</th>
          <th>Fecha</th>
          <th>Cliente</th>
          <th>Estado</th>
          <th>Subtotal</th>
          <th>IVA</th>
          <th>Total</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {presupuestos.map((p) => (
          <tr key={p.id}>
            <td>{p.numero}</td>
            <td>{new Date(p.fecha).toLocaleDateString("es-AR")}</td>
            <td>{p.clienteRazonSocial}</td>
            <td>{p.estado}</td>
            <td>${p.subtotal.toFixed(2)}</td>
            <td>${p.iva.toFixed(2)}</td>
            <td>${p.total.toFixed(2)}</td>
            <td>
              <button
                onClick={() => onFacturar(p.id)}
                disabled={p.estado === "Facturado" || facturando === p.id}
              >
                {facturando === p.id ? "Facturando..." : "Facturar"}
              </button>
              <button
                className={styles.actionBtn}
                onClick={() => onDuplicar(p.id)}
              >
                Duplicar
              </button>
              <button
                className={styles.actionBtn}
                onClick={() => onEliminar(p.id)}
              >
                Eliminar
              </button>
            </td>
          </tr>
        ))}
        {presupuestos.length === 0 && (
          <tr>
            <td colSpan={8} className={styles.empty}>
              No hay presupuestos.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
