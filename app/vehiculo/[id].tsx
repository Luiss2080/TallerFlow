import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaOrden } from '../../src/components/FilaOrden';
import { FilaProximo } from '../../src/components/FilaProximo';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { agruparPorMes, lineaDeTiempo, type Trabajo } from '../../src/db/historial';
import { listarProximos, type ProximoServicio } from '../../src/db/proximos';
import { borrarVehiculo, cambiarFavoritoVehiculo, obtenerVehiculo, type Vehiculo } from '../../src/db/vehiculos';
import { nombreMes } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono } from '../../src/lib/mensajes';
import { textoKm } from '../../src/lib/orden';
import { nombreTipoVehiculo } from '../../src/ui/categorias';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes, imagenTipo } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Ficha del vehículo: datos, dueño, línea de tiempo de trabajos (HU-05) y próximo servicio (HU-06). */
export default function FichaVehiculo() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [v, setV] = useState<Vehiculo | null | undefined>(undefined);
  const [trabajos, setTrabajos] = useState<Trabajo[]>([]);
  const [proximos, setProximos] = useState<ProximoServicio[]>([]);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [veh, t, p] = await Promise.all([obtenerVehiculo(db, id), lineaDeTiempo(db, { vehiculoId: id, limite: 200 }), listarProximos(db, { vehiculoId: id, activos: true })]);
    setV(veh);
    setTrabajos(t);
    setProximos(p);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/vehiculos'));

  async function borrar() {
    if (!v) return;
    if (v.ordenes > 0) return void avisar({ titulo: 'No se puede borrar', mensaje: 'Este vehículo tiene órdenes. Se conserva para no perder su historial.', tipo: 'info' });
    if (!(await confirmar({ titulo: `¿Borrar ${v.placa}?`, mensaje: 'Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    await borrarVehiculo(db, v.id);
    toast({ texto: 'Vehículo borrado', icono: 'trash' });
    volver();
  }

  function menu() {
    if (!v) return;
    opciones(v.placa, [
      ...(puede('editar_cliente') ? [{ icono: 'create-outline' as const, texto: 'Editar datos', onPress: () => router.push(`/vehiculo?id=${v.id}`) }] : []),
      { icono: v.favorito ? 'star-outline' : 'star', texto: v.favorito ? 'Quitar de favoritos' : 'Marcar como favorito', onPress: () => void cambiarFavoritoVehiculo(db, v.id, !v.favorito).then(cargar) },
      { icono: 'person-outline', texto: 'Ver dueño', onPress: () => router.push(`/cliente/${v.cliente_id}`) },
      ...(puede('borrar_cliente') ? [{ icono: 'trash-outline' as const, texto: 'Borrar vehículo', peligro: true, onPress: () => void borrar() }] : []),
    ]);
  }

  const encabezado = <EncabezadoApp titulo={v?.placa ?? 'Vehículo'} subtitulo={v ? (v.modelo ?? nombreTipoVehiculo(v.tipo)) : undefined} onAtras={volver} acciones={v ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : null} />;

  if (v === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando filas={4} />
      </Pantalla>
    );
  if (!v)
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="Este vehículo ya no existe" icono="car-outline" accion="Ver vehículos" iconoAccion="list" onAccion={() => router.replace('/vehiculos')} />
      </Pantalla>
    );

  const ficha = (
    <>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-l">
            <Image source={imagenTipo(v.tipo)} style={{ width: 80, height: 80 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1">
              <Text className="font-extra text-[24px] tracking-[1px] text-tinta">{v.placa}</Text>
              <Text className="text-[14px] text-gris">{[nombreTipoVehiculo(v.tipo), v.modelo, v.anio, v.color].filter(Boolean).join(' · ')}</Text>
            </View>
          </View>
          <View className="flex-row gap-m">
            <Dato etiqueta="Órdenes" valor={String(v.ordenes)} />
            <Dato etiqueta="Gastado" valor={formatearMonto(v.gastado)} />
            <Dato etiqueta="Por cobrar" valor={formatearMonto(v.porCobrar)} alerta={v.porCobrar > 0.004} />
          </View>
          {puede('ordenes') ? <BotonDegradado texto={v.abiertas ? 'Está en el taller: ver orden' : 'Recibir para una orden'} icono={v.abiertas ? 'clipboard' : 'add-circle'} onPress={() => (v.abiertas && trabajos[0] ? router.push(`/orden/${trabajos.find((t) => ['recibido', 'proceso', 'listo'].includes(t.estado))?.id ?? trabajos[0].id}`) : router.push(`/orden?vehiculoId=${v.id}`))} /> : null}
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-xs">
          <FilaDato etiqueta="Dueño" valor={v.cliente} />
          <FilaDato etiqueta="Celular" valor={v.telefono ? mostrarTelefono(v.telefono) : 'Sin celular'} />
          <FilaDato etiqueta="Kilometraje" valor={v.km != null ? textoKm(v.km) : 'Sin registrar'} separador={!!v.nota} />
          {v.nota ? <FilaDato etiqueta="Nota" valor={v.nota} separador={false} /> : null}
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Próximo servicio" subtitulo={proximos.length ? 'Toca para recordar o reprogramar' : 'Sin recordatorio'} />
          {proximos.map((p) => (
            <FilaProximo key={p.id} p={p} hoy={hoy} alCambiar={cargar} sinVehiculo />
          ))}
          <BotonDegradado texto={proximos.length ? 'Reprogramar' : 'Programar próximo servicio'} icono="calendar-outline" variante="contorno" onPress={() => router.push(`/proximo?vehiculoId=${v.id}`)} />
        </Hoja>
      </Aparece>
    </>
  );

  const historial = (
    <Aparece indice={3} className="gap-s">
      <TituloSeccion titulo="Trabajos anteriores" subtitulo="Con fecha y monto" />
      {trabajos.length === 0 ? (
        <Aviso titulo="Todavía sin trabajos" mensaje="Las órdenes de este vehículo aparecen aquí." imagen={imagenes.vacios.historial} />
      ) : (
        agruparPorMes(trabajos).map((g) => (
          <View key={g.mes} className="gap-xs">
            <Text className="px-xs font-extra text-[14px] capitalize text-tinta">{nombreMes(`${g.mes}-01`)}</Text>
            <Hoja relleno={12}>
              {g.items.map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaOrden o={t} hoy={hoy} sinVehiculo onPress={() => router.push(`/orden/${t.id}`)} />
                  {t.trabajos ? (
                    <Text className="-mt-xs pb-s pl-[60px] text-[12px] text-gris" numberOfLines={2}>
                      {t.trabajos}
                    </Text>
                  ) : null}
                </View>
              ))}
            </Hoja>
          </View>
        ))
      )}
    </Aparece>
  );

  return (
    <Pantalla encabezado={encabezado}>
      {esTablet ? (
        <View className="flex-row items-start gap-l">
          <View className="flex-1 gap-l">{ficha}</View>
          <View className="flex-1 gap-l">{historial}</View>
        </View>
      ) : (
        <View className="gap-l">
          {ficha}
          {historial}
        </View>
      )}
    </Pantalla>
  );
}

function Dato({ etiqueta, valor, alerta }: { etiqueta: string; valor: string; alerta?: boolean }) {
  return (
    <View className="flex-1 rounded-campo bg-fondo p-m">
      <Text className="text-[12px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra text-[15px] ${alerta ? 'text-deuda dark:text-deuda-claro' : 'text-tinta'}`} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
    </View>
  );
}
