import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Asisto',
  slug: 'asisto',
  scheme: 'asisto',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    package: 'com.asisto.app',
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: ['expo-router', 'expo-status-bar', '@react-native-community/datetimepicker'],
  experiments: { typedRoutes: true },
};

export default config;
