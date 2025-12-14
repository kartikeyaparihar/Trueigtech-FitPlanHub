from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Table, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

# Association table for user subscriptions
subscription_table = Table(
    'subscriptions',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id'), primary_key=True),
    Column('plan_id', Integer, ForeignKey('plans.id'), primary_key=True),
    Column('subscribed_at', DateTime, server_default=func.now())
)

# Association table for user following trainers
following_table = Table(
    'following',
    Base.metadata,
    Column('user_id', Integer, ForeignKey('users.id'), primary_key=True),
    Column('trainer_id', Integer, ForeignKey('users.id'), primary_key=True)
)

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="user")  # 'user' or 'trainer'
    created_at = Column(DateTime, server_default=func.now())
    
    # Profile fields
    age = Column(Integer, nullable=True)
    weight = Column(Float, nullable=True)  # in kg
    height = Column(Float, nullable=True)  # in cm
    desired_weight = Column(Float, nullable=True)  # in kg
    gender = Column(String(20), nullable=True)  # 'male', 'female', 'other'
    
    # Relationships
    plans = relationship("Plan", back_populates="trainer", foreign_keys="Plan.trainer_id")
    subscriptions = relationship("Plan", secondary=subscription_table, back_populates="subscribers")
    following = relationship(
        "User",
        secondary=following_table,
        primaryjoin=id == following_table.c.user_id,
        secondaryjoin=id == following_table.c.trainer_id,
        backref="followers"
    )

class Plan(Base):
    __tablename__ = "plans"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    price = Column(Float, nullable=False)
    duration = Column(Integer, nullable=False)  # in days
    trainer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    
    # Relationships
    trainer = relationship("User", back_populates="plans", foreign_keys=[trainer_id])
    subscribers = relationship("User", secondary=subscription_table, back_populates="subscriptions")
