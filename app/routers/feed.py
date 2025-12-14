from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Plan
from app.middleware import get_current_user

router = APIRouter()

@router.get("/")
async def get_personalized_feed(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get plans that the user has subscribed to (follows/subscribes)
    subscribed_plans = current_user.subscriptions
    
    if not subscribed_plans:
        return {
            "feed": [],
            "message": "Subscribe to some plans to see them in your feed"
        }
    
    # Get up to 3 subscribed plans (most recent first)
    # Sort by subscription date if available, otherwise by plan creation date
    feed_plans = subscribed_plans[:3] if len(subscribed_plans) <= 3 else subscribed_plans[-3:]
    
    # Enrich feed items
    feed_items = []
    for plan in feed_plans:
        trainer = db.query(User).filter(User.id == plan.trainer_id).first()
        
        feed_item = {
            "plan": {
                "id": plan.id,
                "title": plan.title,
                "description": plan.description,
                "price": plan.price,
                "duration": plan.duration,
                "hasAccess": True,
                "isPurchased": True
            },
            "trainer": {
                "id": trainer.id if trainer else None,
                "name": trainer.name if trainer else "Unknown",
                "email": trainer.email if trainer else None
            }
        }
        
        feed_items.append(feed_item)
    
    return {"feed": feed_items}
