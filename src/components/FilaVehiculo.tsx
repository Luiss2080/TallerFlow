import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, View } from 'react-native';

import type { Vehiculo } from '../db/vehiculos';
import { diasEntre, fechaCorta, hace } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { imagenTipo } from '../ui/imagenes';
import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';
import { Pulsa } from './ui';

/** Un vehículo en la lista: placa, modelo y dueño, órdenes, si está en el taller, saldo y próximo servicio. */
export function FilaVehiculo({ v, hoy, onMenu }: { v: Vehiculo; hoy: string; onMenu?: () => void }) {
  const pal = usePaleta();
  const detalle = [v.modelo, v.cliente].filter(Boolean).join(' · ');
  const pie = v.ordenes ? `${v.ordenes} ${v.ordenes === 1 ? 'orden' : 'órdenes'}${v.ultima ? ` · última ${hace(diasEntre(v.ultima, hoy))}` : ''}` : 'Sin órdenes';
  return (
    <Pulsa
      onPress={() => router.push(`/vehiculo/${v.id}`)}
      onLongPress={onMenu}
      accessibilityHint={onMenu ? 'Mantén presionado para ver más opciones' : undefined}
      accessibilityLabel={`${v.placa}, ${detalle}${v.abiertas ? ', en el taller' : ''}`}
      className="min-h-[68px] flex-row items-center gap-m py-s"
    >
      <Image source={imagenTipo(v.tipo)} style={{ width: 48, height: 48 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <View className="flex-1 gap-[2px]">
        <View className="flex-row items-center gap-s">
          <Text className="shrink font-extra text-[15.5px] tracking-[0.5px] text-tinta" numberOfLines={1}>
            {v.placa}
          </Text>
          {v.favorito ? <Ionicons name="star" size={15} color={pal.aviso} accessibilityLabel="Favorito" /> : null}
          {v.abiertas ? (
            <View className="rounded-pildora bg-marca-suave px-s py-[1px]">
              <Text className="font-negrita text-[11px] text-acento">En taller</Text>
            </View>
          ) : null}
        </View>
        <Text className="text-[13px] text-tinta" numberOfLines={1}>
          {detalle}
        </Text>
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {pie}
          {v.proximo ? ` · próximo ${fechaCorta(v.proximo)}` : ''}
        </Text>
      </View>
      {v.porCobrar > 0.004 ? (
        <View className="items-end">
          <Text className="font-extra text-[14.5px] text-deuda dark:text-deuda-claro">{formatearMonto(v.porCobrar)}</Text>
          <Text className="text-[11.5px] text-gris">por cobrar</Text>
        </View>
      ) : null}
    </Pulsa>
  );
}
