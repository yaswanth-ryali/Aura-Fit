import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Box,
  TextField,
  MenuItem,
  Button,
  Grid,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  useTheme
} from '@mui/material';
import { LocalFireDepartment as CaloriesIcon } from '@mui/icons-material';
import { WORKOUT_TYPES, INTENSITY_LEVELS } from '../utils/constants';
import { calculateCalories } from '../utils/calorieCalculator';
import dayjs from 'dayjs';

const ActivityForm = ({ onSubmit, initialValues, submitButtonText = 'Save Activity', isLoading = false }) => {
  const theme = useTheme();

  // Setup form validation & default values
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: initialValues || {
      workoutType: 'Running',
      duration: '',
      intensity: 'Medium',
      date: dayjs().format('YYYY-MM-DD'),
    },
  });

  // Watch inputs for dynamic calorie calculations
  const workoutType = watch('workoutType');
  const duration = watch('duration');
  const intensity = watch('intensity');

  // Compute calories burned dynamically
  const parsedDuration = parseFloat(duration) || 0;
  const estimatedCalories = calculateCalories(workoutType, parsedDuration, intensity);

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ mt: 1 }}>
      <Grid container spacing={3}>
        {/* Workout Type Dropdown */}
        <Grid item xs={12} sm={6}>
          <TextField
            select
            fullWidth
            label="Workout Type"
            defaultValue={initialValues?.workoutType || 'Running'}
            {...register('workoutType', { required: 'Workout type is required' })}
            error={!!errors.workoutType}
            helperText={errors.workoutType?.message}
            slotProps={{
              inputLabel: { shrink: true }
            }}
          >
            {WORKOUT_TYPES.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Intensity Dropdown */}
        <Grid item xs={12} sm={6}>
          <TextField
            select
            fullWidth
            label="Intensity"
            defaultValue={initialValues?.intensity || 'Medium'}
            {...register('intensity', { required: 'Intensity is required' })}
            error={!!errors.intensity}
            helperText={errors.intensity?.message}
            slotProps={{
              inputLabel: { shrink: true }
            }}
          >
            {INTENSITY_LEVELS.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* Duration Input */}
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            type="number"
            label="Duration (minutes)"
            {...register('duration', {
              required: 'Duration is required',
              min: { value: 1, message: 'Duration must be greater than 0' },
              validate: (value) => !isNaN(value) || 'Must be a number',
            })}
            error={!!errors.duration}
            helperText={errors.duration?.message}
            slotProps={{
              inputLabel: { shrink: true }
            }}
          />
        </Grid>

        {/* Date Picker (HTML Date input formatted) */}
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            type="date"
            label="Date"
            {...register('date', {
              required: 'Date is required',
              validate: (value) => !dayjs(value).isAfter(dayjs(), 'day') || 'Date cannot be in the future'
            })}
            error={!!errors.date}
            helperText={errors.date?.message}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: dayjs().format('YYYY-MM-DD') }
            }}
          />
        </Grid>

        {/* Live Calories Display */}
        <Grid item xs={12}>
          <Card
            variant="outlined"
            sx={{
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(244, 63, 94, 0.05)' : 'rgba(244, 63, 94, 0.02)',
              borderColor: 'rgba(244, 63, 94, 0.3)',
              borderRadius: '12px',
              borderStyle: 'dashed',
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: '16px !important' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CaloriesIcon sx={{ color: '#f43f5e' }} />
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Estimated Calories Burned
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Based on typical MET value for average adult
                  </Typography>
                </Box>
              </Box>
              <Typography variant="h5" sx={{ color: '#f43f5e', fontWeight: 800 }}>
                {estimatedCalories} kcal
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Submit Button */}
        <Grid item xs={12}>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isLoading}
            sx={{
              py: 1.5,
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '1rem',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
            }}
          >
            {isLoading ? <CircularProgress size={24} color="inherit" /> : submitButtonText}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ActivityForm;
