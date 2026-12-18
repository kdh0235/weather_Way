# 개발 실행 안내

## 개발 서버

Python 3.9 이상을 사용합니다. Python 3.11 이상을 권장합니다. 최초 실행 시 저장소 루트에서 프론트와 백엔드 의존성을 설치합니다.

macOS와 Linux

```sh
python3 -m pip install -r docs/back/requirements.txt
npm --prefix docs/front install
```

Windows PowerShell

```powershell
python -m pip install -r docs/back/requirements.txt
npm --prefix docs/front install
```

그 다음 저장소 루트에서 운영체제별 스크립트를 실행합니다.

```sh
./docs/run/dev.sh
```

Windows PowerShell:

```powershell
.\docs\run\dev.ps1
```

스크립트는 백엔드와 프론트 개발 서버를 함께 시작합니다. `docs/front/`에서 `npm run dev`를 실행해도 두 서버가 시작됩니다. 프론트는 `/api` 요청을 `http://127.0.0.1:8000`으로 전달합니다.

실행기는 백엔드가 준비된 뒤 프론트를 시작합니다. 8000 포트가 이미 사용 중이면 해당 프로세스를 확인해 주세요. Python 실행 파일을 지정하려면 `WEATHERWAY_PYTHON` 환경 변수를 사용합니다.
