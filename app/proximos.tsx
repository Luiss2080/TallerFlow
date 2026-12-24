import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { FilaProximo } from '../src/components/FilaProximo';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador } from '../src/components/ui';
import { listarProximos, type ProximoServicio } from '../src/db/proximos';
import { hoyISO } from '../src/lib/format';
import { estadoProximo, ordenarProximos, type EstadoProximo } from '../src/lib/proximos';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | EstadoProximo;

/** HU-06: próximos servicios del taller: vencidos primero, recordar por WhatsApp o reprogramar (RP-06). */
export default function Proximos() {
  const db = useSQLiteContext();
  const [lista, setLista] = useState<ProximoServicio[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const hoy = hoyISO();

  const cargar = useCallback(async () => setLista(await listarProximos(db, { activos: true })), [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const ordenados = useMemo(() => ordenarProximos(lista ?? [], hoy), [lista, hoy]);
  const visibles = ordenados.filter((p) => filtro === 'todos' || estadoProximo(p, hoy) === filtro);
  const contar = (f: EstadoProximo) => ordenados.filter((p) => estadoProximo(p, hoy) === f).length;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Próximos servicios" subtitulo="Recordatorios de mantenimiento" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}>
      {!lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso titulo="No hay servicios programados" mensaje="Al entregar un vehículo puedes programar su próximo cambio de aceite o mantenimiento. El teléfono te avisa ese día." imagen={imagenes.vacios.proximos} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l}>
              <Chips<Filtro>
                etiqueta="Filtrar próximos"
                deslizable
                valor={filtro}
                onCambiar={setFiltro}
                opciones={[
                  { valor: 'todos', texto: 'Todos', contador: ordenados.length },
                  { valor: 'vencido', texto: 'Vencidos', contador: contar('vencido') },
                  { valor: 'pronto', texto: 'Esta semana', contador: contar('pronto') },
                  { valor: 'programado', texto: 'Programados', contador: contar('programado') },
                  { valor: 'contactado', texto: 'Contactados', contador: contar('contactado') },
                ]}
              />
            </Hoja>
          </Aparece>
          {visibles.length === 0 ? (
            <Text className="text-center text-[13.5px] text-gris">Ningún servicio en este filtro.</Text>
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                {visibles.map((p, i) => (
                  <View key={p.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaProximo p={p} hoy={hoy} alCambiar={cargar} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
          <Text className="text-center text-[12.5px] text-gris">Toca un servicio para recordarlo por WhatsApp o reprogramarlo.</Text>
        </>
      )}
    </Pantalla>
  );
}
