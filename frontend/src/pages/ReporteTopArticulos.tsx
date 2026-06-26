import { useState } from "react";
import toast from "react-hot-toast";
import { topArticulos } from "../api/reportes";
import type { TopArticuloDto } from "../types";

export default function ReporteTopArticulos() {
  const [top, setTop] = useState(10);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [resultados, setResultados] = useState<TopArticuloDto[] | null>(null);
  const [cargando, setCargando] = useState(false);

  async function handleBuscar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    try {
      const data = await topArticulos(top, desde || undefined, hasta || undefined);
      setResultados(data);
      if (data.length === 0) toast("Sin resultados para el período");
    } catch {
      toast.error("Error al generar el reporte");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div>
      <h2>Reporte: Top Artículos Facturados</h2>
      <form onSubmit={handleBuscar} style={{ marginBottom: 16 }}>
        <label>
          Top:
          <input
            type="number"
            min={1}
            value={top}
            onChange={(e) => setTop(Number(e.target.value))}
            style={{ width: 60, marginLeft: 4, marginRight: 12 }}
          />
        </label>
        <label>
          Desde:
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            style={{ marginLeft: 4, marginRight: 12 }}
          />
        </label>
        <label>
          Hasta:
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            style={{ marginLeft: 4, marginRight: 12 }}
          />
        </label>
        <button type="submit" disabled={cargando}>
          {cargando ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {resultados && resultados.length > 0 && (
        <table
          border={1}
          cellPadding={8}
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Descripción</th>
              <th>Cantidad Vendida</th>
              <th>Monto Facturado</th>
            </tr>
          </thead>
          <tbody>
            {resultados.map((r, i) => (
              <tr key={r.articuloId}>
                <td>{i + 1}</td>
                <td>{r.codigo}</td>
                <td>{r.descripcion}</td>
                <td>{r.cantidadTotal}</td>
                <td>${r.montoFacturado.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {resultados && resultados.length === 0 && (
        <p>No se encontraron resultados para el período seleccionado.</p>
      )}
    </div>
  );
}
