import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { normalizar } from '../src/components/orden/SelectorCatalogo';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { cambiarActivoItem, cargarCatalogoSugerido, listarCatalogo, type ItemCatalogo } from '../src/db/catalogo';
import { MENSAJES } from '../src/lib/orden';
import { formatearMonto } from '../src/lib/format';
import { CATEGORIAS, nombreCategoria, TIPOS_PARTIDA } from '../src/ui/categorias';
import { useDiseno } from '../src/ui/diseno';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Catálogo de precios (F1-T3): repuestos y mano de obra por rubro, para cargarlos en la orden con un toque. */
export default function Catalogo() {
  const db = useSQLiteContext();
  const { avisar, opciones, toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [lista, setLista] = useState<ItemCatalogo[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [rubro, setRubro] = useState('todos');
  const [tipo, setTipo] = useState('todos');
  const [verPausados, setVerPausados] = useState(false);

  const cargar = useCallback(async () => setLista(await listarCatalogo(db, { inactivos: true })), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = useMemo(() => {
    const q = normalizar(buscar.trim());
    return (lista ?? []).filter((i) => (verPausados ? !i.activo : !!i.activo) && (rubro === 'todos' || i.categoria === rubro) && (tipo === 'todos' || i.tipo === tipo) && (!q || normalizar(i.nombre).includes(q)));
  }, [lista, buscar, rubro, tipo, verPausados]);

  async function sugerido() {
    const n = await cargarCatalogoSugerido(db);
    await cargar();
    void avisar({ titulo: 'Catálogo cargado', mensaje: `Se agregaron ${n} repuestos y servicios. Ajusta los precios a los tuyos.`, tipo: 'exito' });
  }

  function menu(i: ItemCatalogo) {
    opciones(i.nombre, [
      { icono: 'create-outline', texto: 'Editar', onPress: () => router.push(`/item?id=${i.id}`) },
      {
        icono: i.activo ? 'pause-circle-outline' : 'play-circle-outline',
        texto: i.activo ? 'Pausar (no aparece en las órdenes)' : 'Volver a usar',
        onPress: () =>
          void cambiarActivoItem(db, i.id, !i.activo).then(async () => {
            await cargar();
            toast({ texto: i.activo ? 'Ítem pausado' : 'Ítem activo', icono: 'pricetag', accion: { texto: 'Deshacer', onPress: () => void cambiarActivoItem(db, i.id, !!i.activo).then(cargar) } });
          }),
      },
    ]);
  }

  const activos = (lista ?? []).filter((i) => i.activo);
  const pausados = (lista ?? []).length - activos.length;
  const encabezado = (
    <EncabezadoApp
      titulo="Catálogo de precios"
      subtitulo={lista ? `${activos.length} repuestos y servicios` : 'Repuestos y mano de obra'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))}
      acciones={<BotonRedondo icono="add" etiqueta="Nuevo ítem" onPress={() => router.push('/item')} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <>
          <Aviso titulo="Tu catálogo está vacío" mensaje="Guarda los repuestos y trabajos que más usas para agregarlos con un toque. Puedes empezar con un catálogo sugerido." imagen={imagenes.vacios.catalogo} accion="Cargar catálogo sugerido" iconoAccion="sparkles" onAccion={() => void sugerido()} />
          <BotonDegradado texto="Agregar un ítem" icono="add" variante="contorno" onPress={() => router.push('/item')} />
        </>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} className="gap-m">
              <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar repuesto o trabajo" />
              <Chips<string> etiqueta="Tipo" valor={tipo} onCambiar={setTipo} opciones={[{ valor: 'todos', texto: 'Todo' }, ...TIPOS_PARTIDA.map((t) => ({ valor: t.valor as string, texto: t.plural, icono: t.icono }))]} />
              <Chips<string>
                etiqueta="Filtrar por rubro"
                deslizable
                valor={rubro}
                onCambiar={setRubro}
                opciones={[{ valor: 'todos', texto: 'Todos', contador: activos.length }, ...CATEGORIAS.filter((c) => lista.some((i) => i.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto, contador: activos.filter((i) => i.categoria === c.valor).length }))]}
              />
              {pausados ? <Chips<string> etiqueta="Ver pausados" valor={verPausados ? 'si' : 'no'} onCambiar={(v) => setVerPausados(v === 'si')} opciones={[{ valor: 'no', texto: 'En uso' }, { valor: 'si', texto: 'Pausados', contador: pausados }]} /> : null}
              <Text className="text-[12.5px] text-gris">{MENSAJES.catalogo}</Text>
            </Hoja>
          </Aparece>
          {visibles.length === 0 ? (
            <Aviso titulo="Sin resultados" mensaje="No hay ítems con ese nombre o en ese rubro." imagen={imagenes.vacios.busqueda} />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m} className={esTablet ? 'flex-row flex-wrap' : ''}>
                {visibles.map((i, k) => (
                  <View key={i.id} className={esTablet ? 'w-1/2 px-s' : ''}>
                    {k > 0 && !(esTablet && k < 2) ? <Separador /> : null}
                    <OpcionHoja
                      icono="pricetag"
                      imagen={imagenCategoria(i.categoria)}
                      texto={i.nombre}
                      detalle={`${i.tipo === 'mano_obra' ? 'Mano de obra' : 'Repuesto'} · ${nombreCategoria(i.categoria)} · por ${i.unidad ?? 'unidad'}${i.usos ? ` · usado ${i.usos} ${i.usos === 1 ? 'vez' : 'veces'}` : ''}`}
                      derecha={<Text className="font-extra text-[15px] text-acento">{formatearMonto(i.precio)}</Text>}
                      onPress={() => menu(i)}
                    />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
