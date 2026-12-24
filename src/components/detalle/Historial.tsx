import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { CambioEstado } from '../../db/ordenes';
import { fechaAmigable } from '../../lib/fechas';
import { PLANTILLAS_INICIALES } from '../../lib/mensajes';
import { textoEstado } from '../../lib/orden';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';

type Mensaje = { id: number; clave: string; fecha: string; usuario: string | null };
type Fila = { clave: string; icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; fecha: string };

/** HU-04: quién cambió el estado y cuándo, junto con los avisos enviados al cliente. */
export function HistorialOrden({ estados, mensajes, hoy }: { estados: CambioEstado[]; mensajes: Mensaje[]; hoy: string }) {
  const pal = usePaleta();
  const filas: Fila[] = [
    ...estados.map((e) => ({ clave: `e${e.id}`, icono: 'swap-horizontal' as const, titulo: textoEstado(e.estado), detalle: [e.usuario, e.nota].filter(Boolean).join(' · '), fecha: e.fecha })),
    ...mensajes.map((m) => ({
      clave: `m${m.id}`,
      icono: 'logo-whatsapp' as const,
      titulo: `Aviso: ${PLANTILLAS_INICIALES.find((p) => p.clave === m.clave)?.nombre ?? m.clave}`,
      detalle: m.usuario ?? '',
      fecha: m.fecha,
    })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));

  if (!filas.length) return <Text className="text-[13.5px] text-gris">Todavía no hay movimientos.</Text>;
  return (
    <View>
      {filas.map((f, i) => (
        <View key={f.clave} className="flex-row gap-m" accessible accessibilityLabel={`${f.titulo}, ${fechaAmigable(f.fecha.slice(0, 10), hoy)}`}>
          <View className="items-center">
            <View className="h-9 w-9 items-center justify-center rounded-pildora bg-marca-suave">
              <Ionicons name={f.icono} size={17} color={pal.acento} />
            </View>
            {i < filas.length - 1 ? <View className="w-[2px] flex-1 bg-linea" /> : null}
          </View>
          <View className="flex-1 pb-m">
            <Text className="font-extra text-[14.5px] text-tinta">{f.titulo}</Text>
            <Text className="text-[12.5px] text-gris">
              {fechaAmigable(f.fecha.slice(0, 10), hoy)}
              {f.fecha.length > 10 ? ` ${f.fecha.slice(11, 16)}` : ''}
              {f.detalle ? ` · ${f.detalle}` : ''}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}
