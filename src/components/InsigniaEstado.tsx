import type { Ionicons } from '@expo/vector-icons';

import { ESTADOS, TEXTO_PRESUPUESTO, type Estado, type EstadoPresupuesto } from '../lib/orden';
import { Insignia } from './ui';

type Tono = 'marca' | 'exito' | 'peligro' | 'neutro' | 'deuda' | 'aviso' | 'oscuro';

const TONO: Record<Estado, Tono> = { recibido: 'aviso', proceso: 'oscuro', listo: 'marca', entregado: 'exito', cancelada: 'neutro' };

/** Estado de la orden en píldora (Recibido, En proceso, Listo, Entregado, Cancelada). */
export function InsigniaEstado({ estado, corto }: { estado: Estado; corto?: boolean }) {
  const e = ESTADOS.find((x) => x.valor === estado) ?? ESTADOS[0];
  return <Insignia texto={corto ? e.corto : e.texto} tono={TONO[estado]} icono={e.icono as keyof typeof Ionicons.glyphMap} />;
}

const TONO_P: Record<EstadoPresupuesto, Tono> = { sin_partidas: 'neutro', sin_enviar: 'aviso', enviado: 'aviso', aprobado: 'exito', rechazado: 'peligro', desactualizado: 'deuda' };
const ICONO_P: Record<EstadoPresupuesto, keyof typeof Ionicons.glyphMap> = {
  sin_partidas: 'document-outline',
  sin_enviar: 'paper-plane-outline',
  enviado: 'time-outline',
  aprobado: 'checkmark-circle',
  rechazado: 'close-circle',
  desactualizado: 'alert-circle',
};
const CORTO_P: Record<EstadoPresupuesto, string> = { sin_partidas: 'Sin presupuesto', sin_enviar: 'Por enviar', enviado: 'Por aprobar', aprobado: 'Aprobado', rechazado: 'No aprobado', desactualizado: 'Aprobar de nuevo' };

/** Estado del presupuesto (HU-03): por enviar, por aprobar, aprobado o aprobar de nuevo (RP-03). */
export function InsigniaPresupuesto({ estado, largo }: { estado: EstadoPresupuesto; largo?: boolean }) {
  return <Insignia texto={largo ? TEXTO_PRESUPUESTO[estado] : CORTO_P[estado]} tono={TONO_P[estado]} icono={ICONO_P[estado]} />;
}
