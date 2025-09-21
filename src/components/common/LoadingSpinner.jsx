/**
 * Loading Spinner Component
 * Reusable loading indicator with optional message
 */

import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ 
  size = 'medium', 
  message = 'Loading...', 
  showMessage = true,
  color = 'primary' 
}) => {
  return (
    <div className={`loading-spinner-container ${size}`}>
      <div className={`loading-spinner ${color}`}>
        <div className="spinner"></div>
      </div>
      {showMessage && message && (
        <div className="loading-message">{message}</div>
      )}
    </div>
  );
};

export default LoadingSpinner;
