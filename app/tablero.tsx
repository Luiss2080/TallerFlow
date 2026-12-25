import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaOrden } from '../src/components/FilaOrden';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { tablero } from '../src/db/listados';
import { cambiarEstado, estadoPresupuestoDe, type Orden } from '../src/db/ordenes';
import { hoyISO } from '../src/lib/format';
import { ESTADOS, numeroOrden, puedeCambiarEstado, siguientePaso, textoEstado } from '../src/lib/orden';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Columna = 'recibido' | 'proceso' | 'listo' | 'entregado';
const COLUMNAS: Columna[] = ['recibido', 'proceso', 'listo', 'entregado'];

/** HU-04: tablero por estado. Las órdenes avanzan sin saltos (RP-04); los entregados son de los últimos 7 días. */
export default function Tablero() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { opciones, avisar, toast } = useDialogos();
  const { esTablet, ancho } = useDiseno();
  const [datos, setDatos] = useState<Record<Columna, Orden[]> | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => setDatos(await tablero(db, hoyISO())), [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function avanzar(o: Orden) {
    const paso = siguientePaso(o.estado);
    if (!paso) return;
    const r = puedeCambiarEstado(o.estado, paso.estado, estadoPresupuestoDe(o));
    if (!r.ok) return void avisar({ titulo: 'No se puede cambiar el estado', mensaje: r.motivo, tipo: 'info' });
    try {
      await cambiarEstado(db, o.id, paso.estado, usuario?.nombre ?? null);
      toast({ texto: `${o.placa}: ${textoEstado(paso.estado)}`, icono: 'swap-horizontal' });
      await cargar();
      if (paso.estado === 'entregado' || paso.estado === 'listo') router.push(`/orden/${o.id}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo cambiar el estado', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menu(o: Orden) {
    const paso = siguientePaso(o.estado);
    opciones(`${numeroOrden(o.numero)} · ${o.placa}`, [
      { icono: 'open-outline', texto: 'Abrir la orden', onPress: () => router.push(`/orden/${o.id}`) },
      ...(paso && puede('estado') ? [{ icono: paso.icono as keyof typeof Ionicons.glyphMap, texto: paso.texto, onPress: () => void avanzar(o) }] : []),
    ]);
  }

  const anchoColumna = esTablet ? undefined : Math.min(ancho - 56, 340);

  const columna = (c: Columna, i: number) => {
    const e = ESTADOS.find((x) => x.valor === c)!;
    const filas = datos?.[c] ?? [];
    return (
      <Aparece key={c} indice={i} style={anchoColumna ? { width: anchoColumna } : { flexBasis: '45%', flexGrow: 1 }}>
        <Hoja relleno={12} className="gap-s">
          <View className="flex-row items-center gap-s px-xs pt-xs">
            <Ionicons name={e.icono as keyof typeof Ionicons.glyphMap} size={18} color={pal.acento} />
            <Text className="flex-1 font-extra text-[15px] text-tinta">{c === 'entregado' ? 'Entregados (7 días)' : e.texto}</Text>
            <View className="min-w-[26px] items-center rounded-pildora bg-marca-suave px-s py-[2px]">
              <Text className="font-extra text-[12.5px] text-acento">{filas.length}</Text>
            </View>
          </View>
          {filas.length === 0 ? <Text className="px-xs pb-s text-[13px] text-gris">Nada por aquí.</Text> : null}
          {filas.map((o, k) => (
            <View key={o.id}>
              {k > 0 ? <Separador /> : null}
              <FilaOrden o={o} hoy={hoy} compacta onPress={() => router.push(`/orden/${o.id}`)} onLongPress={() => menu(o)} />
            </View>
          ))}
        </Hoja>
      </Aparece>
    );
  };

  const total = datos ? COLUMNAS.reduce((s, c) => s + datos[c].length, 0) : 0;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Tablero" subtitulo="Mantén presionada una orden para avanzarla" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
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
      {!datos ? (
        <Cargando filas={5} />
      ) : total === 0 ? (
        <Aviso titulo="No hay vehículos en el taller" mensaje="Cuando recibas uno aparece aquí, en la columna Recibido." imagen={imagenes.vacios.ordenes} accion="Recibir vehículo" iconoAccion="add-circle" onAccion={() => router.push('/orden')} />
      ) : esTablet ? (
        <View className="flex-row flex-wrap items-start gap-m">{COLUMNAS.map(columna)}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="items-start gap-m px-l">
          {COLUMNAS.map(columna)}
        </ScrollView>
      )}
    </Pantalla>
  );
}
