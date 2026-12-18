# 백엔드

Python 3.9 이상과 FastAPI를 사용합니다. 새 환경에서는 Python 3.11 이상을 권장합니다.

## 실행

프로젝트 루트에서 실행합니다.

```sh
python -m pip install -r docs/back/requirements.txt
python -m uvicorn app.main:app --app-dir docs/back --reload
```

상태 확인 주소는 `/health`입니다.

## 경로 순위

`app/services/route_ranking.py`의 `rank_routes`는 경로별 이동 시간과 예상 강수 노출 시간을 받습니다.

- `rain`은 강수 노출 시간을 우선 줄입니다.
- `balanced`는 후보의 최대 이동 시간과 최대 강수 노출 시간을 기준으로 각각 정규화한 뒤 같은 비중으로 합산합니다.
- `fast`는 이동 시간을 우선 줄입니다.

동점은 강수 또는 이동 시간과 경로 ID를 사용해 일관되게 정렬합니다. 이 함수는 경로 후보와 예보를 생성하는 기능이 연결되면 사용합니다.

## 순위 API

`POST /routes/rank`에 선호와 후보를 보내면 정렬된 후보를 반환합니다.

```json
{
  "mode": "fast",
  "candidates": [
    {"route_id": "a", "duration_seconds": 1080, "rain_seconds": 120},
    {"route_id": "b", "duration_seconds": 840, "rain_seconds": 360}
  ]
}
```

`mode`는 `rain`, `balanced`, `fast` 중 하나입니다. 중복 ID와 이동 시간보다 긴 강수 노출 시간은 422 응답으로 거부합니다.

## 계정과 세션

- `POST /auth/signup`은 아이디, 비밀번호, 이름, 닉네임, 전화번호, 이메일을 저장합니다. 아이디는 중복될 수 없습니다.
- 비밀번호는 개별 솔트와 PBKDF2 SHA-256으로 해시해 저장합니다.
- `POST /auth/login`은 아이디와 비밀번호를 확인하고 세션 쿠키를 발급합니다. 인증 실패는 401을 반환합니다.
- `GET /auth/me`는 현재 계정을 조회하고 `POST /auth/logout`은 세션을 폐기합니다.

기본 SQLite 파일은 `docs/back/database/weatherway.sqlite3`에 생성됩니다. 경로는 `WEATHERWAY_DATABASE_PATH`로 바꿀 수 있습니다. 파일은 Git에 포함하지 않습니다.
연결 코드는 `docs/back/database/database.py`에 있습니다. 테이블과 열 설명은 [데이터베이스 구조](database/README.md)를 참고하세요.

HTTPS 환경에서는 `WEATHERWAY_SECURE_COOKIE=true`를 설정하고 `WEATHERWAY_AUTH_ORIGINS`에 실제 프론트 주소를 쉼표로 구분해 지정합니다. 개발 기본값은 로컬 Vite와 API 주소를 허용합니다.
