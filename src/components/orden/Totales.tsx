import { View } from 'react-native';

import type { Totales as DatosTotales } from '../../lib/orden';
import { formatearMonto } from '../../lib/format';
import { Text } from '../Texto';
import { ContadorMonto } from '../ui';

/** Resumen de la orden: repuestos, mano de obra, descuento y total (calculados, RB-05). */
export function Totales({ t, descuento, animar }: { t: DatosTotales; descuento: number; animar?: boolean }) {
  const linea = (etiqueta: string, valor: string) => (
    <View className="flex-row justify-between py-[3px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text className="text-[14px] text-gris">{etiqueta}</Text>
      <Text className="font-negrita text-[14px] text-tinta">{valor}</Text>
    </View>
  );
  return (
    <View className="gap-xs">
      {linea('Repuestos', formatearMonto(t.repuestos))}
      {linea('Mano de obra', formatearMonto(t.manoObra))}
      {t.descuento > 0 ? linea(`Descuento (${String(descuento).replace('.', ',')} %)`, `-${formatearMonto(t.descuento)}`) : null}
      <View className="mt-xs flex-row items-center justify-between rounded-pildora bg-marca-suave px-l py-m">
        <Text className="font-extra text-[16px] text-tinta">Total</Text>
        {animar ? <ContadorMonto valor={t.total} className="font-extra text-[20px] text-acento" /> : <Text className="font-extra text-[20px] text-acento">{formatearMonto(t.total)}</Text>}
      </View>
    </View>
  );
}
