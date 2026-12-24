/** Piezas del Inicio: accesos rápidos y datos chicos del resumen. */
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { AccesoRapido, IconoMarca } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloDueno?: boolean };

/** Los mismos accesos en celular (deslizables) y en tablet (en fila). */
const ACCESOS: Acceso[] = [
  { icono: 'add-circle', titulo: 'Recibir', detalle: 'nueva orden', ruta: '/orden' },
  { icono: 'grid', titulo: 'Tablero', detalle: 'por estado', ruta: '/tablero' },
  { icono: 'car-sport', titulo: 'Vehículos', detalle: 'buscar placa', ruta: '/vehiculos' },
  { icono: 'calendar', titulo: 'Próximos', detalle: 'servicios', ruta: '/proximos' },
  { icono: 'time', titulo: 'Historial', detalle: 'trabajos', ruta: '/historial' },
  { icono: 'people', titulo: 'Clientes', detalle: 'y favoritos', ruta: '/clientes' },
  { icono: 'pricetags', titulo: 'Catálogo', detalle: 'repuestos', ruta: '/catalogo', soloDueno: true },
  { icono: 'stats-chart', titulo: 'Estadísticas', detalle: 'del mes', ruta: '/estadisticas', soloDueno: true },
];

export function AccesosInicio({ dueno, esTablet }: { dueno: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => dueno || !a.soloDueno);
  if (esTablet) {
    return (
      <View className="flex-row gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[118px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

export function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? pal.deuda : pal.acento} />
      <View className="shrink">
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export function Estadistica({ icono, valor, etiqueta, oscuro }: { icono: keyof typeof Ionicons.glyphMap; valor: string; etiqueta: string; oscuro?: boolean }) {
  return (
    <View className="flex-1 flex-row items-center gap-m" accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <IconoMarca icono={icono} tamano={44} variante={oscuro ? 'oscuro' : 'marca'} />
      <View className="shrink">
        <Text className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
      </View>
    </View>
  );
}
