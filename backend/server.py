"""Lead Troopers API — slim orchestrator.

Configuration, DB, models and helpers live in their own modules.
Domain routes live under /app/backend/routers/.
"""
from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware

from config import CORS_ORIGINS
from db import client
import seed
from routers import health, leads, blog, case_studies, admin, newsletter, seo

app = FastAPI(title="Lead Troopers API")

# Single API router with /api prefix so ingress routing (any path starting /api → :8001) keeps working
api_router = APIRouter(prefix="/api")
api_router.include_router(health.router)
api_router.include_router(leads.router)
api_router.include_router(blog.router)
api_router.include_router(case_studies.router)
api_router.include_router(admin.router)
api_router.include_router(newsletter.router)
api_router.include_router(seo.router)
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await seed.run_all()


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
