import type { CrearPresupuestoRequest, PresupuestoDto } from "../types";
import { apiDelete, apiGet, apiPost } from "./client";

export function listarPresupuestos(): Promise<PresupuestoDto[]> {
  return apiGet("/presupuestos");
}

export function obtenerPresupuesto(id: number): Promise<PresupuestoDto> {
  return apiGet(`/presupuestos/${id}`);
}

export function crearPresupuesto(
  data: CrearPresupuestoRequest,
): Promise<PresupuestoDto> {
  return apiPost("/presupuestos", data);
}

export function eliminarPresupuesto(id: number): Promise<void> {
  return apiDelete(`/presupuestos/${id}`);
}

export function duplicarPresupuesto(id: number): Promise<PresupuestoDto> {
  return apiPost(`/presupuestos/${id}/duplicar`);
}
