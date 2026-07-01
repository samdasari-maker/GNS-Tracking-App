import '@/global.css';
import { Platform } from 'react-native';

export const WebColor = {
  slate950: '#020617',
  slate900: '#0f172a',
  slate800: '#1e293b',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate400: '#94a3b8',
  slate300: '#cbd5e1',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  emerald500: '#2C64F6',
  emerald600: '#1A4FD6',
  emerald700: '#0F3AAD',
  emerald400: '#5B85F8',
  green500: '#2C64F6',
  red500: '#ef4444',
  red950: '#450a0a',
  yellow400: '#facc15',
  yellow500: '#eab308',
  blue500: '#3b82f6',
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const Colors = {
  light: {
    text: WebColor.slate700,
    background: WebColor.slate100,
    backgroundElement: WebColor.slate200,
    backgroundSelected: WebColor.slate300,
    textSecondary: WebColor.slate500,
    accent: WebColor.emerald500,
    danger: WebColor.red500,
    warning: WebColor.yellow500,
    info: WebColor.blue500,
    border: WebColor.slate300,
    cardBg: WebColor.white,
  },
  dark: {
    text: WebColor.slate100,
    background: WebColor.slate950,
    backgroundElement: WebColor.slate800,
    backgroundSelected: WebColor.slate700,
    textSecondary: WebColor.slate500,
    accent: WebColor.emerald500,
    danger: WebColor.red500,
    warning: WebColor.yellow500,
    info: WebColor.blue500,
    border: WebColor.slate800,
    cardBg: WebColor.slate900,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
