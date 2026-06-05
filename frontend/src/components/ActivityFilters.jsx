import React from 'react';
import { Card, CardContent, Grid, TextField, MenuItem, Button, Box, IconButton, useTheme } from '@mui/material';
import { RestartAlt as ResetIcon, Sort as SortIcon } from '@mui/icons-material';
import { WORKOUT_TYPES } from '../utils/constants';
import dayjs from 'dayjs';

const ActivityFilters = ({ filters, onFilterChange, onReset }) => {
  const theme = useTheme();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  const handleSelectChange = (name, value) => {
    onFilterChange({ ...filters, [name]: value });
  };

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 3,
        borderRadius: '16px',
        bgcolor: 'background.paper',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.03)',
      }}
    >
      <CardContent sx={{ p: '24px !important' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search by Workout Type */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              name="search"
              label="Workout Type"
              value={filters.search || ''}
              onChange={(e) => handleSelectChange('search', e.target.value)}
              slotProps={{
                inputLabel: { shrink: true }
              }}
            >
              <MenuItem value="">All Workouts</MenuItem>
              {WORKOUT_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {type}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Start Date */}
          <Grid item xs={12} sm={6} md={2.5}>
            <TextField
              fullWidth
              type="date"
              name="startDate"
              label="Start Date"
              value={filters.startDate || ''}
              onChange={handleInputChange}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: dayjs().format('YYYY-MM-DD') }
              }}
            />
          </Grid>

          {/* End Date */}
          <Grid item xs={12} sm={6} md={2.5}>
            <TextField
              fullWidth
              type="date"
              name="endDate"
              label="End Date"
              value={filters.endDate || ''}
              onChange={handleInputChange}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: dayjs().format('YYYY-MM-DD') }
              }}
            />
          </Grid>

          {/* Sort By Field */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              select
              fullWidth
              name="sortBy"
              label="Sort By"
              value={filters.sortBy || 'date'}
              onChange={(e) => handleSelectChange('sortBy', e.target.value)}
              slotProps={{
                inputLabel: { shrink: true }
              }}
            >
              <MenuItem value="date">Date</MenuItem>
              <MenuItem value="duration">Duration</MenuItem>
              <MenuItem value="caloriesBurned">Calories</MenuItem>
              <MenuItem value="workoutType">Workout Type</MenuItem>
            </TextField>
          </Grid>

          {/* Sort Order Direction */}
          <Grid item xs={12} sm={6} md={1.5}>
            <TextField
              select
              fullWidth
              name="sortOrder"
              label="Direction"
              value={filters.sortOrder || 'desc'}
              onChange={(e) => handleSelectChange('sortOrder', e.target.value)}
              slotProps={{
                inputLabel: { shrink: true }
              }}
            >
              <MenuItem value="desc">Latest</MenuItem>
              <MenuItem value="asc">Oldest</MenuItem>
            </TextField>
          </Grid>

          {/* Reset Filters Button */}
          <Grid item xs={12} md={0.5} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="outlined"
              color="secondary"
              onClick={onReset}
              title="Reset Filters"
              sx={{
                height: '56px',
                minWidth: '56px',
                borderRadius: '12px',
                p: 0,
                borderWidth: '1.5px',
                '&:hover': {
                  borderWidth: '1.5px',
                },
              }}
            >
              <ResetIcon />
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ActivityFilters;
