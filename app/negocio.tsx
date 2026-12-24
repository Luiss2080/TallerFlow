import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerNegocio, guardarNegocio, type Negocio } from '../src/db/negocio';
import { compartirPdf, elegirLogo, imagenParaPdf } from '../src/lib/archivos';
import { htmlOrden } from '../src/lib/documentos';
import { hoyISO } from '../src/lib/format';
import { mostrarTelefono, validarTelefono } from '../src/lib/mensajes';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Datos del taller para los PDF: nombre, logo, teléfono, dirección y condiciones (garantía). */
export default function DatosNegocio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const [n, setN] = useState<Negocio | null>(null);
  const [errores, setErrores] = useState<{ nombre?: string; telefono?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void leerNegocio(db).then(setN);
  }, [db]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));
  const cambiar = (p: Partial<Negocio>) => setN((x) => (x ? { ...x, ...p } : x));

  async function logo() {
    try {
      const uri = await elegirLogo();
      if (uri) cambiar({ logo: uri });
    } catch (e) {
      void avisar({ titulo: 'No se pudo usar la imagen', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function validar(): boolean {
    if (!n) return false;
    const e = {
      nombre: validarNombre(n.nombre, { minimo: 2, maximo: 60 }) ?? undefined,
      telefono: validarTelefono(n.telefono ?? '') ?? undefined,
    };
    setErrores(e);
    return !e.nombre && !e.telefono;
  }

  async function guardar() {
    if (!n || !validar()) return;
    setGuardando(true);
    try {
      await guardarNegocio(db, n);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  /** PDF de muestra con los datos que están en pantalla (sin guardar). */
  async function muestra() {
    if (!n || !validar()) return;
    const hoy = hoyISO();
    const html = htmlOrden(
      {
        negocio: { nombre: n.nombre, telefono: n.telefono ? mostrarTelefono(n.telefono) : null, direccion: n.direccion, condiciones: n.condiciones, logo: n.logo },
        numero: 1,
        titulo: 'Presupuesto',
        cliente: { nombre: 'Cliente de ejemplo', telefono: null },
        vehiculo: { placa: 'ABC-123', modelo: 'Vehículo de ejemplo', km: 50000 },
        fecha: hoy,
        estado: 'recibido',
        falla: 'Falla de ejemplo',
        diagnostico: 'Diagnóstico de ejemplo',
        observaciones: null,
        descuento: 0,
        partidas: [
          { tipo: 'repuesto', descripcion: 'Repuesto de ejemplo', cantidad: 2, precio: 45, unidad: 'unidad' },
          { tipo: 'mano_obra', descripcion: 'Mano de obra de ejemplo', cantidad: 1, precio: 150, unidad: 'global' },
        ],
        aprobado: null,
        fotos: [],
      },
      hoy,
      n.logo ? null : await imagenParaPdf(imagenes.marcaPdf),
    );
    await compartirPdf(html, 'Vista previa del presupuesto').catch(() => avisar({ titulo: 'No se pudo generar el PDF', tipo: 'error' }));
  }

  const encabezado = <EncabezadoApp titulo="Datos del taller" subtitulo="Así aparece en tus órdenes y comprobantes" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={!n} />}>
        {!n ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="flex-row items-center gap-l">
                  <Pulsa onPress={() => void logo()} accessibilityLabel={n.logo ? 'Cambiar logo' : 'Elegir logo'} className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-tarjeta border-[1.5px] border-dashed border-marca bg-marca-suave">
                    {n.logo ? <Image source={{ uri: n.logo }} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Ionicons name="image-outline" size={30} color={pal.acento} />}
                  </Pulsa>
                  <View className="flex-1 gap-s">
                    <Text className="font-extra text-[15px] text-tinta">Logo</Text>
                    <Text className="text-[12.5px] text-gris">PNG o JPG de hasta 700 KB. Sin logo, el PDF sale con la franja de TallerFlow.</Text>
                    {n.logo ? (
                      <Pulsa onPress={() => cambiar({ logo: null })} accessibilityLabel="Quitar logo" className="self-start">
                        <Text className="font-extra text-[13.5px] text-peligro dark:text-peligro-claro">Quitar logo</Text>
                      </Pulsa>
                    ) : null}
                  </View>
                </View>
                <Campo etiqueta="Nombre del taller" icono="briefcase" placeholder="Ej.: Taller Mecánico del Sur" value={n.nombre} onChangeText={(t) => cambiar({ nombre: t })} error={errores.nombre} maxLength={60} />
                <Campo etiqueta="Celular o WhatsApp" icono="call" placeholder="Ej.: 71234567" keyboardType="phone-pad" value={n.telefono ?? ''} onChangeText={(t) => cambiar({ telefono: t })} error={errores.telefono} />
                <Campo etiqueta="Dirección (opcional)" icono="location" placeholder="Ej.: Av. Roca y Coronado 820" value={n.direccion ?? ''} onChangeText={(t) => cambiar({ direccion: t })} maxLength={120} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Condiciones" subtitulo="Van al pie del PDF" />
                <Campo etiqueta="Condiciones" icono="document-text" placeholder="Ej.: Garantía de 3 meses en la mano de obra. Los repuestos cambiados se entregan al cliente." value={n.condiciones ?? ''} onChangeText={(t) => cambiar({ condiciones: t })} multiline maxLength={400} />
                <BotonDegradado texto="Ver un PDF de muestra" icono="eye-outline" variante="contorno" onPress={() => void muestra()} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
