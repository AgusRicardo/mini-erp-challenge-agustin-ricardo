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

Utilicé React + Vite porque era lo que venía sugerido en el README.

Para la UI usé Ant Design porque ya trae componentes armados (tablas, forms, botones) y me permitió enfocarme más en la lógica que en el diseño desde cero. 
Para las notificaciones usé react-hot-toast por simplicidad. 
Para el ruteo usé react-router-dom con dos pantallas principales: listado de presupuestos y creación de presupuesto.

La estructura del frontend la mantuve simple, cada página maneja su propio estado con useState/useEffect, ya que no había mucha complejidad como para meter Redux o algo global.

Para las llamadas a la API armé un client.ts usando fetch nativo, con un wrapper y un ApiError para manejar errores de forma consistente sin repetir código en cada request.
Las interfaces las dejé en types/index.ts para tener todo tipado en un solo lugar y no duplicar tipos.

Para los totales en vivo hice una función CalculadoraPresupuesto en el front que replica la lógica del backend (subtotal, IVA por línea y redondeo). La idea fue que lo que se ve en pantalla coincida con lo que calcula el backend.

## Qué hice y qué dejé afuera

<!-- Qué completaste, qué priorizaste y por qué, qué quedó pendiente. -->

Completé las tres partes del challenge

Parte A
Encontré y corregí varios bugs del backend y los fui documentando
También hice algunos refactors chicos para ordenar un poco servicios (como facturación y reportes) y agregué tests para validar los casos más importantes (stock, facturación y duplicación).

Parte B
Armé todo el cliente en React con Vite + TypeScript.
Incluye:
listado de presupuestos en tabla (Ant Design)
creación de presupuesto con selector de cliente y buscador de artículos
edición de items en la grilla (cantidad y descuento)
cálculo de totales en vivo (subtotal, IVA, total)
acciones de facturar, duplicar y eliminar

Parte C
Implementé:
duplicar presupuesto (endpoint + botón en el front)
reporte de top artículos con filtro por fechas
validaciones con FluentValidation en el backend

Quedó afuera 
autenticación / autorización con token
paginación en listados
edición de presupuestos ya creados
logging más avanzado (tipo Serilog)
mejoras de responsive/mobile

## Cómo usé IA

<!--
Para qué partes la usaste, qué le pediste, qué aceptaste y qué descartaste,
y dónde se equivocó o te llevó por mal camino.
-->

Usé IA (opencode y ChatGPT) durante todo el desarrollo
Principalmente trabajé con un solo agente en opencode usando un modelo gratuito, y ChatGPT lo usé en versión gratuita para consultas puntuales.

En general la usé como apoyo para acelerar tareas y no tanto como para decidir la arquitectura general del proyecto.

Para qué la usé:
generar componentes de React (layout, listado de presupuestos, creación, reporte)
armar tests tanto del backend como del frontend
refactorizar partes del backend (facturación, reportes)
ayudar a detectar bugs y posibles problemas en el código
configuración inicial de herramientas como Vite, Ant Design y FluentValidation
tareas repetitivas como estructura base del frontend

También usé un agente que analiza el repo completo para entender mejor algunas partes del proyecto

Acepté la mayoría del código generado, pero siempre con revisión manual y ajustes cuando era necesario.

Qué descarté o corregí:
algunas sugerencias de sobreingeniería (por ejemplo estado global innecesario o abstracciones de más)
detalles de librerías que no estaban bien actualizados
decisiones que complicaban el proyecto sin aportar valor real para el challenge

## Qué haría con más tiempo / qué falta para producción

Si tuviera más tiempo, le agregaría principalmente mejoras para producción

Autenticación y roles: login con roles (admin / vendedor) y protección de rutas en el frontend y backend
Paginación y ordenamiento en los listados
Logging y manejo de errores más robusto (por ejemplo con Serilog y middleware global)
Infraestructura: docker-compose para levantar backend, frontend y base de datos, y algún CI/CD básico
Optimización de acceso a datos: incorporar otro ORM como Dapper para consultas complejas, aprovechando vistas, sps o SQL optimizado donde aporte beneficios de rendimiento.
Documentación y mantenibilidad: algo tipo Storybook para componentes y documentación de la API