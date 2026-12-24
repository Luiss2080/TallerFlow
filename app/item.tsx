import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarItem, guardarItem, itemConNombre, obtenerItem, type ItemCatalogo } from '../src/db/catalogo';
import { MENSAJES } from '../src/lib/orden';
import { montoParaCampo } from '../src/lib/format';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { CATEGORIAS, TIPOS_PARTIDA, UNIDADES, type TipoPartida } from '../src/ui/categorias';
import { imagenCategoria } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Alta y edición de un ítem del catálogo. Cambiar el precio no toca órdenes guardadas. */
export default function ItemFormulario() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [original, setOriginal] = useState<ItemCatalogo | null>(null);
  const [cargando, setCargando] = useState(id != null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [tipo, setTipo] = useState<TipoPartida>('repuesto');
  const [unidad, setUnidad] = useState<string>('unidad');
  const [categoria, setCategoria] = useState<string>('plomeria');
  const [errores, setErrores] = useState<{ nombre?: string; precio?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (id == null) return;
    void obtenerItem(db, id).then((i) => {
      setOriginal(i);
      if (i) {
        setNombre(i.nombre);
        setPrecio(montoParaCampo(i.precio));
        setTipo(i.tipo as TipoPartida);
        setUnidad(i.unidad ?? 'unidad');
        setCategoria(i.categoria);
      }
      setCargando(false);
    });
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/catalogo'));

  async function guardar() {
    const e: typeof errores = {};
    const eN = validarNombre(nombre, { minimo: 2, maximo: 80 });
    if (eN) e.nombre = eN;
    const rP = validarMonto(precio, { maximo: 1000000 });
    if ('error' in rP) e.precio = rP.error;
    if (!eN && (await itemConNombre(db, nombre, id))) e.nombre = 'Ya hay un ítem con ese nombre';
    setErrores(e);
    if (Object.keys(e).length || 'error' in rP) return;
    setGuardando(true);
    try {
      await guardarItem(db, { nombre, precio: rP.valor, unidad, tipo, categoria }, id);
      if (original && original.precio !== rP.valor && original.usos) await avisar({ titulo: 'Precio actualizado', mensaje: MENSAJES.catalogo, tipo: 'exito' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!original) return;
    const ok = await confirmar({
      titulo: `¿Borrar «${original.nombre}»?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.${original.usos ? ' Las órdenes que lo usan conservan su detalle y precio.' : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarItem(db, original.id);
    volver();
  }

  const encabezado = <EncabezadoApp titulo={id != null ? 'Editar ítem' : 'Nuevo ítem'} subtitulo="Aparece al cargar repuestos en una orden" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={id != null ? 'Guardar cambios' : 'Guardar ítem'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={cargando} />}>
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="h-[96px] w-[96px] items-center justify-center self-center rounded-tarjeta bg-marca-suave">
                  <Image source={imagenCategoria(categoria)} style={{ width: 84, height: 84 }} accessibilityIgnoresInvertColors />
                </View>
                <Chips<TipoPartida> etiqueta="Tipo" valor={tipo} onCambiar={setTipo} opciones={TIPOS_PARTIDA.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
                <Campo etiqueta="Nombre" icono="pricetag" placeholder={tipo === 'repuesto' ? 'Ej.: Filtro de aceite' : 'Ej.: Cambio de pastillas'} value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={80} />
                <Campo etiqueta="Precio" icono="cash-outline" placeholder="0" keyboardType="decimal-pad" sufijo="Bs" value={precio} onChangeText={setPrecio} error={errores.precio} ayuda={original?.usos ? MENSAJES.catalogo : undefined} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-m">
                <TituloSeccion titulo="Unidad y rubro" />
                <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Se cobra por</Text>
                <Chips<string> etiqueta="Unidad" deslizable valor={unidad} onCambiar={setUnidad} opciones={UNIDADES.map((u) => ({ valor: u, texto: u }))} />
                <Text className="ml-[4px] text-[13px] font-negrita text-tinta">Rubro</Text>
                <Chips<string> etiqueta="Rubro" valor={categoria} onCambiar={setCategoria} opciones={CATEGORIAS.map((c) => ({ valor: c.valor as string, texto: c.texto, icono: c.icono }))} />
              </Hoja>
            </Aparece>
            {original ? (
              <Aparece indice={2}>
                <BotonDegradado texto="Borrar ítem" icono="trash-outline" variante="peligro" onPress={() => void borrar()} />
              </Aparece>
            ) : null}
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
