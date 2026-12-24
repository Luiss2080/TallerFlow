import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaVehiculo } from '../src/components/FilaVehiculo';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos, VerMas } from '../src/components/ui';
import { buscarVehiculos, cambiarFavoritoVehiculo, contarVehiculos, type Vehiculo } from '../src/db/vehiculos';
import { hoyISO } from '../src/lib/format';
import { normalizarPlaca } from '../src/lib/orden';
import { TIPOS_VEHICULO } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const TANDA = 40;
type Filtro = 'todos' | 'favoritos' | (typeof TIPOS_VEHICULO)[number]['valor'];

/** HU-01: vehículos y equipos. La placa se busca sin espacios ni mayúsculas (RP-01). */
export default function Vehiculos() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, toast } = useDialogos();
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [lista, setLista] = useState<Vehiculo[] | null>(null);
  const [total, setTotal] = useState(0);
  const [cuantos, setCuantos] = useState(TANDA);
  const [error, setError] = useState(false);
  const hoy = hoyISO();

  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const cargar = useCallback(async () => {
    try {
      const tipo = filtro === 'todos' || filtro === 'favoritos' ? null : filtro;
      const [l, n] = await Promise.all([buscarVehiculos(db, { texto: buscado, tipo, favoritos: filtro === 'favoritos', limite: cuantos }), contarVehiculos(db)]);
      setLista(l);
      setTotal(n);
      setError(false);
    } catch {
      setError(true);
    }
  }, [db, buscado, filtro, cuantos]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function menu(v: Vehiculo) {
    opciones(`${v.placa} · ${v.cliente}`, [
      { icono: 'car-sport-outline', texto: 'Ver ficha', onPress: () => router.push(`/vehiculo/${v.id}`) },
      ...(puede('ordenes') ? [{ icono: 'add-circle-outline' as const, texto: 'Recibir para una orden', onPress: () => router.push(`/orden?vehiculoId=${v.id}`) }] : []),
      {
        icono: v.favorito ? 'star-outline' : 'star',
        texto: v.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
        onPress: () =>
          void cambiarFavoritoVehiculo(db, v.id, !v.favorito).then(async () => {
            await cargar();
            toast({ texto: v.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos', icono: 'star' });
          }),
      },
    ]);
  }

  const exacta = !!buscado.trim() && !!lista?.some((v) => v.placa_norm === normalizarPlaca(buscado));
  const encabezado = (
    <EncabezadoApp
      titulo="Vehículos"
      subtitulo={`${total} ${total === 1 ? 'vehículo o equipo' : 'vehículos y equipos'}`}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={puede('alta_cliente') ? <BotonRedondo icono="add" etiqueta="Registrar vehículo" onPress={() => router.push('/vehiculo')} /> : null}
    />
  );
  const fila = (v: Vehiculo) => <FilaVehiculo v={v} hoy={hoy} onMenu={() => menu(v)} />;

  return (
    <Pantalla encabezado={encabezado} barra="vehiculos">
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Placa, modelo o dueño" />
          <Chips<Filtro>
            etiqueta="Filtrar vehículos"
            deslizable
            valor={filtro}
            onCambiar={(f) => {
              setFiltro(f);
              setCuantos(TANDA);
            }}
            opciones={[{ valor: 'todos', texto: 'Todos' }, { valor: 'favoritos', texto: 'Favoritos', icono: 'star' }, ...TIPOS_VEHICULO.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))]}
          />
        </Hoja>
      </Aparece>
      {buscado.trim() && !exacta && puede('alta_cliente') ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l} className="gap-s">
            <Text className="text-[13.5px] text-gris">La placa {normalizarPlaca(buscado)} no está registrada.</Text>
            <Text className="font-extra text-[15px] text-acento" onPress={() => router.push(`/vehiculo?placa=${encodeURIComponent(buscado.trim())}`)} accessibilityRole="button">
              Registrarla ahora
            </Text>
          </Hoja>
        </Aparece>
      ) : null}
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscado || filtro !== 'todos' ? 'Sin resultados' : 'Todavía no hay vehículos'}
          mensaje={buscado || filtro !== 'todos' ? 'Prueba con otra placa o quita el filtro.' : 'Registra el primer vehículo o equipo con su dueño.'}
          imagen={buscado || filtro !== 'todos' ? (filtro === 'favoritos' ? imagenes.vacios.favoritos : imagenes.vacios.busqueda) : imagenes.vacios.vehiculos}
          accion={!buscado && filtro === 'todos' && puede('alta_cliente') ? 'Registrar vehículo' : undefined}
          iconoAccion="add-circle"
          onAccion={() => router.push('/vehiculo')}
        />
      ) : esTablet ? (
        <View className="flex-row flex-wrap gap-m">
          {lista.map((v, i) => (
            <Aparece key={v.id} indice={i % TANDA} style={{ width: anchoCelda(anchoUtil, columnas, 12) }}>
              <Hoja relleno={espacios.m}>{fila(v)}</Hoja>
            </Aparece>
          ))}
        </View>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {lista.map((v, i) => (
              <View key={v.id}>
                {i > 0 ? <Separador /> : null}
                {fila(v)}
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
      {lista && lista.length >= cuantos ? <VerMas restan={TANDA} tanda={TANDA} nombre={['vehículo', 'vehículos']} onPress={() => setCuantos((n) => n + TANDA)} /> : null}
    </Pantalla>
  );
}
