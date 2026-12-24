import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { TextoError } from '../src/components/TextoError';
import { Text } from '../src/components/Texto';
import { EditorPartida } from '../src/components/orden/EditorPartida';
import { ListaPartidas } from '../src/components/orden/ListaPartidas';
import { SelectorCatalogo } from '../src/components/orden/SelectorCatalogo';
import { SelectorVehiculo } from '../src/components/orden/SelectorVehiculo';
import { Totales } from '../src/components/orden/Totales';
import { useFormularioOrden } from '../src/components/orden/useFormulario';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { hoyISO } from '../src/lib/format';
import { COMBUSTIBLE, iconoTipoVehiculo } from '../src/ui/categorias';
import { useDiseno } from '../src/ui/diseno';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Recepción y edición de la orden: vehículo, falla, kilometraje, diagnóstico, repuestos y mano de obra (HU-01, HU-03). */
export default function OrdenFormulario() {
  const pal = usePaleta();
  const { usuario } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const params = useLocalSearchParams<{ id?: string; vehiculoId?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const f = useFormularioOrden(id, params.vehiculoId ? Number(params.vehiculoId) : undefined);
  const [hoja, setHoja] = useState<'vehiculo' | 'catalogo' | 'partida' | null>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const elegidos = useMemo(() => {
    const m = new Map<number, number>();
    for (const p of f.partidas) if (p.catalogo_id) m.set(p.catalogo_id, (m.get(p.catalogo_id) ?? 0) + p.cantidad);
    return m;
  }, [f.partidas]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ordenes'));

  async function guardar() {
    setGuardando(true);
    try {
      const nuevo = await f.guardar(usuario?.nombre ?? null);
      if (nuevo == null) return;
      toast({ texto: id != null ? 'Cambios guardados.' : 'Vehículo recibido.', icono: 'checkmark-circle' });
      if (id != null) volver();
      else router.replace(`/orden/${nuevo}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function quitar(i: number) {
    if (await confirmar({ titulo: '¿Quitar este renglón?', mensaje: f.partidas[i]?.descripcion, icono: 'trash-outline', textoAceptar: 'Quitar', peligro: true })) f.quitarPartida(i);
  }

  const v = f.vehiculo;
  const encabezado = <EncabezadoApp titulo={id != null ? 'Editar orden' : 'Recibir vehículo'} subtitulo={v ? `${v.placa} · ${v.cliente}` : 'Nueva orden de trabajo'} onAtras={volver} />;

  const hojaIngreso = (
    <Aparece>
      <Hoja relleno={espacios.xl} className="gap-l">
        <TituloSeccion titulo="Vehículo y falla" subtitulo="Lo que cuenta el cliente al dejarlo" />
        <View className="gap-[6px]">
          <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Vehículo o equipo</Text>
          <Pulsa
            onPress={() => setHoja('vehiculo')}
            disabled={id != null}
            accessibilityLabel={v ? `Vehículo ${v.placa}. Tocar para cambiar` : 'Elegir vehículo'}
            className={`min-h-[58px] flex-row items-center gap-m rounded-pildora border-[1.5px] bg-fondo px-[10px] ${f.errores.vehiculo ? 'border-peligro' : 'border-linea'}`}
          >
            <View className="h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave">
              <Ionicons name={v ? iconoTipoVehiculo(v.tipo) : 'search'} size={19} color={pal.acento} />
            </View>
            <View className="flex-1">
              <Text className={`text-[15px] ${v ? 'font-extra tracking-[0.5px] text-tinta' : 'text-gris'}`} numberOfLines={1}>
                {v ? v.placa : 'Buscar placa o registrar'}
              </Text>
              {v ? (
                <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                  {[v.modelo, v.cliente].filter(Boolean).join(' · ')}
                </Text>
              ) : null}
            </View>
            {id == null ? <Ionicons name="chevron-down" size={20} color={pal.gris} /> : null}
          </Pulsa>
          {f.errores.vehiculo ? <TextoError texto={f.errores.vehiculo} /> : null}
        </View>
        <Campo etiqueta="Falla que reporta el cliente" icono="chatbox-ellipses-outline" placeholder="Ej.: Ruido al frenar" value={f.falla} onChangeText={f.setFalla} error={f.errores.falla} maxLength={160} />
        <Campo etiqueta="Kilometraje (opcional)" icono="speedometer-outline" placeholder="Ej.: 118.400" keyboardType="number-pad" sufijo="km" value={f.km} onChangeText={f.setKm} error={f.errores.km} />
        <View className="gap-s">
          <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Combustible al recibir</Text>
          <Chips<string> etiqueta="Combustible" valor={f.combustible} onCambiar={(c) => f.setCombustible(c === f.combustible ? null : c)} opciones={COMBUSTIBLE.map((c) => ({ valor: c, texto: c }))} />
        </View>
        <Campo etiqueta="Observaciones al recibir" icono="eye-outline" placeholder="Ej.: Rayón en la puerta trasera, deja la llave de rueda" value={f.observaciones} onChangeText={f.setObservaciones} multiline maxLength={400} />
      </Hoja>
    </Aparece>
  );
  const hojaDiagnostico = (
    <Aparece indice={1}>
      <Hoja relleno={espacios.xl} className="gap-l">
        <TituloSeccion titulo="Diagnóstico" subtitulo="Puedes completarlo después de revisar" />
        <Campo etiqueta="Diagnóstico" icono="construct-outline" placeholder="Ej.: Pastillas delanteras gastadas y disco rayado" value={f.diagnostico} onChangeText={f.setDiagnostico} multiline maxLength={600} />
        <Campo etiqueta="Mecánico a cargo (opcional)" icono="build-outline" placeholder="Nombre" value={f.mecanico} onChangeText={f.setMecanico} maxLength={40} />
        <View className="gap-[6px]">
          <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Prometido para</Text>
          <SelectorFecha etiqueta="Prometido para" valor={f.prometido} onCambiar={f.setPrometido} minimo={hoyISO()} maximo="2099-12-31" opcional />
        </View>
      </Hoja>
    </Aparece>
  );
  const hojaPartidas = (
    <Aparece indice={2}>
      <Hoja relleno={espacios.xl} curva className="gap-l">
        <TituloSeccion titulo="Repuestos y mano de obra" subtitulo={f.partidas.length ? `${f.partidas.length} ${f.partidas.length === 1 ? 'renglón' : 'renglones'}` : 'El presupuesto para el cliente'} />
        {f.partidas.length ? (
          <ListaPartidas
            partidas={f.partidas}
            onEditar={(i) => {
              setEditando(i);
              setHoja('partida');
            }}
            onQuitar={(i) => void quitar(i)}
          />
        ) : (
          <Text className="text-[14px] text-gris">Agrega lo que vas a cobrar: elige del catálogo o escribe cada repuesto y la mano de obra.</Text>
        )}
        <View className="flex-row flex-wrap gap-s">
          <BotonDegradado texto="Del catálogo" icono="pricetags-outline" variante="contorno" className="min-w-[150px] flex-1" onPress={() => setHoja('catalogo')} />
          <BotonDegradado
            texto="A mano"
            icono="create-outline"
            variante="contorno"
            className="min-w-[150px] flex-1"
            onPress={() => {
              setEditando(null);
              setHoja('partida');
            }}
          />
        </View>
        <Campo etiqueta="Descuento" icono="pricetags-outline" placeholder="0" keyboardType="decimal-pad" sufijo="%" value={f.descuento} onChangeText={f.setDescuento} error={f.errores.descuento} />
        <Totales t={f.totales} descuento={f.porcentaje} animar />
      </Hoja>
    </Aparece>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={f.bloqueada ? undefined : <BotonDegradado texto={id != null ? 'Guardar cambios' : 'Recibir vehículo'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={f.cargando} />}>
        {f.cargando ? (
          <Cargando filas={4} />
        ) : f.bloqueada ? (
          <Aviso titulo="No se puede editar" mensaje={f.bloqueada} icono="lock-closed-outline" accion="Volver" iconoAccion="arrow-back" onAccion={volver} />
        ) : esTablet ? (
          <View className="flex-row items-start gap-l">
            <View className="flex-1 gap-l">
              {hojaIngreso}
              {hojaDiagnostico}
            </View>
            <View className="flex-1 gap-l">{hojaPartidas}</View>
          </View>
        ) : (
          <View className="gap-l">
            {hojaIngreso}
            {hojaDiagnostico}
            {hojaPartidas}
          </View>
        )}
      </Pantalla>

      <SelectorVehiculo
        visible={hoja === 'vehiculo'}
        elegido={v?.id ?? null}
        onElegir={(vid) => {
          void f.elegirVehiculo(vid);
          setHoja(null);
        }}
        onCerrar={() => setHoja(null)}
      />
      <SelectorCatalogo
        visible={hoja === 'catalogo'}
        items={f.catalogo}
        elegidos={elegidos}
        onElegir={(item) => {
          f.agregarDelCatalogo(item);
          toast({ texto: `${item.nombre} agregado`, icono: 'add-circle' });
        }}
        onCerrar={() => setHoja(null)}
      />
      {hoja === 'partida' ? (
        <EditorPartida
          key={editando ?? 'nueva'}
          visible
          inicial={editando != null ? f.partidas[editando] : null}
          onGuardar={(p) => {
            f.guardarPartida(p, editando);
            setHoja(null);
          }}
          onCerrar={() => setHoja(null)}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
