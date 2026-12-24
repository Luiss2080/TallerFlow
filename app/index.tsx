import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaActividad } from '../src/components/FilaActividad';
import { FilaOrden } from '../src/components/FilaOrden';
import { Text } from '../src/components/Texto';
import { AccesosInicio, DatoChip } from '../src/components/inicio/Piezas';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { actividadReciente, buscarOrdenes, resumenInicio, type Actividad, type ResumenInicio } from '../src/db/listados';
import type { Orden } from '../src/db/ordenes';
import { nombreNegocio } from '../src/db/negocio';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { saludo } from '../src/lib/fechas';
import { hoyISO, montoCorto } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Datos = { negocio: string; resumen: ResumenInicio; enTaller: Orden[]; actividad: Actividad[] };

export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, salir, puede } = useSesion();
  const { confirmar } = useDialogos();
  const { ocultarMontos, avisoDiario, horaAviso } = usePreferencias();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [verMontos, setVerMontos] = useState<boolean | null>(null);
  const hoy = hoyISO();
  const oculto = verMontos == null ? ocultarMontos : !verMontos;

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const [negocio, resumen, enTaller, actividad, avisos] = await Promise.all([nombreNegocio(db), resumenInicio(db), buscarOrdenes(db, { filtro: 'abiertas', texto: '', orden: 'antiguas', limite: 4 }), actividadReciente(db, 6), cargarAvisos()]);
      // El aviso diario se reprograma con lo pendiente de hoy (sin volver a pedir permiso).
      if (avisoDiario) void programarAvisoDiario(horaAviso, textoAvisoDiario(avisos), false);
      setDatos({ negocio, resumen, enTaller, actividad });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, cargarAvisos, avisoDiario, horaAviso]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: '¿Quieres salir de TallerFlow? Tus datos quedan guardados en el teléfono.', icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${usuario.rol === 'mecanico' ? 'Mecánico' : 'Dueño'}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  const r = datos?.resumen;
  const vacio = !!datos && !datos.actividad.length;

  return (
    <Pantalla
      encabezado={encabezado}
      solape={36}
      barra="inicio"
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
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer tus órdenes. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos || !r ? (
        <Cargando filas={3} />
      ) : (
        <>
          {/* Resumen principal, como el saldo de CrucePass */}
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                {/* Image en web necesita medidas en style. */}
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta" numberOfLines={1}>
                    {datos.negocio}
                  </Text>
                  <Text className="text-[14px] text-gris">{r.enTaller === 1 ? '1 vehículo en el taller' : `${r.enTaller} vehículos en el taller`}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={oculto ? 'Mostrar montos' : 'Ocultar montos'}
                  onPress={() => setVerMontos(oculto)}
                  hitSlop={8}
                  className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave"
                >
                  <Ionicons name={oculto ? 'eye-off' : 'eye'} size={21} color={pal.acento} />
                </Pressable>
              </View>
              <Text className="-mb-s text-[13px] text-gris">Por cobrar</Text>
              <ContadorMonto valor={r.porCobrar} oculto={oculto} className="font-extra text-[42px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
              <View className={esTablet ? 'flex-row gap-s' : 'gap-s'}>
                <View className="flex-1 flex-row gap-s">
                  <DatoChip icono="construct" etiqueta="En proceso" valor={String(r.enProceso)} />
                  <DatoChip icono="checkmark-done" etiqueta="Listos para entregar" valor={String(r.listos)} alerta={r.listos > 0} />
                </View>
                <View className="flex-1 flex-row gap-s">
                  <DatoChip icono="document-text" etiqueta="Por aprobar" valor={String(r.porAprobar)} alerta={r.porAprobar > 0} />
                  <DatoChip icono="wallet" etiqueta="Cobrado del mes" valor={oculto ? '•••' : montoCorto(r.cobradoMes)} />
                </View>
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <AccesosInicio dueno={puede('ver_reportes')} esTablet={esTablet} />
          </Aparece>

          {vacio ? (
            <Aparece indice={2}>
              <Aviso
                titulo="Todavía no hay órdenes"
                mensaje="Recibe el primer vehículo: busca la placa o regístrala con su dueño, anota la falla y el kilometraje."
                imagen={imagenes.ilustraciones.bienvenida}
                accion="Recibir vehículo"
                iconoAccion="add-circle"
                onAccion={() => router.push('/orden')}
              />
            </Aparece>
          ) : (
            <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
              <Aparece indice={2} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
                <TituloSeccion titulo="En el taller" subtitulo={r.proximosSemana ? `${r.proximosSemana} próximos servicios esta semana` : 'Primero el más antiguo'} accion="Tablero" onAccion={() => router.push('/tablero')} />
                {datos.enTaller.length === 0 ? (
                  <Aviso titulo="Taller libre" mensaje="No hay vehículos en el taller ahora." imagen={imagenes.vacios.ordenes} />
                ) : (
                  <Hoja relleno={espacios.m}>
                    {datos.enTaller.map((o, i) => (
                      <View key={o.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaOrden o={o} hoy={hoy} oculto={oculto} onPress={() => router.push(`/orden/${o.id}`)} />
                      </View>
                    ))}
                  </Hoja>
                )}
              </Aparece>

              <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
                <TituloSeccion titulo="Actividad reciente" accion="Historial" onAccion={() => router.push('/historial')} />
                <Hoja relleno={espacios.m}>
                  {datos.actividad.map((a, i) => (
                    <View key={`${a.tipo}-${a.id}`}>
                      {i > 0 ? <Separador /> : null}
                      <FilaActividad a={a} hoy={hoy} oculto={oculto} onPress={() => router.push(`/orden/${a.orden_id}`)} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </View>
          )}
        </>
      )}
    </Pantalla>
  );
}
