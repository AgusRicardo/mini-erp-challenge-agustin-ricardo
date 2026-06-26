using Microsoft.EntityFrameworkCore;
using MiniErp.Core.Data;
using MiniErp.Core.Models;
using MiniErp.Core.Services;
using Xunit;

namespace MiniErp.Tests;

public class PresupuestoDuplicarTests
{
    private static (PresupuestoService svc, AppDbContext db) Armar()
    {
        var db = TestDbFactory.Create();
        var numeracion = new NumeracionService(db);
        var svc = new PresupuestoService(db, numeracion);
        return (svc, db);
    }

    private async Task<Presupuesto> SeedPresupuesto(AppDbContext db,
        int? clienteId = null, decimal precioArticulo = 100m,
        int cantidad = 5, decimal descPct = 0m)
    {
        if (clienteId is not null)
        {
            db.Clientes.Add(new Cliente
            {
                Id = clienteId.Value,
                RazonSocial = "Cliente Test",
                Cuit = "30-12345678-9",
                CondicionIva = CondicionIva.ResponsableInscripto
            });
        }

        var art = new Articulo
        {
            Codigo = "A1",
            Descripcion = "Articulo Test",
            PrecioUnitario = precioArticulo,
            StockActual = 100,
            AlicuotaIva = 21m
        };
        db.Articulos.Add(art);
        await db.SaveChangesAsync();

        var pres = new Presupuesto
        {
            Numero = 1,
            Fecha = DateTime.UtcNow,
            ClienteId = clienteId,
            ValidezDias = 30,
            Estado = EstadoPresupuesto.Aprobado,
            Items = new List<PresupuestoItem>
            {
                new PresupuestoItem
                {
                    ArticuloId = art.Id,
                    Cantidad = cantidad,
                    PrecioUnitario = precioArticulo,
                    DescuentoPct = descPct,
                    AlicuotaIva = 21m
                }
            }
        };
        db.Presupuestos.Add(pres);
        await db.SaveChangesAsync();

        return pres;
    }

    [Fact]
    public async Task Duplicar_PresupuestoExistente_CreaConNuevoNumero()
    {
        var (svc, db) = Armar();
        var original = await SeedPresupuesto(db, clienteId: 1);

        var duplicado = await svc.DuplicarAsync(original.Id);

        Assert.NotEqual(original.Id, duplicado.Id);
        Assert.NotEqual(original.Numero, duplicado.Numero);
        Assert.Equal(original.ClienteId, duplicado.ClienteId);
    }

    [Fact]
    public async Task Duplicar_PresupuestoExistente_CopiaItemsConPreciosActualizados()
    {
        var (svc, db) = Armar();
        var original = await SeedPresupuesto(db, clienteId: 1, precioArticulo: 100m, cantidad: 3);

        var art = await db.Articulos.FirstAsync();
        art.PrecioUnitario = 200m;
        await db.SaveChangesAsync();

        var duplicado = await svc.DuplicarAsync(original.Id);

        var itemOriginal = original.Items.Single();
        var itemDuplicado = duplicado.Items.Single();

        Assert.Equal(itemOriginal.ArticuloId, itemDuplicado.ArticuloId);
        Assert.Equal(itemOriginal.Cantidad, itemDuplicado.Cantidad);
        Assert.Equal(itemOriginal.DescuentoPct, itemDuplicado.DescuentoPct);
        Assert.Equal(200m, itemDuplicado.PrecioUnitario);
    }

    [Fact]
    public async Task Duplicar_PresupuestoSinCliente_LanzaError()
    {
        var (svc, db) = Armar();
        var original = await SeedPresupuesto(db, clienteId: null);

        await Assert.ThrowsAsync<InvalidOperationException>(() => svc.DuplicarAsync(original.Id));
    }

    [Fact]
    public async Task Duplicar_PresupuestoInexistente_LanzaError()
    {
        var (svc, _) = Armar();

        await Assert.ThrowsAsync<InvalidOperationException>(() => svc.DuplicarAsync(999));
    }

    [Fact]
    public async Task Duplicar_PresupuestoExistente_NoModificaOriginal()
    {
        var (svc, db) = Armar();
        var original = await SeedPresupuesto(db, clienteId: 1, cantidad: 2);

        var originalId = original.Id;
        var originalNumero = original.Numero;
        var originalItemsCount = original.Items.Count;

        await svc.DuplicarAsync(original.Id);

        var reloaded = await db.Presupuestos
            .Include(p => p.Items)
            .FirstAsync(p => p.Id == originalId);

        Assert.Equal(originalNumero, reloaded.Numero);
        Assert.Equal(originalItemsCount, reloaded.Items.Count);
    }
}
