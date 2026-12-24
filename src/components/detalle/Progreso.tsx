import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { FLUJO, ESTADOS } from '../../lib/orden';
import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

/** Línea de avance de la orden: recibido, en proceso, listo y entregado (HU-04, como el seguimiento de CrucePass). */
export function Progreso({ estado }: { estado: string }) {
  const pal = usePaleta();
  const cancelada = estado === 'cancelada';
  const actual = cancelada ? 0 : Math.max(0, FLUJO.indexOf(estado as (typeof FLUJO)[number]));
  const pasos = FLUJO.map((v) => ESTADOS.find((e) => e.valor === v)!);
  return (
    <View className="flex-row items-start" accessible accessibilityLabel={cancelada ? 'Orden cancelada' : `Paso ${actual + 1} de 4: ${pasos[actual].texto}`}>
      {pasos.map((p, i) => {
        const hecho = !cancelada && i <= actual;
        return (
          <View key={p.valor} className="flex-1 items-center gap-xs">
            <View className="w-full flex-row items-center">
              <View className={`h-[3px] flex-1 ${i === 0 ? 'opacity-0' : hecho ? 'bg-marca' : 'bg-linea'}`} />
              <View className={`h-10 w-10 items-center justify-center rounded-pildora ${hecho ? 'bg-marca' : 'bg-fondo'}`}>
                <Ionicons name={p.icono as keyof typeof Ionicons.glyphMap} size={18} color={hecho ? colores.blanco : pal.gris} />
              </View>
              <View className={`h-[3px] flex-1 ${i === pasos.length - 1 ? 'opacity-0' : !cancelada && i < actual ? 'bg-marca' : 'bg-linea'}`} />
            </View>
            <Text className={`text-center text-[11.5px] ${i === actual && !cancelada ? 'font-extra text-acento' : 'text-gris'}`} numberOfLines={1}>
              {p.corto}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
