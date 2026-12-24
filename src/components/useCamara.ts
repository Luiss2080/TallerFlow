import * as ImagePicker from 'expo-image-picker';
import { useCallback } from 'react';
import { Platform } from 'react-native';

import { MENSAJES } from '../lib/orden';
import { useDialogos } from './ui';

/**
 * HU-02: toma una foto con la cámara o la elige de la galería. Se guarda como data URI dentro de la base
 * (viaja en el respaldo y se borra con la orden). RP-02: sin permiso de cámara se avisa y la orden sigue.
 */
export function useCamara() {
  const { avisar, opciones } = useDialogos();

  const leer = (r: ImagePicker.ImagePickerResult): string | null => {
    if (r.canceled || !r.assets?.length) return null;
    const a = r.assets[0];
    if (a.base64) return `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
    return a.uri.startsWith('data:') ? a.uri : null;
  };

  const camara = useCallback(async (): Promise<string | null> => {
    if (Platform.OS !== 'web') {
      const permiso = await ImagePicker.requestCameraPermissionsAsync();
      if (!permiso.granted) {
        void avisar({ titulo: 'Sin permiso de cámara', mensaje: `${MENSAJES.rp02} Puedes elegir una foto de la galería o darle permiso en los ajustes del teléfono.`, icono: 'camera-outline', textoAceptar: 'Entendido' });
        return null;
      }
    }
    try {
      return leer(await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.3, base64: true, exif: false }));
    } catch {
      void avisar({ titulo: 'No se pudo abrir la cámara', mensaje: `${MENSAJES.rp02} Prueba con una foto de la galería.`, tipo: 'error' });
      return null;
    }
  }, [avisar]);

  const galeria = useCallback(async (): Promise<string | null> => {
    try {
      return leer(await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.3, base64: true, exif: false }));
    } catch {
      void avisar({ titulo: 'No se pudo abrir la galería', mensaje: 'Intenta de nuevo.', tipo: 'error' });
      return null;
    }
  }, [avisar]);

  /** Pregunta de dónde sacar la foto y la entrega a `alElegir`. */
  const elegir = useCallback(
    (alElegir: (uri: string) => void) =>
      opciones(
        'Agregar foto',
        [
          { icono: 'camera-outline', texto: 'Tomar foto', onPress: () => void camara().then((u) => u && alElegir(u)) },
          { icono: 'images-outline', texto: 'Elegir de la galería', onPress: () => void galeria().then((u) => u && alElegir(u)) },
        ],
        'Fotografía golpes, rayones y el tablero al recibir',
      ),
    [opciones, camara, galeria],
  );

  return { camara, galeria, elegir };
}
