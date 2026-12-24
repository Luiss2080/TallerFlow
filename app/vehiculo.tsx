import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { SelectorCliente } from '../src/components/orden/SelectorCliente';
import { Aparece, Avatar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarClientes, type ClienteResumen } from '../src/db/clientes';
import { guardarVehiculo, obtenerVehiculo, vehiculoPorPlaca } from '../src/db/vehiculos';
import { leerKm, MENSAJES, validarPlaca } from '../src/lib/orden';
import { TIPOS_VEHICULO, type TipoVehiculo } from '../src/ui/categorias';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'placa' | 'cliente' | 'anio' | 'km', string>>;

/** HU-01: alta y edición del vehículo o equipo con su dueño. La placa no se repite (RP-01). */
export default function VehiculoFormulario() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { avisar, toast } = useDialogos();
  const params = useLocalSearchParams<{ id?: string; clienteId?: string; placa?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [cargando, setCargando] = useState(true);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(params.clienteId ? Number(params.clienteId) : null);
  const [placa, setPlaca] = useState(params.placa?.toUpperCase() ?? '');
  const [tipo, setTipo] = useState<TipoVehiculo>('auto');
  const [modelo, setModelo] = useState('');
  const [anio, setAnio] = useState('');
  const [color, setColor] = useState('');
  const [km, setKm] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [hoja, setHoja] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cargarClientes = useCallback(async () => setClientes(await listarClientes(db)), [db]);

  useEffect(() => {
    (async () => {
      await cargarClientes();
      if (id != null) {
        const v = await obtenerVehiculo(db, id);
        if (v) {
          setClienteId(v.cliente_id);
          setPlaca(v.placa);
          setTipo((v.tipo as TipoVehiculo) ?? 'auto');
          setModelo(v.modelo ?? '');
          setAnio(v.anio ? String(v.anio) : '');
          setColor(v.color ?? '');
          setKm(v.km != null ? String(v.km) : '');
          setNota(v.nota ?? '');
        }
      }
      setCargando(false);
    })().catch(() => setCargando(false));
  }, [db, id, cargarClientes]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/vehiculos'));
  const dueno = clientes.find((c) => c.id === clienteId);

  async function guardar() {
    const e: Errores = { placa: validarPlaca(placa) ?? undefined, cliente: clienteId ? undefined : 'Elige al dueño o créalo' };
    const a = anio.trim() ? Number(anio) : null;
    if (a != null && (!Number.isInteger(a) || a < 1950 || a > new Date().getFullYear() + 1)) e.anio = 'Escribe un año válido';
    if (km.trim() && !/^[\d.\s]+$/.test(km.trim())) e.km = 'Escribe el kilometraje en números';
    if (!e.placa && (await vehiculoPorPlaca(db, placa, id))) e.placa = MENSAJES.rp01;
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      const nuevo = await guardarVehiculo(db, { clienteId: clienteId!, placa, tipo, modelo: modelo.trim() || null, anio: a, color: color.trim() || null, km: leerKm(km), nota: nota.trim() || null }, id);
      toast({ texto: id != null ? 'Cambios guardados.' : 'Vehículo registrado.', icono: 'checkmark-circle' });
      if (id != null) volver();
      else router.replace(`/vehiculo/${nuevo}`);
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={id != null ? 'Editar vehículo' : 'Registrar vehículo'} subtitulo="Vehículo o equipo con su dueño" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={id != null ? 'Guardar cambios' : 'Registrar'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={cargando} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Datos del vehículo" subtitulo="La placa se compara sin espacios ni mayúsculas" />
                <Campo etiqueta="Placa o número de serie" icono="barcode-outline" placeholder="Ej.: 4521-KTR" autoCapitalize="characters" value={placa} onChangeText={setPlaca} error={errores.placa} maxLength={14} />
                <Chips<TipoVehiculo> etiqueta="Tipo" valor={tipo} onCambiar={setTipo} opciones={TIPOS_VEHICULO.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
                <Campo etiqueta="Modelo (opcional)" icono="car-outline" placeholder="Ej.: Sedán 1.6" value={modelo} onChangeText={setModelo} maxLength={60} />
                <View className="flex-row gap-m">
                  <View className="flex-1">
                    <Campo etiqueta="Año" icono="calendar-outline" placeholder="2016" keyboardType="number-pad" value={anio} onChangeText={setAnio} error={errores.anio} maxLength={4} />
                  </View>
                  <View className="flex-1">
                    <Campo etiqueta="Color" icono="color-palette-outline" placeholder="Gris" value={color} onChangeText={setColor} maxLength={20} />
                  </View>
                </View>
                <Campo etiqueta="Kilometraje actual (opcional)" icono="speedometer-outline" placeholder="Ej.: 118.400" keyboardType="number-pad" sufijo="km" value={km} onChangeText={setKm} error={errores.km} />
                <Campo etiqueta="Nota (opcional)" icono="document-text-outline" placeholder="Ej.: Usa aceite sintético" value={nota} onChangeText={setNota} multiline maxLength={200} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-s">
                <TituloSeccion titulo="Dueño" subtitulo="A quien se le avisa por WhatsApp" />
                <Pulsa
                  onPress={() => setHoja(true)}
                  accessibilityLabel={dueno ? `Dueño: ${dueno.nombre}. Tocar para cambiar` : 'Elegir dueño'}
                  className={`min-h-[58px] flex-row items-center gap-m rounded-pildora border-[1.5px] bg-fondo px-[10px] ${errores.cliente ? 'border-peligro' : 'border-linea'}`}
                >
                  {dueno ? (
                    <Avatar nombre={dueno.nombre} tamano={40} />
                  ) : (
                    <View className="h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave">
                      <Ionicons name="person-add" size={19} color={pal.acento} />
                    </View>
                  )}
                  <Text className={`flex-1 text-[15px] ${dueno ? 'font-extra text-tinta' : 'text-gris'}`} numberOfLines={1}>
                    {dueno?.nombre ?? 'Elegir o crear cliente'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={pal.gris} />
                </Pulsa>
                {errores.cliente ? <TextoError texto={errores.cliente} /> : null}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
      <SelectorCliente
        visible={hoja}
        clientes={clientes}
        elegido={clienteId}
        onCreado={cargarClientes}
        onElegir={(cid) => {
          setClienteId(cid);
          setErrores((e) => ({ ...e, cliente: undefined }));
          setHoja(false);
        }}
        onCerrar={() => setHoja(false)}
      />
    </KeyboardAvoidingView>
  );
}
