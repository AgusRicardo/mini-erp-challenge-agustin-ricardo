using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;
using MiniErp.Core.Models;

namespace MiniErp.Core.Services;

public record Totales(decimal Subtotal, decimal Iva, decimal Total);

public class PresupuestoService
{
    private readonly AppDbContext _db;
    private readonly NumeracionService _numeracion;

    public PresupuestoService(AppDbContext db, NumeracionService numeracion)
    {
        _db = db;
        _numeracion = numeracion;
    }

    /// <summary>
    /// Calcula subtotal, IVA y total de un presupuesto. El descuento se aplica
    /// por linea antes del IVA.
    /// </summary>
    public Totales CalcularTotales(Presupuesto presupuesto)
    {
        decimal subtotal = 0m;
        decimal iva = 0m;

        foreach (var item in presupuesto.Items)
        {
            var subtotalLinea = item.Cantidad * item.PrecioUnitario * (1 - item.DescuentoPct / 100m);
            subtotal += subtotalLinea;
            iva += Math.Round(subtotalLinea * (item.AlicuotaIva / 100m), 2, MidpointRounding.AwayFromZero);
        }

        var total = subtotal + iva;

        return new Totales(subtotal, iva, total);
    }

    public async Task<Presupuesto> CrearAsync(int clienteId, int validezDias, List<PresupuestoItem> items)
    {
        ValidacionesPresupuesto(items);

        List<Articulo> articulos = await ObtenerArticulo(items);
        var dict = articulos.ToDictionary(a => a.Id);

        foreach (var item in items)
        {
            if (!dict.TryGetValue(item.ArticuloId, out var articulo))
                throw new InvalidOperationException($"El articulo {item.ArticuloId} no existe.");

            // Tomamos precio y alicuota actuales del articulo como snapshot.
            item.PrecioUnitario = articulo.PrecioUnitario;
            item.AlicuotaIva = articulo.AlicuotaIva;
        }

        Presupuesto presupuesto = await CrearPresupuesto(clienteId, validezDias, items);
        await _db.SaveChangesAsync();
        return presupuesto;
    }

    private static void ValidacionesPresupuesto(List<PresupuestoItem> items)
    {
        if (items.Any(i => i.Cantidad <= 0))
            throw new InvalidOperationException("Las cantidades deben ser mayores a cero.");

        if (items.Any(i => i.DescuentoPct < 0 || i.DescuentoPct > 100))
            throw new InvalidOperationException("El descuento debe estar entre 0 y 100.");
    }

    private async Task<List<Articulo>> ObtenerArticulo(List<PresupuestoItem> items)
    {
        var ids = items.Select(i => i.ArticuloId).ToList();

        return await _db.Articulos
           .Where(a => ids.Contains(a.Id))
           .ToListAsync();
    }

    private async Task<Presupuesto> CrearPresupuesto(int clienteId, int validezDias, List<PresupuestoItem> items)
    {
        var presupuesto = new Presupuesto
        {
            Numero = await _numeracion.ProximoNumeroPresupuestoAsync(),
            Fecha = DateTime.UtcNow,
            ClienteId = clienteId,
            Estado = EstadoPresupuesto.Borrador,
            ValidezDias = validezDias,
            Items = items
        };

        _db.Presupuestos.Add(presupuesto);
        return presupuesto;
    }

    public async Task<Presupuesto?> ObtenerAsync(int id)
    {
        return await _db.Presupuestos
            .Include(p => p.Cliente)
            .Include(p => p.Items)
                .ThenInclude(i => i.Articulo)
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task<List<Presupuesto>> ListarAsync()
    {
        return await _db.Presupuestos
            .Include(p => p.Cliente)
            .Include(p => p.Items)
                .ThenInclude(i => i.Articulo)
            .OrderByDescending(p => p.Numero)
            .ToListAsync();
    }

    public async Task<Presupuesto> DuplicarAsync(int id)
    {
        Presupuesto original = await ObtenerPresupuestoOriginal(id);
        var articulos = await ObtenerArticulo(original.Items);
        var dict = articulos.ToDictionary(a => a.Id);

        var nuevosItems = new List<PresupuestoItem>();
        foreach (var item in original.Items)
        {
            if (!dict.TryGetValue(item.ArticuloId, out var articulo))
                throw new InvalidOperationException($"El articulo {item.Articulo.Descripcion} no existe.");
            nuevosItems.Add(CrearPresupuestoItem(item, articulo));
        }

        var clienteId = original.ClienteId ?? throw new InvalidOperationException("Cliente requerido");
        Presupuesto presupuesto = await CrearPresupuesto(clienteId, original.ValidezDias, nuevosItems);

        await _db.SaveChangesAsync();
        return presupuesto;
    }

    private async Task<Presupuesto> ObtenerPresupuestoOriginal(int id)
    {
        return await _db.Presupuestos
                    .Include(p => p.Items)
                    .FirstOrDefaultAsync(p => p.Id == id)
                    ?? throw new InvalidOperationException("El presupuesto no existe.");
    }

    private static PresupuestoItem CrearPresupuestoItem(PresupuestoItem item, Articulo articulo)
    {
        return new PresupuestoItem
        {
            ArticuloId = item.ArticuloId,
            Cantidad = item.Cantidad,
            DescuentoPct = item.DescuentoPct,
            PrecioUnitario = articulo.PrecioUnitario,
            AlicuotaIva = articulo.AlicuotaIva,
        };
    }

    public async Task EliminarAsync(int id)
    {
        var presupuesto = await _db.Presupuestos.FindAsync(id);
        if (presupuesto is not null)
        {
            _db.Presupuestos.Remove(presupuesto);
            await _db.SaveChangesAsync();
        }
    }
}
