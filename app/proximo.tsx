import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarAvisoId, listarProximos, programarProximo, type ProximoServicio } from '../src/db/proximos';
import { obtenerVehiculo, type Vehiculo } from '../src/db/vehiculos';
import { fechaCorta, sumarDias } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { leerKm, textoKm } from '../src/lib/orden';
import { SUGERENCIAS, textoProximo, validarProximo } from '../src/lib/proximos';
import { avisosDisponibles, cancelarAvisos, programarAvisoProximo } from '../src/ui/notificaciones';
import { espacios } from '../src/ui/tokens';

/** HU-06: programa (o reprograma) el próximo servicio. El aviso anterior del teléfono se cancela (RP-06). */
export default function ProgramarProximo() {
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const params = useLocalSearchParams<{ vehiculoId: string; ordenId?: string }>();
  const vehiculoId = Number(params.vehiculoId);
  const hoy = hoyISO();
  const [v, setV] = useState<Vehiculo | null | undefined>(undefined);
  const [actual, setActual] = useState<ProximoServicio | null>(null);
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState<string | null>(null);
  const [km, setKm] = useState('');
  const [error, setError] = useState<{ campo: string; error: string } | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void Promise.all([obtenerVehiculo(db, vehiculoId), listarProximos(db, { vehiculoId, activos: true })]).then(([veh, ps]) => {
      setV(veh);
      setActual(ps[0] ?? null);
    });
  }, [db, vehiculoId]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace(`/vehiculo/${vehiculoId}`));

  function sugerir(i: number) {
    const s = SUGERENCIAS[i];
    setNota(s.texto);
    setFecha(sumarDias(hoy, s.meses * 30));
    if (v?.km != null) setKm(String(v.km + s.km));
    setError(null);
  }

  async function guardar() {
    const e = validarProximo({ fecha, km, nota }, hoy, v?.km ?? null);
    setError(e);
    if (e || !v) return;
    setGuardando(true);
    try {
      const r = await programarProximo(db, { vehiculoId, ordenId: params.ordenId ? Number(params.ordenId) : null, fecha, km: leerKm(km), nota });
      await cancelarAvisos(r.cancelar);
      let mensaje = 'Próximo servicio programado.';
      if (fecha) {
        const aviso = await programarAvisoProximo(fecha, `Próximo servicio: ${v.placa}`, `${nota.trim()} de ${v.cliente}. Toca para recordarle por WhatsApp.`);
        if (aviso.id) await guardarAvisoId(db, r.id, aviso.id);
        if (aviso.resultado === 'sin_permiso') mensaje = 'Programado. Activa las notificaciones para que el teléfono te avise.';
      }
      toast({ texto: mensaje, icono: 'calendar' });
      volver();
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={actual ? 'Reprogramar servicio' : 'Próximo servicio'} subtitulo={v ? `${v.placa} · ${v.cliente}` : undefined} onAtras={volver} />;

  if (v === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando filas={3} />
      </Pantalla>
    );
  if (!v)
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="El vehículo ya no existe" icono="car-outline" accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
      </Pantalla>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={actual ? 'Reprogramar' : 'Programar'} icono="calendar" onPress={() => void guardar()} cargando={guardando} />}>
        {actual ? (
          <Aparece>
            <Hoja relleno={espacios.l} className="gap-xs">
              <Text className="font-extra text-[14px] text-tinta">Programado ahora: {actual.nota}</Text>
              <Text className="text-[13px] text-gris">{textoProximo(actual)}. Al reprogramar, este recordatorio y su aviso se cancelan.</Text>
            </Hoja>
          </Aparece>
        ) : null}
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="¿Qué servicio toca?" subtitulo="Elige un atajo o escríbelo" />
            <Chips<number> etiqueta="Atajos" valor={null} onCambiar={sugerir} opciones={SUGERENCIAS.map((s, i) => ({ valor: i, texto: s.texto }))} />
            <Campo etiqueta="Servicio" icono="construct-outline" placeholder="Ej.: Cambio de aceite" value={nota} onChangeText={setNota} error={error?.campo === 'nota' ? error.error : undefined} maxLength={80} />
          </Hoja>
        </Aparece>
        <Aparece indice={2}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Cuándo" subtitulo="Una fecha, un kilometraje o los dos" />
            <View className="gap-[6px]">
              <SelectorFecha etiqueta="Fecha" valor={fecha} onCambiar={setFecha} minimo={sumarDias(hoy, 1)} maximo="2099-12-31" opcional />
              {error?.campo === 'fecha' ? <TextoError texto={error.error} /> : null}
              {fecha ? <Text className="ml-[4px] text-[12.5px] text-gris">{avisosDisponibles ? `El teléfono te avisa el ${fechaCorta(fecha)} a las 9:00.` : 'En la vista web no hay avisos del teléfono; lo ves en Próximos.'}</Text> : null}
            </View>
            <Campo
              etiqueta="Kilometraje"
              icono="speedometer-outline"
              placeholder="Ej.: 123.400"
              keyboardType="number-pad"
              sufijo="km"
              value={km}
              onChangeText={setKm}
              error={error?.campo === 'km' ? error.error : undefined}
              ayuda={v.km != null ? `Ahora tiene ${textoKm(v.km)}` : undefined}
            />
          </Hoja>
        </Aparece>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
