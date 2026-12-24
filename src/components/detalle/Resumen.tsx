import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { saldoOrden, totalDe, type Orden } from '../../db/ordenes';
import { diasEntre, fechaCorta } from '../../lib/fechas';
import { mostrarTelefono } from '../../lib/mensajes';
import { numeroOrden, textoKm } from '../../lib/orden';
import { iconoTipoVehiculo } from '../../ui/categorias';
import { usePaleta } from '../../ui/paleta';
import { InsigniaEstado } from '../InsigniaEstado';
import { Text } from '../Texto';
import { Avatar, ContadorMonto, Hoja, Pulsa } from '../ui';

/** Hoja principal del detalle: número, estado, vehículo, cliente, ingreso, kilometraje, total y saldo. */
export function Resumen({ o, hoy }: { o: Orden; hoy: string }) {
  const pal = usePaleta();
  const saldo = saldoOrden(o);
  const abierta = ['recibido', 'proceso', 'listo'].includes(o.estado);
  const atraso = abierta && o.prometido_para ? diasEntre(o.prometido_para, hoy) : 0;
  return (
    <Hoja relleno={20} curva className="gap-m">
      <View className="flex-row items-center justify-between gap-s">
        <Text className="font-extra text-[14px] tracking-[0.5px] text-acento">{numeroOrden(o.numero)}</Text>
        <InsigniaEstado estado={o.estado} />
      </View>
      <Text className="font-extra text-[21px] leading-[27px] text-tinta">{o.falla}</Text>
      <View className="gap-s">
        <Pulsa onPress={() => router.push(`/vehiculo/${o.vehiculo_id}`)} accessibilityLabel={`Vehículo ${o.placa}. Ver ficha`} className="flex-row items-center gap-m rounded-pildora bg-fondo p-s pr-l">
          <View className="h-10 w-10 items-center justify-center rounded-pildora bg-marca-suave">
            <Ionicons name={iconoTipoVehiculo(o.tipo_vehiculo)} size={20} color={pal.acento} />
          </View>
          <View className="flex-1">
            <Text className="font-extra text-[15px] tracking-[0.5px] text-tinta" numberOfLines={1}>
              {o.placa}
            </Text>
            <Text className="text-[12.5px] text-gris" numberOfLines={1}>
              {o.modelo ?? 'Sin modelo'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={pal.gris} />
        </Pulsa>
        <Pulsa onPress={() => router.push(`/cliente/${o.cliente_id}`)} accessibilityLabel={`Cliente ${o.cliente}`} className="flex-row items-center gap-m rounded-pildora bg-fondo p-s pr-l">
          <Avatar nombre={o.cliente} tamano={40} />
          <View className="flex-1">
            <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
              {o.cliente}
            </Text>
            <Text className="text-[12.5px] text-gris">{o.telefono ? mostrarTelefono(o.telefono) : 'Sin celular'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={pal.gris} />
        </Pulsa>
      </View>
      <View className="flex-row flex-wrap gap-x-l gap-y-xs">
        <Dato icono="calendar-outline" texto={`Ingresó el ${fechaCorta(o.fecha_ingreso)}`} />
        {o.km_ingreso != null ? <Dato icono="speedometer-outline" texto={textoKm(o.km_ingreso)} /> : null}
        {o.combustible ? <Dato icono="water-outline" texto={`Combustible ${o.combustible}`} /> : null}
        {o.mecanico ? <Dato icono="build-outline" texto={o.mecanico} /> : null}
        {o.prometido_para && abierta ? <Dato icono="alarm-outline" texto={atraso > 0 ? `Atrasada ${atraso} d (prometida el ${fechaCorta(o.prometido_para)})` : `Prometida para el ${fechaCorta(o.prometido_para)}`} alerta={atraso > 0} /> : null}
        {o.entregado_en ? <Dato icono="key-outline" texto={`Entregada el ${fechaCorta(o.entregado_en)}`} /> : null}
      </View>
      {o.observaciones ? (
        <View className="flex-row gap-s rounded-campo bg-aviso-suave p-m">
          <Ionicons name="alert-circle-outline" size={18} color={pal.aviso} />
          <Text className="flex-1 text-[13.5px] text-tinta">
            <Text className="font-extra text-tinta">Al recibir: </Text>
            {o.observaciones}
          </Text>
        </View>
      ) : null}
      <View className="flex-row items-end justify-between gap-m">
        <View className="flex-1">
          <Text className="text-[13px] text-gris">Total</Text>
          <ContadorMonto valor={totalDe(o)} className="font-extra text-[32px] tracking-[-0.5px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
        </View>
        {o.estado !== 'cancelada' && totalDe(o) > 0 ? (
          <View className="items-end">
            <Text className="text-[13px] text-gris">Saldo</Text>
            <ContadorMonto valor={saldo} className={`font-extra text-[20px] ${saldo > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`} />
          </View>
        ) : null}
      </View>
    </Hoja>
  );
}

function Dato({ icono, texto, alerta }: { icono: keyof typeof Ionicons.glyphMap; texto: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-row items-center gap-[5px]">
      <Ionicons name={icono} size={15} color={alerta ? pal.peligro : pal.gris} />
      <Text className={`text-[13px] ${alerta ? 'font-negrita text-peligro dark:text-peligro-claro' : 'text-gris'}`}>{texto}</Text>
    </View>
  );
}
