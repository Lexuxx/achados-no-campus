import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.gif']);

const EXTENSION_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.gif': 'image/gif',
};

/**
 * Extracts a safe image file extension from a URI, defaulting to `.jpg`.
 */
export function getPhotoExtension(uri: string) {
  const cleanUri = uri.split('?')[0]?.split('#')[0] ?? '';
  const match = /\.[a-zA-Z0-9]+$/.exec(cleanUri);
  const ext = match?.[0]?.toLowerCase() ?? '';
  return ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
}

export function getPhotoMimeType(uri: string) {
  return EXTENSION_TO_MIME[getPhotoExtension(uri)] ?? 'image/jpeg';
}

/**
 * Copies a picked or captured image into the app's persistent document directory
 * so local notices keep their photo after closing and reopening the app.
 */
export async function persistItemPhotoAsync(sourceUri: string): Promise<string> {
  if (!sourceUri || Platform.OS === 'web' || sourceUri.startsWith('data:')) {
    return sourceUri;
  }

  try {
    const photosDir = new Directory(Paths.document, 'item-photos');
    if (sourceUri.startsWith(photosDir.uri)) {
      return sourceUri;
    }

    photosDir.create({ intermediates: true, idempotent: true });
    const filename = `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}${getPhotoExtension(sourceUri)}`;
    const destination = new File(photosDir, filename);

    await new File(sourceUri).copy(destination);
    return destination.uri;
  } catch {
    // Mantém a URI original caso o sistema de arquivos não permita a cópia local.
    return sourceUri;
  }
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Não foi possível ler a imagem selecionada.'));
      }
    };
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Converts a local or picked photo into a base64 data URL for backend upload.
 */
export async function readPhotoAsDataUrlAsync(
  sourceUri: string,
  existingBase64?: string | null,
): Promise<string> {
  if (!sourceUri) {
    throw new Error('Selecione uma foto válida.');
  }
  if (sourceUri.startsWith('data:')) {
    return sourceUri;
  }
  if (existingBase64 && existingBase64.trim().length > 0) {
    const trimmed = existingBase64.trim();
    if (trimmed.startsWith('data:')) return trimmed;
    return `data:${getPhotoMimeType(sourceUri)};base64,${trimmed}`;
  }

  if (Platform.OS !== 'web') {
    const base64 = await new File(sourceUri).base64();
    return `data:${getPhotoMimeType(sourceUri)};base64,${base64}`;
  }

  const response = await fetch(sourceUri);
  const blob = await response.blob();
  return blobToDataUrl(blob);
}
