/**
 * Error Message Component
 * Simple error display with close functionality
 */

import React from 'react';

const ErrorMessage = ({ message, onClose, type = 'error' }) => {
  const getStyles = () => ({
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    backgroundColor: type === 'error' ? '#fef2f2' : '#f3f4f6',
    border: `1px solid ${type === 'error' ? '#fecaca' : '#d1d5db'}`,
    color: type === 'error' ? '#dc2626' : '#374151',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    margin: '1rem 0',
    fontSize: '0.875rem'
  });

  const closeButtonStyle = {
    background: 'none',
    border: 'none',
    color: 'inherit',
    cursor: 'pointer',
    fontSize: '1.25rem',
    padding: '0 0 0 1rem'
  };

  return (
    <div style={getStyles()}>
      <span>{message}</span>
      {onClose && (
        <button style={closeButtonStyle} onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
