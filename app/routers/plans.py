from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Plan, User
from app.middleware import get_current_user, get_current_trainer
from app.auth import verify_token

router = APIRouter()
security = HTTPBearer(auto_error=False)

class PlanCreate(BaseModel):
    title: str
    description: str
    price: float
    duration: int

class PlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    duration: Optional[int] = None

async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
):
    if credentials is None:
        return None
    token = credentials.credentials
    payload = verify_token(token)
    if payload is None:
        return None
    user_id = payload.get("sub")
    if user_id is None:
        return None
    user = db.query(User).filter(User.id == int(user_id)).first()
    return user

@router.get("/")
async def get_all_plans(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    plans = db.query(Plan).order_by(Plan.created_at.desc()).all()
    
    # Enrich with trainer info
    enriched_plans = []
    for plan in plans:
        trainer = db.query(User).filter(User.id == plan.trainer_id).first()
        has_access = False
        if current_user:
            # Check if user has subscription
            has_access = plan in current_user.subscriptions
        
        plan_data = {
            "id": plan.id,
            "title": plan.title,
            "price": plan.price,
            "duration": plan.duration,
            "trainer": {
                "id": trainer.id if trainer else None,
                "name": trainer.name if trainer else "Unknown"
            },
            "hasAccess": has_access
        }
        
        # Only show description if user has subscription
        if has_access:
            plan_data["description"] = plan.description
        
        enriched_plans.append(plan_data)
    
    return {"plans": enriched_plans}

@router.get("/{plan_id}")
async def get_plan_details(
    plan_id: int,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    plan = db.query(Plan).filter(Plan.id == plan_id).first()
    
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found"
        )
    
    trainer = db.query(User).filter(User.id == plan.trainer_id).first()
    has_access = False
    if current_user:
        has_access = plan in current_user.subscriptions
    
    plan_data = {
        "id": plan.id,
        "title": plan.title,
        "price": plan.price,
        "duration": plan.duration,
        "trainer": {
            "id": trainer.id if trainer else None,
            "name": trainer.name if trainer else "Unknown"
        },
        "hasAccess": has_access
    }
    
    if has_access:
        plan_data["description"] = plan.description
    
    return plan_data

@router.post("/")
async def create_plan(
    plan_data: PlanCreate,
    current_trainer: User = Depends(get_current_trainer),
    db: Session = Depends(get_db)
):
    if not plan_data.title or not plan_data.description:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title and description are required"
        )
    
    if plan_data.price < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Price must be positive"
        )
    
    if plan_data.duration < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duration must be at least 1 day"
        )
    
    new_plan = Plan(
        title=plan_data.title,
        description=plan_data.description,
        price=plan_data.price,
        duration=plan_data.duration,
        trainer_id=current_trainer.id
    )
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)
    
    return {
        "message": "Plan created successfully",
        "plan": {
            "id": new_plan.id,
            "title": new_plan.title,
            "description": new_plan.description,
            "price": new_plan.price,
            "duration": new_plan.duration,
            "trainer_id": new_plan.trainer_id
        }
    }

@router.put("/{plan_id}")
async def update_plan(
    plan_id: int,
    plan_data: PlanUpdate,
    current_trainer: User = Depends(get_current_trainer),
    db: Session = Depends(get_db)
):
    plan = db.query(Plan).filter(Plan.id == plan_id).first()
    
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found"
        )
    
    if plan.trainer_id != current_trainer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this plan"
        )
    
    if plan_data.title is not None:
        plan.title = plan_data.title
    if plan_data.description is not None:
        plan.description = plan_data.description
    if plan_data.price is not None:
        if plan_data.price < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Price must be positive"
            )
        plan.price = plan_data.price
    if plan_data.duration is not None:
        if plan_data.duration < 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Duration must be at least 1 day"
            )
        plan.duration = plan_data.duration
    
    db.commit()
    db.refresh(plan)
    
    return {
        "message": "Plan updated successfully",
        "plan": {
            "id": plan.id,
            "title": plan.title,
            "description": plan.description,
            "price": plan.price,
            "duration": plan.duration,
            "trainer_id": plan.trainer_id
        }
    }

@router.delete("/{plan_id}")
async def delete_plan(
    plan_id: int,
    current_trainer: User = Depends(get_current_trainer),
    db: Session = Depends(get_db)
):
    plan = db.query(Plan).filter(Plan.id == plan_id).first()
    
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found"
        )
    
    if plan.trainer_id != current_trainer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this plan"
        )
    
    db.delete(plan)
    db.commit()
    
    return {"message": "Plan deleted successfully"}

@router.get("/trainer/my-plans")
async def get_my_plans(
    current_trainer: User = Depends(get_current_trainer),
    db: Session = Depends(get_db)
):
    plans = db.query(Plan).filter(Plan.trainer_id == current_trainer.id).order_by(Plan.created_at.desc()).all()
    return {
        "plans": [
            {
                "id": plan.id,
                "title": plan.title,
                "description": plan.description,
                "price": plan.price,
                "duration": plan.duration,
                "trainer_id": plan.trainer_id
            }
            for plan in plans
        ]
    }
