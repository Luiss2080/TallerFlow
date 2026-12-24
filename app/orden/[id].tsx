import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, RefreshControl, ScrollView, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Text } from '../../src/components/Texto';
import { HistorialOrden } from '../../src/components/detalle/Historial';
import { HojaRespuesta } from '../../src/components/detalle/HojaRespuesta';
import { ListaPagos } from '../../src/components/detalle/Pagos';
import { TarjetaPresupuesto } from '../../src/components/detalle/Presupuesto';
import { Progreso } from '../../src/components/detalle/Progreso';
import { Resumen } from '../../src/components/detalle/Resumen';
import { useAccionesOrden } from '../../src/components/detalle/useAcciones';
import { ListaPartidas } from '../../src/components/orden/ListaPartidas';
import { Totales } from '../../src/components/orden/Totales';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../../src/components/ui';
import { listarFotos, type Foto } from '../../src/db/fotos';
import { listarEstados, listarItems, listarMensajes, listarPagos, obtenerOrden, saldoOrden, totalDe, type CambioEstado, type ItemGuardado, type Orden, type Pago } from '../../src/db/ordenes';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { calcularTotales, esSoloLectura, numeroOrden, siguientePaso } from '../../src/lib/orden';
import { useDiseno } from '../../src/ui/diseno';
import { usePaleta } from '../../src/ui/paleta';
import { espacios } from '../../src/ui/tokens';

type Datos = { o: Orden; partidas: ItemGuardado[]; pagos: Pago[]; fotos: Foto[]; estados: CambioEstado[]; mensajes: Awaited<ReturnType<typeof listarMensajes>> };

