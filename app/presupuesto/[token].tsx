import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';

import { VerFirma } from '../../src/components/Firma';
import { Text } from '../../src/components/Texto';
import { HojaRespuesta } from '../../src/components/detalle/HojaRespuesta';
import { ListaPartidas } from '../../src/components/orden/ListaPartidas';
import { Totales } from '../../src/components/orden/Totales';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { leerNegocio, type Negocio } from '../../src/db/negocio';
import { listarItems, obtenerOrden, totalDe, type ItemGuardado, type Orden } from '../../src/db/ordenes';
import { aprobarPresupuesto, marcarVisto, presupuestoPorToken, rechazarPresupuesto, type PresupuestoGuardado } from '../../src/db/presupuestos';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { mostrarTelefono } from '../../src/lib/mensajes';
import { calcularTotales, esSoloLectura, numeroOrden, puedeAprobar, textoKm } from '../../src/lib/orden';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Datos = { p: PresupuestoGuardado; o: Orden; partidas: ItemGuardado[]; negocio: Negocio };

/**
 * Página del presupuesto para el cliente (HU-03): ve el diagnóstico, los repuestos y la mano de obra, y
 * aprueba con su nombre (y firma) o no. Si el monto cambió, el enlace viejo ya no aprueba (RP-03).
 */
export default function PaginaPresupuesto() {
  const db = useSQLiteContext();
  const { token, origen } = useLocalSearchParams<{ token: string; origen?: string }>();
  const [d, setD] = useState<Datos | null | undefined>(undefined);
  const [modo, setModo] = useState<'aprobar' | 'rechazar' | null>(null);
  const [hecho, setHecho] = useState<'aprobado' | 'rechazado' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const visto = useRef(false);

  const cargar = useCallback(async () => {
    const p = await presupuestoPorToken(db, String(token));
    const o = p ? await obtenerOrden(db, p.orden_id) : null;
    if (!p || !o) return setD(null);
    const [partidas, negocio] = await Promise.all([listarItems(db, o.id), leerNegocio(db)]);
    setD({ p, o, partidas, negocio });
    // En desarrollo React monta dos veces: la referencia evita marcar dos veces.
    if (!visto.current && origen !== 'presencial') {
      visto.current = true;
      await marcarVisto(db, p.id);
    }
  }, [db, token, origen]);

  useFocusEffect(
    useCallback(() => {
      void cargar().catch(() => setD(null));
    }, [cargar]),
  );

  const salir = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const encabezado = <EncabezadoApp titulo={d?.negocio.nombre ?? 'Presupuesto'} subtitulo={d ? `${numeroOrden(d.o.numero)} · ${d.o.placa}` : 'Página para el cliente'} onAtras={salir} />;

  if (d === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando filas={4} />
      </Pantalla>
    );
  if (!d) {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="Este enlace no es válido" mensaje="Pídele al taller que te mande el presupuesto de nuevo." imagen={imagenes.vacios.busqueda} accion="Volver" iconoAccion="arrow-back" onAccion={salir} />
      </Pantalla>
    );
  }

  const { p, o, partidas, negocio } = d;
  const total = totalDe(o);
  const r = !p.vigente ? { ok: false as const, motivo: 'El monto cambió y el taller generó un presupuesto nuevo. Pídele el enlace actualizado.' } : esSoloLectura(o.estado) ? { ok: false as const, motivo: 'La orden ya fue cerrada.' } : puedeAprobar(p, total);

  async function aprobar(nombre: string, firma: string | null) {
    try {
      await aprobarPresupuesto(db, String(token), nombre, firma);
      setHecho('aprobado');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo aprobar.');
    }
    setModo(null);
    await cargar();
  }

  async function rechazar(motivo: string | null) {
    try {
      await rechazarPresupuesto(db, String(token), motivo);
      setHecho('rechazado');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar.');
    }
    setModo(null);
    await cargar();
  }

  const pie =
    r.ok && !hecho ? (
      <View className="flex-row gap-s">
        <BotonDegradado texto="No por ahora" icono="close" variante="contorno" className="flex-1" onPress={() => setModo('rechazar')} />
        <BotonDegradado texto="Aprobar" icono="checkmark-done" className="flex-[1.4]" onPress={() => setModo('aprobar')} />
      </View>
    ) : undefined;

  return (
    <Pantalla encabezado={encabezado} pie={pie}>
      {hecho || !r.ok || error ? (
        <Aparece>
          <Aviso
            titulo={hecho === 'aprobado' ? 'Listo, presupuesto aprobado' : hecho === 'rechazado' ? 'Respuesta enviada' : error ? 'No se pudo guardar' : p.aprobado_en ? 'Este presupuesto ya está aprobado' : 'Este enlace ya no sirve'}
            mensaje={hecho === 'aprobado' ? `${negocio.nombre} ya puede empezar el trabajo.` : hecho === 'rechazado' ? 'Gracias por avisar. El taller se comunicará contigo.' : (error ?? (r.ok ? undefined : r.motivo))}
            imagen={hecho === 'aprobado' || p.aprobado_en ? imagenes.ilustraciones.aprobacion : imagenes.vacios.busqueda}
          />
        </Aparece>
      ) : null}
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <Text className="font-extra text-[14px] text-acento">
            {numeroOrden(o.numero)} · {o.placa}
          </Text>
          <Text className="font-extra text-[21px] leading-[27px] text-tinta">{o.falla}</Text>
          <Text className="text-[13.5px] text-gris">
            {[o.modelo, o.km_ingreso != null ? textoKm(o.km_ingreso) : null, `ingresó el ${fechaCorta(o.fecha_ingreso)}`].filter(Boolean).join(' · ')}
          </Text>
          <View className="rounded-pildora bg-marca-suave px-l py-m">
            <Text className="text-[13px] text-gris">Total del presupuesto</Text>
            <Text className="font-extra text-[28px] text-acento">{formatearMonto(p.monto)}</Text>
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} className="gap-l">
          {o.diagnostico ? (
            <>
              <TituloSeccion titulo="Diagnóstico" />
              <Text className="text-[14.5px] text-tinta">{o.diagnostico}</Text>
            </>
          ) : null}
          <TituloSeccion titulo="Detalle" subtitulo="Repuestos y mano de obra" />
          <ListaPartidas partidas={partidas} />
          <Totales t={calcularTotales(partidas, o.descuento)} descuento={o.descuento} />
          {negocio.condiciones ? <Text className="text-[12.5px] text-gris">Condiciones: {negocio.condiciones}</Text> : null}
        </Hoja>
      </Aparece>
      {p.aprobado_en ? (
        <Aparece indice={3}>
          <Hoja relleno={espacios.xl} className="gap-s">
            <TituloSeccion titulo={`Aprobado por ${p.aprobado_por}`} subtitulo={fechaCorta(p.aprobado_en.slice(0, 10))} />
            {p.firma ? <VerFirma firma={p.firma} /> : null}
          </Hoja>
        </Aparece>
      ) : null}
      <Text className="text-center text-[12.5px] text-gris">
        {negocio.telefono ? `¿Dudas? Escribe a ${negocio.nombre} al ${mostrarTelefono(negocio.telefono)}.` : 'Si tienes dudas, consulta al taller antes de aprobar.'}
      </Text>
      {modo ? <HojaRespuesta visible modo={modo} nombreSugerido="" total={formatearMonto(p.monto)} onCerrar={() => setModo(null)} onAprobar={aprobar} onRechazar={rechazar} /> : null}
    </Pantalla>
  );
}
