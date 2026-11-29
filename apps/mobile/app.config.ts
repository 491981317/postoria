import type { ConfigContext, ExpoConfig } from 'expo/config';

// Values that depend on accounts/domains not set up yet come from env
// (apps/mobile/.env.local locally, EAS environment variables in the cloud).
//   IOS_BUNDLE_ID  e.g. com.yourcompany.postoria (permanent once on the App Store)
//   APP_DOMAIN     e.g. postoria.us.com — enables Universal Links (https://<domain>/c/<id> opens the app)
const bundleIdentifier = process.env.IOS_BUNDLE_ID ?? 'com.example.postoria';
const appDomain = process.env.APP_DOMAIN;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Postoria',
  slug: 'postoria',
  version: '1.0.0',
  scheme: 'postoria',
  orientation: 'portrait',
  icon: './assets/icon.png',
  // The UI is designed for light mode only.
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier,
    buildNumber: '1',
    usesAppleSignIn: true,
    associatedDomains: appDomain ? [`applinks:${appDomain}`] : undefined,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      CFBundleDevelopmentRegion: 'en',
    },
  },
  android: {
    package: bundleIdentifier,
    adaptiveIcon: {
      backgroundColor: '#2563EB',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    // Single-page web build, deployed to https://app.postoria.us.com (see vercel.json).
    output: 'single',
    favicon: './assets/favicon.png',
    name: 'Postoria',
    shortName: 'Postoria',
    themeColor: '#1E40AF',
    backgroundColor: '#F2F2F7',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 220,
        resizeMode: 'contain',
        backgroundColor: '#1E40AF',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Postoria uses the camera to scan QR codes on other people’s business cards.',
        microphonePermission: false,
        recordAudioAndroid: false,
        barcodeScannerEnabled: true,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Postoria uses your photos so you can add a profile photo or company logo to your card.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    'expo-apple-authentication',
  ],
  experiments: {
    typedRoutes: true,
  },
  owner: 'miaomiaogong',
  extra: {
    ...config.extra,
    eas: { projectId: '34dc447e-3961-45d6-83f9-4b86cc05933e' },
  },
});
