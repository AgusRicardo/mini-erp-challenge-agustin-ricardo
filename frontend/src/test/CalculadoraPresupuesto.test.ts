import { CalculadoraPresupuesto } from "../utils/CalculadoraPresupuesto";

describe("CalculadoraPresupuesto", () => {
  describe("calcularLinea", () => {
    it("calcula subtotal sin descuento", () => {
      const r = CalculadoraPresupuesto.calcularLinea(10, 100, 0, 21);
      expect(r.subtotalLinea).toBe(1000);
      expect(r.ivaLinea).toBe(210);
    });

    it("aplica descuento antes del IVA", () => {
      const r = CalculadoraPresupuesto.calcularLinea(10, 100, 10, 21);
      expect(r.subtotalLinea).toBe(900);
      expect(r.ivaLinea).toBe(189);
    });

    it("redondea IVA a 2 decimales", () => {
      const r = CalculadoraPresupuesto.calcularLinea(3, 33.33, 0, 21);
      expect(r.subtotalLinea).toBe(99.99);
      expect(r.ivaLinea).toBe(21.0);
    });

    it("maneja alicuota 10.5%", () => {
      const r = CalculadoraPresupuesto.calcularLinea(1, 4500, 0, 10.5);
      expect(r.subtotalLinea).toBe(4500);
      expect(r.ivaLinea).toBe(472.5);
    });

    it("maneja cantidad 1 y precio 35000 sin descuento", () => {
      const r = CalculadoraPresupuesto.calcularLinea(1, 35000, 0, 21);
      expect(r.subtotalLinea).toBe(35000);
      expect(r.ivaLinea).toBe(7350);
    });
  });

  describe("calcularTotales", () => {
    it("suma correctamente varias lineas", () => {
      const t = CalculadoraPresupuesto.calcularTotales([
        { cantidad: 10, precioUnitario: 100, descuentoPct: 0, alicuotaIva: 21 },
        { cantidad: 2, precioUnitario: 50, descuentoPct: 0, alicuotaIva: 21 },
      ]);
      expect(t.subtotal).toBe(1100);
      expect(t.iva).toBe(231);
      expect(t.total).toBe(1331);
    });

    it("flujo 2 del README: ART-001 + ART-004", () => {
      const t = CalculadoraPresupuesto.calcularTotales([
        { cantidad: 1, precioUnitario: 35000, descuentoPct: 0, alicuotaIva: 21 },
        { cantidad: 1, precioUnitario: 4500, descuentoPct: 0, alicuotaIva: 10.5 },
      ]);
      expect(t.subtotal).toBe(39500);
      expect(t.iva).toBe(7822.5);
      expect(t.total).toBe(47322.5);
    });

    it("funciona con items vacio", () => {
      const t = CalculadoraPresupuesto.calcularTotales([]);
      expect(t.subtotal).toBe(0);
      expect(t.iva).toBe(0);
      expect(t.total).toBe(0);
    });
  });
});
