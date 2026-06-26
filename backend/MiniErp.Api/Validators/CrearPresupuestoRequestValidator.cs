using FluentValidation;
using MiniErp.Api.Dtos;

namespace MiniErp.Api.Validators;

public class CrearPresupuestoRequestValidator : AbstractValidator<CrearPresupuestoRequest>
{
    public CrearPresupuestoRequestValidator()
    {
        RuleFor(x => x.ClienteId).GreaterThan(0);
        RuleFor(x => x.ValidezDias).GreaterThan(0);
        RuleFor(x => x.Items).NotEmpty();
        RuleForEach(x => x.Items).SetValidator(new CrearPresupuestoItemDtoValidator());
    }
}
