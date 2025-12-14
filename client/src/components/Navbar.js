import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { FiHome, FiUser, FiLogOut, FiPlusCircle, FiGrid } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <span className="brand-icon">💪</span>
            <span className="brand-text">FitPlanHub</span>
          </Link>

          <div className="navbar-links">
            {user ? (
              <>
                <Link to="/" className="nav-link">
                  <FiHome /> Plans
                </Link>
                {user.role === 'user' && (
                  <Link to="/feed" className="nav-link">
                    <FiGrid /> My Feed
                  </Link>
                )}
                {user.role === 'trainer' && (
                  <Link to="/dashboard" className="nav-link">
                    <FiPlusCircle /> Dashboard
                  </Link>
                )}
                <Link to={`/trainers/${user.id}`} className="nav-link">
                  <FiUser /> Profile
                </Link>
                <button onClick={handleLogout} className="nav-link btn-logout">
                  <FiLogOut /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/signup" className="btn btn-primary">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

