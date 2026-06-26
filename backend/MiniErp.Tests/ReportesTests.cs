using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;
using MiniErp.Core.Models;
using MiniErp.Core.Services;
using Xunit;

namespace MiniErp.Tests;

public class ReportesTests
{
    private static (ReportesService rep, AppDbContext db) Armar()
    {
        var db = TestDbFactory.Create();
        var rep = new ReportesService(db);
        return (rep, db);
    }

    private async Task SeedFactura(AppDbContext db, string codigo, string descripcion,
        int cantidad, decimal precio, decimal descPct, decimal alicuotaIva, DateTime fecha)
    {
        var art = new Articulo
        {
            Codigo = codigo,
            Descripcion = descripcion,
            PrecioUnitario = precio,
            StockActual = 1000,
            AlicuotaIva = alicuotaIva
        };
        db.Articulos.Add(art);
        await db.SaveChangesAsync();

        var pres = new Presupuesto
        {
            Numero = await new NumeracionService(db).ProximoNumeroPresupuestoAsync(),
            Fecha = DateTime.UtcNow,
            ValidezDias = 30,
            Estado = EstadoPresupuesto.Aprobado,
            Items = new List<PresupuestoItem>
            {
                new PresupuestoItem
                {
                    ArticuloId = art.Id,
                    Cantidad = cantidad,
                    PrecioUnitario = precio,
                    DescuentoPct = descPct,
                    AlicuotaIva = alicuotaIva
                }
            }
        };
        db.Presupuestos.Add(pres);
        await db.SaveChangesAsync();

        db.Facturas.Add(new Factura
        {
            Numero = await new NumeracionService(db).ProximoNumeroFacturaAsync(),
            Fecha = fecha,
            PresupuestoId = pres.Id,
            Subtotal = 0,
            Iva = 0,
            Total = 0
        });
        await db.SaveChangesAsync();
    }

    [Fact]
    public async Task TopArticulos_SinFacturas_DevuelveVacio()
    {
        var (rep, _) = Armar();

        var result = await rep.TopArticulosAsync();

        Assert.Empty(result);
    }

    [Fact]
    public async Task TopArticulos_UnaFactura_DevuelveMontoCorrecto()
    {
        var (rep, db) = Armar();
        await SeedFactura(db, "A1", "Articulo 1", cantidad: 10, precio: 100m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15));

        var result = await rep.TopArticulosAsync();

        var item = Assert.Single(result);
        Assert.Equal("A1", item.Codigo);
        Assert.Equal(10, item.CantidadTotal);
        Assert.Equal(1000m, item.MontoFacturado);
    }

    [Fact]
    public async Task TopArticulos_VariasFacturasMismoArticulo_Acumula()
    {
        var (rep, db) = Armar();

        var art = new Articulo
        {
            Codigo = "A1", Descripcion = "Articulo 1",
            PrecioUnitario = 100m, StockActual = 1000, AlicuotaIva = 21m
        };
        db.Articulos.Add(art);
        await db.SaveChangesAsync();

        var numeracion = new NumeracionService(db);
        for (int i = 0; i < 2; i++)
        {
            var pres = new Presupuesto
            {
                Numero = await numeracion.ProximoNumeroPresupuestoAsync(),
                Fecha = DateTime.UtcNow, ValidezDias = 30,
                Estado = EstadoPresupuesto.Aprobado,
                Items = new List<PresupuestoItem>
                {
                    new PresupuestoItem
                    {
                        ArticuloId = art.Id, Cantidad = i == 0 ? 5 : 3,
                        PrecioUnitario = 100m, DescuentoPct = 0m, AlicuotaIva = 21m
                    }
                }
            };
            db.Presupuestos.Add(pres);
            await db.SaveChangesAsync();

            db.Facturas.Add(new Factura
            {
                Numero = await numeracion.ProximoNumeroFacturaAsync(),
                Fecha = new DateTime(2025, 1, 15).AddMonths(i),
                PresupuestoId = pres.Id, Subtotal = 0, Iva = 0, Total = 0
            });
            await db.SaveChangesAsync();
        }

        var result = await rep.TopArticulosAsync();

        var item = Assert.Single(result);
        Assert.Equal(8, item.CantidadTotal);
        Assert.Equal(800m, item.MontoFacturado);
    }

    [Fact]
    public async Task TopArticulos_FiltroFechas_ExcluyeFueraDeRango()
    {
        var (rep, db) = Armar();
        await SeedFactura(db, "A1", "Articulo 1", cantidad: 10, precio: 100m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15));
        await SeedFactura(db, "A2", "Articulo 2", cantidad: 5, precio: 50m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 6, 20));

        var result = await rep.TopArticulosAsync(top: 10,
            desde: new DateTime(2025, 1, 1), hasta: new DateTime(2025, 3, 31));

        var item = Assert.Single(result);
        Assert.Equal("A1", item.Codigo);
    }

    [Fact]
    public async Task TopArticulos_ConDescuento_CalculaMontoConDescuento()
    {
        var (rep, db) = Armar();
        await SeedFactura(db, "A1", "Articulo 1", cantidad: 10, precio: 100m,
            descPct: 10m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15));

        var result = await rep.TopArticulosAsync();

        var item = Assert.Single(result);
        Assert.Equal(10, item.CantidadTotal);
        Assert.Equal(900m, item.MontoFacturado); // 10 * 100 * (1 - 0.10)
    }

    [Fact]
    public async Task TopArticulos_Top2_SoloDevuelveLosMasFacturados()
    {
        var (rep, db) = Armar();
        await SeedFactura(db, "A1", "Articulo 1", cantidad: 10, precio: 100m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15)); // 1000
        await SeedFactura(db, "A2", "Articulo 2", cantidad: 5, precio: 300m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15)); // 1500
        await SeedFactura(db, "A3", "Articulo 3", cantidad: 2, precio: 50m,
            descPct: 0m, alicuotaIva: 21m, fecha: new DateTime(2025, 1, 15)); // 100

        var result = await rep.TopArticulosAsync(top: 2);

        Assert.Equal(2, result.Count);
        Assert.Equal("A2", result[0].Codigo); // 1500
        Assert.Equal("A1", result[1].Codigo); // 1000
    }
}
