import { describe, expect, it } from '@jest/globals';

import { resolveApiBaseUrl, resolvePhotoUri } from './api-config';

describe('resolveApiBaseUrl', () => {
  it('prefers explicit EXPO_PUBLIC_API_URL when provided', () => {
    expect(
      resolveApiBaseUrl({
        envUrl: 'http://192.168.0.15:8000/api/',
        hostUri: 'soonjfw-anonymous-8081.exp.direct',
      }),
    ).toBe('http://192.168.0.15:8000/api');
  });

  it('uses https for Expo tunnel hostUri without port', () => {
    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: 'soonjfw-anonymous-8081.exp.direct',
        platformOs: 'android',
      }),
    ).toBe('https://soonjfw-anonymous-8081.exp.direct');
  });

  it('uses http for local LAN hostUri with port', () => {
    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: '192.168.1.50:8081',
        platformOs: 'ios',
      }),
    ).toBe('http://192.168.1.50:8081');
  });

  it('normalizes exp:// and exps:// URIs', () => {
    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: 'exp://192.168.1.20:8081',
      }),
    ).toBe('http://192.168.1.20:8081');

    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: 'exps://tunnel-example.exp.direct',
      }),
    ).toBe('https://tunnel-example.exp.direct');
  });

  it('uses webOrigin on web and returns null when no host is available on native', () => {
    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: null,
        webOrigin: 'http://localhost:8081',
        platformOs: 'web',
      }),
    ).toBe('http://localhost:8081');

    expect(
      resolveApiBaseUrl({
        envUrl: '',
        hostUri: null,
        webOrigin: 'http://localhost:8081',
        platformOs: 'android',
      }),
    ).toBeNull();
  });
});

describe('resolvePhotoUri', () => {
  it('prefixes server-relative upload paths with apiBaseUrl', () => {
    expect(resolvePhotoUri('/uploads/item-1.jpg', 'https://demo.exp.direct')).toBe(
      'https://demo.exp.direct/uploads/item-1.jpg',
    );
  });

  it('keeps local file, data, and absolute http URIs unchanged', () => {
    expect(resolvePhotoUri('file:///docs/item.jpg', 'https://demo.exp.direct')).toBe(
      'file:///docs/item.jpg',
    );
    expect(resolvePhotoUri('https://cdn.example.com/a.jpg', 'https://demo.exp.direct')).toBe(
      'https://cdn.example.com/a.jpg',
    );
    expect(resolvePhotoUri(undefined, 'https://demo.exp.direct')).toBeUndefined();
  });
});