/** Detalle de la orden: estado, presupuesto, diagnóstico, repuestos y mano de obra, fotos, cobros e historial (HU-02..06). */
export default function DetalleOrden() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones } = useDialogos();
  const { esTablet } = useDiseno();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [d, setD] = useState<Datos | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'no_existe' | 'error'>('cargando');
  const [respuesta, setRespuesta] = useState<'aprobar' | 'rechazar' | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    try {
      const o = await obtenerOrden(db, id);
      if (!o) return setEstado('no_existe');
      const [partidas, pagos, fotos, estados, mensajes] = await Promise.all([listarItems(db, id), listarPagos(db, id), listarFotos(db, id), listarEstados(db, id), listarMensajes(db, id)]);
      setD({ o, partidas, pagos, fotos, estados, mensajes });
      setEstado('listo');
    } catch (e) {
      console.error(e);
      setEstado('error');
    }
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const o = d?.o ?? null;
  const a = useAccionesOrden(o, cargar);
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ordenes'));
  const lectura = o ? esSoloLectura(o.estado) : true;

  function menu() {
    if (!o) return;
    opciones(numeroOrden(o.numero), [
      ...(!lectura ? [{ icono: 'create-outline' as const, texto: 'Editar la orden', onPress: () => router.push(`/orden?id=${o.id}`) }] : []),
      { icono: 'document-text-outline', texto: 'Compartir el PDF', onPress: () => void a.pdf.orden(o) },
      ...(puede('avisar') ? [{ icono: 'logo-whatsapp' as const, texto: 'Avisar al cliente', onPress: () => a.whatsapp.elegir(o, a.compartirPresupuesto) }] : []),
      { icono: 'calendar-outline', texto: 'Programar próximo servicio', onPress: () => router.push(`/proximo?vehiculoId=${o.vehiculo_id}&ordenId=${o.id}`) },
      ...(['proceso', 'listo'].includes(o.estado) && puede('estado') ? [{ icono: 'arrow-undo-outline' as const, texto: 'Volver un paso atrás', onPress: () => void a.retroceder() }] : []),
      ...(['recibido', 'proceso'].includes(o.estado) && puede('estado') ? [{ icono: 'close-circle-outline' as const, texto: 'Cancelar la orden', peligro: true, onPress: () => void a.cancelar() }] : []),
      ...(puede('borrar_orden') ? [{ icono: 'trash-outline' as const, texto: 'Borrar la orden', peligro: true, onPress: () => void a.borrar() }] : []),
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={o ? numeroOrden(o.numero) : 'Orden'}
      subtitulo={o ? `${o.placa} · ${o.cliente}` : undefined}
      onAtras={volver}
      acciones={o ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null}
    />
  );

  if (estado !== 'listo' || !d || !o) {
    return (
      <Pantalla encabezado={encabezado}>
        {estado === 'cargando' ? (
          <Cargando filas={5} />
        ) : (
          <Aviso
            titulo={estado === 'error' ? 'No se pudo abrir la orden' : 'Esta orden ya no existe'}
            mensaje={estado === 'error' ? 'Toca Reintentar.' : 'Pudo haberse borrado desde otro usuario del taller.'}
            icono={estado === 'error' ? 'cloud-offline-outline' : 'clipboard-outline'}
            accion={estado === 'error' ? 'Reintentar' : 'Ver órdenes'}
            iconoAccion={estado === 'error' ? 'refresh' : 'list'}
            onAccion={estado === 'error' ? () => void cargar() : () => router.replace('/ordenes')}
          />
        )}
      </Pantalla>
    );
  }

  const paso = siguientePaso(o.estado);
  const saldo = saldoOrden(o);
  const cobrable = o.estado !== 'cancelada' && saldo > 0 && totalDe(o) > 0 && puede('cobrar');

  const columnaA = (
    <>
      <Aparece>
        <Resumen o={o} hoy={hoy} />
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} className="gap-l">
          <Progreso estado={o.estado} />
          {paso && puede('estado') ? <BotonDegradado texto={paso.texto} icono={paso.icono as keyof typeof Ionicons.glyphMap} onPress={a.avanzar} /> : null}
          {cobrable ? <BotonDegradado texto={`Cobrar · saldo ${formatearMonto(saldo)}`} icono="wallet" variante={paso ? 'contorno' : 'marca'} onPress={() => router.push(`/pago?orden=${o.id}`)} /> : null}
          {puede('avisar') ? <BotonDegradado texto="Avisar al cliente" icono="logo-whatsapp" variante="contorno" onPress={() => a.whatsapp.elegir(o, a.compartirPresupuesto)} /> : null}
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} className="gap-m">
          <TituloSeccion titulo="Presupuesto" subtitulo="El visto bueno del cliente antes de empezar" />
          <TarjetaPresupuesto o={o} editable={!lectura} onEnviar={a.compartirPresupuesto} onAprobo={async () => (await a.poderResponder()) && setRespuesta('aprobar')} onRechazo={() => setRespuesta('rechazar')} />
        </Hoja>
      </Aparece>
    </>
  );

  const columnaB = (
    <>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} className="gap-l">
          <TituloSeccion titulo="Diagnóstico" subtitulo={o.mecanico ? `A cargo de ${o.mecanico}` : undefined} />
          <Text className={`text-[14.5px] ${o.diagnostico ? 'text-tinta' : 'text-gris'}`}>{o.diagnostico ?? 'Todavía sin diagnóstico. Tócalo en «Editar la orden» para completarlo.'}</Text>
          <TituloSeccion titulo="Repuestos y mano de obra" subtitulo={`${d.partidas.length} ${d.partidas.length === 1 ? 'renglón' : 'renglones'}`} />
          {d.partidas.length ? <ListaPartidas partidas={d.partidas} /> : <Text className="text-[13.5px] text-gris">Sin repuestos ni mano de obra.</Text>}
          <Totales t={calcularTotales(d.partidas, o.descuento)} descuento={o.descuento} />
          {!lectura ? <BotonDegradado texto="Editar repuestos y diagnóstico" icono="create-outline" variante="contorno" onPress={() => router.push(`/orden?id=${o.id}`)} /> : null}
        </Hoja>
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.xl} className="gap-m">
          <TituloSeccion titulo="Fotos del ingreso" subtitulo={d.fotos.length ? `${d.fotos.length} ${d.fotos.length === 1 ? 'foto' : 'fotos'}` : 'Golpes, rayones y tablero'} />
          {d.fotos.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s">
              {d.fotos.slice(0, 8).map((f) => (
                <Pulsa key={f.id} onPress={() => router.push(`/fotos/${o.id}`)} accessibilityLabel={f.nota ?? 'Foto del ingreso'}>
                  <Image source={{ uri: f.uri }} className="rounded-campo bg-fondo" style={{ width: 84, height: 84 }} />
                </Pulsa>
              ))}
            </ScrollView>
          ) : null}
          {lectura && !d.fotos.length ? <Text className="text-[13px] text-gris">Sin fotos del ingreso.</Text> : <BotonDegradado texto={lectura ? 'Ver fotos' : d.fotos.length ? 'Ver y agregar fotos' : 'Agregar fotos'} icono="camera-outline" variante="contorno" onPress={() => router.push(`/fotos/${o.id}`)} />}
        </Hoja>
      </Aparece>
      {d.pagos.length || cobrable ? (
        <Aparece indice={4}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Cobros" subtitulo={d.pagos.length ? 'Toca un cobro para su comprobante' : 'Todavía no hay cobros'} />
            <ListaPagos pagos={d.pagos} total={totalDe(o)} hoy={hoy} onPago={a.menuPago} />
          </Hoja>
        </Aparece>
      ) : null}
      <Aparece indice={5}>
        <Hoja relleno={espacios.xl} className="gap-m">
          <TituloSeccion titulo="Historial de la orden" subtitulo="Estados y avisos al cliente" />
          <HistorialOrden estados={d.estados} mensajes={d.mensajes} hoy={hoy} />
        </Hoja>
      </Aparece>
    </>
  );

  return (
    <Pantalla
      encabezado={encabezado}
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
      {esTablet ? (
        <View className="flex-row items-start gap-l">
          <View className="flex-1 gap-l">{columnaA}</View>
          <View className="flex-1 gap-l">{columnaB}</View>
        </View>
      ) : (
        <View className="gap-l">
          {columnaA}
          {columnaB}
        </View>
      )}

      {respuesta ? (
        <HojaRespuesta
          visible
          modo={respuesta}
          nombreSugerido={o.cliente}
          total={formatearMonto(totalDe(o))}
          onCerrar={() => setRespuesta(null)}
          onAprobar={async (nombre, firma) => {
            await a.aprobar(nombre, firma);
            setRespuesta(null);
          }}
          onRechazar={async (motivo) => {
            await a.rechazar(motivo);
            setRespuesta(null);
          }}
        />
      ) : null}
    </Pantalla>
  );
}
