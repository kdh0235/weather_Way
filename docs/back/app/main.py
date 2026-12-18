"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from database import database
from app.auth import router as auth_router
from app.services.route_ranking import RouteCandidate, RouteMode, rank_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.initialize()
    yield


app = FastAPI(title="WeatherWay API", lifespan=lifespan)
app.include_router(auth_router)


@app.middleware("http")
async def prevent_auth_caching(request: Request, call_next):
    response = await call_next(request)
    if request.url.path.startswith("/auth/"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
    # Validation errors can contain the submitted password in their input field.
    errors = [{"loc": error["loc"], "msg": error["msg"], "type": error["type"]} for error in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": errors})


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


class CandidateInput(BaseModel):
    route_id: str = Field(min_length=1, max_length=100)
    duration_seconds: float = Field(gt=0, allow_inf_nan=False)
    rain_seconds: float = Field(ge=0, allow_inf_nan=False)


class RankingRequest(BaseModel):
    mode: RouteMode
    candidates: list[CandidateInput] = Field(max_length=100)


class RankingResponse(BaseModel):
    mode: RouteMode
    routes: list[CandidateInput]


@app.post("/routes/rank", response_model=RankingResponse)
def rank_route_candidates(request: RankingRequest) -> RankingResponse:
    """Rank supplied candidates. Route generation and weather lookup are separate."""
    try:
        candidates = [
            RouteCandidate(item.route_id, item.duration_seconds, item.rain_seconds)
            for item in request.candidates
        ]
        ranked = rank_routes(candidates, request.mode)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return RankingResponse(
        mode=request.mode,
        routes=[
            CandidateInput(
                route_id=item.route_id,
                duration_seconds=item.duration_seconds,
                rain_seconds=item.rain_seconds,
            )
            for item in ranked
        ],
    )
