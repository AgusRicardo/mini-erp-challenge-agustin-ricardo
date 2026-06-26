import type { TopArticuloDto } from "../types";
import { apiGet } from "./client";

export function topArticulos(
  top?: number,
  desde?: string,
  hasta?: string,
): Promise<TopArticuloDto[]> {
  const params = new URLSearchParams();
  if (top) params.set("top", String(top));
  if (desde) params.set("desde", desde);
  if (hasta) params.set("hasta", hasta);
  const qs = params.toString();
  return apiGet(`/reportes/top-articulos${qs ? `?${qs}` : ""}`);
}
