/**
 * Enhanced Authentication Context
 * Provides comprehensive authentication state management
 * Integrates with the new API service layer for better error handling
 */

import { createContext, useState, useEffect } from 'react';
import apiService from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize authentication state on app load
  useEffect(() => {
    initializeAuth();
  }, []);

  /**
   * Initialize authentication by checking stored token and validating with server
   */
  const initializeAuth = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser) {
        try {
          // Validate token with server
          const response = await apiService.getProfile();
          
          if (response.success && response.data) {
            setUser({
              ...response.data.user,
              token
            });
          } else {
            throw new Error('Invalid profile response');
          }
        } catch (profileError) {
          console.warn('Token validation failed:', profileError);
          // Clear invalid token
          clearAuthData();
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} User data and token
   */
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.login(email, password);
      
      if (response.success && response.data) {
        const { token, user: userData } = response.data;
        
        // Store auth data
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Update state
        setUser({
          ...userData,
          token
        });
        
        return response.data;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (loginError) {
      const errorMessage = loginError.message || 'Login failed';
      setError(errorMessage);
      throw loginError;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout user and clear all authentication data
   */
  const logout = async () => {
    try {
      setLoading(true);
      
      // Call server logout for audit logging
      if (user?.token) {
        try {
          await apiService.logout();
        } catch (logoutError) {
          console.warn('Server logout failed:', logoutError);
          // Continue with local logout even if server call fails
        }
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local auth data
      clearAuthData();
      setLoading(false);
    }
  };

  /**
   * Create new user (admin only)
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Created user data
   */
  const createUser = async (userData) => {
    try {
      setError(null);
      const response = await apiService.createUser(userData);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'User creation failed');
      }
    } catch (error) {
      setError(error.message || 'User creation failed');
      throw error;
    }
  };

  /**
   * Change current user password
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Response data
   */
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setError(null);
      const response = await apiService.changePassword(currentPassword, newPassword);
      
      if (response.success) {
        return response;
      } else {
        throw new Error(response.message || 'Password change failed');
      }
    } catch (error) {
      setError(error.message || 'Password change failed');
      throw error;
    }
  };

  /**
   * Refresh user profile data
   */
  const refreshProfile = async () => {
    try {
      const response = await apiService.getProfile();
      
      if (response.success && response.data) {
        const updatedUser = {
          ...response.data.user,
          token: user?.token
        };
        
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        return updatedUser;
      }
    } catch (error) {
      console.error('Profile refresh failed:', error);
      throw error;
    }
  };

  /**
   * Clear all authentication data
   */
  const clearAuthData = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
  };

  /**
   * Clear current error state
   */
  const clearError = () => {
    setError(null);
  };

  /**
   * Check if user has specific role
   * @param {string|Array} roles - Role(s) to check
   * @returns {boolean} Whether user has the role(s)
   */
  const hasRole = (roles) => {
    if (!user?.role) return false;
    
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    
    return user.role === roles;
  };

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  const isAuthenticated = () => {
    return !!user && !!user.token;
  };

  // Context value
  const contextValue = {
    // State
    user,
    loading,
    error,
    
    // Auth methods
    login,
    logout,
    createUser,
    changePassword,
    refreshProfile,
    
    // Utility methods
    hasRole,
    isAuthenticated,
    clearError,
    
    // Auth status helpers
    isAdmin: () => hasRole('admin'),
    isStaff: () => hasRole('staff'),
    canManageUsers: () => hasRole('admin'),
    canViewBookings: () => hasRole(['admin', 'staff']),
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
