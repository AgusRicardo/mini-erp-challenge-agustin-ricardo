import type { FacturaDto } from "../types";
import { apiPost } from "./client";

export function facturarPresupuesto(
  presupuestoId: number,
): Promise<FacturaDto> {
  return apiPost(`/facturas/facturar/${presupuestoId}`);
}
