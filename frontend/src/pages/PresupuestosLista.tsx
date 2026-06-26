import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { listarPresupuestos, eliminarPresupuesto, duplicarPresupuesto } from "../api/presupuestos";
import { facturarPresupuesto } from "../api/facturas";
import type { PresupuestoDto } from "../types";
import PresupuestoTable from "../components/PresupuestoTable";

export default function PresupuestosLista() {
  const [presupuestos, setPresupuestos] = useState<PresupuestoDto[]>([]);
  const [facturando, setFacturando] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    try {
      const data = await listarPresupuestos();
      setPresupuestos(data);
    } catch {
      toast.error("Error al cargar presupuestos");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function handleFacturar(id: number) {
    setFacturando(id);
    try {
      await facturarPresupuesto(id);
      toast.success("Presupuesto facturado con éxito");
      await cargar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al facturar";
      toast.error(msg);
    } finally {
      setFacturando(null);
    }
  }

  async function handleDuplicar(id: number) {
    try {
      await duplicarPresupuesto(id);
      toast.success("Presupuesto duplicado con éxito");
      await cargar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al duplicar";
      toast.error(msg);
    }
  }

  async function handleEliminar(id: number) {
    try {
      await eliminarPresupuesto(id);
      await cargar();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al eliminar";
      toast.error(msg);
    }
  }

  return (
    <div>
      <h2>Presupuestos</h2>
      <PresupuestoTable
        presupuestos={presupuestos}
        onFacturar={handleFacturar}
        onEliminar={handleEliminar}
        onDuplicar={handleDuplicar}
        facturando={facturando}
      />
    </div>
  );
}
