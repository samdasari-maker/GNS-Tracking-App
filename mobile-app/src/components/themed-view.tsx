import { Platform, View, type ViewProps } from 'react-native';

import { ThemeColor, WebColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
  card?: boolean;
  elevated?: boolean;
  borderColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, type, card, elevated, borderColor, ...otherProps }: ThemedViewProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        { backgroundColor: theme[type ?? 'background'] },

        card && {
          backgroundColor: WebColor.slate900,
          borderWidth: 1,
          borderColor: borderColor ?? WebColor.slate800,
          borderRadius: 12,
          padding: 16,
        },

        elevated && {
          backgroundColor: WebColor.white,
          borderWidth: 1,
          borderColor: WebColor.slate300,
          borderRadius: 12,
          padding: 16,
          ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20 },
            android: { elevation: 10 },
          }),
        },

        style,
      ]}
      {...otherProps}
    />
  );
}