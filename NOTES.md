# NOTES

> Completá este archivo a medida que avanzás. Es parte de la entrega.

## Bugs encontrados (backend)

<!-- Por cada bug: qué pasaba, por qué pasaba, cómo lo arreglaste. -->

1. Al intentar obtener el listado de presupuestos estaba filtrando por los que no estén en estado borrador, pero al crealo se inicializaba en ese estado.
Para resolverlo quite el filtro en la consulta de ef para obtener la totalidad de los presupuestos sin importar su estado.
2. No se estaba utilizando la alícuota de iva de cada artículo, sino una tasa fija del 21% para todo el presupuesto.
Para resolverlo movi el calculo del iva dentro de la iteracion de los articulos para aplicar la alicuota correspondiente en cada caso.
3. Al facturar descontaba del stock sin validar que hubiese.
Para resolverlo lo abstraje en un método para resolver el stock y agregué una validacion para contemplar que la cantidad a facturar no sea mayor al stock.
(Aproveche y realicé un refactor en el service de facturacion para mejorar la legibilidad y performance en loops)
4. Al facturar no validaba que el presupuesto no estuviese ya facturado.
Para resolverlo lo abstraje en un método y validé que el estado del presupuesto no sea facturado.
5. No estoy seguro si era un bug pero para corregir los test de FacturacionService tuve que hacer nulleable ClienteId en el modelo de Presupuesto
6. Para determinar el próximo numero del presupuesto se estaba utilizando el método count y a la totalidad de registros se le sumaba 1.
Para resolverlo utilicé el método max que asegura obtener el registro de mayor numeracion.
7. No se estaba validando que se estén agregando items al presupuesto.
Para resolverlo se agregó validacion para que sea mayor a cero.
8. No se estaba validando el porcentaje de descuento en el presupuesto.
Para resolverlo se agregó validacion para que esté entre 0 y 100.
(Además se refacorizó la obtención de articulos para que obtenga toda la metadata en un unico llamado)

## Decisiones del cliente React

<!--
Estructura del proyecto, librerías que usaste y por qué, y cómo resolvés los
totales en vivo (subtotal, IVA, total) para que coincidan con el backend.
-->

## Qué hice y qué dejé afuera

<!-- Qué completaste, qué priorizaste y por qué, qué quedó pendiente. -->

## Cómo usé IA

<!--
Para qué partes la usaste, qué le pediste, qué aceptaste y qué descartaste,
y dónde se equivocó o te llevó por mal camino.
-->

## Qué haría con más tiempo / qué falta para producción

