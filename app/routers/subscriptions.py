from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.database import get_db
from app.models import User, Plan, subscription_table
from app.middleware import get_current_user

router = APIRouter()

@router.post("/{plan_id}")
async def subscribe_to_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if plan exists
    plan = db.query(Plan).filter(Plan.id == plan_id).first()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plan not found"
        )
    
    # Check if already subscribed
    if plan in current_user.subscriptions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already subscribed to this plan"
        )
    
    # Simulate payment (no real gateway)
    # In a real app, you'd integrate with payment gateway here
    
    # Add subscription
    current_user.subscriptions.append(plan)
    db.commit()
    
    return {
        "message": "Successfully subscribed to plan",
        "plan": {
            "id": plan.id,
            "title": plan.title
        }
    }

@router.get("/my-subscriptions")
async def get_my_subscriptions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    subscriptions = current_user.subscriptions
    
    subscription_details = []
    for plan in subscriptions:
        trainer = db.query(User).filter(User.id == plan.trainer_id).first()
        subscription_details.append({
            "plan": {
                "id": plan.id,
                "title": plan.title,
                "description": plan.description,
                "price": plan.price,
                "duration": plan.duration,
                "trainer": {
                    "id": trainer.id if trainer else None,
                    "name": trainer.name if trainer else "Unknown"
                }
            }
        })
    
    return {"subscriptions": subscription_details}
