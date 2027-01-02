import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useWindowDimensions, type ColorValue } from 'react-native';

/** iOS and Android each use their own icon set, so every icon needs two names. */
const ICONS = {
  today: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  morning: { ios: 'sunrise', android: 'wb_twilight', web: 'wb_twilight' },
  night: { ios: 'bed.double', android: 'bed', web: 'bed' },
  favourite: { ios: 'heart', android: 'favorite', web: 'favorite' },
  sources: { ios: 'book', android: 'menu_book', web: 'menu_book' },
  about: { ios: 'info.circle', android: 'info', web: 'info' },
  next: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  personalise: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },
  suggest: { ios: 'envelope', android: 'mail', web: 'mail' },
  extra: { ios: 'bell', android: 'notifications', web: 'notifications' },
  remove: { ios: 'xmark', android: 'close', web: 'close' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  color: ColorValue;
  size?: number;
};

export function Icon({ name, color, size = 24 }: IconProps) {
  const { fontScale } = useWindowDimensions();
  // Android draws icons as text, which grows with the phone's text size and is
  // then clipped by its box. Dividing by that scale keeps the whole icon visible.
  const drawnSize = Platform.OS === 'android' ? size / fontScale : size;

  return (
    <SymbolView
      name={ICONS[name]}
      tintColor={color}
      size={drawnSize}
      style={{ width: size, height: size }}
    />
  );
}
