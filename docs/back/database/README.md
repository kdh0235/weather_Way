# SQLite 데이터베이스 구조

서버 시작 시 이 폴더에 `weatherway.sqlite3`가 생성됩니다. 연결과 저장 코드는 `database.py`에 있습니다. 데이터 파일과 WAL 파일은 Git에서 제외합니다. 경로는 `WEATHERWAY_DATABASE_PATH` 환경 변수로 변경할 수 있습니다.

## users

| 열 | 형식 | 설명 |
| --- | --- | --- |
| id | INTEGER, 기본 키 | 계정 식별자 |
| username | TEXT, 고유 | 로그인 아이디 |
| password_hash | TEXT | 솔트와 반복 횟수를 포함한 비밀번호 해시 |
| name | TEXT | 이름 |
| nickname | TEXT | 닉네임 |
| phone | TEXT | 전화번호 |
| email | TEXT | 이메일 |
| created_at | INTEGER | 가입 시각의 Unix 초 |

## sessions

| 열 | 형식 | 설명 |
| --- | --- | --- |
| token_hash | TEXT, 기본 키 | 세션 토큰의 SHA-256 해시 |
| user_id | INTEGER, 외래 키 | users.id 참조 |
| expires_at | INTEGER | 만료 시각의 Unix 초 |

계정 삭제 시 연결된 세션도 삭제됩니다. 원본 비밀번호와 세션 토큰은 DB에 저장하지 않습니다.
