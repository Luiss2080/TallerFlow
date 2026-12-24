/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = {
  clave: string;
  titulo: string;
  icono: 'car-sport' | 'checkmark-done' | 'logo-whatsapp' | 'cloud-download' | 'people' | 'wallet' | 'camera' | 'calendar';
  preguntas: Pregunta[];
};

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'recibir',
    titulo: 'Recibir un vehículo',
    icono: 'car-sport',
    preguntas: [
      { pregunta: '¿Cómo abro una orden?', respuesta: 'Toca «Recibir» en la barra de abajo, busca la placa y elige el vehículo (o créalo con su dueño ahí mismo), escribe la falla que cuenta el cliente y el kilometraje. El diagnóstico, los repuestos y la mano de obra los puedes cargar después.' },
      { pregunta: '¿Por qué no me deja registrar una placa?', respuesta: 'Porque ya existe. La placa se compara sin espacios ni mayúsculas: «4521 ktr» y «4521KTR» son la misma. Búscala en Vehículos y abre la orden desde su ficha.' },
      { pregunta: '¿Si cambio un precio del catálogo se cambian mis órdenes?', respuesta: 'No. Cada repuesto o mano de obra guarda su propia copia de la descripción y el precio. Cambiar el catálogo no altera órdenes ya guardadas.' },
    ],
  },
  {
    clave: 'fotos',
    titulo: 'Fotos del ingreso',
    icono: 'camera',
    preguntas: [
      { pregunta: '¿Para qué sirven las fotos?', respuesta: 'Para dejar constancia de golpes, rayones y del tablero al recibir el vehículo. Cada foto guarda la fecha y una nota, y salen en el PDF de la orden.' },
      { pregunta: '¿Qué pasa si no doy permiso a la cámara?', respuesta: 'La orden se guarda igual. Puedes elegir fotos de la galería o dar el permiso más tarde en los ajustes del teléfono.' },
    ],
  },
  {
    clave: 'aprobar',
    titulo: 'Presupuesto y estados',
    icono: 'checkmark-done',
    preguntas: [
      { pregunta: '¿Cómo aprueba el cliente el presupuesto?', respuesta: 'En el detalle de la orden toca «Enviar presupuesto»: se manda por WhatsApp con un enlace a su página, donde escribe su nombre, firma si quiere y toca «Aprobar». Si te dice que sí en persona, toca «Aprobó» y anota su nombre.' },
      { pregunta: '¿Por qué me pide aprobar de nuevo?', respuesta: 'Porque cambió el monto: agregaste o quitaste un repuesto o mano de obra después de la aprobación. Envía el presupuesto actualizado; hasta que lo apruebe no se puede marcar como listo.' },
      { pregunta: '¿Puedo pasar una orden directo a entregada?', respuesta: 'No. Los estados van en orden: recibido, en proceso, listo y entregado. Para empezar el trabajo hace falta el visto bueno del presupuesto. Si te equivocaste, puedes volver un paso atrás.' },
      { pregunta: '¿Puedo editar una orden entregada?', respuesta: 'No. Una orden entregada o cancelada queda de solo lectura para que el historial del vehículo no cambie. Sí puedes cobrar el saldo que falte.' },
    ],
  },
  {
    clave: 'aviso',
    titulo: 'Avisar al cliente',
    icono: 'logo-whatsapp',
    preguntas: [
      { pregunta: '¿Cómo aviso que el vehículo está listo?', respuesta: 'Al pasar la orden a «Listo» la app te ofrece avisar por WhatsApp con el mensaje armado. También puedes tocar «Avisar» en el detalle. Si el cliente no tiene celular, te dice qué falta.' },
      { pregunta: '¿Puedo cambiar los mensajes?', respuesta: 'Sí. En Cuenta, «Mensajes de WhatsApp», edita cada plantilla. Las palabras entre llaves, como {placa} o {total}, se reemplazan solas.' },
    ],
  },
  {
    clave: 'proximos',
    titulo: 'Próximo servicio',
    icono: 'calendar',
    preguntas: [
      { pregunta: '¿Cómo programo el próximo cambio de aceite?', respuesta: 'Al entregar la orden, o desde la ficha del vehículo, toca «Programar próximo servicio» y elige la fecha, el kilometraje o ambos. El teléfono te avisa ese día.' },
      { pregunta: '¿Qué pasa si lo reprogramo?', respuesta: 'El aviso anterior se cancela y queda solo el nuevo. Así no recibes dos recordatorios para el mismo vehículo.' },
    ],
  },
  {
    clave: 'cobros',
    titulo: 'Cobros',
    icono: 'wallet',
    preguntas: [
      { pregunta: '¿Puedo cobrar un adelanto?', respuesta: 'Sí. En el detalle toca «Cobrar» y registra el monto y el medio de pago. Cada cobro tiene su comprobante en PDF y el saldo se actualiza solo. No se puede cobrar más que el saldo.' },
      { pregunta: '¿Quién puede cobrar?', respuesta: 'Solo el dueño del taller. El mecánico puede recibir vehículos, diagnosticar, sacar fotos, cambiar el estado y avisar al cliente.' },
    ],
  },
  {
    clave: 'respaldo',
    titulo: 'Respaldo',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Mis datos están en internet?', respuesta: 'No. Todo se guarda en este teléfono. Haz un respaldo cada tanto desde Cuenta, «Respaldo», y guárdalo en tu correo o tu nube.' },
      { pregunta: '¿Las fotos van en el respaldo?', respuesta: 'Sí. El respaldo lleva clientes, vehículos, órdenes, fotos, cobros y el catálogo de repuestos.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Equipo y cuenta',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Cómo sumo a un mecánico?', respuesta: 'En Cuenta, «Equipo del taller», crea su usuario con el rol Mecánico. Entra en este mismo teléfono con su usuario y contraseña.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Si eres mecánico, pídele al dueño que te ponga una nueva desde «Equipo del taller». Si eres el dueño, solo se pueden recuperar los datos con un respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
