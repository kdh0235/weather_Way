import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { get } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const docsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = resolve(docsDir, '..');
const frontDir = resolve(docsDir, 'front');
const python = process.env.WEATHERWAY_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
let backend;
let frontend;
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  frontend?.kill();
  backend?.kill();
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

function watch(child, name) {
  child.on('error', error => {
    console.error(name + ' 실행 실패: ' + error.message);
    stop(1);
  });
  child.on('exit', code => {
    if (!stopping) {
      console.error(name + ' 종료. 위 로그를 확인해 주세요.');
      stop(code || 1);
    }
  });
}

function portAvailable() {
  return new Promise(resolveAvailable => {
    const server = createServer();
    server.once('error', () => resolveAvailable(false));
    server.listen(8000, '127.0.0.1', () => server.close(() => resolveAvailable(true)));
  });
}

function healthy() {
  return new Promise(resolveHealthy => {
    const request = get('http://127.0.0.1:8000/health', response => {
      response.resume();
      resolveHealthy(response.statusCode === 200);
    });
    request.setTimeout(1000, () => request.destroy());
    request.on('error', () => resolveHealthy(false));
  });
}

async function main() {
  if (!(await portAvailable())) {
    console.error('8000 포트를 사용할 수 없습니다. 기존 백엔드 프로세스나 포트 설정을 확인해 주세요.');
    stop(1);
    return;
  }
  if (stopping) return;
  backend = spawn(python, [
    '-m', 'uvicorn', 'app.main:app', '--app-dir', resolve(docsDir, 'back'),
    '--host', '127.0.0.1', '--port', '8000',
  ], { cwd: rootDir, stdio: 'inherit' });
  watch(backend, '백엔드');

  for (let attempt = 0; attempt < 30 && !stopping; attempt++) {
    if (await healthy()) {
      if (stopping) return;
      frontend = spawn(process.execPath, [
        resolve(frontDir, 'node_modules/vite/bin/vite.js'), ...process.argv.slice(2),
      ], { cwd: frontDir, stdio: 'inherit' });
      watch(frontend, '프론트');
      return;
    }
    await delay(1000);
  }
  if (!stopping) {
    console.error('백엔드 준비 시간이 초과됐습니다. Python과 백엔드 의존성을 확인해 주세요.');
    stop(1);
  }
}

main().catch(error => {
  console.error(error.message);
  stop(1);
});
