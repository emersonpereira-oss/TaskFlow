
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#F4F7FC',
    background: '#071426',
    backgroundElement: '#10233D',
    backgroundSelected: '#17365B',
    textSecondary: '#9DB0C8',
  },
  dark: {
    text: '#F4F7FC',
    background: '#071426',
    backgroundElement: '#10233D',
    backgroundSelected: '#17365B',
    textSecondary: '#9DB0C8',
  },
};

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

export const colors = {
  primary: '#2878F5',
  primaryDark: '#175CC0',
  background: '#071426',
  white: '#10233D',
  text: '#F4F7FC',
  muted: '#9DB0C8',
  border: '#203A59',
  blueLight: '#15365C',
  green: '#25C58A',
  red: '#F06475',
  orange: '#F5A742',
};

export const common = {
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.text,
    marginTop: 7,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
};

export const BottomTabInset = Platform.select({
  ios: 50,
  android: 80,
}) ?? 0;

export const MaxContentWidth = 800;
