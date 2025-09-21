/**
 * User Management Page
 * Comprehensive user management with CRUD operations
 * Admin-only functionality for managing staff and other admin users
 */

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/Authcontext';
import apiService from '../services/api';
import UserModal from '../components/modals/UserModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import './UserManagement.css';

// Simple SVG Icons
const Icon = ({ name, size = 20 }) => {
  const icons = {
    add: (
      <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
      </svg>
    ),
    edit: (
      <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
      </svg>
    ),
    delete: (
      <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
      </svg>
    ),
    search: (
      <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
    ),
    filter: (
      <svg width={size} height={size} fill="currentColor" viewBox="0 0 24 24">
        <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/>
      </svg>
    )
  };
  
  return icons[name] || null;
};

const UserManagement = () => {
  const { user: currentUser, isAdmin } = useContext(AuthContext);
  
  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin()) {
      window.location.href = '/dashboard';
    }
  }, [isAdmin]);
  
  // State management
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterActive, setFilterActive] = useState('all');
  
  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  
  // Load users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);
  
  /**
   * Fetch all users from API
   */
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getAllUsers();
      
      if (response.success) {
        setUsers(response.data || []);
      } else {
        throw new Error(response.message || 'Failed to fetch users');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Handle creating a new user
   */
  const handleCreateUser = () => {
    setEditingUser(null);
    setShowUserModal(true);
  };
  
  /**
   * Handle editing an existing user
   */
  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowUserModal(true);
  };
  
  /**
   * Handle user save (create or update)
   */
  const handleUserSave = async (userData) => {
    try {
      if (editingUser) {
        // Update existing user
        const response = await apiService.updateUser(editingUser._id, userData);
        if (response.success) {
          await fetchUsers(); // Refresh the list
          setShowUserModal(false);
        } else {
          throw new Error(response.message || 'Failed to update user');
        }
      } else {
        // Create new user
        const response = await apiService.createUser(userData);
        if (response.success) {
          await fetchUsers(); // Refresh the list
          setShowUserModal(false);
        } else {
          throw new Error(response.message || 'Failed to create user');
        }
      }
    } catch (err) {
      console.error('Error saving user:', err);
      throw err; // Re-throw to be handled by the modal
    }
  };
  
  /**
   * Handle user deletion confirmation
   */
  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setShowConfirmDialog(true);
  };
  
  /**
   * Confirm user deletion
   */
  const confirmDeleteUser = async () => {
    try {
      if (userToDelete) {
        const response = await apiService.deleteUser(userToDelete._id);
        if (response.success) {
          await fetchUsers(); // Refresh the list
          setShowConfirmDialog(false);
          setUserToDelete(null);
        } else {
          throw new Error(response.message || 'Failed to delete user');
        }
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      setError(err.message || 'Failed to delete user');
    }
  };
  
  /**
   * Filter users based on search term, role, and active status
   */
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesActive = filterActive === 'all' || 
      (filterActive === 'active' && user.isActive) ||
      (filterActive === 'inactive' && !user.isActive);
      
    return matchesSearch && matchesRole && matchesActive;
  });
  
  /**
   * Get status badge class
   */
  const getStatusBadgeClass = (isActive) => {
    return `status-badge ${isActive ? 'active' : 'inactive'}`;
  };
  
  /**
   * Get role badge class
   */
  const getRoleBadgeClass = (role) => {
    return `role-badge ${role}`;
  };
  
  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  if (!isAdmin()) {
    return null; // Or redirect component
  }
  
  return (
    <div className="user-management">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-content">
          <h1>User Management</h1>
          <p>Manage admin and staff users</p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary"
            onClick={handleCreateUser}
          >
            <Icon name="add" />
            Add New User
          </button>
        </div>
      </div>
      
      {/* Filters and Search */}
      <div className="filters-section">
        <div className="search-box">
          <Icon name="search" />
          <input
            type="text"
            placeholder="Search users by name, email, or username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label>Role:</label>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Status:</label>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Error Display */}
      {error && (
        <ErrorMessage 
          message={error} 
          onClose={() => setError(null)}
        />
      )}
      
      {/* Users Table */}
      <div className="users-table-container">
        {loading ? (
          <LoadingSpinner message="Loading users..." />
        ) : (
          <>
            {filteredUsers.length === 0 ? (
              <div className="empty-state">
                <h3>No users found</h3>
                <p>
                  {searchTerm || filterRole !== 'all' || filterActive !== 'all'
                    ? 'No users match your current filters.'
                    : 'No users have been created yet.'}
                </p>
                {(!searchTerm && filterRole === 'all' && filterActive === 'all') && (
                  <button
                    className="btn btn-primary"
                    onClick={handleCreateUser}
                  >
                    <Icon name="add" />
                    Create First User
                  </button>
                )}
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="user-info">
                            <div className="user-avatar">
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <div className="user-details">
                              <div className="user-name">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="username">@{user.username}</div>
                            </div>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <span className={getRoleBadgeClass(user.role)}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <span className={getStatusBadgeClass(user.isActive)}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>{formatDate(user.lastLogin)}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn btn-sm btn-outline"
                              onClick={() => handleEditUser(user)}
                              title="Edit User"
                            >
                              <Icon name="edit" size={16} />
                            </button>
                            {user._id !== currentUser?.id && (
                              <button
                                className="btn btn-sm btn-danger-outline"
                                onClick={() => handleDeleteUser(user)}
                                title="Delete User"
                              >
                                <Icon name="delete" size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {/* Results Summary */}
            {filteredUsers.length > 0 && (
              <div className="results-summary">
                Showing {filteredUsers.length} of {users.length} users
              </div>
            )}
          </>
        )}
      </div>
      
      {/* User Modal */}
      {showUserModal && (
        <UserModal
          user={editingUser}
          onSave={handleUserSave}
          onClose={() => setShowUserModal(false)}
        />
      )}
      
      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <ConfirmDialog
          title="Delete User"
          message={`Are you sure you want to delete ${userToDelete?.firstName} ${userToDelete?.lastName}? This action cannot be undone.`}
          confirmText="Delete"
          confirmButtonClass="btn-danger"
          onConfirm={confirmDeleteUser}
          onCancel={() => {
            setShowConfirmDialog(false);
            setUserToDelete(null);
          }}
        />
      )}
    </div>
  );
};

export default UserManagement;
