import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Image, View } from 'react-native';

import type { ItemCatalogo } from '../../db/catalogo';
import { formatearMonto } from '../../lib/format';
import { CATEGORIAS, TIPOS_PARTIDA } from '../../ui/categorias';
import { imagenCategoria } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Buscador, Chips, HojaApp, Pulsa, Separador, type OpcionChip } from '../ui';

/** Minúsculas y sin tildes, para buscar. */
export const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

type Props = { visible: boolean; items: ItemCatalogo[]; elegidos: Map<number, number>; onElegir: (item: ItemCatalogo) => void; onCerrar: () => void };

/** Hoja del catálogo dentro de la orden: buscador, rubros y tipo; tocar suma una partida (HU-01). */
export function SelectorCatalogo({ visible, items, elegidos, onElegir, onCerrar }: Props) {
  const pal = usePaleta();
  const [buscar, setBuscar] = useState('');
  const [rubro, setRubro] = useState('todos');
  const [tipo, setTipo] = useState('todos');

  const filtrados = useMemo(() => {
    const q = normalizar(buscar.trim());
    return items.filter((i) => (rubro === 'todos' || i.categoria === rubro) && (tipo === 'todos' || i.tipo === tipo) && (!q || normalizar(i.nombre).includes(q)));
  }, [items, rubro, tipo, buscar]);

  const rubros: OpcionChip<string>[] = [{ valor: 'todos', texto: 'Todos' }, ...CATEGORIAS.filter((c) => items.some((i) => i.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto }))];

  return (
    <HojaApp visible={visible} titulo="Elegir del catálogo" subtitulo="Se copian descripción y precio; puedes ajustarlos después" onCerrar={onCerrar}>
      <View className="gap-m pt-m">
        <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar en el catálogo" />
        <Chips<string> etiqueta="Tipo" valor={tipo} onCambiar={setTipo} opciones={[{ valor: 'todos', texto: 'Todo' }, ...TIPOS_PARTIDA.map((t) => ({ valor: t.valor as string, texto: t.plural, icono: t.icono }))]} />
        <Chips<string> etiqueta="Rubro" deslizable valor={rubro} onCambiar={setRubro} opciones={rubros} />
        {items.length === 0 ? <Text className="text-[13.5px] text-gris">Tu catálogo está vacío. Escribe la partida a mano o carga el catálogo sugerido desde «Catálogo».</Text> : null}
        {items.length > 0 && filtrados.length === 0 ? <Text className="text-[13.5px] text-gris">No hay ítems con ese nombre.</Text> : null}
        <View>
          {filtrados.map((i, k) => {
            const veces = elegidos.get(i.id);
            return (
              <View key={i.id}>
                {k > 0 ? <Separador /> : null}
                <Pulsa onPress={() => onElegir(i)} accessibilityLabel={`Agregar ${i.nombre}, ${formatearMonto(i.precio)} por ${i.unidad ?? 'unidad'}`} className="min-h-[60px] flex-row items-center gap-m py-s">
                  <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-icono bg-marca-suave">
                    <Image source={imagenCategoria(i.categoria)} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
                  </View>
                  <View className="flex-1">
                    <Text className="font-negrita text-[14.5px] text-tinta" numberOfLines={2}>
                      {i.nombre}
                    </Text>
                    <Text className="text-[12.5px] text-gris">
                      {i.tipo === 'mano_obra' ? 'Mano de obra' : 'Material'} · {formatearMonto(i.precio)} por {i.unidad ?? 'unidad'}
                    </Text>
                  </View>
                  {veces ? (
                    <View className="h-[24px] min-w-[24px] items-center justify-center rounded-pildora bg-marca-secundario px-[6px]">
                      <Text className="font-extra text-[12px] text-white">{veces}</Text>
                    </View>
                  ) : (
                    <Ionicons name="add-circle" size={26} color={pal.acento} />
                  )}
                </Pulsa>
              </View>
            );
          })}
        </View>
      </View>
    </HojaApp>
  );
}
