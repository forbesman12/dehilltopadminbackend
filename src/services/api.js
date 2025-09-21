/**
 * API Service Layer
 * Handles all communication with the backend API
 * Includes authentication, error handling, and all CRUD operations
 */

import axios from 'axios';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.dehilltophotels.com/api',
  timeout: 15000, // Increased timeout for better reliability
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // For CORS credentials
});

// Request interceptor - Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      console.warn('Token expired or invalid, redirecting to login');
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server might be slow or unreachable');
    } else if (error.code === 'NETWORK_ERROR') {
      console.error('Network error - please check your connection and server status');
    } else if (error.response?.status >= 500) {
      console.error('Server error:', error.response.status, error.response.data);
    }
    
    return Promise.reject(error);
  }
);

// API Service Class
class ApiService {
  
  // ==================== AUTH ENDPOINTS ====================
  
  /**
   * Login user
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<Object>} User data and token
   */
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Create new user (Admin only)
   * @param {Object} userData - User data
   * @returns {Promise<Object>} Created user data
   */
  async createUser(userData) {
    try {
      const response = await api.post('/auth/signup', userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile data
   */
  async getProfile() {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Logout user
   * @returns {Promise<Object>} Logout response
   */
  async logout() {
    try {
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Change user password
   * @param {string} currentPassword 
   * @param {string} newPassword 
   * @returns {Promise<Object>} Response data
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== USER MANAGEMENT ENDPOINTS ====================

  /**
   * Get all users (Admin only)
   * @returns {Promise<Object>} List of users
   */
  async getAllUsers() {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get user by ID (Admin only)
   * @param {string} userId 
   * @returns {Promise<Object>} User data
   */
  async getUserById(userId) {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Update user (Admin only)
   * @param {string} userId 
   * @param {Object} updates 
   * @returns {Promise<Object>} Updated user data
   */
  async updateUser(userId, updates) {
    try {
      const response = await api.put(`/users/${userId}`, updates);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete user (Admin only)
   * @param {string} userId 
   * @returns {Promise<Object>} Delete response
   */
  async deleteUser(userId) {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== BOOKING MANAGEMENT ENDPOINTS ====================

  /**
   * Get all bookings with filtering and pagination
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} List of bookings with pagination
   */
  async getAllBookings(params = {}) {
    try {
      const response = await api.get('/bookings', { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Create new booking
   * @param {Object} bookingData - Booking data
   * @returns {Promise<Object>} Created booking data
   */
  async createBooking(bookingData) {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get booking by ID
   * @param {string} bookingId 
   * @returns {Promise<Object>} Booking data
   */
  async getBookingById(bookingId) {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Confirm payment for booking
   * @param {string} bookingId 
   * @param {string} transactionId 
   * @param {string} notes 
   * @returns {Promise<Object>} Updated booking data
   */
  async confirmPayment(bookingId, transactionId, notes = '') {
    try {
      const response = await api.patch(`/bookings/${bookingId}/confirm-payment`, {
        transactionId,
        notes
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Cancel booking
   * @param {string} bookingId 
   * @param {string} reason 
   * @returns {Promise<Object>} Updated booking data
   */
  async cancelBooking(bookingId, reason = '') {
    try {
      const response = await api.patch(`/bookings/${bookingId}/cancel`, {
        reason
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Edit booking details (Admin only)
   * @param {string} bookingId 
   * @param {Object} updates 
   * @returns {Promise<Object>} Updated booking data
   */
  async updateBooking(bookingId, updates) {
    try {
      const response = await api.put(`/bookings/${bookingId}`, updates);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Delete booking (Admin only)
   * @param {string} bookingId 
   * @returns {Promise<Object>} Delete response
   */
  async deleteBooking(bookingId) {
    try {
      const response = await api.delete(`/bookings/${bookingId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get audit logs for booking (Admin only)
   * @param {string} bookingId 
   * @returns {Promise<Object>} Audit logs
   */
  async getBookingAuditLogs(bookingId) {
    try {
      const response = await api.get(`/bookings/${bookingId}/audit`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get bookings for a specific month
   * @param {string} month - Format: YYYY-MM
   * @returns {Promise<Object>} Monthly bookings data
   */
  async getMonthlyBookings(month) {
    try {
      const response = await api.get('/bookings', {
        params: { month }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Get server health status
   * @returns {Promise<Object>} Health status
   */
  async getHealthStatus() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors consistently
   * @param {Error} error - Axios error object
   * @returns {Error} Formatted error
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || 'An error occurred';
      const status = error.response.status;
      const errors = error.response.data?.errors || [];
      
      return {
        message,
        status,
        errors,
        data: error.response.data
      };
    } else if (error.request) {
      // Network error
      return {
        message: 'Network error - please check your connection',
        status: 0,
        errors: []
      };
    } else {
      // Other error
      return {
        message: error.message || 'An unexpected error occurred',
        status: 0,
        errors: []
      };
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;

// Export individual methods for convenience
export const {
  login,
  createUser,
  getProfile,
  logout,
  changePassword,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllBookings,
  getBookingById,
  createBooking,
  confirmPayment,
  cancelBooking,
  updateBooking,
  deleteBooking,
  getBookingAuditLogs,
  getMonthlyBookings,
  getHealthStatus
} = apiService;
