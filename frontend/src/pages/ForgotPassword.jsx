import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import authService from '../services/authService';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Link,
  Card,
  CardContent,
  Alert,
  CircularProgress
} from '@mui/material';
import { FitnessCenter as FitnessIcon } from '@mui/icons-material';

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [resetToken, setResetToken] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setStatus({ type: '', message: '' });
    try {
      const result = await authService.forgotPassword(data.email);
      if (result.success) {
        setResetToken(result.resetToken);
        setStatus({
          type: 'success',
          message: 'Password reset link has been generated successfully! For development convenience, you can click the button below to go directly to the password reset page.'
        });
      }
    } catch (err) {
      console.error(err);
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to request password reset. Please verify your email.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at 50% 50%, #1e1b4b 0%, #09090b 100%)'
            : 'radial-gradient(circle at 50% 50%, #e0e7ff 0%, #f8fafc 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Box
            sx={{
              p: 2,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              color: '#ffffff',
              boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)',
              mb: 2,
            }}
          >
            <FitnessIcon sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h4" component="h1" fontWeight={800} align="center" gutterBottom>
            Reset Password
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Enter your email and we'll log a recovery link to the server terminal
          </Typography>
        </Box>

        <Card
          sx={{
            borderRadius: '24px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
            border: (theme) => `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
            overflow: 'hidden',
          }}
        >
          <CardContent sx={{ p: '40px !important' }}>
            {status.message && (
              <Box sx={{ mb: 3 }}>
                <Alert severity={status.type} sx={{ borderRadius: '12px', mb: resetToken ? 2 : 0 }}>
                  {status.message}
                </Alert>
                {resetToken && (
                  <Button
                    component={RouterLink}
                    to={`/reset-password/${resetToken}`}
                    variant="outlined"
                    color="primary"
                    fullWidth
                    sx={{
                      py: 1.2,
                      borderRadius: '10px',
                      textTransform: 'none',
                      fontWeight: 700,
                      borderWidth: '1.5px',
                      '&:hover': {
                        borderWidth: '1.5px',
                      },
                    }}
                  >
                    Go to Reset Password Form
                  </Button>
                )}
              </Box>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                autoComplete="email"
                autoFocus
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
                error={!!errors.email}
                helperText={errors.email?.message}
                sx={{ mb: 3 }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={isLoading}
                sx={{
                  py: 1.5,
                  borderRadius: '12px',
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)',
                  mb: 3,
                }}
              >
                {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
              </Button>

              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Remember your password?{' '}
                  <Link
                    component={RouterLink}
                    to="/login"
                    variant="body2"
                    sx={{ fontWeight: 600, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                  >
                    Back to Sign In
                  </Link>
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
