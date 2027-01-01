import { useContext } from 'react';

import { Colors } from '@/constants/theme';
import { AppearanceContext } from '@/providers/appearance-provider';

/** Gives a component the current colours and the appearance setting. */
export function useTheme() {
  const appearance = useContext(AppearanceContext);
  if (!appearance) {
    throw new Error('useTheme must be used inside AppearanceProvider');
  }
  return { ...appearance, colors: Colors[appearance.scheme] };
}
