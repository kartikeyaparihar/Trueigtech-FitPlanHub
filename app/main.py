from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, plans, trainers, subscriptions, feed
from app.database import init_db

app = FastAPI(title="FitPlanHub API", version="1.0.0")

# CORS middleware - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database tables
@app.on_event("startup")
def on_startup():
    init_db()
    print("Database initialized")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(plans.router, prefix="/api/plans", tags=["Plans"])
app.include_router(trainers.router, prefix="/api/trainers", tags=["Trainers"])
app.include_router(subscriptions.router, prefix="/api/subscriptions", tags=["Subscriptions"])
app.include_router(feed.router, prefix="/api/feed", tags=["Feed"])

@app.get("/")
def root():
    return {"message": "FitPlanHub API is running"}

