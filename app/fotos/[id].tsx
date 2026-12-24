import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EncabezadoApp, HojaApp, Pantalla, Pulsa, useDialogos } from '../../src/components/ui';
import { useCamara } from '../../src/components/useCamara';
import { agregarFoto, borrarFoto, editarNotaFoto, listarFotos, type Foto } from '../../src/db/fotos';
import { obtenerOrden, type Orden } from '../../src/db/ordenes';
import { fechaAmigable } from '../../src/lib/fechas';
import { hoyISO } from '../../src/lib/format';
import { esSoloLectura, numeroOrden } from '../../src/lib/orden';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';

/** HU-02: fotos del ingreso con fecha y nota. Sin permiso de cámara la orden sigue igual (RP-02). */
export default function FotosOrden() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { confirmar, toast, avisar } = useDialogos();
  const { elegir } = useCamara();
  const { anchoUtil, esTablet } = useDiseno();
  const [o, setO] = useState<Orden | null | undefined>(undefined);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [abierta, setAbierta] = useState<Foto | null>(null);
  const [nota, setNota] = useState('');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [orden, lista] = await Promise.all([obtenerOrden(db, id), listarFotos(db, id)]);
    setO(orden);
    setFotos(lista);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const lectura = o ? esSoloLectura(o.estado) : true;
  const columnas = esTablet ? 4 : 2;
  const lado = Math.floor((anchoUtil - (columnas - 1) * 12) / columnas);

  function agregar() {
    elegir(async (uri) => {
      try {
        await agregarFoto(db, { ordenId: id, uri, nota: null });
        toast({ texto: 'Foto guardada', icono: 'camera' });
        await cargar();
      } catch (e) {
        void avisar({ titulo: 'No se pudo guardar la foto', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
      }
    });
  }

  async function guardarNota() {
    if (!abierta) return;
    await editarNotaFoto(db, abierta.id, id, nota.trim());
    setAbierta(null);
    await cargar();
  }

  async function quitar() {
    if (!abierta) return;
    if (!(await confirmar({ titulo: '¿Borrar esta foto?', mensaje: 'Esta acción no se puede deshacer.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    await borrarFoto(db, abierta.id, id);
    setAbierta(null);
    await cargar();
  }

  const encabezado = <EncabezadoApp titulo="Fotos del ingreso" subtitulo={o ? `${numeroOrden(o.numero)} · ${o.placa}` : undefined} onAtras={() => (router.canGoBack() ? router.back() : router.replace(`/orden/${id}`))} />;

  if (o === undefined)
    return (
      <Pantalla encabezado={encabezado}>
        <Cargando filas={3} />
      </Pantalla>
    );

  return (
    <Pantalla encabezado={encabezado} pie={!lectura && o ? <BotonDegradado texto="Agregar foto" icono="camera" onPress={agregar} /> : undefined}>
      {!o ? (
        <Aviso titulo="Esta orden ya no existe" icono="clipboard-outline" accion="Ver órdenes" iconoAccion="list" onAccion={() => router.replace('/ordenes')} />
      ) : fotos.length === 0 ? (
        <Aviso
          titulo="Sin fotos todavía"
          mensaje={lectura ? 'Esta orden se cerró sin fotos.' : 'Fotografía golpes, rayones y el tablero al recibir. Si no das permiso a la cámara, puedes elegir de la galería.'}
          imagen={imagenes.vacios.fotos}
        />
      ) : (
        <View className="flex-row flex-wrap gap-m">
          {fotos.map((f, i) => (
            <Aparece key={f.id} indice={Math.min(i, 6)}>
              <Pulsa
                onPress={() => {
                  setAbierta(f);
                  setNota(f.nota ?? '');
                }}
                accessibilityLabel={`Foto del ${fechaAmigable(f.fecha.slice(0, 10), hoy)}${f.nota ? `: ${f.nota}` : ''}`}
                className="gap-xs"
                style={{ width: lado }}
              >
                <Image source={{ uri: f.uri }} className="rounded-campo bg-superficie" style={{ width: lado, height: lado }} />
                <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                  {fechaAmigable(f.fecha.slice(0, 10), hoy)} {f.fecha.slice(11, 16)}
                </Text>
                {f.nota ? (
                  <Text className="text-[13px] text-tinta" numberOfLines={2}>
                    {f.nota}
                  </Text>
                ) : null}
              </Pulsa>
            </Aparece>
          ))}
        </View>
      )}

      <HojaApp visible={!!abierta} titulo="Foto del ingreso" subtitulo={abierta ? `${fechaAmigable(abierta.fecha.slice(0, 10), hoy)} ${abierta.fecha.slice(11, 16)}` : undefined} onCerrar={() => setAbierta(null)}>
        {abierta ? (
          <View className="gap-m pt-m">
            <Image source={{ uri: abierta.uri }} className="w-full rounded-campo bg-fondo" style={{ aspectRatio: 4 / 3 }} resizeMode="contain" />
            {lectura ? (
              <Text className="text-[14px] text-tinta">{abierta.nota ?? 'Sin nota'}</Text>
            ) : (
              <>
                <Campo etiqueta="Nota" icono="create-outline" placeholder="Ej.: Rayón en la puerta trasera" value={nota} onChangeText={setNota} maxLength={140} />
                <BotonDegradado texto="Guardar nota" icono="checkmark" onPress={() => void guardarNota()} />
                <BotonDegradado texto="Borrar foto" icono="trash-outline" variante="peligro" onPress={() => void quitar()} />
              </>
            )}
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
