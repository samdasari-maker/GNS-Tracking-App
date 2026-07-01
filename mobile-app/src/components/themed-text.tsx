import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor, WebColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'sm' | 'smBold' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'code' | 'label' | 'heading' | 'mono' | 'statValue' | 'statLabel';
  themeColor?: ThemeColor;
  webColor?: string;
  trackingWidest?: boolean;
  fontBlack?: boolean;
};

export function ThemedText({ style, type = 'default', themeColor, webColor, trackingWidest, fontBlack, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[
        { color: webColor ?? theme[themeColor ?? 'text'] },
        trackingWidest && { letterSpacing: 2 },
        fontBlack && { fontWeight: '900' },
        type === 'default' && styles.default,
        type === 'title' && styles.title,
        type === 'sm' && styles.sm,
        type === 'small' && styles.sm,
        type === 'smBold' && styles.smBold,
        type === 'smallBold' && styles.smBold,
        type === 'subtitle' && styles.subtitle,
        type === 'link' && styles.link,
        type === 'code' && styles.code,
        type === 'label' && styles.label,
        type === 'heading' && styles.heading,
        type === 'mono' && styles.mono,
        type === 'statValue' && styles.statValue,
        type === 'statLabel' && styles.statLabel,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  sm: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 500,
  },
  smBold: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 700,
  },
  default: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 500,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 32,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: 700,
  },
  link: {
    lineHeight: 28,
    fontSize: 14,
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
  label: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: 700,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  heading: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 700,
    letterSpacing: 1,
  },
  mono: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 500,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 28,
  },
  statLabel: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 2,
    color: WebColor.slate500,
  },
});
