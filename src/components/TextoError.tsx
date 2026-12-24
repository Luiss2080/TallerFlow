import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';

/** Error en rojo con ícono, que el lector de pantalla anuncia al aparecer. */
export function TextoError({ texto }: { texto: string }) {
  const pal = usePaleta();
  return (
    <View className="ml-[4px] flex-row items-center gap-[4px]" accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={14} color={pal.peligro} />
      <Text className="shrink text-[12.5px] font-negrita text-peligro dark:text-peligro-claro">{texto}</Text>
    </View>
  );
}
