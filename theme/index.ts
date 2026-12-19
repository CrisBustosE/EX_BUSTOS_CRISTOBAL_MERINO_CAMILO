import { MD3DarkTheme, MD3LightTheme, useTheme, type MD3Theme } from 'react-native-paper';

// Roles de color de docs/4_DESIGN.md §2.1. Nunca usar hex sueltos en componentes.

type SuccessColors = {
  success: string;
  onSuccess: string;
  successContainer: string;
  onSuccessContainer: string;
};

export type AppTheme = MD3Theme & { colors: MD3Theme['colors'] & SuccessColors };

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0047AB',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DAE2FF',
    onPrimaryContainer: '#001946',
    secondary: '#585E71',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#DCE2F9',
    onSecondaryContainer: '#151B2C',
    tertiary: '#865304',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#FFDDB9',
    onTertiaryContainer: '#2B1700',
    error: '#BA1A1A',
    onError: '#FFFFFF',
    errorContainer: '#FFDAD6',
    onErrorContainer: '#410002',
    background: '#FAF8FF',
    onBackground: '#191B23',
    surface: '#FAF8FF',
    onSurface: '#191B23',
    surfaceVariant: '#E1E2EC',
    onSurfaceVariant: '#44464F',
    outline: '#757780',
    outlineVariant: '#C5C6D0',
    inverseSurface: '#303034',
    inverseOnSurface: '#F2F0F4',
    inversePrimary: '#B1C5FF',
    surfaceDisabled: 'rgba(25, 27, 35, 0.12)',
    onSurfaceDisabled: 'rgba(25, 27, 35, 0.38)',
    elevation: {
      level0: 'transparent',
      level1: '#EEEFFB',
      level2: '#E6EAF8',
      level3: '#DFE5F6',
      level4: '#DCE3F5',
      level5: '#D7DFF3',
    },
    success: '#1B6B45',
    onSuccess: '#FFFFFF',
    successContainer: '#A5F3C3',
    onSuccessContainer: '#002111',
  },
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#B1C5FF',
    onPrimary: '#002C70',
    primaryContainer: '#00419E',
    onPrimaryContainer: '#DAE2FF',
    secondary: '#C0C6DC',
    onSecondary: '#2A3042',
    secondaryContainer: '#404659',
    onSecondaryContainer: '#DCE2F9',
    tertiary: '#FDB967',
    onTertiary: '#472A00',
    tertiaryContainer: '#663E00',
    onTertiaryContainer: '#FFDDB9',
    error: '#FFB4AB',
    onError: '#690005',
    errorContainer: '#93000A',
    onErrorContainer: '#FFDAD6',
    background: '#11131A',
    onBackground: '#E4E2E6',
    surface: '#11131A',
    onSurface: '#E4E2E6',
    surfaceVariant: '#44464F',
    onSurfaceVariant: '#C5C6D0',
    outline: '#8F9099',
    outlineVariant: '#44464F',
    inverseSurface: '#E4E2E6',
    inverseOnSurface: '#303034',
    inversePrimary: '#0047AB',
    surfaceDisabled: 'rgba(228, 226, 230, 0.12)',
    onSurfaceDisabled: 'rgba(228, 226, 230, 0.38)',
    elevation: {
      level0: 'transparent',
      level1: '#191C25',
      level2: '#1E212C',
      level3: '#232733',
      level4: '#242835',
      level5: '#272C3A',
    },
    success: '#8AD7A8',
    onSuccess: '#003920',
    successContainer: '#005231',
    onSuccessContainer: '#A5F3C3',
  },
};

export const useAppTheme = () => useTheme<AppTheme>();

/** Área táctil mínima de 48 × 48 dp (docs/4_DESIGN.md §9); `Appbar.Action` mide 40 dp por defecto. */
export const touchTarget = { width: 48, height: 48 } as const;
