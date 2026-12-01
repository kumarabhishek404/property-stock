import { Platform } from 'react-native';

/**
 * API base URL.
 * Prefer EXPO_PUBLIC_API_URL for physical devices (e.g. http://192.168.1.10:3001/api).
 * Simulators/emulators fall back to localhost / 10.0.2.2.
 */
const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

const platformDefault = Platform.select({
  ios: 'http://localhost:3001/api',
  android: 'http://10.0.2.2:3001/api',
  default: 'http://localhost:3001/api',
})!;

export const API_BASE_URL = envUrl || platformDefault;

export const TOKEN_KEY = 'propertystock_jwt';

export const DEEP_LINK_SCHEME = 'propertystock';

export const PAYMENT_RETURN_URL = `${DEEP_LINK_SCHEME}://payment-return`;
