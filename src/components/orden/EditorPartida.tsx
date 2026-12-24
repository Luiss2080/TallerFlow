import { useState } from 'react';
import { View } from 'react-native';

import { importePartida, validarPartida, type Partida } from '../../lib/orden';
import { formatearMonto, leerMonto, montoParaCampo } from '../../lib/format';
import { TIPOS_PARTIDA, UNIDADES, type TipoPartida } from '../../ui/categorias';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp } from '../ui';

type Props = {
  /** Partida a editar; null para una nueva. */
  inicial: Partida | null;
  visible: boolean;
  onGuardar: (p: Partida) => void;
  onCerrar: () => void;
};

type Errores = Partial<Record<'descripcion' | 'cantidad' | 'precio', string>>;

/** Hoja para escribir o ajustar una partida. Si vino del catálogo, el cambio no toca el catálogo (RP-01). */
export function EditorPartida({ inicial, visible, onGuardar, onCerrar }: Props) {
  const [tipo, setTipo] = useState<TipoPartida>((inicial?.tipo as TipoPartida) ?? 'repuesto');
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '');
  const [cantidad, setCantidad] = useState(inicial ? montoParaCampo(inicial.cantidad) : '1');
  const [unidad, setUnidad] = useState(inicial?.unidad ?? 'unidad');
  const [precio, setPrecio] = useState(inicial ? montoParaCampo(inicial.precio) : '');
  const [errores, setErrores] = useState<Errores>({});

  function guardar() {
    const r = validarPartida({ tipo, descripcion, cantidad, precio, unidad });
    if ('error' in r) return setErrores({ [r.campo]: r.error });
    onGuardar({ ...r.partida, catalogo_id: inicial?.catalogo_id ?? null });
  }

  const vistaPrevia = importePartida({ cantidad: leerMonto(cantidad) || 0, precio: leerMonto(precio) || 0 });

  return (
    <HojaApp visible={visible} titulo={inicial ? 'Editar partida' : 'Nueva partida'} subtitulo={inicial?.catalogo_id ? 'Copiado del catálogo: cambiarlo aquí no toca el catálogo' : 'Repuesto o mano de obra'} onCerrar={onCerrar}>
      <View className="gap-m pt-m">
        <Chips<TipoPartida> etiqueta="Tipo de partida" valor={tipo} onCambiar={setTipo} opciones={TIPOS_PARTIDA.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
        <Campo etiqueta="Descripción" icono="create-outline" placeholder="Ej.: Pastillas de freno delanteras" value={descripcion} onChangeText={setDescripcion} error={errores.descripcion} maxLength={120} />
        <View className="flex-row gap-s">
          <View className="flex-1">
            <Campo etiqueta="Cantidad" icono="layers-outline" placeholder="1" keyboardType="decimal-pad" value={cantidad} onChangeText={setCantidad} error={errores.cantidad} />
          </View>
          <View className="flex-1">
            <Campo etiqueta="Precio unitario" icono="pricetag-outline" placeholder="Ej.: 120" keyboardType="decimal-pad" sufijo="Bs" value={precio} onChangeText={setPrecio} error={errores.precio} />
          </View>
        </View>
        <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Unidad</Text>
        <Chips<string> etiqueta="Unidad" deslizable valor={unidad} onCambiar={setUnidad} opciones={UNIDADES.map((u) => ({ valor: u, texto: u }))} />
        <Text className="text-center text-[14px] text-gris">
          Importe: <Text className="font-extra text-tinta">{formatearMonto(vistaPrevia)}</Text>
        </Text>
        <BotonDegradado texto={inicial ? 'Guardar cambios' : 'Agregar partida'} icono="checkmark" onPress={guardar} />
      </View>
    </HojaApp>
  );
}
