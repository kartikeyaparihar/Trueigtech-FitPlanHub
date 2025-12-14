import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { FiDollarSign, FiClock, FiUser, FiCheck, FiLock } from 'react-icons/fi';
import './PlanDetails.css';

const PlanDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlan();
  }, [id]);

  const fetchPlan = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get(`http://localhost:5000/api/plans/${id}`, { headers });
      setPlan(response.data);
    } catch (error) {
      console.error('Error fetching plan:', error);
      setError('Failed to load plan details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!window.confirm('Are you sure you want to subscribe to this plan?')) {
      return;
    }

    setSubscribing(true);
    setError('');
    setSuccess('');

    try {
      await axios.post(`http://localhost:5000/api/subscriptions/${id}`);
      setSuccess('Successfully subscribed! You now have full access to this plan.');
      fetchPlan();
    } catch (error) {
      setError(error.response?.data?.detail || 'Subscription failed');
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading plan details...</div>;
  }

  if (!plan) {
    return (
      <div className="error-page">
        <p>Plan not found</p>
        <button onClick={() => navigate('/')} className="btn btn-primary">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="plan-details-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back
        </button>

        <div className="plan-details-card">
          <div className="plan-header-section">
            <div>
              <h1>{plan.title}</h1>
              <div className="plan-trainer-info">
                <FiUser /> {plan.trainer.name}
              </div>
            </div>
            {plan.hasAccess && (
              <span className="badge badge-success">
                <FiCheck /> Subscribed
              </span>
            )}
          </div>

          <div className="plan-info-grid">
            <div className="info-item">
              <FiDollarSign />
              <div>
                <div className="info-label">Price</div>
                <div className="info-value">${plan.price}</div>
              </div>
            </div>
            <div className="info-item">
              <FiClock />
              <div>
                <div className="info-label">Duration</div>
                <div className="info-value">{plan.duration} days</div>
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="plan-description-section">
            {plan.hasAccess ? (
              <div>
                <h2>Plan Description</h2>
                <p className="plan-description">{plan.description}</p>
              </div>
            ) : (
              <div className="locked-content">
                <FiLock size={48} />
                <h2>Subscribe to View Full Details</h2>
                <p>
                  This plan includes detailed workout routines, nutrition guidelines, 
                  and personalized training instructions. Subscribe now to unlock full access!
                </p>
                <button
                  onClick={handleSubscribe}
                  className="btn btn-primary btn-large"
                  disabled={subscribing}
                >
                  {subscribing ? 'Processing...' : `Subscribe for $${plan.price}`}
                </button>
              </div>
            )}
          </div>

          {plan.hasAccess && (
            <div className="plan-actions">
              <button
                onClick={() => navigate(`/trainers/${plan.trainer.id}`)}
                className="btn btn-secondary"
              >
                View Trainer Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlanDetails;

