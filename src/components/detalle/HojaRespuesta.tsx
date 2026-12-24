import { useState } from 'react';
import { View } from 'react-native';

import { firmaValida, MENSAJE_SIN_FIRMA } from '../../lib/firma';
import { validarNombreAprobacion } from '../../lib/orden';
import { PanelFirma } from '../Firma';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp } from '../ui';

type Props = {
  visible: boolean;
  modo: 'aprobar' | 'rechazar';
  nombreSugerido: string;
  total: string;
  onAprobar: (nombre: string, firma: string | null) => Promise<void>;
  onRechazar: (motivo: string | null) => Promise<void>;
  onCerrar: () => void;
};

/** Respuesta del cliente: aprobar con nombre (y firma opcional) o rechazar con un motivo (HU-03). */
export function HojaRespuesta({ visible, modo, nombreSugerido, total, onAprobar, onRechazar, onCerrar }: Props) {
  const [nombre, setNombre] = useState(nombreSugerido);
  const [firma, setFirma] = useState<string | null>(null);
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<{ nombre?: string; firma?: string }>({});
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (modo === 'aprobar') {
      const e = { nombre: validarNombreAprobacion(nombre) ?? undefined, firma: firma && !firmaValida(firma) ? MENSAJE_SIN_FIRMA : undefined };
      setError(e);
      if (e.nombre || e.firma) return;
    }
    setEnviando(true);
    try {
      if (modo === 'aprobar') await onAprobar(nombre.trim(), firma);
      else await onRechazar(motivo.trim() || null);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <HojaApp
      visible={visible}
      titulo={modo === 'aprobar' ? 'Aprobar el presupuesto' : 'El cliente no lo aprobó'}
      subtitulo={modo === 'aprobar' ? `Total ${total}. Queda guardada la fecha y el nombre.` : 'El trabajo no empieza. Puedes ajustar el presupuesto y enviarlo de nuevo.'}
      onCerrar={onCerrar}
    >
      <View className="gap-m pt-m">
        {modo === 'aprobar' ? (
          <>
            <Campo etiqueta="Nombre de quien aprueba" icono="person-outline" placeholder="Nombre y apellido" value={nombre} onChangeText={setNombre} error={error.nombre} maxLength={60} />
            <PanelFirma etiqueta="Firma (opcional)" onCambio={setFirma} error={error.firma} />
            <Text className="text-[12.5px] text-gris">La firma sale en el PDF de la orden aprobada.</Text>
          </>
        ) : (
          <Campo etiqueta="Motivo (opcional)" icono="chatbox-ellipses-outline" placeholder="Ej.: Lo arregla más adelante" value={motivo} onChangeText={setMotivo} maxLength={160} />
        )}
        <BotonDegradado texto={modo === 'aprobar' ? 'Aprobar' : 'Marcar como no aprobado'} icono={modo === 'aprobar' ? 'checkmark-done' : 'close-circle-outline'} variante={modo === 'aprobar' ? 'marca' : 'peligro'} onPress={() => void enviar()} cargando={enviando} />
      </View>
    </HojaApp>
  );
}
