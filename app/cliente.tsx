import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarCliente, clienteConNombre, guardarCliente, resumenCliente, type ClienteResumen } from '../src/db/clientes';
import { formatearMonto } from '../src/lib/format';
import { validarTelefono } from '../src/lib/mensajes';
import { validarNombre } from '../src/lib/validacion';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'telefono' | 'nota', string>>;

/** Alta y edición de un cliente (F1-T2): nombre, celular para WhatsApp, dirección del trabajo y nota. */
export default function ClienteFormulario() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const editando = id != null;

  const [original, setOriginal] = useState<ClienteResumen | null>(null);
  const [cargando, setCargando] = useState(editando);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (id == null) return;
    void resumenCliente(db, id).then((c) => {
      setOriginal(c);
      if (c) {
        setNombre(c.nombre);
        setTelefono(c.telefono ?? '');
        setNota(c.nota ?? '');
      }
      setCargando(false);
    });
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));

  async function guardar() {
    const e: Errores = {};
    const eNombre = validarNombre(nombre, { minimo: 2, maximo: 60 });
    if (eNombre) e.nombre = eNombre;
    const eTel = validarTelefono(telefono);
    if (eTel) e.telefono = eTel;
    if (nota.length > 300) e.nota = 'Usa como máximo 300 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;

    const repetido = await clienteConNombre(db, nombre, id);
    if (
      repetido &&
      !(await confirmar({
        titulo: 'Nombre repetido',
        mensaje: `Ya tienes un cliente llamado «${repetido.nombre}». ¿Guardar igual? Agrega la zona o la empresa para distinguirlos.`,
        icono: 'people-outline',
        textoAceptar: 'Guardar igual',
      }))
    )
      return;

    setGuardando(true);
    try {
      const nuevoId = await guardarCliente(db, { nombre, telefono: telefono || null, nota: nota || null }, id);
      await avisar({ titulo: 'Guardado correctamente.', mensaje: editando ? undefined : 'Ahora registra su vehículo para recibirlo.', tipo: 'exito' });
      if (editando) volver();
      else router.replace(`/cliente/${nuevoId}`);
    } catch (err) {
      console.error(err);
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!original) return;
    const ok = await confirmar({
      titulo: `¿Borrar a ${original.nombre}?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. Se borran también sus ${original.vehiculos} vehículos, sus ${original.ordenes} órdenes y sus cobros.${original.porCobrar > 0 ? ` Todavía le falta pagar ${formatearMonto(original.porCobrar)}.` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    try {
      await borrarCliente(db, original.id);
      router.replace('/clientes');
    } catch {
      void avisar({ titulo: 'No se pudo borrar. Intenta de nuevo.', tipo: 'error' });
    }
  }

  const encabezado = <EncabezadoApp titulo={editando ? 'Editar cliente' : 'Nuevo cliente'} subtitulo={editando ? original?.nombre : 'Dueño de uno o más vehículos'} onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar cliente'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={cargando} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                <TituloSeccion titulo="Datos del cliente" subtitulo="Solo el nombre es obligatorio" />
                <Campo etiqueta="Nombre" icono="person" placeholder="Ej.: Marcela Quispe" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" maxLength={60} />
                <Campo etiqueta="Celular (para WhatsApp)" icono="call" placeholder="Ej.: 71234567" value={telefono} onChangeText={setTelefono} error={errores.telefono} keyboardType="phone-pad" ayuda="Sin celular no se le puede avisar por WhatsApp." />
                <Campo etiqueta="Nota" icono="document-text" placeholder="Ej.: Prefiere que lo llamen en la tarde" value={nota} onChangeText={setNota} error={errores.nota} multiline maxLength={300} />
              </Hoja>
            </Aparece>
            {editando && original && puede('borrar_cliente') ? (
              <Aparece indice={1}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
                  <TituloSeccion titulo="Más opciones" />
                  <View>
                    <BotonDegradado texto="Borrar cliente" icono="trash-outline" variante="peligro" onPress={() => void borrar()} />
                  </View>
                </Hoja>
              </Aparece>
            ) : null}
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
