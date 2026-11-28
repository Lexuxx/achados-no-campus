import AsyncStorage from '@react-native-async-storage/async-storage';

const DEVICE_ID_STORAGE_KEY = '@achados-no-campus/device-id-v1';

let cachedDeviceId: string | null = null;

function generateDeviceId() {
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getOrCreateDeviceId(): Promise<string> {
  if (cachedDeviceId) {
    return cachedDeviceId;
  }

  try {
    const existing = await AsyncStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.trim().length > 0) {
      cachedDeviceId = existing.trim();
      return cachedDeviceId;
    }
  } catch {
    // Segue com um identificador de sessão caso o armazenamento não responda.
  }

  const generated = generateDeviceId();
  cachedDeviceId = generated;
  try {
    await AsyncStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
  } catch {
    // Ignora falha de gravação para manter o uso normal.
  }
  return generated;
}
