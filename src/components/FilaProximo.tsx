import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { useSesion } from '../auth';
import { cancelarProximo, marcarContactado, type ProximoServicio } from '../db/proximos';
import { fechaCorta } from '../lib/fechas';
import { estadoProximo, textoProximo, type EstadoProximo } from '../lib/proximos';
import { iconoTipoVehiculo } from '../ui/categorias';
import { cancelarAvisos } from '../ui/notificaciones';
import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';
import { Insignia, Pulsa, useDialogos } from './ui';
import { useWhatsApp } from './useWhatsApp';

const TONO: Record<EstadoProximo, { texto: string; tono: 'peligro' | 'aviso' | 'marca' | 'exito' }> = {
  vencido: { texto: 'Vencido', tono: 'peligro' },
  pronto: { texto: 'Esta semana', tono: 'aviso' },
  programado: { texto: 'Programado', tono: 'marca' },
  contactado: { texto: 'Contactado', tono: 'exito' },
};

/** HU-06: un próximo servicio con su estado; tocarlo abre las acciones (recordar, reprogramar, cancelar). */
export function FilaProximo({ p, hoy, alCambiar, sinVehiculo }: { p: ProximoServicio; hoy: string; alCambiar: () => Promise<void> | void; sinVehiculo?: boolean }) {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const whatsapp = useWhatsApp();
  const estado = estadoProximo(p, hoy);

  async function recordar() {
    const ok = await whatsapp.abrir({ nombre: p.cliente, telefono: p.telefono }, 'proximo', { placa: p.placa, vehiculo: p.modelo ?? 'vehículo', servicio: p.nota ?? 'mantenimiento', fecha: p.fecha ? fechaCorta(p.fecha) : textoProximo(p) }, { vehiculoId: p.vehiculo_id });
    if (ok) {
      await marcarContactado(db, p.id);
      await alCambiar();
    }
  }

  async function cancelar() {
    if (!(await confirmar({ titulo: '¿Cancelar este recordatorio?', mensaje: 'También se cancela el aviso del teléfono.', icono: 'calendar-clear-outline', textoAceptar: 'Cancelar recordatorio', textoCancelar: 'No', peligro: true }))) return;
    const aviso = await cancelarProximo(db, p.id);
    if (aviso) await cancelarAvisos([aviso]);
    toast({ texto: 'Recordatorio cancelado', icono: 'calendar-clear' });
    await alCambiar();
  }

  function menu() {
    opciones(`${p.placa} · ${p.nota ?? 'Próximo servicio'}`, [
      ...(puede('avisar') ? [{ icono: 'logo-whatsapp' as const, texto: 'Recordar por WhatsApp', onPress: () => void recordar() }] : []),
      { icono: 'calendar-outline', texto: 'Reprogramar', detalle: 'El aviso anterior se cancela', onPress: () => router.push(`/proximo?vehiculoId=${p.vehiculo_id}`) },
      { icono: 'car-sport-outline', texto: 'Ver ficha del vehículo', onPress: () => router.push(`/vehiculo/${p.vehiculo_id}`) },
      { icono: 'close-circle-outline', texto: 'Cancelar recordatorio', peligro: true, onPress: () => void cancelar() },
    ]);
  }

  const t = TONO[estado];
  return (
    <Pulsa onPress={menu} accessibilityLabel={`${p.placa}, ${p.nota ?? ''}, ${textoProximo(p)}, ${t.texto}`} className="min-h-[64px] flex-row items-center gap-m py-s">
      <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
        <Ionicons name={sinVehiculo ? 'calendar' : iconoTipoVehiculo(p.tipo)} size={21} color={pal.acento} />
      </View>
      <View className="flex-1 gap-[2px]">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {sinVehiculo ? (p.nota ?? 'Próximo servicio') : `${p.placa} · ${p.cliente}`}
        </Text>
        <Text className="text-[12.5px] text-gris" numberOfLines={1}>
          {sinVehiculo ? textoProximo(p) : `${p.nota ?? 'Servicio'} · ${textoProximo(p)}`}
        </Text>
      </View>
      <Insignia texto={t.texto} tono={t.tono} />
    </Pulsa>
  );
}
