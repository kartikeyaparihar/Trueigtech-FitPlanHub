import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiUser, FiDollarSign, FiClock, FiCheck, FiArrowRight } from 'react-icons/fi';
import './Feed.css';

const UserFeed = () => {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/feed');
      setFeed(response.data.feed || []);
      if (response.data.message) {
        setError(response.data.message);
      }
    } catch (error) {
      console.error('Error fetching feed:', error);
      setError('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading your feed...</div>;
  }

  return (
    <div className="feed-page">
      <div className="container">
        <div className="feed-header">
          <h1>My Personalized Feed</h1>
          <p>Plans from trainers you follow</p>
        </div>

        {error && !feed.length && (
          <div className="empty-feed">
            <p>{error}</p>
            <Link to="/" className="btn btn-primary">
              Browse All Plans
            </Link>
          </div>
        )}

        {feed.length === 0 && !error && (
          <div className="empty-feed">
            <p>Your feed is empty. Follow some trainers to see their plans here!</p>
            <Link to="/" className="btn btn-primary">
              Discover Trainers
            </Link>
          </div>
        )}

        {feed.length > 0 && (
          <div className="feed-grid">
            {feed.map((item, index) => (
              <div key={index} className="feed-card">
                <div className="feed-card-header">
                  <div className="trainer-badge">
                    <FiUser />
                    <span>{item.trainer.name}</span>
                  </div>
                  {item.plan.isPurchased && (
                    <span className="badge badge-success">
                      <FiCheck /> Purchased
                    </span>
                  )}
                </div>

                <h3 className="feed-plan-title">{item.plan.title}</h3>

                <div className="feed-plan-details">
                  <div className="feed-detail-item">
                    <FiDollarSign /> ${item.plan.price}
                  </div>
                  <div className="feed-detail-item">
                    <FiClock /> {item.plan.duration} days
                  </div>
                </div>

                {item.plan.hasAccess && item.plan.description && (
                  <p className="feed-plan-description">{item.plan.description}</p>
                )}

                {!item.plan.hasAccess && (
                  <div className="feed-locked">
                    <p>Subscribe to view full plan details</p>
                  </div>
                )}

                <Link
                  to={`/plans/${item.plan.id}`}
                  className="btn btn-primary feed-link"
                >
                  View Plan <FiArrowRight />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserFeed;

