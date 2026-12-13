#!/usr/bin/env bash
# Crea los issues del plan de TallerFlow. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Ficha del vehículo" --body "Fase 2: Núcleo de la propuesta. Criterio: Buscando la placa veo cliente y vehículo. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Fotos de ingreso" --body "Fase 2: Núcleo de la propuesta. Criterio: Las fotos quedan unidas a la orden con fecha. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Presupuesto con aprobación" --body "Fase 2: Núcleo de la propuesta. Criterio: La aprobación queda registrada con fecha y monto. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Estado de la orden" --body "Fase 3: Diferenciador. Criterio: No se puede saltar de recibido a entregado. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Historial" --body "Fase 3: Diferenciador. Criterio: Veo las órdenes anteriores del vehículo. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Aviso de próximo servicio" --body "Fase 3: Diferenciador. Criterio: Recibo el aviso en la fecha programada. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
