import type { ConfigContext, ExpoConfig } from 'expo/config';

// Values that depend on accounts/domains not set up yet come from env
// (apps/mobile/.env.local locally, EAS environment variables in the cloud).
//   IOS_BUNDLE_ID  e.g. com.yourcompany.ecard (permanent once on the App Store)
//   APP_DOMAIN     e.g. ecard.app — enables Universal Links (https://<domain>/c/<id> opens the app)
const bundleIdentifier = process.env.IOS_BUNDLE_ID ?? 'com.example.ecard';
const appDomain = process.env.APP_DOMAIN;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'ECard',
  slug: 'ecard',
  version: '1.0.0',
  scheme: 'ecard',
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
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-camera',
      {
        cameraPermission: 'ECard uses the camera to scan QR codes on other people’s business cards.',
        microphonePermission: false,
        recordAudioAndroid: false,
        barcodeScannerEnabled: true,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'ECard uses your photos so you can add a profile photo or company logo to your card.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    'expo-apple-authentication',
  ],
  experiments: {
    typedRoutes: true,
  },
});
