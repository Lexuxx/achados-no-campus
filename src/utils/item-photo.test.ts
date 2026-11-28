import { afterAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Platform } from 'react-native';

import { getPhotoExtension, persistItemPhotoAsync, readPhotoAsDataUrlAsync } from './item-photo';

type PathPart = string | { uri: string };

const mockCreate = jest.fn();
const mockCopy = jest.fn<() => Promise<void>>();
const mockBase64 = jest.fn<() => Promise<string>>();

jest.mock('expo-file-system', () => {
  const joinParts = (parts: PathPart[]) =>
    parts
      .map((part) => (typeof part === 'string' ? part : part.uri))
      .join('/')
      .replace(/\/+/g, '/')
      .replace('file:/', 'file:///');

  return {
    Paths: {
      document: { uri: 'file:///app-documents' },
    },
    Directory: jest.fn((...parts: PathPart[]) => ({
      uri: joinParts(parts),
      create: mockCreate,
    })),
    File: jest.fn((...parts: PathPart[]) => ({
      uri: joinParts(parts),
      copy: mockCopy,
      base64: mockBase64,
    })),
  };
});

describe('getPhotoExtension', () => {
  it('extracts allowed image extensions and strips query strings', () => {
    expect(getPhotoExtension('file:///cache/photo.PNG?width=800')).toBe('.png');
    expect(getPhotoExtension('file:///cache/photo.webp#fragment')).toBe('.webp');
  });

  it('defaults to .jpg when extension is missing or unsupported', () => {
    expect(getPhotoExtension('content://media/external/images/media/42')).toBe('.jpg');
    expect(getPhotoExtension('file:///cache/item.bmp')).toBe('.jpg');
  });
});

describe('persistItemPhotoAsync', () => {
  const originalOs = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    mockCopy.mockResolvedValue();
    mockBase64.mockResolvedValue('QUJD');
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
  });

  afterAll(() => {
    Object.defineProperty(Platform, 'OS', { value: originalOs, configurable: true });
  });

  it('copies temporary images into the persistent item-photos directory', async () => {
    const result = await persistItemPhotoAsync('file:///cache/ImagePicker/foto.jpeg');

    expect(mockCreate).toHaveBeenCalledWith({ intermediates: true, idempotent: true });
    expect(mockCopy).toHaveBeenCalledTimes(1);
    expect(result).toMatch(/^file:\/\/\/app-documents\/item-photos\/item-.*\.jpeg$/);
  });

  it('returns the original URI for web, data URIs, or already-persisted photos', async () => {
    expect(await persistItemPhotoAsync('data:image/jpeg;base64,abc')).toBe(
      'data:image/jpeg;base64,abc',
    );
    expect(
      await persistItemPhotoAsync('file:///app-documents/item-photos/existing.jpg'),
    ).toBe('file:///app-documents/item-photos/existing.jpg');

    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    expect(await persistItemPhotoAsync('blob:http://localhost/123')).toBe(
      'blob:http://localhost/123',
    );
    expect(mockCopy).not.toHaveBeenCalled();
  });

  it('falls back to the original URI if copying fails', async () => {
    mockCopy.mockRejectedValueOnce(new Error('Disk full'));

    await expect(persistItemPhotoAsync('file:///cache/photo.jpg')).resolves.toBe(
      'file:///cache/photo.jpg',
    );
  });
});

describe('readPhotoAsDataUrlAsync', () => {
  const originalOs = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    mockBase64.mockResolvedValue('QUJD');
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
  });

  afterAll(() => {
    Object.defineProperty(Platform, 'OS', { value: originalOs, configurable: true });
  });

  it('reuses data URIs or existing base64 strings directly', async () => {
    await expect(readPhotoAsDataUrlAsync('data:image/png;base64,XYZ')).resolves.toBe(
      'data:image/png;base64,XYZ',
    );
    await expect(readPhotoAsDataUrlAsync('file:///cache/photo.png', 'BASE64DATA')).resolves.toBe(
      'data:image/png;base64,BASE64DATA',
    );
    expect(mockBase64).not.toHaveBeenCalled();
  });

  it('reads native local image files as base64 data URLs when needed', async () => {
    await expect(readPhotoAsDataUrlAsync('file:///cache/photo.jpeg')).resolves.toBe(
      'data:image/jpeg;base64,QUJD',
    );
    expect(mockBase64).toHaveBeenCalledTimes(1);
  });
});
