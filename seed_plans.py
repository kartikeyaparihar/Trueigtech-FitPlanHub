"""
Script to seed the database with 5 fitness plans
Run this script to add sample fitness plans to the database
"""
from app.database import SessionLocal, init_db
from app.models import User, Plan
from app.auth import get_password_hash

def seed_plans():
    db = SessionLocal()
    try:
        # Initialize database
        init_db()
        
        # Check if plans already exist
        existing_plans = db.query(Plan).count()
        if existing_plans >= 5:
            print(f"Database already has {existing_plans} plans. Skipping seed.")
            return
        
        # Create trainers if they don't exist
        trainer1 = db.query(User).filter(User.email == "trainer1@fitplanhub.com").first()
        if not trainer1:
            trainer1 = User(
                name="John Fitness",
                email="trainer1@fitplanhub.com",
                password=get_password_hash("trainer123"),
                role="trainer",
                age=32,
                weight=85.0,
                height=180.0,
                gender="male"
            )
            db.add(trainer1)
            db.commit()
            db.refresh(trainer1)
            print(f"Created trainer: {trainer1.name}")
        
        trainer2 = db.query(User).filter(User.email == "trainer2@fitplanhub.com").first()
        if not trainer2:
            trainer2 = User(
                name="Sarah Strong",
                email="trainer2@fitplanhub.com",
                password=get_password_hash("trainer123"),
                role="trainer",
                age=28,
                weight=65.0,
                height=165.0,
                gender="female"
            )
            db.add(trainer2)
            db.commit()
            db.refresh(trainer2)
            print(f"Created trainer: {trainer2.name}")
        
        # Define 5 fitness plans
        plans_data = [
            {
                "title": "30-Day Weight Loss Challenge",
                "description": "A comprehensive 30-day program designed to help you lose weight safely and effectively. Includes daily workout routines, meal plans, and progress tracking. Perfect for beginners looking to kickstart their fitness journey.",
                "price": 49.99,
                "duration": 30,
                "trainer": trainer1
            },
            {
                "title": "Muscle Building Intensive",
                "description": "A 60-day intensive muscle building program for intermediate to advanced fitness enthusiasts. Features progressive overload training, nutrition guidance, and recovery strategies. Transform your physique with this proven system.",
                "price": 79.99,
                "duration": 60,
                "trainer": trainer1
            },
            {
                "title": "Yoga & Flexibility Mastery",
                "description": "A 45-day journey to improve flexibility, strength, and mental wellness through yoga. Includes daily practice routines, breathing exercises, and meditation techniques. Suitable for all levels.",
                "price": 39.99,
                "duration": 45,
                "trainer": trainer2
            },
            {
                "title": "HIIT Cardio Blast",
                "description": "High-intensity interval training program designed to burn calories and improve cardiovascular health. 28-day program with 4-5 workouts per week. No equipment needed, perfect for home workouts.",
                "price": 34.99,
                "duration": 28,
                "trainer": trainer2
            },
            {
                "title": "Complete Body Transformation",
                "description": "A comprehensive 90-day transformation program combining strength training, cardio, and nutrition. Includes weekly check-ins, custom meal plans, and workout variations. For those serious about changing their body composition.",
                "price": 99.99,
                "duration": 90,
                "trainer": trainer1
            }
        ]
        
        # Create plans
        created_count = 0
        for plan_data in plans_data:
            # Check if plan already exists
            existing = db.query(Plan).filter(
                Plan.title == plan_data["title"],
                Plan.trainer_id == plan_data["trainer"].id
            ).first()
            
            if not existing:
                plan = Plan(
                    title=plan_data["title"],
                    description=plan_data["description"],
                    price=plan_data["price"],
                    duration=plan_data["duration"],
                    trainer_id=plan_data["trainer"].id
                )
                db.add(plan)
                created_count += 1
                print(f"Created plan: {plan_data['title']}")
        
        db.commit()
        print(f"\n✅ Successfully created {created_count} fitness plans!")
        print(f"Total plans in database: {db.query(Plan).count()}")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding plans: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_plans()

