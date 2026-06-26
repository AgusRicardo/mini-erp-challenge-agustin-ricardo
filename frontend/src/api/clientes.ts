import type { ClienteDto } from "../types";
import { apiGet } from "./client";

export function listarClientes(): Promise<ClienteDto[]> {
  return apiGet("/clientes");
}
