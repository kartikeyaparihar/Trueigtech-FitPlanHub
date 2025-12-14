import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { FiDollarSign, FiClock, FiUser, FiArrowRight } from 'react-icons/fi';
import './Landing.css';

const Landing = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get('http://localhost:5000/api/plans', { headers });
      setPlans(response.data.plans || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading plans...</div>;
  }

  return (
    <div className="landing-page">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">Transform Your Fitness Journey</h1>
            <p className="hero-subtitle">
              Discover personalized fitness plans from certified trainers. 
              Start your transformation today.
            </p>
            {!user && (
              <div className="hero-actions">
                <Link to="/signup" className="btn btn-primary btn-large">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-secondary btn-large">
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="plans-section">
        <div className="container">
          <h2 className="section-title">Available Fitness Plans</h2>
          {plans.length === 0 ? (
            <div className="empty-state">
              <p>No plans available yet. Be the first to create one!</p>
            </div>
          ) : (
            <div className="grid grid-3">
              {plans.map((plan) => (
                <div key={plan.id} className="plan-card">
                  <div className="plan-header">
                    <h3 className="plan-title">{plan.title}</h3>
                    {plan.hasAccess && (
                      <span className="badge badge-success">Subscribed</span>
                    )}
                  </div>
                  <div className="plan-trainer">
                    <FiUser /> {plan.trainer.name}
                  </div>
                  <div className="plan-details">
                    <div className="plan-detail-item">
                      <FiDollarSign /> ${plan.price}
                    </div>
                    <div className="plan-detail-item">
                      <FiClock /> {plan.duration} days
                    </div>
                  </div>
                  {plan.hasAccess && plan.description && (
                    <p className="plan-description">{plan.description}</p>
                  )}
                  <Link
                    to={`/plans/${plan.id}`}
                    className="btn btn-primary plan-link"
                  >
                    View Details <FiArrowRight />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Landing;

