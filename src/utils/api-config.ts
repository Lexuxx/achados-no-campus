import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type ApiUrlOptions = {
  envUrl?: string;
  hostUri?: string | null;
  webOrigin?: string | null;
  platformOs?: string;
};

function normalizeBaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (/^exps:\/\//i.test(trimmed)) {
    return normalizeBaseUrl(`https://${trimmed.slice('exps://'.length)}`);
  }
  if (/^exp:\/\//i.test(trimmed)) {
    return normalizeBaseUrl(`http://${trimmed.slice('exp://'.length)}`);
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const pathname = parsed.pathname.replace(/\/+$/, '');
      return `${parsed.origin}${pathname}`;
    } catch {
      return null;
    }
  }

  const hostOnly = trimmed.split('/')[0];
  if (!hostOnly) return null;

  const isSecureTunnel =
    hostOnly.endsWith('.exp.direct') ||
    hostOnly.endsWith('.ngrok.io') ||
    hostOnly.endsWith('.ngrok-free.app') ||
    hostOnly.endsWith('.app.github.dev') ||
    !hostOnly.includes(':');

  return `${isSecureTunnel ? 'https' : 'http'}://${hostOnly}`;
}

export function resolveApiBaseUrl(options?: ApiUrlOptions): string | null {
  const envUrl = options?.envUrl ?? process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return normalizeBaseUrl(envUrl);
  }

  const hostUri =
    options?.hostUri !== undefined
      ? options.hostUri
      : (Constants.expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost ?? null);

  if (hostUri) {
    return normalizeBaseUrl(hostUri);
  }

  const platformOs = options?.platformOs ?? Platform.OS;
  const webOrigin =
    options?.webOrigin !== undefined
      ? options.webOrigin
      : platformOs === 'web' && typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : null;

  if (platformOs === 'web' && webOrigin && webOrigin !== 'null') {
    return normalizeBaseUrl(webOrigin);
  }

  return null;
}

export function resolvePhotoUri(
  photoUri: string | undefined,
  apiBaseUrl: string | null,
): string | undefined {
  if (!photoUri) return undefined;
  if (photoUri.startsWith('/') && apiBaseUrl) {
    return `${apiBaseUrl}${photoUri}`;
  }
  return photoUri;
}
