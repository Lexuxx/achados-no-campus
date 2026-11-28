const http = require('node:http');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const existingBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : config.resolver.blockList
    ? [config.resolver.blockList]
    : [];

config.resolver.blockList = [
  ...existingBlockList,
  /[\\/]backend[\\/](?:data|uploads)[\\/]/,
];

const backendPort = Number(process.env.BACKEND_PORT || 8000);
const existingEnhance = config.server?.enhanceMiddleware;

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'content-length',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function proxyToBackend(req, res) {
  const headers = { ...req.headers, host: `127.0.0.1:${backendPort}` };
  delete headers['accept-encoding'];

  const proxyReq = http.request(
    {
      hostname: '127.0.0.1',
      port: backendPort,
      path: req.url || '/',
      method: req.method,
      headers,
    },
    (proxyRes) => {
      const responseHeaders = {};
      for (const [key, value] of Object.entries(proxyRes.headers)) {
        if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase()) && value !== undefined) {
          responseHeaders[key] = value;
        }
      }
      res.writeHead(proxyRes.statusCode || 502, responseHeaders);
      proxyRes.pipe(res);
    },
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          error: 'API SQLite indisponível no momento. Verifique se o backend está ativo.',
        }),
      );
    }
  });

  req.pipe(proxyReq);
}

config.server = {
  ...config.server,
  enhanceMiddleware: (metroMiddleware, metroServer) => {
    const baseMiddleware = existingEnhance
      ? existingEnhance(metroMiddleware, metroServer)
      : metroMiddleware;

    return (req, res, next) => {
      const reqUrl = req.url || '/';
      if (
        reqUrl === '/api' ||
        reqUrl.startsWith('/api/') ||
        reqUrl.startsWith('/uploads/')
      ) {
        proxyToBackend(req, res);
        return;
      }
      return baseMiddleware(req, res, next);
    };
  },
};

module.exports = config;
