import { View } from 'react-native';

import { estadoPresupuestoDe, totalDe, type Orden } from '../../db/ordenes';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { VerFirma } from '../Firma';
import { InsigniaPresupuesto } from '../InsigniaEstado';
import { Text } from '../Texto';
import { BotonDegradado } from '../ui';

type Props = { o: Orden; editable: boolean; onEnviar: () => void; onAprobo: () => void; onRechazo: () => void };

/** HU-03: estado del presupuesto, quién lo aprobó y por cuánto; si cambió el monto pide aprobar de nuevo (RP-03). */
export function TarjetaPresupuesto({ o, editable, onEnviar, onAprobo, onRechazo }: Props) {
  const estado = estadoPresupuestoDe(o);
  const total = totalDe(o);
  return (
    <View className="gap-m">
      <View className="flex-row flex-wrap items-center gap-s">
        <InsigniaPresupuesto estado={estado} largo />
      </View>
      {estado === 'aprobado' && o.p_aprobado ? (
        <Text className="text-[13.5px] text-tinta">
          Aprobado por <Text className="font-extra text-tinta">{o.p_aprobado_por}</Text> el {fechaCorta(o.p_aprobado.slice(0, 10))} por {formatearMonto(o.p_monto ?? total)}.
        </Text>
      ) : null}
      {estado === 'desactualizado' ? (
        <Text className="text-[13.5px] text-deuda dark:text-deuda-claro">
          Se aprobó {formatearMonto(o.p_monto ?? 0)} y ahora el total es {formatearMonto(total)}. Envía el presupuesto actualizado para seguir.
        </Text>
      ) : null}
      {estado === 'enviado' && o.p_enviado ? <Text className="text-[13px] text-gris">Enviado el {fechaCorta(o.p_enviado.slice(0, 10))}. Esperando la respuesta del cliente.</Text> : null}
      {estado === 'sin_partidas' ? <Text className="text-[13px] text-gris">Carga los repuestos y la mano de obra para armar el presupuesto.</Text> : null}
      {estado === 'aprobado' && o.p_firma ? <VerFirma firma={o.p_firma} /> : null}
      {editable && estado !== 'aprobado' && estado !== 'sin_partidas' ? (
        <>
          <BotonDegradado texto={estado === 'desactualizado' ? 'Enviar presupuesto actualizado' : 'Enviar presupuesto'} icono="paper-plane" onPress={onEnviar} />
          <View className="flex-row gap-s">
            <BotonDegradado texto="Aprobó" icono="checkmark-done" variante="contorno" className="flex-1" onPress={onAprobo} />
            <BotonDegradado texto="No aprobó" icono="close-circle-outline" variante="contorno" className="flex-1" onPress={onRechazo} />
          </View>
        </>
      ) : null}
    </View>
  );
}
