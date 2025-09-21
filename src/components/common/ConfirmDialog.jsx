/**
 * Confirmation Dialog Component
 * Simple modal for confirming actions
 */

import React from 'react';

const ConfirmDialog = ({ 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel', 
  onConfirm, 
  onCancel,
  confirmButtonClass = 'btn-primary'
}) => {
  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10000
  };

  const dialogStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '2rem',
    minWidth: '400px',
    maxWidth: '500px',
    boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)'
  };

  const titleStyle = {
    fontSize: '1.25rem',
    fontWeight: '600',
    marginBottom: '1rem',
    color: '#1f2937'
  };

  const messageStyle = {
    fontSize: '0.875rem',
    color: '#6b7280',
    marginBottom: '2rem',
    lineHeight: '1.5'
  };

  const buttonGroupStyle = {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end'
  };

  const baseButtonStyle = {
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    border: 'none',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s'
  };

  const cancelButtonStyle = {
    ...baseButtonStyle,
    backgroundColor: '#f3f4f6',
    color: '#374151'
  };

  const confirmButtonStyle = {
    ...baseButtonStyle,
    backgroundColor: confirmButtonClass === 'btn-danger' ? '#ef4444' : '#3b82f6',
    color: 'white'
  };

  return (
    <div style={overlayStyle} onClick={onCancel}>
      <div style={dialogStyle} onClick={(e) => e.stopPropagation()}>
        <h3 style={titleStyle}>{title}</h3>
        <p style={messageStyle}>{message}</p>
        <div style={buttonGroupStyle}>
          <button style={cancelButtonStyle} onClick={onCancel}>
            {cancelText}
          </button>
          <button style={confirmButtonStyle} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
