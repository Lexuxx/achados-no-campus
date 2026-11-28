import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendPort = Number(process.env.BACKEND_PORT || 8000);
const healthUrl = `http://127.0.0.1:${backendPort}/api/health`;
const expoArgs = process.argv.slice(2);

async function isBackendHealthy() {
  try {
    const response = await fetch(healthUrl);
    if (!response.ok) return false;
    const data = await response.json();
    return data?.ok === true && data?.service === 'achados-no-campus-api';
  } catch {
    return false;
  }
}

async function waitForBackend(timeoutMs = 6000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isBackendHealthy()) return true;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  return false;
}

async function main() {
  let backendProcess = null;

  if (await isBackendHealthy()) {
    console.log(`Backend SQLite já ativo em http://127.0.0.1:${backendPort}`);
  } else {
    backendProcess = spawn(
      process.execPath,
      ['--disable-warning=ExperimentalWarning', path.join(rootDir, 'backend', 'server.mjs')],
      {
        cwd: rootDir,
        env: { ...process.env, BACKEND_PORT: String(backendPort) },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );

    backendProcess.stdout?.on('data', (chunk) => {
      process.stdout.write(`[backend] ${chunk}`);
    });
    backendProcess.stderr?.on('data', (chunk) => {
      process.stderr.write(`[backend] ${chunk}`);
    });

    const ready = await waitForBackend();
    if (!ready) {
      console.error('Aviso: o backend SQLite demorou para responder; iniciando Expo mesmo assim.');
    }
  }

  const expoBin = path.join(
    rootDir,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'expo.cmd' : 'expo',
  );
  const expoProcess = spawn(expoBin, ['start', ...expoArgs], {
    cwd: rootDir,
    env: { ...process.env, BACKEND_PORT: String(backendPort) },
    stdio: 'inherit',
  });

  let shuttingDown = false;
  const cleanup = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (expoProcess && !expoProcess.killed) {
      expoProcess.kill(signal);
    }
    if (backendProcess && !backendProcess.killed) {
      backendProcess.kill(signal);
    }
  };

  process.on('SIGINT', () => cleanup('SIGINT'));
  process.on('SIGTERM', () => cleanup('SIGTERM'));

  expoProcess.on('exit', (code, signal) => {
    if (backendProcess && !backendProcess.killed) {
      backendProcess.kill('SIGTERM');
    }
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
