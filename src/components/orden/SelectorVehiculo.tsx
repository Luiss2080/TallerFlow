import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { clienteConNombre, guardarCliente } from '../../db/clientes';
import { buscarVehiculos, guardarVehiculo, vehiculoPorPlaca, type Vehiculo } from '../../db/vehiculos';
import { validarTelefono } from '../../lib/mensajes';
import { MENSAJES, normalizarPlaca, validarPlaca } from '../../lib/orden';
import { validarNombre } from '../../lib/validacion';
import { iconoTipoVehiculo, TIPOS_VEHICULO, type TipoVehiculo } from '../../ui/categorias';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { BotonDegradado, Buscador, Campo, Chips, HojaApp, Pulsa, Separador } from '../ui';

type Props = { visible: boolean; elegido: number | null; onElegir: (id: number) => void; onCerrar: () => void };
type Errores = Partial<Record<'placa' | 'nombre' | 'telefono', string>>;

/**
 * HU-01: busca el vehículo por placa (sin espacios ni mayúsculas) o lo registra con su dueño ahí mismo.
 * Si el dueño ya es cliente (mismo nombre), se usa ese cliente.
 */
export function SelectorVehiculo({ visible, elegido, onElegir, onCerrar }: Props) {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const [buscar, setBuscar] = useState('');
  const [lista, setLista] = useState<Vehiculo[]>([]);
  const [nuevo, setNuevo] = useState(false);
  const [placa, setPlaca] = useState('');
  const [tipo, setTipo] = useState<TipoVehiculo>('auto');
  const [modelo, setModelo] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let vivo = true;
    void buscarVehiculos(db, { texto: buscar, limite: 30 }).then((r) => vivo && setLista(r));
    return () => {
      vivo = false;
    };
  }, [db, buscar, visible]);

  function abrirNuevo() {
    setPlaca(buscar.trim().toUpperCase());
    setErrores({});
    setNuevo(true);
  }

  async function crear() {
    const e: Errores = { placa: validarPlaca(placa) ?? undefined, nombre: validarNombre(nombre, { minimo: 2 }) ?? undefined, telefono: validarTelefono(telefono) ?? undefined };
    if (!e.placa && (await vehiculoPorPlaca(db, placa))) e.placa = MENSAJES.rp01;
    setErrores(e);
    if (e.placa || e.nombre || e.telefono) return;
    setGuardando(true);
    try {
      const existente = await clienteConNombre(db, nombre);
      const clienteId = existente?.id ?? (await guardarCliente(db, { nombre, telefono: telefono || null, nota: null }));
      const id = await guardarVehiculo(db, { clienteId, placa, tipo, modelo: modelo.trim() || null, anio: null, color: null, km: null, nota: null });
      onElegir(id);
      setNuevo(false);
      setPlaca('');
      setModelo('');
      setNombre('');
      setTelefono('');
    } catch (err) {
      setErrores({ placa: err instanceof Error ? err.message : 'No se pudo guardar' });
    } finally {
      setGuardando(false);
    }
  }

  const exacto = buscar.trim() && lista.some((v) => v.placa_norm === normalizarPlaca(buscar));

  return (
    <HojaApp visible={visible} titulo={nuevo ? 'Vehículo nuevo' : 'Elegir vehículo'} subtitulo={nuevo ? 'Con su dueño, para avisarle por WhatsApp' : 'Busca por placa, modelo o dueño'} onCerrar={onCerrar}>
      {nuevo ? (
        <View className="gap-m pt-m">
          <Campo etiqueta="Placa o número de serie" icono="barcode-outline" placeholder="Ej.: 4521-KTR" autoCapitalize="characters" value={placa} onChangeText={setPlaca} error={errores.placa} autoFocus maxLength={14} />
          <Chips<TipoVehiculo> etiqueta="Tipo" valor={tipo} onCambiar={setTipo} opciones={TIPOS_VEHICULO.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
          <Campo etiqueta="Modelo (opcional)" icono="car-outline" placeholder="Ej.: Sedán 1.6 2016" value={modelo} onChangeText={setModelo} maxLength={60} />
          <Campo etiqueta="Dueño" icono="person-outline" placeholder="Nombre y apellido o empresa" value={nombre} onChangeText={setNombre} error={errores.nombre} ayuda="Si ya es cliente, escribe su nombre igual y se usa el mismo" />
          <Campo etiqueta="Celular del dueño (opcional)" icono="call-outline" placeholder="71234567" keyboardType="phone-pad" value={telefono} onChangeText={setTelefono} error={errores.telefono} />
          <BotonDegradado texto="Guardar y elegir" icono="checkmark" onPress={() => void crear()} cargando={guardando} />
          <BotonDegradado texto="Volver a la lista" variante="contorno" icono="arrow-back" onPress={() => setNuevo(false)} />
        </View>
      ) : (
        <View className="gap-m pt-m">
          <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Placa, modelo o dueño" />
          {!exacto ? (
            <Pulsa onPress={abrirNuevo} accessibilityLabel="Registrar vehículo nuevo" className="min-h-[52px] flex-row items-center gap-m rounded-pildora border-[1.5px] border-dashed border-marca px-l">
              <Ionicons name="add-circle" size={20} color={pal.acento} />
              <Text className="flex-1 font-extra text-[15px] text-acento" numberOfLines={1}>
                {buscar.trim() ? `Registrar ${buscar.trim().toUpperCase()}` : 'Vehículo nuevo'}
              </Text>
            </Pulsa>
          ) : null}
          {lista.length === 0 ? <Text className="text-[13.5px] text-gris">{buscar.trim() ? 'No hay vehículos con esa placa. Regístralo arriba.' : 'Todavía no tienes vehículos. Registra el primero.'}</Text> : null}
          <View>
            {lista.map((v, i) => (
              <View key={v.id}>
                {i > 0 ? <Separador /> : null}
                <Pulsa onPress={() => onElegir(v.id)} accessibilityLabel={`${v.placa}, ${v.cliente}`} accessibilityState={{ selected: v.id === elegido }} className="min-h-[60px] flex-row items-center gap-m py-s">
                  <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
                    <Ionicons name={iconoTipoVehiculo(v.tipo)} size={21} color={pal.acento} />
                  </View>
                  <View className="flex-1">
                    <Text className="font-extra text-[15px] tracking-[0.5px] text-tinta" numberOfLines={1}>
                      {v.placa}
                    </Text>
                    <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                      {[v.modelo, v.cliente].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  {v.abiertas ? <Text className="font-negrita text-[12px] text-acento">En taller</Text> : null}
                  {v.id === elegido ? <Ionicons name="checkmark-circle" size={22} color={pal.acento} /> : null}
                </Pulsa>
              </View>
            ))}
          </View>
        </View>
      )}
    </HojaApp>
  );
}
