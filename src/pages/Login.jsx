/**
 * Login Page Component
 * Updated to work with new authentication context and API service
 */

import React, { useContext, useState } from 'react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { TextField, Button, Container, Typography, Alert, Paper, Box } from '@mui/material';
import { AuthContext } from '../context/Authcontext';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
});

function Login() {
  const { login, loading, error, clearError } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState('');

  const handleSubmit = async (values, { setSubmitting, setFieldError }) => {
    try {
      // Clear any existing errors
      clearError();
      setLoginError('');
      
      // Attempt login
      await login(values.email, values.password);
      
      // Navigate to dashboard on successful login
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle specific error cases
      const errorMessage = error.message || 'Login failed. Please try again.';
      
      if (errorMessage.includes('email') || errorMessage.includes('user not found')) {
        setFieldError('email', 'Invalid email address');
      } else if (errorMessage.includes('password') || errorMessage.includes('credentials')) {
        setFieldError('password', 'Invalid password');
      } else {
        setLoginError(errorMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh' 
      }}>
        <LoadingSpinner message="Signing you in..." size="large" />
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center', 
      minHeight: '100vh',
      py: 4
    }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="bold" color="primary">
            Hotel Admin
          </Typography>
          <Typography variant="h6" component="h2" color="text.secondary">
            Management Portal
          </Typography>
        </Box>
        
        {(error || loginError) && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => {
            clearError();
            setLoginError('');
          }}>
            {error || loginError}
          </Alert>
        )}
        
        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={LoginSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, values }) => (
            <Form>
              <Field
                as={TextField}
                name="email"
                label="Email Address"
                type="email"
                fullWidth
                margin="normal"
                variant="outlined"
                autoComplete="email"
                autoFocus
                error={touched.email && !!errors.email}
                helperText={touched.email && errors.email}
                sx={{ mb: 2 }}
              />
              <Field
                as={TextField}
                name="password"
                label="Password"
                type="password"
                fullWidth
                margin="normal"
                variant="outlined"
                autoComplete="current-password"
                error={touched.password && !!errors.password}
                helperText={touched.password && errors.password}
                sx={{ mb: 3 }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={isSubmitting || !values.email || !values.password}
                sx={{ 
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  textTransform: 'none'
                }}
              >
                {isSubmitting ? 'Signing In...' : 'Sign In'}
              </Button>
            </Form>
          )}
        </Formik>
        
        <Box mt={3} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            Admin and staff access only
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default Login;