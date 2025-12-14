from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel
from app.database import get_db
from app.models import User, Plan
from app.middleware import get_current_user

router = APIRouter()

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    desired_weight: Optional[float] = None
    gender: Optional[str] = None

@router.get("/")
async def get_all_trainers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    trainers = db.query(User).filter(User.role == "trainer").all()
    
    trainer_list = []
    for trainer in trainers:
        plans = db.query(Plan).filter(Plan.trainer_id == trainer.id).all()
        is_following = trainer in current_user.following
        
        trainer_list.append({
            "id": trainer.id,
            "name": trainer.name,
            "email": trainer.email,
            "planCount": len(plans),
            "isFollowing": is_following
        })
    
    return {"trainers": trainer_list}

@router.get("/{trainer_id}")
async def get_trainer_profile(
    trainer_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == trainer_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get plans if user is a trainer
    plans = []
    is_following = False
    if user.role == "trainer":
        plans = db.query(Plan).filter(Plan.trainer_id == trainer_id).order_by(Plan.created_at.desc()).all()
        is_following = trainer_id != current_user.id and user in current_user.following
        
        # For each plan, check if current user has access
        plan_list = []
        for plan in plans:
            has_access = plan in current_user.subscriptions
            plan_data = {
                "id": plan.id,
                "title": plan.title,
                "price": plan.price,
                "duration": plan.duration,
                "hasAccess": has_access
            }
            if has_access:
                plan_data["description"] = plan.description
            plan_list.append(plan_data)
        plans = plan_list
    
    return {
        "trainer": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "age": user.age,
            "weight": user.weight,
            "height": user.height,
            "desired_weight": user.desired_weight,
            "gender": user.gender
        },
        "plans": plans,
        "isFollowing": is_following,
        "isOwnProfile": trainer_id == current_user.id
    }

@router.post("/{trainer_id}/follow")
async def follow_trainer(
    trainer_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    trainer = db.query(User).filter(User.id == trainer_id).first()
    
    if not trainer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trainer not found"
        )
    
    if trainer.role != "trainer":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not a trainer"
        )
    
    if trainer_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot follow yourself"
        )
    
    if trainer in current_user.following:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already following this trainer"
        )
    
    current_user.following.append(trainer)
    db.commit()
    return {"message": "Successfully followed trainer"}

@router.delete("/{trainer_id}/follow")
async def unfollow_trainer(
    trainer_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    trainer = db.query(User).filter(User.id == trainer_id).first()
    
    if not trainer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trainer not found"
        )
    
    if trainer not in current_user.following:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not following this trainer"
        )
    
    current_user.following.remove(trainer)
    db.commit()
    return {"message": "Successfully unfollowed trainer"}

@router.get("/following/list")
async def get_following_list(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    following_list = []
    
    for trainer in current_user.following:
        plans = db.query(Plan).filter(Plan.trainer_id == trainer.id).all()
        following_list.append({
            "id": trainer.id,
            "name": trainer.name,
            "email": trainer.email,
            "planCount": len(plans)
        })
    
    return {"following": following_list}

@router.put("/{user_id}/profile")
async def update_profile(
    user_id: int,
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Users can only update their own profile
    if user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this profile"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Update fields if provided
    if profile_data.name is not None:
        user.name = profile_data.name
    if profile_data.age is not None:
        if profile_data.age < 1 or profile_data.age > 150:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Age must be between 1 and 150"
            )
        user.age = profile_data.age
    if profile_data.weight is not None:
        if profile_data.weight < 0 or profile_data.weight > 500:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Weight must be between 0 and 500 kg"
            )
        user.weight = profile_data.weight
    if profile_data.height is not None:
        if profile_data.height < 0 or profile_data.height > 300:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Height must be between 0 and 300 cm"
            )
        user.height = profile_data.height
    if profile_data.desired_weight is not None:
        if profile_data.desired_weight < 0 or profile_data.desired_weight > 500:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Desired weight must be between 0 and 500 kg"
            )
        user.desired_weight = profile_data.desired_weight
    if profile_data.gender is not None:
        if profile_data.gender not in ["male", "female", "other"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Gender must be 'male', 'female', or 'other'"
            )
        user.gender = profile_data.gender
    
    db.commit()
    db.refresh(user)
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "age": user.age,
            "weight": user.weight,
            "height": user.height,
            "desired_weight": user.desired_weight,
            "gender": user.gender
        }
    }
