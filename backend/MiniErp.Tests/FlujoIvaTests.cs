using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;
using MiniErp.Core.Models;
using MiniErp.Core.Services;
using Xunit;

namespace MiniErp.Tests;

/// <summary>
/// Verifica el flujo 2 del README: IVA con alícuotas mezcladas usando ART-001 y ART-004
/// del seed, sin descuento. Debe dar: subtotal 39.500, IVA 7.822,50, total 47.322,50.
/// </summary>
public class FlujoIvaTests
{
    [Fact]
    public async Task Flujo2_IvaAlicuotasMezcladas_TotalesCorrectos()
    {
        var db = TestDbFactory.Create();
        var numeracion = new NumeracionService(db);
        var service = new PresupuestoService(db, numeracion);

        var art001 = new Articulo
        {
            Codigo = "ART-001",
            Descripcion = "Teclado mecanico",
            PrecioUnitario = 35000m,
            StockActual = 50,
            AlicuotaIva = 21m
        };
        var art004 = new Articulo
        {
            Codigo = "ART-004",
            Descripcion = "Resma de papel A4",
            PrecioUnitario = 4500m,
            StockActual = 200,
            AlicuotaIva = 10.5m
        };
        db.Articulos.AddRange(art001, art004);
        db.Clientes.Add(new Cliente
        {
            RazonSocial = "Test",
            Cuit = "30-00000000-0",
            CondicionIva = CondicionIva.ResponsableInscripto
        });
        await db.SaveChangesAsync();

        var creado = await service.CrearAsync(
            clienteId: 1,
            validezDias: 30,
            items: new List<PresupuestoItem>
            {
                new PresupuestoItem { ArticuloId = art001.Id, Cantidad = 1, DescuentoPct = 0m },
                new PresupuestoItem { ArticuloId = art004.Id, Cantidad = 1, DescuentoPct = 0m },
            });

        var obtenido = await service.ObtenerAsync(creado.Id);
        Assert.NotNull(obtenido);

        var totales = service.CalcularTotales(obtenido);

        Assert.Equal(39500m, totales.Subtotal);
        Assert.Equal(7822.50m, totales.Iva);
        Assert.Equal(47322.50m, totales.Total);
    }
}
