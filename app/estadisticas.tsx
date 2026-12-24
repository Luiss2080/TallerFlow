import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, IconoMarca, Leyenda, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { diasPromedio, porEstado, porRubro, repuestosVsManoObra, serieMeses, topClientes, type Mes, type PorEstado, type Ranking } from '../src/db/estadisticas';
import { inicioMes, mesCorto, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { nombreCategoria } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Datos = { meses: Mes[]; estados: PorEstado; mezcla: { repuestos: number; manoObra: number }; dias: number | null; clientes: Ranking[]; rubros: Ranking[] };

/** Estadísticas del taller: facturado y cobrado por mes, órdenes por estado, repuestos contra mano de obra, mejores clientes y rubros. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const dia = hoyISO();
    const desde = sumarMeses(inicioMes(dia), -(rango - 1));
    const [meses, estados, mezcla, dias, clientes, rubros] = await Promise.all([serieMeses(db, dia, rango), porEstado(db, desde), repuestosVsManoObra(db, desde), diasPromedio(db, desde), topClientes(db, desde), porRubro(db, desde)]);
    setDatos({ meses, estados, mezcla, dias, clientes, rubros });
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const facturado = datos?.meses.reduce((s, m) => s + m.facturado, 0) ?? 0;
  const cobrado = datos?.meses.reduce((s, m) => s + m.cobrado, 0) ?? 0;
  const ordenes = datos?.meses.reduce((s, m) => s + m.ordenes, 0) ?? 0;
  const e = datos?.estados;
  const totalEstados = e ? e.recibido + e.proceso + e.listo + e.entregado + e.cancelada : 0;
  const mezclaTotal = datos ? datos.mezcla.repuestos + datos.mezcla.manoObra : 0;
  const pctManoObra = mezclaTotal ? Math.round(((datos?.mezcla.manoObra ?? 0) / mezclaTotal) * 100) : null;
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;

  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Cómo va el taller" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12> etiqueta="Período" valor={rango} onCambiar={setRango} opciones={[{ valor: 3, texto: '3 meses' }, { valor: 6, texto: '6 meses' }, { valor: 12, texto: '12 meses' }]} />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : totalEstados === 0 && cobrado === 0 ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando recibas vehículos, aquí verás cuánto facturas, cuánto cobras y cuánto tardas en entregar." imagen={imagenes.vacios.reporte} accion="Recibir vehículo" iconoAccion="add-circle" onAccion={() => router.push('/orden')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            <Resumen indice={0} icono="document-text" etiqueta={`Facturado en ${rango} meses`} valor={facturado} />
            <Resumen indice={1} icono="wallet" etiqueta="Cobrado" valor={cobrado} oscuro />
            <Resumen indice={2} icono="checkmark-done" etiqueta="Órdenes recibidas" texto={String(ordenes)} />
            <Resumen indice={3} icono="trending-up" etiqueta="Días promedio hasta entregar" texto={datos.dias == null ? 'Sin entregas' : `${datos.dias} días`} oscuro />
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Facturado y cobrado por mes" subtitulo={`De ${nombreMes(datos.meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={datos.meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.facturado, b: m.cobrado, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                colorA={colores.claro}
                colorB={colores.primario}
                describir={(d) => `${d.etiqueta}: facturado ${formatearMonto(d.a)}, cobrado ${formatearMonto(d.b)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row justify-center gap-l">
                <Leyenda color={colores.claro} texto={`Facturado ${montoCorto(facturado)}`} />
                <Leyenda color={colores.primario} texto={`Cobrado ${montoCorto(cobrado)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Órdenes por estado" subtitulo={`${totalEstados} órdenes en el período`} />
                <View className="items-center">
                  <Dona
                    centro={pctManoObra == null ? '—' : `${pctManoObra} %`}
                    subtitulo="mano de obra"
                    porciones={[
                      { clave: 'r', texto: 'Repuestos', valor: datos.mezcla.repuestos, color: colores.claro },
                      { clave: 'm', texto: 'Mano de obra', valor: datos.mezcla.manoObra, color: colores.primario },
                    ]}
                  />
                </View>
                {[
                  ['Recibidos', e!.recibido, pal.aviso],
                  ['En proceso', e!.proceso, colores.secundario],
                  ['Listos', e!.listo, colores.primario],
                  ['Entregados', e!.entregado, pal.exito],
                  ['Cancelados', e!.cancelada, pal.gris],
                ].map(([t, v, c]) => (
                  <View key={String(t)} className="flex-row items-center justify-between">
                    <Leyenda color={String(c)} texto={String(t)} />
                    <Text className="font-extra text-[14px] text-tinta">{String(v)}</Text>
                  </View>
                ))}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Mejores clientes" subtitulo="Por monto facturado" />
                {datos.clientes.length === 0 ? (
                  <Text className="text-[14px] text-gris">Todavía no hay órdenes en el período.</Text>
                ) : (
                  datos.clientes.map((c, i) => (
                    <Pulsa key={c.clave} onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.texto}, ${formatearMonto(c.valor)}`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Avatar nombre={c.texto} tamano={36} />
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {c.texto}
                        </Text>
                        <Text className="font-extra text-[14.5px] text-acento">{formatearMonto(c.valor)}</Text>
                      </View>
                      <BarraRanking fraccion={c.valor / datos.clientes[0].valor} retraso={i * 80} color={colores.primario} />
                    </Pulsa>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>

          {datos.rubros.length ? (
            <Aparece indice={5}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Lo que más trabajas" subtitulo="Por rubro del catálogo" />
                {datos.rubros.map((r, i) => (
                  <View key={r.clave} className="gap-[6px]" accessible accessibilityLabel={`${nombreCategoria(r.texto)}: ${formatearMonto(r.valor)}`}>
                    <View className="flex-row justify-between">
                      <Text className="font-negrita text-[14px] text-tinta">{nombreCategoria(r.texto)}</Text>
                      <Text className="font-extra text-[14px] text-tinta">{formatearMonto(r.valor)}</Text>
                    </View>
                    <BarraRanking fraccion={r.valor / datos.rubros[0].valor} retraso={i * 80} color={colores.claro} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}

function Resumen({ indice, icono, etiqueta, valor, texto, oscuro }: { indice: number; icono: 'document-text' | 'checkmark-done' | 'wallet' | 'trending-up'; etiqueta: string; valor?: number; texto?: string; oscuro?: boolean }) {
  const { esTablet, anchoUtil } = useDiseno();
  const ancho = anchoCelda(anchoUtil, esTablet ? 4 : 2, 12);
  return (
    <Aparece indice={indice} style={{ width: ancho }}>
      <Hoja className="gap-s" relleno={14}>
        <IconoMarca icono={icono} tamano={40} variante={oscuro ? 'oscuro' : 'marca'} />
        {valor != null ? <ContadorMonto valor={valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{texto}</Text>}
        <Text className="text-[12.5px] text-gris" numberOfLines={2}>
          {etiqueta}
        </Text>
      </Hoja>
    </Aparece>
  );
}
