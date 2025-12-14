import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiClock } from 'react-icons/fi';
import './Dashboard.css';

const TrainerDashboard = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    duration: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/plans/trainer/my-plans');
      setPlans(response.data.plans || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      setError('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingPlan) {
        await axios.put(
          `http://localhost:5000/api/plans/${editingPlan.id}`,
          formData
        );
        setSuccess('Plan updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/plans', formData);
        setSuccess('Plan created successfully!');
      }

      setFormData({ title: '', description: '', price: '', duration: '' });
      setShowForm(false);
      setEditingPlan(null);
      fetchPlans();
    } catch (error) {
      setError(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      title: plan.title,
      description: plan.description,
      price: plan.price.toString(),
      duration: plan.duration.toString()
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this plan?')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/plans/${planId}`);
      setSuccess('Plan deleted successfully!');
      fetchPlans();
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to delete plan');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPlan(null);
    setFormData({ title: '', description: '', price: '', duration: '' });
    setError('');
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>My Fitness Plans</h1>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingPlan(null);
              setFormData({ title: '', description: '', price: '', duration: '' });
            }}
            className="btn btn-primary"
          >
            <FiPlus /> Create New Plan
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {showForm && (
          <div className="form-modal">
            <div className="form-card">
              <h2>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label>Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Fat Loss Beginner Plan"
                  />
                </div>

                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    placeholder="Describe your fitness plan..."
                  />
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label>Price ($)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="29.99"
                    />
                  </div>

                  <div className="input-group">
                    <label>Duration (days)</label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      required
                      min="1"
                      placeholder="30"
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingPlan ? 'Update Plan' : 'Create Plan'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {plans.length === 0 ? (
          <div className="empty-state">
            <p>You haven't created any plans yet. Create your first plan to get started!</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {plans.map((plan) => (
              <div key={plan.id} className="plan-card">
                <div className="plan-card-header">
                  <h3>{plan.title}</h3>
                  <div className="plan-actions">
                    <button
                      onClick={() => handleEdit(plan)}
                      className="icon-btn"
                      title="Edit"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="icon-btn icon-btn-danger"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
                <p className="plan-description">{plan.description}</p>
                <div className="plan-stats">
                  <div className="plan-stat">
                    <FiDollarSign /> ${plan.price}
                  </div>
                  <div className="plan-stat">
                    <FiClock /> {plan.duration} days
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerDashboard;

