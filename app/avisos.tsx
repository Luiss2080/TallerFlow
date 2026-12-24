import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { useAvisos, type AvisoConEstado } from '../src/components/useAvisos';
import { useWhatsApp } from '../src/components/useWhatsApp';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDeslizable, Hoja, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { obtenerOrden } from '../src/db/ordenes';
import type { ClavePlantilla } from '../src/lib/mensajes';
import { marcarAvisoNoLeido, marcarAvisosLeidos } from '../src/db/negocioDatos';
import type { TipoAviso } from '../src/lib/avisos';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { usePaleta, type Paleta } from '../src/ui/paleta';

type Filtro = 'todos' | 'sin_leer' | TipoAviso;

const ICONO = (pal: Paleta): Record<TipoAviso, { icono: keyof typeof Ionicons.glyphMap; color: string; fondo: string }> => ({
  aprobado: { icono: 'checkmark-done', color: pal.exito, fondo: 'bg-exito-suave' },
  por_aprobar: { icono: 'document-text', color: pal.aviso, fondo: 'bg-aviso-suave' },
  desactualizado: { icono: 'alert-circle', color: pal.deuda, fondo: 'bg-deuda-suave' },
  listo: { icono: 'car-sport', color: pal.acento, fondo: 'bg-marca-suave' },
  atrasada: { icono: 'alarm', color: pal.peligro, fondo: 'bg-peligro-suave' },
  saldo: { icono: 'wallet', color: pal.deuda, fondo: 'bg-deuda-suave' },
  proximo: { icono: 'calendar', color: pal.acento, fondo: 'bg-marca-suave' },
});

/** Qué mensaje de WhatsApp corresponde a cada aviso de una orden. */
const PLANTILLA: Partial<Record<TipoAviso, ClavePlantilla>> = { listo: 'listo', saldo: 'listo', por_aprobar: 'presupuesto', desactualizado: 'presupuesto' };
const ordenDe = (ruta: string) => (ruta.startsWith('/orden/') ? Number(ruta.slice(7)) : null);

