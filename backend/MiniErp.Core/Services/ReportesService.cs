using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;

namespace MiniErp.Core.Services;

public record TopArticuloResult(
    int ArticuloId,
    string Codigo,
    string Descripcion,
    int CantidadTotal,
    decimal MontoFacturado
);

public class ReportesService
{
    private readonly AppDbContext _db;

    public ReportesService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<TopArticuloResult>> TopArticulosAsync(
        int top = 10,
        DateTime? desde = null,
        DateTime? hasta = null)
    {
        var desdeDate = desde ?? DateTime.MinValue;
        var hastaDate = hasta ?? DateTime.MaxValue;

        var query = from f in _db.Facturas
                    where f.Fecha >= desdeDate && f.Fecha <= hastaDate
                    join pi in _db.PresupuestoItems on f.PresupuestoId equals pi.PresupuestoId
                    join a in _db.Articulos on pi.ArticuloId equals a.Id
                    select new
                    {
                        a.Id,
                        a.Codigo,
                        a.Descripcion,
                        pi.Cantidad,
                        pi.PrecioUnitario,
                        pi.DescuentoPct
                    };

        var grouped = await query.ToListAsync();

        var resultados = grouped
            .GroupBy(x => new { x.Id, x.Codigo, x.Descripcion })
            .Select(g => new TopArticuloResult(
                g.Key.Id,
                g.Key.Codigo,
                g.Key.Descripcion,
                g.Sum(x => x.Cantidad),
                g.Sum(x => x.Cantidad * x.PrecioUnitario * (1 - x.DescuentoPct / 100m))
            ))
            .OrderByDescending(x => x.MontoFacturado)
            .Take(top)
            .ToList();

        return resultados;
    }
}
