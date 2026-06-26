import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { listarClientes } from "../api/clientes";
import { buscarArticulos } from "../api/articulos";
import { crearPresupuesto } from "../api/presupuestos";
import type { ClienteDto, ArticuloDto } from "../types";
import { CalculadoraPresupuesto } from "../utils/CalculadoraPresupuesto";
import styles from "./PresupuestoNuevo.module.css";

interface ItemForm {
  articuloId: number;
  codigo: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  descuentoPct: number;
  alicuotaIva: number;
}

export default function PresupuestoNuevo() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<ClienteDto[]>([]);
  const [clienteId, setClienteId] = useState<number>(0);
  const [validezDias, setValidezDias] = useState(15);
  const [items, setItems] = useState<ItemForm[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<ArticuloDto[]>([]);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    listarClientes()
      .then(setClientes)
      .catch(() => toast.error("Error al cargar clientes"));
  }, []);

  const buscar = useCallback(async () => {
    if (!busqueda.trim()) {
      setResultados([]);
      return;
    }
    try {
      const data = await buscarArticulos(busqueda);
      setResultados(data);
    } catch {
      toast.error("Error al buscar artículos");
    }
  }, [busqueda]);

  useEffect(() => {
    const timer = setTimeout(buscar, 300);
    return () => clearTimeout(timer);
  }, [buscar]);

  function agregarItem(art: ArticuloDto) {
    if (items.some((i) => i.articuloId === art.id)) return;
    setItems([
      ...items,
      {
        articuloId: art.id,
        codigo: art.codigo,
        descripcion: art.descripcion,
        cantidad: 1,
        precioUnitario: art.precioUnitario,
        descuentoPct: 0,
        alicuotaIva: art.alicuotaIva,
      },
    ]);
    setBusqueda("");
    setResultados([]);
  }

  function actualizarItem(
    articuloId: number,
    campo: keyof ItemForm,
    valor: number,
  ) {
    setItems(
      items.map((i) =>
        i.articuloId === articuloId ? { ...i, [campo]: valor } : i,
      ),
    );
  }

  function quitarItem(articuloId: number) {
    setItems(items.filter((i) => i.articuloId !== articuloId));
  }

  const totales = CalculadoraPresupuesto.calcularTotales(
    items.map((i) => ({
      cantidad: i.cantidad,
      precioUnitario: i.precioUnitario,
      descuentoPct: i.descuentoPct,
      alicuotaIva: i.alicuotaIva,
    })),
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (clienteId <= 0) {
      toast.error("Debe seleccionar un cliente.");
      return;
    }
    if (items.length === 0) {
      toast.error("Debe agregar al menos un artículo.");
      return;
    }

    setEnviando(true);
    try {
      await crearPresupuesto({
        clienteId,
        validezDias,
        items: items.map((i) => ({
          articuloId: i.articuloId,
          cantidad: i.cantidad,
          descuentoPct: i.descuentoPct,
        })),
      });
      navigate("/");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al crear";
      toast.error(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <h2>Nuevo Presupuesto</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label>Cliente: </label>
          <select
            value={clienteId}
            onChange={(e) => setClienteId(Number(e.target.value))}
          >
            <option value={0}>Seleccionar...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.razonSocial}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Validez (días): </label>
          <input
            type="number"
            min={1}
            value={validezDias}
            onChange={(e) => setValidezDias(Number(e.target.value))}
          />
        </div>

        <fieldset className={styles.fieldset}>
          <legend>Artículos</legend>
          <div className={styles.searchRow}>
            <input
              type="text"
              placeholder="Buscar por código o descripción..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className={styles.searchInput}
            />
            {resultados.length > 0 && (
              <ul className={styles.searchResults}>
                {resultados.map((a) => (
                  <li
                    key={a.id}
                    onClick={() => agregarItem(a)}
                    className={styles.resultItem}
                  >
                    {a.codigo} - {a.descripcion} (${a.precioUnitario.toFixed(2)}, stock: {a.stockActual})
                  </li>
                ))}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <table className={styles.itemsTable}>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descripción</th>
                  <th>Cantidad</th>
                  <th>Precio Unit.</th>
                  <th>Dto. %</th>
                  <th>IVA %</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.articuloId}>
                    <td>{i.codigo}</td>
                    <td>{i.descripcion}</td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        value={i.cantidad}
                        onChange={(e) =>
                          actualizarItem(
                            i.articuloId,
                            "cantidad",
                            Number(e.target.value),
                          )
                        }
                        className={styles.numberInput}
                      />
                    </td>
                    <td>${i.precioUnitario.toFixed(2)}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={i.descuentoPct}
                        onChange={(e) =>
                          actualizarItem(
                            i.articuloId,
                            "descuentoPct",
                            Number(e.target.value),
                          )
                        }
                        className={styles.numberInput}
                      />
                    </td>
                    <td>{i.alicuotaIva}%</td>
                    <td>
                      $
                      {CalculadoraPresupuesto.calcularLinea(
                        i.cantidad,
                        i.precioUnitario,
                        i.descuentoPct,
                        i.alicuotaIva,
                      ).subtotalLinea.toFixed(2)}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => quitarItem(i.articuloId)}
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className={styles.totals}>
            <strong>Subtotal:</strong> ${totales.subtotal.toFixed(2)}
            <br />
            <strong>IVA:</strong> ${totales.iva.toFixed(2)}
            <br />
            <strong>Total:</strong> ${totales.total.toFixed(2)}
          </div>
        </fieldset>

        <button type="submit" disabled={enviando}>
          {enviando ? "Creando..." : "Crear Presupuesto"}
        </button>
      </form>
    </div>
  );
}
