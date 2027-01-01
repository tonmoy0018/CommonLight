import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = {
  children: ReactNode;
  maxWidth?: number;
  /** For a page opened on top of the tabs: it has a header but no tab bar. */
  hasHeader?: boolean;
};

/** A scrolling page that keeps content clear of the camera cutout and system bars. */
export function Screen({
  children,
  maxWidth = MAX_CONTENT_WIDTH,
  hasHeader = false,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: colors.background,
          paddingTop: hasHeader ? 0 : insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            maxWidth,
            paddingTop: hasHeader ? Spacing.md : Spacing.xl,
            paddingBottom: Spacing.xl + (hasHeader ? insets.bottom : 0),
          },
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },
});
