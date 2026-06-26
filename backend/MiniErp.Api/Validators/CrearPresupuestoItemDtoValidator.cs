using FluentValidation;
using MiniErp.Api.Dtos;

namespace MiniErp.Api.Validators;

public class CrearPresupuestoItemDtoValidator : AbstractValidator<CrearPresupuestoItemDto>
{
    public CrearPresupuestoItemDtoValidator()
    {
        RuleFor(x => x.ArticuloId).GreaterThan(0);
        RuleFor(x => x.Cantidad).GreaterThan(0);
        RuleFor(x => x.DescuentoPct).InclusiveBetween(0, 100);
    }
}
