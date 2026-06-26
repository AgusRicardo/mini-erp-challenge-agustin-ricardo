using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;
using MiniErp.Core.Models;

namespace MiniErp.Core.Services;

public class FacturacionService
{
    private readonly AppDbContext _db;
    private readonly PresupuestoService _presupuestos;
    private readonly NumeracionService _numeracion;

    public FacturacionService(AppDbContext db, PresupuestoService presupuestos, NumeracionService numeracion)
    {
        _db = db;
        _presupuestos = presupuestos;
        _numeracion = numeracion;
    }

    public async Task<Factura> FacturarAsync(int presupuestoId)
    {
        Presupuesto presupuesto = await ObtenerPresupuesto(presupuestoId);
        ValidarPresupuesto(presupuesto);

        foreach (var item in presupuesto.Items)
        {
            ResolverStock(item);
        }

        var totales = _presupuestos.CalcularTotales(presupuesto);
        Factura factura = await CrearFactura(presupuesto, totales);
        ResolverEstadoPresupuesto(presupuesto);

        await _db.SaveChangesAsync();
        return factura;
    }

    private async Task<Presupuesto> ObtenerPresupuesto(int presupuestoId)
    {
        return await _db.Presupuestos
                    .Include(p => p.Items)
                        .ThenInclude(i => i.Articulo)
                    .FirstOrDefaultAsync(p => p.Id == presupuestoId)
                    ?? throw new InvalidOperationException("El presupuesto no existe.");
    }

    private static void ValidarPresupuesto(Presupuesto presupuesto)
    {
        var vencimiento = presupuesto.Fecha.AddDays(presupuesto.ValidezDias);

        if (DateTime.UtcNow > vencimiento)
            throw new InvalidOperationException("El presupuesto esta vencido y no se puede facturar.");

        if (presupuesto.Estado == EstadoPresupuesto.Facturado)
            throw new InvalidOperationException("El presupuesto ya fue facturado.");
    }

    private static void ResolverStock(PresupuestoItem item)
    {
        if (item.Articulo is null)
            throw new InvalidOperationException("Articulo no cargado");

        if (item.Articulo.StockActual < item.Cantidad)
            throw new InvalidOperationException($"Stock insuficiente para el artículo {item.Articulo.Descripcion}");

        item.Articulo.StockActual -= item.Cantidad;
    }

    private async Task<Factura> CrearFactura(Presupuesto presupuesto, Totales totales)
    {
        var factura = new Factura
        {
            Numero = await _numeracion.ProximoNumeroFacturaAsync(),
            Fecha = DateTime.UtcNow,
            PresupuestoId = presupuesto.Id,
            Subtotal = totales.Subtotal,
            Iva = totales.Iva,
            Total = totales.Total
        };
        _db.Facturas.Add(factura);

        return factura;
    }
    private static void ResolverEstadoPresupuesto(Presupuesto presupuesto) 
        => presupuesto.Estado = EstadoPresupuesto.Facturado;
}
