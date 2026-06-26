using Microsoft.AspNetCore.Mvc;
using MiniErp.Api.Dtos;
using MiniErp.Core.Services;

namespace MiniErp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReportesController : ControllerBase
{
    private readonly ReportesService _reportes;

    public ReportesController(ReportesService reportes) => _reportes = reportes;

    [HttpGet("top-articulos")]
    public async Task<ActionResult<List<TopArticuloDto>>> TopArticulos(
        [FromQuery] int top = 10,
        [FromQuery] DateTime? desde = null,
        [FromQuery] DateTime? hasta = null)
    {
        var resultados = await _reportes.TopArticulosAsync(top, desde, hasta);

        var dto = resultados.Select(r => new TopArticuloDto
        {
            ArticuloId = r.ArticuloId,
            Codigo = r.Codigo,
            Descripcion = r.Descripcion,
            CantidadTotal = r.CantidadTotal,
            MontoFacturado = r.MontoFacturado
        }).ToList();

        return Ok(dto);
    }
}
