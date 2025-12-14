import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  const API_URL = 'http://localhost:5000/api';
  
  // Configure axios defaults
  axios.defaults.timeout = 10000;
  axios.defaults.headers.common['Content-Type'] = 'application/json';

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Try to get user info
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      // Decode JWT token to get user info
      if (token) {
        const base64Url = token.split('.')[1];
        if (!base64Url) {
          throw new Error('Invalid token format');
        }
        
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        const payload = JSON.parse(jsonPayload);
        
        // Check if token is expired
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          console.warn('Token expired');
          logout();
          return;
        }
        
        // Convert user ID to integer for consistency
        const userId = parseInt(payload.sub);
        if (isNaN(userId)) {
          throw new Error('Invalid user ID in token');
        }
        
        // Set user with consistent structure
        setUser({
          id: userId,
          role: payload.role
        });
      }
    } catch (error) {
      console.error('Error loading user:', error);
      // Clear invalid token
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    // Retry logic for network errors
    const maxRetries = 3;
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await axios.post(`${API_URL}/auth/login`, {
          email,
          password
        }, {
          timeout: 10000 // 10 second timeout
        });
      const { token: newToken, user: userData } = response.data;
      
      if (!newToken || !userData) {
        return {
          success: false,
          error: 'Invalid response from server'
        };
      }
      
      localStorage.setItem('token', newToken);
      setToken(newToken);
      
      // Ensure user ID is integer
      setUser({
        id: parseInt(userData.id),
        name: userData.name,
        email: userData.email,
        role: userData.role
      });
      
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        return { success: true };
      } catch (error) {
        console.error(`Login error (attempt ${attempt}/${maxRetries}):`, error);
        lastError = error;
        
        // If it's a network error and we have retries left, wait and retry
        if ((error.code === 'ERR_NETWORK' || error.message === 'Network Error') && attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
          continue;
        }
        
        // Handle different types of errors
        if (error.code === 'ECONNABORTED') {
          return {
            success: false,
            error: 'Request timeout. Please check if the server is running.'
          };
        }
        
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
          return {
            success: false,
            error: 'Cannot connect to server. Please make sure the backend is running. Double-click START_SERVER.bat to start it.'
          };
        }
        
        if (error.response) {
          // Server responded with error
          return {
            success: false,
            error: error.response.data?.detail || `Server error: ${error.response.status}`
          };
        }
        
        return {
          success: false,
          error: error.message || 'Login failed. Please try again.'
        };
      }
    }
    
    // If we get here, all retries failed
    return {
      success: false,
      error: 'Cannot connect to server after multiple attempts. Please make sure the backend is running. Double-click START_SERVER.bat to start it.'
    };
  };

  const signup = async (name, email, password, role) => {
    // Retry logic for network errors
    const maxRetries = 3;
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await axios.post(`${API_URL}/auth/signup`, {
          name,
          email,
          password,
          role
        }, {
          timeout: 10000 // 10 second timeout
        });
      const { token: newToken, user: userData } = response.data;
      
      if (!newToken || !userData) {
        return {
          success: false,
          error: 'Invalid response from server'
        };
      }
      
      localStorage.setItem('token', newToken);
      setToken(newToken);
      
      // Ensure user ID is integer
      setUser({
        id: parseInt(userData.id),
        name: userData.name,
        email: userData.email,
        role: userData.role
      });
      
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        return { success: true };
      } catch (error) {
        console.error(`Signup error (attempt ${attempt}/${maxRetries}):`, error);
        lastError = error;
        
        // If it's a network error and we have retries left, wait and retry
        if ((error.code === 'ERR_NETWORK' || error.message === 'Network Error') && attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
          continue;
        }
        
        // Handle different types of errors
        if (error.code === 'ECONNABORTED') {
          return {
            success: false,
            error: 'Request timeout. Please check if the server is running.'
          };
        }
        
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
          return {
            success: false,
            error: 'Cannot connect to server. Please make sure the backend is running. Double-click START_SERVER.bat to start it.'
          };
        }
        
        if (error.response) {
          // Server responded with error
          return {
            success: false,
            error: error.response.data?.detail || `Server error: ${error.response.status}`
          };
        }
        
        return {
          success: false,
          error: error.message || 'Signup failed. Please try again.'
        };
      }
    }
    
    // If we get here, all retries failed
    return {
      success: false,
      error: 'Cannot connect to server after multiple attempts. Please make sure the backend is running. Double-click START_SERVER.bat to start it.'
    };
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;

