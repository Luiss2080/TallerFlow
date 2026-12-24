import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { importePartida, type Partida } from '../../lib/orden';
import { formatearMonto, montoParaCampo } from '../../lib/format';
import { TIPOS_PARTIDA } from '../../ui/categorias';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Pulsa, Separador } from '../ui';

type Props = {
  partidas: Partida[];
  /** Sin estos, la lista es solo de lectura (orden entregada o cancelada, RP-05). */
  onEditar?: (indice: number) => void;
  onQuitar?: (indice: number) => void;
};

/** Partidas agrupadas en Repuestos y Mano de obra, con su importe; tocar una la edita. */
export function ListaPartidas({ partidas, onEditar, onQuitar }: Props) {
  const pal = usePaleta();
  return (
    <View className="gap-m">
      {TIPOS_PARTIDA.map((tipo) => {
        const filas = partidas.map((p, i) => ({ p, i })).filter(({ p }) => p.tipo === tipo.valor);
        if (!filas.length) return null;
        return (
          <View key={tipo.valor} className="gap-xs">
            <View className="flex-row items-center gap-s">
              <Ionicons name={tipo.icono} size={16} color={pal.acento} />
              <Text className="font-extra text-[13.5px] uppercase tracking-[0.5px] text-acento">{tipo.plural}</Text>
            </View>
            {filas.map(({ p, i }, k) => (
              <View key={i}>
                {k > 0 ? <Separador /> : null}
                <View className="min-h-[56px] flex-row items-center gap-s">
                  <Pulsa
                    onPress={onEditar ? () => onEditar(i) : undefined}
                    disabled={!onEditar}
                    accessibilityLabel={`${p.descripcion}, ${montoParaCampo(p.cantidad)} ${p.unidad ?? ''} por ${formatearMonto(p.precio)}${onEditar ? ', tocar para editar' : ''}`}
                    className="flex-1 flex-row items-center gap-m py-s"
                  >
                    <View className="flex-1">
                      <Text className="font-negrita text-[14.5px] text-tinta" numberOfLines={2}>
                        {p.descripcion}
                      </Text>
                      <Text className="text-[12.5px] text-gris">
                        {montoParaCampo(p.cantidad)}{p.unidad && p.unidad !== 'unidad' ? ` ${p.unidad}` : ''} × {formatearMonto(p.precio)}
                        {p.catalogo_id ? ' · del catálogo' : ''}
                      </Text>
                    </View>
                    <Text className="font-extra text-[14.5px] text-tinta">{formatearMonto(importePartida(p))}</Text>
                  </Pulsa>
                  {onQuitar ? (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Quitar ${p.descripcion}`} onPress={() => onQuitar(i)} hitSlop={6} className="h-10 w-10 items-center justify-center rounded-pildora bg-peligro-suave">
                      <Ionicons name="trash-outline" size={17} color={pal.peligro} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}
