import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { estadoPresupuestoDe, saldoOrden, totalDe, type Orden } from '../db/ordenes';
import { diasEntre, fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { numeroOrden } from '../lib/orden';
import { iconoTipoVehiculo } from '../ui/categorias';
import { usePaleta } from '../ui/paleta';
import { InsigniaEstado, InsigniaPresupuesto } from './InsigniaEstado';
import { Text } from './Texto';
import { Pulsa } from './ui';

type Props = { o: Orden; hoy: string; onPress: () => void; onLongPress?: () => void; oculto?: boolean; sinVehiculo?: boolean; compacta?: boolean };

/** Fila de una orden: placa, cliente, motivo, número y fecha, total, estado y presupuesto. */
export function FilaOrden({ o, hoy, onPress, onLongPress, oculto, sinVehiculo, compacta }: Props) {
  const pal = usePaleta();
  const total = totalDe(o);
  const saldo = saldoOrden(o);
  const abierta = ['recibido', 'proceso', 'listo'].includes(o.estado);
  const presupuesto = estadoPresupuestoDe(o);
  const atrasada = abierta && o.estado !== 'listo' && !!o.prometido_para && diasEntre(o.prometido_para, hoy) > 0;
  const monto = (n: number) => (oculto ? 'Bs •••' : formatearMonto(n));
  return (
    <Pulsa
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityLabel={`${numeroOrden(o.numero)}, ${o.placa}, ${o.cliente}, ${o.falla}, ${formatearMonto(total)}`}
      accessibilityHint={onLongPress ? 'Mantén presionado para ver más opciones' : undefined}
      className="min-h-[72px] flex-row items-center gap-m py-s"
    >
      <View className="h-12 w-12 items-center justify-center rounded-icono bg-marca-suave">
        <Ionicons name={iconoTipoVehiculo(o.tipo_vehiculo)} size={22} color={pal.acento} />
      </View>
      <View className="flex-1 gap-[2px]">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {sinVehiculo ? o.falla : `${o.placa} · ${o.cliente}`}
        </Text>
        {sinVehiculo || compacta ? null : (
          <Text className="text-[13px] text-tinta" numberOfLines={1}>
            {o.falla}
          </Text>
        )}
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {numeroOrden(o.numero)} · {fechaAmigable(o.fecha_ingreso, hoy)}
          {o.fotos ? ` · ${o.fotos} ${o.fotos === 1 ? 'foto' : 'fotos'}` : ''}
        </Text>
        <View className="mt-[2px] flex-row flex-wrap items-center gap-xs">
          <InsigniaEstado estado={o.estado} corto />
          {abierta && presupuesto !== 'aprobado' ? <InsigniaPresupuesto estado={presupuesto} /> : null}
          {atrasada ? (
            <View className="flex-row items-center gap-[3px]">
              <Ionicons name="alarm" size={13} color={pal.peligro} />
              <Text className="font-negrita text-[11.5px] text-peligro dark:text-peligro-claro">Atrasada</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View className="items-end gap-[2px]">
        <Text className="font-extra text-[15px] text-tinta">{monto(total)}</Text>
        {o.estado !== 'cancelada' && saldo > 0 && o.pagado > 0 ? <Text className="font-negrita text-[11.5px] text-deuda dark:text-deuda-claro">Saldo {monto(saldo)}</Text> : null}
        {o.estado === 'entregado' && saldo > 0 && o.pagado === 0 ? <Text className="font-negrita text-[11.5px] text-deuda dark:text-deuda-claro">Sin cobrar</Text> : null}
      </View>
    </Pulsa>
  );
}
