# Estado del código

## Ya funciona
- Listado y alta de orden: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con trabajos y repuestos y "total de la orden": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Formularios y consultas de esta app: `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Ficha del vehículo
- [ ] Fotos de ingreso
- [ ] Presupuesto con aprobación
- [ ] Estado de la orden
- [ ] Historial
- [ ] Aviso de próximo servicio

## Cómo empezar
```bash
npm install
npx expo start
```
