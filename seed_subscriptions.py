"""
Script to subscribe a user to 3 plans for the feed
Run this script to add subscriptions so the user feed shows 3 plans
"""
from app.database import SessionLocal
from app.models import User, Plan

def seed_subscriptions():
    db = SessionLocal()
    try:
        # Get the first regular user (or create one if none exists)
        user = db.query(User).filter(User.role == "user").first()
        
        if not user:
            print("No regular user found. Please create a user account first through the signup page.")
            return
        
        # Get first 3 plans
        plans = db.query(Plan).limit(3).all()
        
        if len(plans) < 3:
            print(f"Only {len(plans)} plans found. Need at least 3 plans. Run seed_plans.py first.")
            return
        
        # Subscribe user to the plans
        subscribed_count = 0
        for plan in plans:
            if plan not in user.subscriptions:
                user.subscriptions.append(plan)
                subscribed_count += 1
                print(f"Subscribed {user.name} to: {plan.title}")
            else:
                print(f"Already subscribed to: {plan.title}")
        
        db.commit()
        print(f"\n✅ Successfully subscribed {user.name} to {subscribed_count} plans!")
        print(f"Total subscriptions: {len(user.subscriptions)}")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding subscriptions: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_subscriptions()

