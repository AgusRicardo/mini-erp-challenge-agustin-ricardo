import type { ItemCalculo, ResultadoLinea, ResultadoTotales } from "../types";

export class CalculadoraPresupuesto {
  static calcularLinea(
    cantidad: number,
    precioUnitario: number,
    descuentoPct: number,
    alicuotaIva: number,
  ): ResultadoLinea {
    
    const subtotalLinea = cantidad * precioUnitario * (1 - descuentoPct / 100);
    const ivaLinea = Math.round(subtotalLinea * (alicuotaIva / 100) * 100) / 100;

    return { subtotalLinea, ivaLinea };
  }

  static calcularTotales(items: ItemCalculo[]): ResultadoTotales {
    let subtotal = 0;
    let iva = 0;

    for (const it of items) {
      const { subtotalLinea, ivaLinea } = this.calcularLinea(
        it.cantidad,
        it.precioUnitario,
        it.descuentoPct,
        it.alicuotaIva,
      );
      subtotal += subtotalLinea;
      iva += ivaLinea;
    }

    return { subtotal, iva, total: subtotal + iva };
  }
}
