import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiUser, FiDollarSign, FiClock, FiCheck, FiUserPlus, FiUserMinus, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import AuthContext from '../context/AuthContext';
import './TrainerProfile.css';

const TrainerProfile = () => {
  const { id } = useParams();
  const { user: currentUser } = useContext(AuthContext);
  const [trainer, setTrainer] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    age: '',
    weight: '',
    height: '',
    desired_weight: '',
    gender: ''
  });

  useEffect(() => {
    fetchTrainerProfile();
  }, [id]);

  const fetchTrainerProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/trainers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrainer(response.data.trainer);
      setPlans(response.data.plans || []);
      setFollowing(response.data.isFollowing);
      setIsOwnProfile(response.data.isOwnProfile || false);
      
      // Initialize edit form
      setEditForm({
        name: response.data.trainer.name || '',
        age: response.data.trainer.age || '',
        weight: response.data.trainer.weight || '',
        height: response.data.trainer.height || '',
        desired_weight: response.data.trainer.desired_weight || '',
        gender: response.data.trainer.gender || ''
      });
    } catch (error) {
      console.error('Error fetching trainer profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    try {
      const token = localStorage.getItem('token');
      if (following) {
        await axios.delete(`http://localhost:5000/api/trainers/${id}/follow`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFollowing(false);
        setSuccess('Unfollowed trainer');
      } else {
        await axios.post(`http://localhost:5000/api/trainers/${id}/follow`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFollowing(true);
        setSuccess('Following trainer');
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.detail || 'Operation failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form to original values
    setEditForm({
      name: trainer.name || '',
      age: trainer.age || '',
      weight: trainer.weight || '',
      height: trainer.height || '',
      desired_weight: trainer.desired_weight || '',
      gender: trainer.gender || ''
    });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const updateData = {};
      
      if (editForm.name !== trainer.name) updateData.name = editForm.name;
      if (editForm.age !== trainer.age) updateData.age = editForm.age ? parseInt(editForm.age) : null;
      if (editForm.weight !== trainer.weight) updateData.weight = editForm.weight ? parseFloat(editForm.weight) : null;
      if (editForm.height !== trainer.height) updateData.height = editForm.height ? parseFloat(editForm.height) : null;
      if (editForm.desired_weight !== trainer.desired_weight) updateData.desired_weight = editForm.desired_weight ? parseFloat(editForm.desired_weight) : null;
      if (editForm.gender !== trainer.gender) updateData.gender = editForm.gender || null;

      const response = await axios.put(`http://localhost:5000/api/trainers/${id}/profile`, updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setTrainer(response.data.user);
      setIsEditing(false);
      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to update profile');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="loading">Loading trainer profile...</div>;
  }

  if (!trainer) {
    return (
      <div className="error-page">
        <p>User not found</p>
      </div>
    );
  }

  return (
    <div className="trainer-profile-page">
      <div className="container">
        <div className="trainer-header-card">
          <div className="trainer-avatar">
            <FiUser size={64} />
          </div>
          <div className="trainer-info">
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={editForm.name}
                onChange={handleInputChange}
                className="profile-input"
              />
            ) : (
              <h1>{trainer.name}</h1>
            )}
            <p className="trainer-email">{trainer.email}</p>
            <p className="trainer-role">
              {trainer.role === 'trainer' ? 'Certified Fitness Trainer' : 'Fitness Enthusiast'}
            </p>
          </div>
          <div className="profile-actions">
            {isOwnProfile ? (
              <>
                {isEditing ? (
                  <>
                    <button onClick={handleSave} className="btn btn-primary">
                      <FiSave /> Save
                    </button>
                    <button onClick={handleCancel} className="btn btn-secondary">
                      <FiX /> Cancel
                    </button>
                  </>
                ) : (
                  <button onClick={handleEdit} className="btn btn-primary">
                    <FiEdit2 /> Edit Profile
                  </button>
                )}
              </>
            ) : (
              trainer.role === 'trainer' && (
                <button
                  onClick={handleFollowToggle}
                  className={`btn ${following ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {following ? (
                    <>
                      <FiUserMinus /> Unfollow
                    </>
                  ) : (
                    <>
                      <FiUserPlus /> Follow
                    </>
                  )}
                </button>
              )
            )}
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {/* Profile Details Section */}
        <div className="profile-details-section">
          <h2>Profile Details</h2>
          <div className="profile-details-grid">
            <div className="profile-detail-item">
              <label>Age</label>
              {isEditing ? (
                <input
                  type="number"
                  name="age"
                  value={editForm.age}
                  onChange={handleInputChange}
                  className="profile-input"
                  min="1"
                  max="150"
                />
              ) : (
                <span>{trainer.age ? `${trainer.age} years` : 'Not set'}</span>
              )}
            </div>
            <div className="profile-detail-item">
              <label>Weight</label>
              {isEditing ? (
                <input
                  type="number"
                  name="weight"
                  value={editForm.weight}
                  onChange={handleInputChange}
                  className="profile-input"
                  min="0"
                  max="500"
                  step="0.1"
                />
              ) : (
                <span>{trainer.weight ? `${trainer.weight} kg` : 'Not set'}</span>
              )}
            </div>
            <div className="profile-detail-item">
              <label>Height</label>
              {isEditing ? (
                <input
                  type="number"
                  name="height"
                  value={editForm.height}
                  onChange={handleInputChange}
                  className="profile-input"
                  min="0"
                  max="300"
                  step="0.1"
                />
              ) : (
                <span>{trainer.height ? `${trainer.height} cm` : 'Not set'}</span>
              )}
            </div>
            <div className="profile-detail-item">
              <label>Desired Weight</label>
              {isEditing ? (
                <input
                  type="number"
                  name="desired_weight"
                  value={editForm.desired_weight}
                  onChange={handleInputChange}
                  className="profile-input"
                  min="0"
                  max="500"
                  step="0.1"
                />
              ) : (
                <span>{trainer.desired_weight ? `${trainer.desired_weight} kg` : 'Not set'}</span>
              )}
            </div>
            <div className="profile-detail-item">
              <label>Gender</label>
              {isEditing ? (
                <select
                  name="gender"
                  value={editForm.gender}
                  onChange={handleInputChange}
                  className="profile-input"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              ) : (
                <span>{trainer.gender ? trainer.gender.charAt(0).toUpperCase() + trainer.gender.slice(1) : 'Not set'}</span>
              )}
            </div>
          </div>
        </div>

        {/* Plans Section (only for trainers) */}
        {trainer.role === 'trainer' && (
          <div className="trainer-plans-section">
            <h2>Fitness Plans ({plans.length})</h2>
            {plans.length === 0 ? (
              <div className="empty-state">
                <p>This trainer hasn't created any plans yet.</p>
              </div>
            ) : (
              <div className="grid grid-3">
                {plans.map((plan) => (
                  <div key={plan.id} className="plan-card">
                    <div className="plan-card-header">
                      <h3>{plan.title}</h3>
                      {plan.hasAccess && (
                        <span className="badge badge-success">
                          <FiCheck /> Subscribed
                        </span>
                      )}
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
                      View Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerProfile;

