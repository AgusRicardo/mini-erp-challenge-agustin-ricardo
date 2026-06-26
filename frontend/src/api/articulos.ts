import type { ArticuloDto } from "../types";
import { apiGet } from "./client";

export function buscarArticulos(busqueda?: string): Promise<ArticuloDto[]> {
  const q = busqueda ? `?busqueda=${encodeURIComponent(busqueda)}` : "";
  return apiGet(`/articulos${q}`);
}
