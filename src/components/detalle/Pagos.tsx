import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Pago } from '../../db/ordenes';
import { MEDIOS, numeroRecibo, textoMedio } from '../../lib/orden';
import { fechaAmigable } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa, Separador } from '../ui';

type Props = { pagos: Pago[]; total: number; hoy: string; onPago: (p: Pago) => void };

/** Sección Pagos del detalle (HU-06): barra de lo cobrado y la lista de anticipos y pagos con su recibo. */
export function ListaPagos({ pagos, total, hoy, onPago }: Props) {
  const pal = usePaleta();
  const pagado = pagos.reduce((s, p) => s + p.monto, 0);
  const avance = total > 0 ? Math.min(1, pagado / total) : 0;
  return (
    <View className="gap-m">
      <View className="gap-xs" accessible accessibilityLabel={`Cobrado ${formatearMonto(pagado)} de ${formatearMonto(total)}`}>
        <View className="flex-row justify-between">
          <Text className="text-[13px] text-gris">Cobrado {formatearMonto(pagado)}</Text>
          <Text className="font-negrita text-[13px] text-tinta">{Math.round(avance * 100)} %</Text>
        </View>
        <View className="h-[10px] overflow-hidden rounded-pildora bg-fondo">
          <View className="h-full rounded-pildora bg-exito" style={{ width: `${avance * 100}%` }} />
        </View>
      </View>
      {pagos.map((p, i) => {
        const medio = MEDIOS.find((m) => m.valor === p.medio) ?? MEDIOS[3];
        return (
          <View key={p.id}>
            {i > 0 ? <Separador /> : null}
            <Pulsa onPress={() => onPago(p)} accessibilityLabel={`${numeroRecibo(p.numero)}, ${formatearMonto(p.monto)} en ${textoMedio(p.medio)}`} className="min-h-[60px] flex-row items-center gap-m py-s">
              <View className="h-11 w-11 items-center justify-center rounded-icono bg-exito-suave">
                <Ionicons name={medio.icono} size={20} color={pal.exito} />
              </View>
              <View className="flex-1">
                <Text className="font-extra text-[15px] text-tinta">{p.nota || (pagos.length > 1 && i === pagos.length - 1 ? 'Anticipo' : 'Pago')}</Text>
                <Text className="text-[12.5px] text-gris">
                  {numeroRecibo(p.numero)} · {medio.texto} · {fechaAmigable(p.fecha, hoy)}
                  {p.hora ? ` ${p.hora}` : ''}
                </Text>
              </View>
              <Text className="font-extra text-[15px] text-exito dark:text-exito-claro">{formatearMonto(p.monto)}</Text>
              <Ionicons name="ellipsis-vertical" size={16} color={pal.gris} />
            </Pulsa>
          </View>
        );
      })}
    </View>
  );
}
