import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "orden",
  resumen: {"etiqueta":"Total de la orden","dinero":true,"sql":"SELECT COALESCE(SUM(cantidad*precio),0) AS v FROM items_orden WHERE orden_id = ?"},
  campos: [{"etiqueta":"Cliente","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Placa","tipo":"texto"},{"etiqueta":"Modelo","tipo":"texto?"},{"etiqueta":"Diagnóstico","tipo":"texto?"}],
  insertar: [{"sql":"INSERT INTO clientes (nombre, telefono) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO vehiculos (cliente_id, placa, modelo) VALUES (?, ?, ?)","args":["prev",2,3]},{"sql":"INSERT INTO ordenes (vehiculo_id, fecha_ingreso, diagnostico) VALUES (?, ?, ?)","args":["prev","hoy",4]}],
  listar: "SELECT o.id, v.placa || ' · ' || c.nombre AS titulo, o.estado || ' · ' || o.fecha_ingreso AS detalle FROM ordenes o JOIN vehiculos v ON v.id = o.vehiculo_id JOIN clientes c ON c.id = v.cliente_id ORDER BY o.id DESC",
  secciones: [{"titulo":"Trabajos y repuestos","campos":[{"etiqueta":"Descripción","tipo":"texto"},{"etiqueta":"Cantidad","tipo":"positivo"},{"etiqueta":"Precio unitario (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO items_orden (orden_id, descripcion, cantidad, precio) VALUES (?, ?, ?, ?)","args":["id",0,1,2]},"listar":"SELECT id, descripcion AS titulo, cantidad || ' x Bs ' || precio AS detalle FROM items_orden WHERE orden_id = ? ORDER BY id"}],
};
