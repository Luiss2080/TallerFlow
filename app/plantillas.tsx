import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { nombreNegocio } from '../src/db/negocio';
import { guardarPlantilla, listarPlantillas, type Plantilla } from '../src/db/negocioDatos';
import { llenarPlantilla, PLANTILLAS_INICIALES, validarPlantilla, VARIABLES, type ClavePlantilla } from '../src/lib/mensajes';
import { espacios } from '../src/ui/tokens';

/** Editor de los mensajes de WhatsApp (F3-T2): recibido, presupuesto, listo, cobro y próximo servicio, con variables y vista previa. */
export default function Plantillas() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const [lista, setLista] = useState<Plantilla[] | null>(null);
  const [clave, setClave] = useState<ClavePlantilla>('recibido');
  const [texto, setTexto] = useState('');
  const [negocio, setNegocio] = useState('Mi taller');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [l, t] = await Promise.all([listarPlantillas(db), nombreNegocio(db)]);
        setLista(l);
        setNegocio(t);
        setTexto(l.find((p) => p.clave === 'recibido')?.texto ?? '');
      })();
    }, [db]),
  );

  const actual = lista?.find((p) => p.clave === clave);
  const cambiado = !!actual && actual.texto !== texto.trim();

  async function elegir(nueva: ClavePlantilla) {
    if (cambiado && !(await confirmar({ titulo: '¿Descartar los cambios?', mensaje: 'Todavía no guardaste esta plantilla.', icono: 'create-outline', textoAceptar: 'Descartar' }))) return;
    setClave(nueva);
    setTexto(lista?.find((p) => p.clave === nueva)?.texto ?? '');
    setError(null);
  }

  async function guardar() {
    const e = validarPlantilla(texto);
    setError(e);
    if (e) return;
    setGuardando(true);
    try {
      await guardarPlantilla(db, clave, texto);
      setLista(await listarPlantillas(db));
      void avisar({ titulo: 'Guardado correctamente.', mensaje: 'Los próximos mensajes usan este texto.', tipo: 'exito' });
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function restaurar() {
    const base = PLANTILLAS_INICIALES.find((p) => p.clave === clave)!;
    if (await confirmar({ titulo: '¿Volver al texto original?', mensaje: base.texto, icono: 'refresh', textoAceptar: 'Usar el original' })) {
      setTexto(base.texto);
      setError(null);
    }
  }

  function insertar(variable: string) {
    setTexto((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}{${variable}}`);
    setError(null);
  }

  const vista = llenarPlantilla(texto, {
    cliente: 'Marcela',
    taller: negocio,
    numero: 'OT-0012',
    placa: '4521-KTR',
    vehiculo: 'Sedán 1.6',
    total: 'Bs 1.250,00',
    enlace: 'tallerflow://presupuesto/ejemplo',
    saldo: 'Bs 625,00',
    monto: 'Bs 625,00',
    diagnostico: 'Pastillas delanteras gastadas',
    servicio: 'Cambio de aceite',
    fecha: '15/03/2027',
  });
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={<EncabezadoApp titulo="Mensajes" subtitulo="Envío, seguimiento y cobro por WhatsApp" onAtras={volver} />}
        pie={<BotonDegradado texto="Guardar plantilla" icono="checkmark" onPress={guardar} cargando={guardando} deshabilitado={!lista} />}
      >
        {!lista ? (
          <Cargando filas={2} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="¿Qué mensaje quieres editar?" />
                <Chips opciones={lista.map((p) => ({ valor: p.clave, texto: p.nombre }))} valor={clave} onCambiar={(v) => void elegir(v)} etiqueta="Plantilla" />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Texto" subtitulo="Toca una variable para sumarla al final" accion="Original" onAccion={() => void restaurar()} />
                <Campo
                  etiqueta={actual?.nombre ?? 'Mensaje'}
                  icono="chatbubble-ellipses"
                  value={texto}
                  onChangeText={(t) => {
                    setTexto(t);
                    setError(null);
                  }}
                  multiline
                  maxLength={600}
                  error={error}
                  ayuda={`${texto.trim().length} de 600 caracteres`}
                />
                <View className="flex-row flex-wrap gap-s">
                  {VARIABLES.map((v) => (
                    <Pulsa key={v.clave} onPress={() => insertar(v.clave)} accessibilityLabel={`Agregar ${v.texto}`} className="bg-marca-suave rounded-campo px-[10px] py-[6px]">
                      <Text className="text-[13px] font-extra text-acento">{`{${v.clave}}`}</Text>
                      <Text className="text-[11.5px] text-gris">{v.texto}</Text>
                    </Pulsa>
                  ))}
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Vista previa" subtitulo="Con datos de ejemplo" />
                <View className="self-start max-w-[92%] bg-[#DCF8C6] dark:bg-[#005C4B] rounded-[16px] rounded-tl-[4px] p-m gap-[4px]">
                  <Text className="text-[14.5px] text-tinta leading-[20px]">{vista}</Text>
                  <Text className="self-end text-[11px] text-gris">10:30</Text>
                </View>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
