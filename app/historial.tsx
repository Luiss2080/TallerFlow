import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { FilaOrden } from '../src/components/FilaOrden';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, VerMas } from '../src/components/ui';
import { agruparPorMes, lineaDeTiempo, type Trabajo } from '../src/db/historial';
import { nombreMes } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { TIPOS_VEHICULO } from '../src/ui/categorias';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const TANDA = 50;
type Filtro = 'todos' | 'entregados' | (typeof TIPOS_VEHICULO)[number]['valor'];

/** HU-05: historial de trabajos con fecha y monto, por mes; busca por placa, cliente o trabajo. */
export default function Historial() {
  const db = useSQLiteContext();
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [cuantos, setCuantos] = useState(TANDA);
  const [lista, setLista] = useState<Trabajo[] | null>(null);
  const hoy = hoyISO();

  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    const tipo = filtro === 'todos' || filtro === 'entregados' ? null : filtro;
    setLista(await lineaDeTiempo(db, { texto: buscado, tipo, soloEntregadas: filtro === 'entregados', limite: cuantos }));
  }, [db, buscado, filtro, cuantos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const grupos = agruparPorMes(lista ?? []);
  const filtrado = !!buscado || filtro !== 'todos';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Historial" subtitulo="Trabajos con fecha y monto" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Placa, cliente, falla o diagnóstico" />
          <Chips<Filtro>
            etiqueta="Filtrar historial"
            deslizable
            valor={filtro}
            onCambiar={(f) => {
              setFiltro(f);
              setCuantos(TANDA);
            }}
            opciones={[{ valor: 'todos', texto: 'Todos' }, { valor: 'entregados', texto: 'Entregados', icono: 'key' }, ...TIPOS_VEHICULO.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))]}
          />
        </Hoja>
      </Aparece>
      {!lista ? (
        <Cargando filas={5} />
      ) : lista.length === 0 ? (
        <Aviso titulo={filtrado ? 'Sin resultados' : 'Todavía no hay trabajos'} mensaje={filtrado ? 'Prueba con otra búsqueda o quita el filtro.' : 'Cada orden que recibas queda aquí con su fecha y monto.'} imagen={filtrado ? imagenes.vacios.busqueda : imagenes.vacios.historial} />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={g.mes} indice={Math.min(gi + 1, 8)} className="gap-s">
            <View className="flex-row items-center justify-between px-xs">
              <Text className="font-extra text-[14px] capitalize text-tinta">{nombreMes(`${g.mes}-01`)}</Text>
              <Text className="text-[12.5px] text-gris">
                {g.items.length} {g.items.length === 1 ? 'trabajo' : 'trabajos'} · {formatearMonto(g.items.reduce((s, t) => s + t.total_calc, 0))}
              </Text>
            </View>
            <Hoja relleno={12}>
              {g.items.map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaOrden o={t} hoy={hoy} onPress={() => router.push(`/orden/${t.id}`)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      {lista && lista.length >= cuantos ? <VerMas restan={TANDA} tanda={TANDA} nombre={['trabajo', 'trabajos']} onPress={() => setCuantos((n) => n + TANDA)} /> : null}
    </Pantalla>
  );
}
