import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaOrden } from '../../src/components/FilaOrden';
import { FilaVehiculo } from '../../src/components/FilaVehiculo';
import { Text } from '../../src/components/Texto';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, IconoMarca, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { cambiarFavorito, resumenCliente, type ClienteResumen } from '../../src/db/clientes';
import { buscarOrdenes } from '../../src/db/listados';
import type { Orden } from '../../src/db/ordenes';
import { buscarVehiculos, type Vehiculo } from '../../src/db/vehiculos';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono, normalizarTelefono } from '../../src/lib/mensajes';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todas' | 'abiertas' | 'entregado' | 'por_cobrar';
const CUMPLE: Record<Filtro, (x: Orden) => boolean> = {
  todas: () => true,
  abiertas: (x) => ['recibido', 'proceso', 'listo'].includes(x.estado),
  entregado: (x) => x.estado === 'entregado',
  por_cobrar: (x) => x.estado !== 'cancelada' && x.subtotal * (1 - x.descuento / 100) - x.pagado > 0.004,
};

/** Ficha del cliente: sus vehículos, lo facturado, lo que falta cobrar y todas sus órdenes. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, toast } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [cliente, setCliente] = useState<ClienteResumen | null | undefined>(undefined);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [c, lista, vs] = await Promise.all([resumenCliente(db, id), buscarOrdenes(db, { filtro: 'todas', texto: '', orden: 'recientes', clienteId: id, limite: 500 }), buscarVehiculos(db, { clienteId: id, limite: 100 })]);
    setCliente(c);
    setOrdenes(lista);
    setVehiculos(vs);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));
  if (cliente === undefined) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Cargando />
      </Pantalla>
    );
  }
  if (cliente === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Aviso titulo="No se encontró el cliente" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Ver clientes" onAccion={() => router.replace('/clientes')} />
      </Pantalla>
    );
  }

  const c = cliente;
  const telefono = normalizarTelefono(c.telefono);
  const abrir = (url: string) => {
    if (!telefono) return void avisar({ titulo: 'Falta el teléfono', mensaje: `Agrega el celular de ${c.nombre} en «Editar cliente».`, icono: 'call-outline', textoAceptar: 'Entendido' });
    void Linking.openURL(url);
  };

  async function alternarFavorito() {
    const nuevo = !c.favorito;
    await cambiarFavorito(db, c.id, nuevo);
    await cargar();
    toast({ texto: nuevo ? `${c.nombre.split(' ')[0]} está en tus favoritos` : 'Quitado de favoritos', icono: nuevo ? 'star' : 'star-outline', accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !nuevo).then(cargar) } });
  }

  const visibles = ordenes.filter(CUMPLE[filtro]);

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={c.telefono ? mostrarTelefono(c.telefono) : 'Sin teléfono'}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono={c.favorito ? 'star' : 'star-outline'} etiqueta={c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={() => void alternarFavorito()} />
          {puede('editar_cliente') ? <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente', params: { id: String(c.id) } })} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Avatar nombre={c.nombre} tamano={56} />
            <View className="flex-1">
              <Text className="text-[14px] text-gris">{c.porCobrar > 0 ? 'Por cobrar' : 'Facturado en total'}</Text>
              <Text className={`font-extra text-[34px] tracking-[-1px] ${c.porCobrar > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-tinta'}`} numberOfLines={1} adjustsFontSizeToFit>
                {formatearMonto(c.porCobrar > 0 ? c.porCobrar : c.facturado)}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-s">
            <Cifra valor={String(c.vehiculos)} texto="Vehículos" />
            <Cifra valor={String(c.ordenes)} texto="Órdenes" />
            <Cifra valor={formatearMonto(c.facturado)} texto="Facturado" />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-s">
        {puede('alta_cliente') ? <Accion icono="car-sport" texto="Vehículo" onPress={() => router.push(`/vehiculo?clienteId=${c.id}`)} /> : null}
        <Accion icono="logo-whatsapp" texto="WhatsApp" aviso={!telefono} onPress={() => abrir(`https://wa.me/${telefono}`)} />
        <Accion icono="call" texto="Llamar" aviso={!telefono} onPress={() => abrir(`tel:+${telefono}`)} />
      </Aparece>

      <Aparece indice={2} className="gap-m">
        <TituloSeccion titulo="Vehículos" subtitulo={vehiculos.length ? `${vehiculos.length} registrados` : 'Ninguno todavía'} />
        {vehiculos.length ? (
          <Hoja relleno={espacios.m}>
            {vehiculos.map((v, i) => (
              <View key={v.id}>
                {i > 0 ? <Separador /> : null}
                <FilaVehiculo v={v} hoy={hoy} />
              </View>
            ))}
          </Hoja>
        ) : null}
      </Aparece>

      <Aparece indice={3} className="gap-m">
        <TituloSeccion titulo="Órdenes" subtitulo={`${ordenes.length} en total`} />
        <Chips<Filtro>
          etiqueta="Filtrar órdenes del cliente"
          deslizable
          valor={filtro}
          onCambiar={setFiltro}
          opciones={[
            { valor: 'todas', texto: 'Todas', contador: ordenes.length },
            { valor: 'abiertas', texto: 'En el taller', contador: ordenes.filter(CUMPLE.abiertas).length },
            { valor: 'entregado', texto: 'Entregadas', contador: ordenes.filter(CUMPLE.entregado).length },
            { valor: 'por_cobrar', texto: 'Por cobrar', contador: ordenes.filter(CUMPLE.por_cobrar).length },
          ]}
        />
        {visibles.length === 0 ? (
          <Aviso
            titulo={ordenes.length ? 'Nada con este filtro' : 'Todavía no hay órdenes'}
            mensaje={ordenes.length ? undefined : 'Recibe un vehículo de este cliente para abrir la primera orden.'}
            imagen={imagenes.vacios.ordenes}
            accion={ordenes.length || !puede('ordenes') || !vehiculos.length ? undefined : 'Recibir vehículo'}
            iconoAccion="add-circle"
            onAccion={() => router.push(`/orden?vehiculoId=${vehiculos[0]?.id}`)}
          />
        ) : (
          <Hoja relleno={espacios.m}>
            {visibles.map((x, i) => (
              <View key={x.id}>
                {i > 0 ? <Separador /> : null}
                <FilaOrden o={x} hoy={hoy} onPress={() => router.push(`/orden/${x.id}`)} />
              </View>
            ))}
          </Hoja>
        )}
      </Aparece>

      <Aparece indice={4}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Datos" />
          <FilaDato etiqueta="Última orden" valor={c.ultima ? fechaCorta(c.ultima) : '—'} />
          <FilaDato etiqueta="Cliente desde" valor={c.creado_en ? fechaCorta(c.creado_en) : '—'} separador={!!c.nota} />
          {c.nota ? <FilaDato etiqueta="Nota" valor={c.nota} separador={false} /> : null}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

function Cifra({ valor, texto }: { valor: string; texto: string }) {
  return (
    <View className="flex-1 items-center rounded-campo bg-fondo px-s py-m" accessible accessibilityLabel={`${texto}: ${valor}`}>
      <Text className="font-extra text-[19px] text-acento">{valor}</Text>
      <Text className="text-center text-[11.5px] text-gris">{texto}</Text>
    </View>
  );
}

function Accion({ icono, texto, onPress, aviso }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void; aviso?: boolean }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={texto} className="flex-1 items-center gap-[6px] rounded-boton bg-superficie py-m shadow-tarjeta">
      <View>
        <IconoMarca icono={icono} tamano={46} />
        {aviso ? (
          <View className="absolute -right-[4px] -top-[4px] h-[18px] w-[18px] items-center justify-center rounded-[9px] border-[2px] border-superficie bg-aviso">
            <Ionicons name="alert" size={11} color={colores.blanco} />
          </View>
        ) : null}
      </View>
      <Text className="font-extra text-[13px] text-tinta">{texto}</Text>
    </Pulsa>
  );
}
