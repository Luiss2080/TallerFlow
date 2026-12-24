import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { avisosLeidos } from '../db/negocioDatos';
import { estadoPresupuestoDe, saldoOrden, SELECT_ORDEN, totalDe, type Orden } from '../db/ordenes';
import { listarProximos } from '../db/proximos';
import { generarAvisos, type Aviso } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = Aviso & { leido: boolean };

/** Avisos del taller con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { diasSinRespuesta, avisarSaldo, avisarVencer } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const [lista, proximos, leidos] = await Promise.all([
      db.getAllAsync<Orden & { avisado_listo: number }>(
        `SELECT *, (SELECT COUNT(*) FROM mensajes m WHERE m.orden_id = x.id AND m.clave = 'listo') AS avisado_listo FROM (${SELECT_ORDEN}) x WHERE estado IN ('recibido', 'proceso', 'listo', 'entregado')`,
      ),
      listarProximos(db, { activos: true }),
      avisosLeidos(db),
    ]);
    const datos = lista.map((o) => ({ ...o, presupuesto: estadoPresupuestoDe(o), total: totalDe(o), saldo: saldoOrden(o) }));
    const r = generarAvisos(datos, proximos, hoyISO(), { diasSinRespuesta, avisarSaldo, avisarProximos: avisarVencer }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(r);
    return r;
  }, [db, diasSinRespuesta, avisarSaldo, avisarVencer]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
