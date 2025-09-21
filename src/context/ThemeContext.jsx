/**
 * Theme Context
 * Manages light/dark theme state and provides theme switching functionality
 * Persists theme preference to localStorage
 */

import React, { createContext, useState, useEffect, useContext } from 'react';

export const ThemeContext = createContext();

// Theme configuration
const themes = {
  light: {
    name: 'light',
    colors: {
      // Background colors
      background: '#ffffff',
      backgroundSecondary: '#f8fafc',
      backgroundTertiary: '#f1f5f9',
      
      // Sidebar colors
      sidebarBackground: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      sidebarText: '#94a3b8',
      sidebarTextActive: '#3b82f6',
      sidebarTextHover: '#3b82f6',
      
      // Text colors
      textPrimary: '#1e293b',
      textSecondary: '#64748b',
      textTertiary: '#94a3b8',
      
      // Border colors
      border: '#e2e8f0',
      borderLight: '#f1f5f9',
      
      // Component colors
      cardBackground: '#ffffff',
      headerBackground: '#ffffff',
      
      // Status colors
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
      
      // Interactive colors
      primary: '#3b82f6',
      primaryHover: '#2563eb',
      secondary: '#64748b',
      secondaryHover: '#475569'
    }
  },
  dark: {
    name: 'dark',
    colors: {
      // Background colors
      background: '#0f172a',
      backgroundSecondary: '#1e293b',
      backgroundTertiary: '#334155',
      
      // Sidebar colors (same as light for consistency)
      sidebarBackground: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      sidebarText: '#94a3b8',
      sidebarTextActive: '#60a5fa',
      sidebarTextHover: '#60a5fa',
      
      // Text colors
      textPrimary: '#f8fafc',
      textSecondary: '#cbd5e1',
      textTertiary: '#94a3b8',
      
      // Border colors
      border: '#334155',
      borderLight: '#475569',
      
      // Component colors
      cardBackground: '#1e293b',
      headerBackground: '#1e293b',
      
      // Status colors
      success: '#34d399',
      warning: '#fbbf24',
      error: '#f87171',
      info: '#60a5fa',
      
      // Interactive colors
      primary: '#60a5fa',
      primaryHover: '#3b82f6',
      secondary: '#94a3b8',
      secondaryHover: '#cbd5e1'
    }
  }
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('light');
  
  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('admin-theme');
    if (savedTheme && themes[savedTheme]) {
      setCurrentTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setCurrentTheme(prefersDark ? 'dark' : 'light');
    }
  }, []);
  
  // Apply theme to document root
  useEffect(() => {
    const theme = themes[currentTheme];
    const root = document.documentElement;
    
    // Set CSS custom properties
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value);
    });
    
    // Set theme class on body
    document.body.className = `theme-${currentTheme}`;
    
    // Save to localStorage
    localStorage.setItem('admin-theme', currentTheme);
  }, [currentTheme]);
  
  /**
   * Toggle between light and dark themes
   */
  const toggleTheme = () => {
    setCurrentTheme(prev => prev === 'light' ? 'dark' : 'light');
  };
  
  /**
   * Set specific theme
   * @param {string} themeName - 'light' or 'dark'
   */
  const setTheme = (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
    }
  };
  
  /**
   * Get current theme configuration
   */
  const getTheme = () => {
    return themes[currentTheme];
  };
  
  /**
   * Check if current theme is dark
   */
  const isDark = () => {
    return currentTheme === 'dark';
  };
  
  const contextValue = {
    // Current theme state
    currentTheme,
    theme: getTheme(),
    isDark: isDark(),
    
    // Theme methods
    toggleTheme,
    setTheme,
    getTheme,
    
    // Available themes
    availableThemes: Object.keys(themes)
  };
  
  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Custom hook for using theme context
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
