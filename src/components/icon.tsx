import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

/** iOS and Android each use their own icon set, so every icon needs two names. */
const ICONS = {
  today: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  morning: { ios: 'sunrise', android: 'wb_twilight', web: 'wb_twilight' },
  night: { ios: 'bed.double', android: 'bed', web: 'bed' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  color: ColorValue;
  size?: number;
};

export function Icon({ name, color, size = 24 }: IconProps) {
  return <SymbolView name={ICONS[name]} tintColor={color} size={size} />;
}
