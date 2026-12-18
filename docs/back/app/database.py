"""SQLite storage for accounts and sessions."""

from __future__ import annotations

import os
import sqlite3
import time
from contextlib import closing
from pathlib import Path

DATABASE_PATH = Path(
    os.environ.get("WEATHERWAY_DATABASE_PATH", str(Path(__file__).resolve().parents[1] / "data" / "weatherway.sqlite3"))
)


def connect() -> sqlite3.Connection:
    connection = sqlite3.connect(DATABASE_PATH, timeout=5)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 5000")
    return connection


def initialize() -> None:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    DATABASE_PATH.touch(mode=0o600, exist_ok=True)
    with closing(connect()) as connection, connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                username TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                name TEXT NOT NULL,
                nickname TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sessions_user_id ON sessions(user_id);
        """)


def create_user(username: str, password_hash: str, name: str, nickname: str, phone: str, email: str) -> dict:
    with closing(connect()) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO users (username, password_hash, name, nickname, phone, email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (username, password_hash, name, nickname, phone, email, int(time.time())),
        )
        return {"id": cursor.lastrowid, "username": username, "nickname": nickname}


def find_user(username: str) -> sqlite3.Row | None:
    with closing(connect()) as connection:
        return connection.execute("SELECT id, username, nickname, password_hash FROM users WHERE username = ?", (username,)).fetchone()


def create_session(token_hash: str, user_id: int, expires_at: int) -> None:
    with closing(connect()) as connection, connection:
        connection.execute("DELETE FROM sessions WHERE expires_at <= ?", (int(time.time()),))
        connection.execute(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
            (token_hash, user_id, expires_at),
        )


def session_user(token_hash: str) -> dict | None:
    with closing(connect()) as connection:
        row = connection.execute(
            """SELECT users.id, users.username, users.nickname FROM sessions
               JOIN users ON users.id = sessions.user_id
               WHERE sessions.token_hash = ? AND sessions.expires_at > ?""",
            (token_hash, int(time.time())),
        ).fetchone()
        return dict(row) if row else None


def delete_session(token_hash: str) -> None:
    with closing(connect()) as connection, connection:
        connection.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