/** Avisos del taller: presupuestos aprobados o por aprobar, vehículos listos, órdenes atrasadas, saldos y próximos servicios. */
export default function Avisos() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisos, cargar, sinLeer } = useAvisos();
  const { opciones, toast } = useDialogos();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);
  const whatsapp = useWhatsApp(() => void cargar());

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = useMemo(() => (avisos ?? []).filter((a) => (filtro === 'todos' ? true : filtro === 'sin_leer' ? !a.leido : filtro === 'por_aprobar' ? a.tipo === 'por_aprobar' || a.tipo === 'desactualizado' : a.tipo === filtro)), [avisos, filtro]);
  const cuenta = (t: TipoAviso) => (avisos ?? []).filter((a) => a.tipo === t).length;

  async function marcar(a: AvisoConEstado, leido: boolean) {
    if (leido) await marcarAvisosLeidos(db, [a.clave]);
    else await marcarAvisoNoLeido(db, a.clave);
    await cargar();
  }

  async function marcarTodas() {
    const claves = (avisos ?? []).filter((a) => !a.leido).map((a) => a.clave);
    if (!claves.length) return;
    await marcarAvisosLeidos(db, claves);
    await cargar();
    toast({
      texto: claves.length === 1 ? '1 aviso marcado como leído' : `${claves.length} avisos marcados como leídos`,
      icono: 'checkmark-done',
      accion: {
        texto: 'Deshacer',
        onPress: () => {
          void Promise.all(claves.map((c) => marcarAvisoNoLeido(db, c))).then(() => cargar());
        },
      },
    });
  }

  async function abrir(a: AvisoConEstado) {
    if (!a.leido) await marcarAvisosLeidos(db, [a.clave]);
    router.push(a.ruta as never);
  }

  async function escribir(a: AvisoConEstado) {
    const id = ordenDe(a.ruta);
    const clave = PLANTILLA[a.tipo];
    if (!id || !clave) return void abrir(a);
    const o = await obtenerOrden(db, id);
    if (o) await whatsapp.enviar(o, clave);
    if (!a.leido) await marcar(a, true);
  }

  function menu(a: AvisoConEstado) {
    opciones(a.titulo, [
      { icono: a.tipo === 'proximo' ? 'calendar' : 'clipboard', texto: a.tipo === 'proximo' ? 'Ver próximos servicios' : 'Abrir la orden', onPress: () => void abrir(a) },
      ...(PLANTILLA[a.tipo] ? [{ icono: 'logo-whatsapp' as const, texto: 'Escribir por WhatsApp', onPress: () => void escribir(a) }] : []),
      a.leido
        ? { icono: 'mail-unread', texto: 'Marcar como no leído', onPress: () => void marcar(a, false) }
        : { icono: 'checkmark-done', texto: 'Marcar como leído', onPress: () => void marcar(a, true) },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Avisos"
      subtitulo={avisos ? (sinLeer ? `${sinLeer} sin leer de ${avisos.length}` : 'Todo leído') : 'Lo que necesita tu atención'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="checkmark-done" etiqueta="Marcar todas como leídas" onPress={() => void marcarTodas()} />
          <BotonRedondo icono="options-outline" etiqueta="Preferencias de avisos" onPress={() => router.push('/preferencias')} />
        </>
      }
    />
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
      <Aparece>
        <Hoja relleno={12}>
          <Chips<Filtro>
            etiqueta="Filtrar avisos"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos', contador: avisos?.length },
              { valor: 'sin_leer', texto: 'Sin leer', icono: 'mail-unread-outline', contador: sinLeer },
              { valor: 'listo', texto: 'Listos', icono: 'car-sport-outline', contador: cuenta('listo') },
              { valor: 'aprobado', texto: 'Aprobados', icono: 'checkmark-done-outline', contador: cuenta('aprobado') },
              { valor: 'por_aprobar', texto: 'Por aprobar', icono: 'document-text-outline', contador: cuenta('por_aprobar') + cuenta('desactualizado') },
              { valor: 'atrasada', texto: 'Atrasadas', icono: 'alarm-outline', contador: cuenta('atrasada') },
              { valor: 'saldo', texto: 'Por cobrar', icono: 'wallet-outline', contador: cuenta('saldo') },
              { valor: 'proximo', texto: 'Próximos', icono: 'calendar-outline', contador: cuenta('proximo') },
            ]}
          />
        </Hoja>
      </Aparece>

      {!avisos ? (
        <Cargando filas={5} />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            titulo={filtro === 'sin_leer' ? 'Leíste todos los avisos' : 'Sin avisos por ahora'}
            mensaje="Aquí aparecen los presupuestos aprobados o sin respuesta, los vehículos listos para avisar, las órdenes atrasadas, los saldos por cobrar y los próximos servicios."
            imagen={imagenes.vacios.avisos}
            accion="Preferencias de avisos"
            iconoAccion="options"
            onAccion={() => router.push('/preferencias')}
          />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={0} className="overflow-hidden">
            {visibles.map((a, i) => (
              <View key={a.clave}>
                {i > 0 ? <Separador /> : null}
                <Aparece indice={i}>
                  <FilaDeslizable
                    acciones={[
                      { texto: a.leido ? 'No leído' : 'Leído', icono: a.leido ? 'mail-unread' : 'checkmark-done', color: pal.acento, onPress: () => void marcar(a, !a.leido) },
                      ...(PLANTILLA[a.tipo] ? [{ texto: 'WhatsApp', icono: 'logo-whatsapp' as const, color: pal.exito, onPress: () => void escribir(a) }] : []),
                    ]}
                  >
                    <FilaAviso aviso={a} onPress={() => void abrir(a)} onMenu={() => menu(a)} />
                  </FilaDeslizable>
                </Aparece>
              </View>
            ))}
          </Hoja>
          <Text className="mt-s text-center text-[12.5px] text-gris">Desliza un aviso a la izquierda o mantenlo presionado para ver más opciones.</Text>
        </Aparece>
      )}
      <View style={{ height: espacios.s }} />
    </Pantalla>
  );
}

function FilaAviso({ aviso, onPress, onMenu }: { aviso: AvisoConEstado; onPress: () => void; onMenu: () => void }) {
  const pal = usePaleta();
  const i = ICONO(pal)[aviso.tipo];
  return (
    <View className="flex-row items-center pr-s">
      <Pulsa onPress={onPress} onLongPress={onMenu} accessibilityLabel={`${aviso.leido ? '' : 'Sin leer. '}${aviso.titulo}. ${aviso.detalle}`} className="flex-1 flex-row items-center gap-m py-m pl-l">
        <View className={`h-11 w-11 items-center justify-center rounded-icono ${i.fondo}`}>
          <Ionicons name={i.icono} size={22} color={i.color} />
        </View>
        <View className="flex-1">
          <Text className={`text-[15px] text-tinta ${aviso.leido ? 'font-media' : 'font-extra'}`} numberOfLines={2}>
            {aviso.titulo}
          </Text>
          <Text className="mt-px text-[13px] text-gris" numberOfLines={2}>
            {aviso.detalle}
          </Text>
        </View>
        {aviso.leido ? null : <View className="h-[10px] w-[10px] rounded-pildora bg-marca" accessibilityElementsHidden />}
      </Pulsa>
      <Pulsa onPress={onMenu} accessibilityLabel={`Opciones: ${aviso.titulo}`} hitSlop={8} className="ml-xs h-9 w-9 items-center justify-center rounded-pildora">
        <Ionicons name="ellipsis-vertical" size={18} color={pal.gris} />
      </Pulsa>
    </View>
  );
}
