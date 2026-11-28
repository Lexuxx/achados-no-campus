import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.gif']);

/**
 * Extracts a safe image file extension from a URI, defaulting to `.jpg`.
 */
export function getPhotoExtension(uri: string) {
  const cleanUri = uri.split('?')[0]?.split('#')[0] ?? '';
  const match = /\.[a-zA-Z0-9]+$/.exec(cleanUri);
  const ext = match?.[0]?.toLowerCase() ?? '';
  return ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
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
