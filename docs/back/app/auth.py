"""Account registration, login, and cookie sessions."""

import os
import re
import secrets
import sqlite3
import threading
import time
from collections import deque

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, field_validator

from database import database
from app.services.passwords import hash_password, token_digest, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])
COOKIE_NAME = "weatherway_session"
SESSION_SECONDS = 7 * 24 * 60 * 60
SECURE_COOKIE = os.environ.get("WEATHERWAY_SECURE_COOKIE", "false").lower() == "true"
ALLOWED_ORIGINS = {
    origin.strip()
    for origin in os.environ.get(
        "WEATHERWAY_AUTH_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000",
    ).split(",")
    if origin.strip()
}
_attempts: dict[tuple[str, str], deque[float]] = {}
_attempts_lock = threading.Lock()
_dummy_hash = hash_password(secrets.token_urlsafe(32))


def check_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    if origin is not None and origin not in ALLOWED_ORIGINS:
        raise HTTPException(status_code=403, detail="허용되지 않은 요청입니다.")


def limit_attempts(request: Request, action: str, limit: int) -> None:
    key = (action, request.client.host if request.client else "unknown")
    now = time.monotonic()
    with _attempts_lock:
        if key not in _attempts and len(_attempts) >= 4096:
            for old_key in list(_attempts):
                if not _attempts[old_key] or _attempts[old_key][-1] <= now - 60:
                    del _attempts[old_key]
            if len(_attempts) >= 4096:
                raise HTTPException(status_code=429, detail="잠시 후 다시 시도해 주세요.")
        attempts = _attempts.setdefault(key, deque())
        while attempts and attempts[0] <= now - 60:
            attempts.popleft()
        if len(attempts) >= limit:
            raise HTTPException(status_code=429, detail="잠시 후 다시 시도해 주세요.", headers={"Retry-After": "60"})
        attempts.append(now)


class SignupInput(BaseModel):
    username: str = Field(min_length=3, max_length=64)
    password: str = Field(min_length=8, max_length=128, repr=False)
    name: str = Field(min_length=1, max_length=100)
    nickname: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=1, max_length=40)
    email: str = Field(min_length=3, max_length=254)

    @field_validator("username", "name", "nickname", "phone", "email", mode="before")
    @classmethod
    def strip_fields(cls, value: str) -> str:
        return value.strip() if isinstance(value, str) else value

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("이메일 형식을 확인해 주세요.")
        return value


class LoginInput(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=128, repr=False)


class PublicUser(BaseModel):
    id: int
    username: str
    nickname: str


@router.post("/signup", response_model=PublicUser, status_code=201, dependencies=[Depends(check_origin)])
def signup(data: SignupInput, request: Request) -> dict:
    limit_attempts(request, "signup", 20)
    password_hash = hash_password(data.password)
    try:
        return database.create_user(data.username, password_hash, data.name, data.nickname, data.phone, data.email)
    except sqlite3.IntegrityError as exc:
        if "UNIQUE constraint failed: users.username" in str(exc):
            raise HTTPException(status_code=409, detail="이미 사용 중인 아이디입니다.") from exc
        raise


@router.post("/login", response_model=PublicUser, dependencies=[Depends(check_origin)])
def login(data: LoginInput, request: Request, response: Response) -> dict:
    limit_attempts(request, "login", 10)
    user = database.find_user(data.username.strip())
    valid = verify_password(data.password, user["password_hash"] if user else _dummy_hash)
    if not user or not valid:
        raise HTTPException(status_code=401, detail="아이디 및 비밀번호를 확인해주세요")
    previous = request.cookies.get(COOKIE_NAME)
    if previous:
        database.delete_session(token_digest(previous))
    token = secrets.token_urlsafe(32)
    database.create_session(token_digest(token), user["id"], int(time.time()) + SESSION_SECONDS)
    response.set_cookie(
        COOKIE_NAME, token, max_age=SESSION_SECONDS, httponly=True,
        secure=SECURE_COOKIE, samesite="lax", path="/",
    )
    return {"id": user["id"], "username": user["username"], "nickname": user["nickname"]}


@router.get("/me", response_model=PublicUser)
def me(request: Request) -> dict:
    token = request.cookies.get(COOKIE_NAME)
    user = database.session_user(token_digest(token)) if token else None
    if not user:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    return user


@router.post("/logout", status_code=204, dependencies=[Depends(check_origin)])
def logout(request: Request, response: Response) -> None:
    token = request.cookies.get(COOKIE_NAME)
    if token:
        database.delete_session(token_digest(token))
    response.delete_cookie(COOKIE_NAME, path="/", secure=SECURE_COOKIE, httponly=True, samesite="lax")
