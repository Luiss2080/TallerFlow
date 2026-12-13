# TallerFlow: propuesta comercial

**Propuesta de valor:** Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

**Cliente objetivo:** Talleres de autos y motos.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Ficha del vehículo
- [ ] Buscando la placa veo cliente y vehículo.

### P-02 Fotos de ingreso
- [ ] Las fotos quedan unidas a la orden con fecha.

### P-03 Presupuesto con aprobación
- [ ] La aprobación queda registrada con fecha y monto.
- Requiere servidor.

### P-04 Estado de la orden
- [ ] No se puede saltar de recibido a entregado.

### P-05 Historial
- [ ] Veo las órdenes anteriores del vehículo.

### P-06 Aviso de próximo servicio
- [ ] Recibo el aviso en la fecha programada.

## Servidor
Necesitan un servidor, todavía por definir: Presupuesto con aprobación. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que talleres de autos y motos tengan este problema y paguen por resolverlo.
