import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { clienteConNombre, guardarCliente, type ClienteResumen } from '../../db/clientes';
import { mostrarTelefono, validarTelefono } from '../../lib/mensajes';
import { validarNombre } from '../../lib/validacion';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Avatar, BotonDegradado, Buscador, Campo, HojaApp, Pulsa, Separador } from '../ui';
import { normalizar } from './SelectorCatalogo';

type Props = { visible: boolean; clientes: ClienteResumen[]; elegido: number | null; onElegir: (id: number, nombre: string) => void; onCerrar: () => void; onCreado: () => Promise<void> };

/** Hoja para elegir al cliente (favoritos primero) o crearlo ahí mismo con nombre y celular. */
export function SelectorCliente({ visible, clientes, elegido, onElegir, onCerrar, onCreado }: Props) {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const [buscar, setBuscar] = useState('');
  const [nuevo, setNuevo] = useState(false);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [errores, setErrores] = useState<{ nombre?: string; telefono?: string }>({});
  const [guardando, setGuardando] = useState(false);

  const filtrados = useMemo(() => {
    const q = normalizar(buscar.trim());
    return clientes.filter((c) => !q || normalizar(c.nombre).includes(q) || (c.telefono ?? '').includes(q));
  }, [clientes, buscar]);

  async function crear() {
    const e = { nombre: validarNombre(nombre, { minimo: 2 }) ?? undefined, telefono: validarTelefono(telefono) ?? undefined };
    if (!e.nombre && (await clienteConNombre(db, nombre))) e.nombre = 'Ya existe un cliente con ese nombre: búscalo en la lista';
    setErrores(e);
    if (e.nombre || e.telefono) return;
    setGuardando(true);
    try {
      const id = await guardarCliente(db, { nombre, telefono: telefono || null, nota: null });
      await onCreado();
      onElegir(id, nombre.trim());
      setNuevo(false);
      setNombre('');
      setTelefono('');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <HojaApp visible={visible} titulo={nuevo ? 'Cliente nuevo' : 'Elegir cliente'} subtitulo={nuevo ? 'Solo lo necesario para recibir el vehículo' : `${clientes.length} clientes`} onCerrar={onCerrar}>
      {nuevo ? (
        <View className="gap-m pt-m">
          <Campo etiqueta="Nombre" icono="person-outline" placeholder="Nombre y apellido o empresa" value={nombre} onChangeText={setNombre} error={errores.nombre} autoFocus />
          <Campo etiqueta="Celular (opcional)" icono="call-outline" placeholder="71234567" keyboardType="phone-pad" value={telefono} onChangeText={setTelefono} error={errores.telefono} ayuda="Para avisarle por WhatsApp" />
          <BotonDegradado texto="Guardar y elegir" icono="person-add" onPress={() => void crear()} cargando={guardando} />
          <BotonDegradado texto="Volver a la lista" variante="contorno" icono="arrow-back" onPress={() => setNuevo(false)} />
        </View>
      ) : (
        <View className="gap-m pt-m">
          <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar por nombre o celular" />
          <Pulsa onPress={() => setNuevo(true)} accessibilityLabel="Crear cliente nuevo" className="min-h-[52px] flex-row items-center gap-m rounded-pildora border-[1.5px] border-dashed border-marca px-l">
            <Ionicons name="person-add" size={20} color={pal.acento} />
            <Text className="font-extra text-[15px] text-acento">Cliente nuevo</Text>
          </Pulsa>
          {filtrados.length === 0 ? <Text className="text-[13.5px] text-gris">{clientes.length ? 'Nadie con ese nombre. Créalo con «Cliente nuevo».' : 'Todavía no tienes clientes. Crea el primero.'}</Text> : null}
          <View>
            {filtrados.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <Pulsa onPress={() => onElegir(c.id, c.nombre)} accessibilityLabel={c.nombre} accessibilityState={{ selected: c.id === elegido }} className="min-h-[60px] flex-row items-center gap-m py-s">
                  <Avatar nombre={c.nombre} />
                  <View className="flex-1">
                    <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                      {c.nombre}
                    </Text>
                    <Text className="text-[12.5px] text-gris">{c.telefono ? mostrarTelefono(c.telefono) : 'Sin celular'}</Text>
                  </View>
                  {c.favorito ? <Ionicons name="star" size={18} color={pal.aviso} /> : null}
                  {c.id === elegido ? <Ionicons name="checkmark-circle" size={22} color={pal.acento} /> : null}
                </Pulsa>
              </View>
            ))}
          </View>
        </View>
      )}
    </HojaApp>
  );
}
