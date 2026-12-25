import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaOrden } from '../src/components/FilaOrden';
import { Text } from '../src/components/Texto';
import { useWhatsApp } from '../src/components/useWhatsApp';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas } from '../src/components/ui';
import { totalDe, type Orden } from '../src/db/ordenes';
import { buscarOrdenes, contarOrdenes, contarPorFiltro, FILTROS, PAGINA, type FiltroEstado, type OrdenLista } from '../src/db/listados';
import { compartirTexto } from '../src/lib/archivos';
import { csvOrdenes } from '../src/lib/documentos';
import { tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { numeroOrden } from '../src/lib/orden';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

const esFiltro = (v: unknown): v is FiltroEstado => FILTROS.some((f) => f.valor === v);

/** Órdenes: chips por estado con contador, búsqueda por placa o cliente, orden, agrupado por día, «Ver más» y CSV. */
export default function Ordenes() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const whatsapp = useWhatsApp();
  const param = useLocalSearchParams<{ filtro?: string }>().filtro;
  const hoy = hoyISO();
  const [filtro, setFiltro] = useState<FiltroEstado>(esFiltro(param) ? param : 'abiertas');
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [orden, setOrden] = useState<OrdenLista>('recientes');
  const [lista, setLista] = useState<Orden[] | null>(null);
  const [cuenta, setCuenta] = useState<{ cantidad: number; total: number; saldo: number } | null>(null);
  const [contadores, setContadores] = useState<Record<FiltroEstado, number> | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  // Si llega otro filtro por la ruta (desde el Inicio o un aviso), se aplica.
  const [paramVisto, setParamVisto] = useState(param);
  if (paramVisto !== param) {
    setParamVisto(param);
    if (esFiltro(param)) setFiltro(param);
  }

  // Espera a que dejes de escribir para buscar.
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    try {
      const b = { filtro, texto: buscado };
      const [primera, c, n] = await Promise.all([buscarOrdenes(db, { ...b, orden, limite: PAGINA }), contarOrdenes(db, b), contarPorFiltro(db)]);
      setLista(primera);
      setCuenta(c);
      setContadores(n);
      setError(false);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, filtro, buscado, orden]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function verMas() {
    if (!lista || cargandoMas) return;
    setCargandoMas(true);
    try {
      const mas = await buscarOrdenes(db, { filtro, texto: buscado, orden, limite: PAGINA, desde: lista.length });
      setLista((l) => [...(l ?? []), ...mas]);
    } catch {
      void avisar({ titulo: 'No se pudieron traer más órdenes', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setCargandoMas(false);
    }
  }

  const grupos = useMemo(() => {
    const filas = lista ?? [];
    if (orden === 'monto') return [{ dia: null as string | null, filas }];
    const g: { dia: string | null; filas: Orden[] }[] = [];
    for (const o of filas) {
      const ultimo = g[g.length - 1];
      if (ultimo && ultimo.dia === o.fecha_ingreso) ultimo.filas.push(o);
      else g.push({ dia: o.fecha_ingreso, filas: [o] });
    }
    return g;
  }, [lista, orden]);

  async function compartir() {
    if (!cuenta?.cantidad) return void avisar({ titulo: 'No hay órdenes para compartir', tipo: 'info' });
    const todas = await buscarOrdenes(db, { filtro, texto: buscado, orden, limite: 100000 });
    try {
      await compartirTexto(`tallerflow-ordenes-${hoy}.csv`, csvOrdenes(todas.map((o) => ({ ...o, fecha: o.fecha_ingreso, total: totalDe(o) }))), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo compartir', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menu(o: Orden) {
    opciones(`${numeroOrden(o.numero)} · ${o.placa}`, [
      { icono: 'open-outline', texto: 'Abrir', onPress: () => router.push(`/orden/${o.id}`) },
      ...(puede('avisar') ? [{ icono: 'logo-whatsapp' as const, texto: 'Avisar al cliente', onPress: () => whatsapp.elegir(o, () => router.push(`/orden/${o.id}`)) }] : []),
      { icono: 'car-sport-outline', texto: 'Ver ficha del vehículo', onPress: () => router.push(`/vehiculo/${o.vehiculo_id}`) },
      { icono: 'person-outline', texto: 'Ver cliente', onPress: () => router.push(`/cliente/${o.cliente_id}`) },
    ]);
  }

  function menuOrden() {
    opciones('Ordenar', [
      { icono: 'arrow-down', texto: 'Más recientes primero', elegida: orden === 'recientes', onPress: () => setOrden('recientes') },
      { icono: 'arrow-up', texto: 'Más antiguas primero', elegida: orden === 'antiguas', onPress: () => setOrden('antiguas') },
      { icono: 'cash', texto: 'Monto más alto primero', elegida: orden === 'monto', onPress: () => setOrden('monto') },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Órdenes"
      subtitulo={cuenta ? (cuenta.cantidad === 1 ? '1 orden' : `${cuenta.cantidad} órdenes`) : 'Trabajos del taller'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="grid-outline" etiqueta="Ver tablero" onPress={() => router.push('/tablero')} />
          <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={menuOrden} />
          {puede('ver_reportes') ? <BotonRedondo icono="share-outline" etiqueta="Compartir como CSV" onPress={() => void compartir()} /> : null}
        </>
      }
    />
  );

  const restan = (cuenta?.cantidad ?? 0) - (lista?.length ?? 0);
  // Con el taller vacío (ninguna orden en total) se muestra el primer uso aunque el filtro no sea «Todas».
  const filtrado = !!buscado || (filtro !== 'todas' && (contadores?.todas ?? 0) > 0);

  return (
    <Pantalla
      encabezado={encabezado}
      barra="ordenes"
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar placa, cliente, falla o número" />
          <Chips<FiltroEstado> etiqueta="Filtrar por estado" deslizable valor={filtro} onCambiar={setFiltro} opciones={FILTROS.map((f) => ({ ...f, contador: contadores?.[f.valor] }))} />
        </Hoja>
      </Aparece>

      {lista && lista.length > 0 && cuenta ? (
        <Aparece indice={1}>
          <View className="flex-row gap-m">
            <Total etiqueta="Total de estas órdenes" valor={cuenta.total} color="text-tinta" />
            <Total etiqueta="Saldo por cobrar" valor={cuenta.saldo} color="text-deuda dark:text-deuda-claro" />
          </View>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo leer la lista" mensaje="Toca Reintentar o vuelve a abrir la pantalla." icono="cloud-offline-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={6} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={filtrado ? 'No hay coincidencias' : 'Todavía no hay órdenes'}
          mensaje={filtrado ? 'Prueba con otro filtro o quita la búsqueda.' : 'Recibe el primer vehículo con el botón Recibir.'}
          imagen={filtrado ? imagenes.vacios.busqueda : imagenes.vacios.ordenes}
          accion={filtrado ? undefined : 'Recibir vehículo'}
          iconoAccion="add-circle"
          onAccion={() => router.push('/orden')}
        />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={(g.dia ?? 'monto') + gi} indice={Math.min(gi + 2, 8)} className="gap-s">
            {g.dia ? (
              <View className="flex-row items-center justify-between px-xs">
                <Text className="font-extra text-[14px] text-tinta">{tituloDia(g.dia, hoy)}</Text>
                <Text className="text-[12.5px] text-gris">{g.filas.length === 1 ? '1 orden' : `${g.filas.length} órdenes`}</Text>
              </View>
            ) : null}
            <Hoja relleno={12} className={esTablet ? 'flex-row flex-wrap' : ''}>
              {g.filas.map((o, i) => (
                <View key={o.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                  {i > 0 && !(esTablet && i < 2) ? <Separador /> : null}
                  <FilaOrden o={o} hoy={hoy} onPress={() => router.push(`/orden/${o.id}`)} onLongPress={() => menu(o)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      {lista && !error ? <VerMas restan={restan} tanda={PAGINA} nombre={['orden', 'órdenes']} cargando={cargandoMas} onPress={() => void verMas()} /> : null}
      {lista && lista.length > 0 ? <Text className="text-center text-[12.5px] text-gris">Mantén presionada una orden para ver más opciones.</Text> : null}
    </Pantalla>
  );
}

function Total({ etiqueta, valor, color }: { etiqueta: string; valor: number; color: string }) {
  return (
    <Hoja className="flex-1" relleno={14}>
      <Text className="text-[12.5px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra text-[18px] ${color}`} numberOfLines={1} adjustsFontSizeToFit>
        {formatearMonto(valor)}
      </Text>
    </Hoja>
  );
}
