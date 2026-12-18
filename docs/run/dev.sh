#!/bin/sh
set -eu
repo_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$repo_root"
if ! python3 -c 'import fastapi, uvicorn' 2>/dev/null; then
  echo '백엔드 의존성을 먼저 설치해 주세요. docs/run/README.md를 참고하세요.' >&2
  exit 1
fi
python3 -m uvicorn app.main:app --app-dir docs/back --host 127.0.0.1 --port 8000 &
backend_pid=$!
trap 'kill "$backend_pid" 2>/dev/null || true' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
ready=0
for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  if ! kill -0 "$backend_pid" 2>/dev/null; then
    break
  fi
  if python3 -c 'import urllib.request; urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=1).close()' 2>/dev/null; then
    ready=1
    break
  fi
  sleep 1
done
if [ "$ready" -ne 1 ]; then
  echo '백엔드가 시작되지 않았습니다. 위 서버 오류를 확인해 주세요.' >&2
  exit 1
fi
cd "$repo_root/docs/front"
npm run dev
