import React from 'react';
import { Grid, Card, CardContent, Typography, Box, useTheme } from '@mui/material';
import {
  FitnessCenter as WorkoutIcon,
  AccessTime as DurationIcon,
  LocalFireDepartment as CaloriesIcon,
  CalendarMonth as MonthIcon
} from '@mui/icons-material';

const DashboardCards = ({ stats }) => {
  const theme = useTheme();

  const cardData = [
    {
      title: 'Total Workouts',
      value: stats.totalWorkouts || 0,
      icon: <WorkoutIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
    },
    {
      title: 'Total Duration',
      value: stats.totalDuration >= 1000
        ? `${(stats.totalDuration / 60).toFixed(1)} hr`
        : `${stats.totalDuration || 0} min`,
      icon: <DurationIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)',
    },
    {
      title: 'Calories Burned',
      value: `${stats.totalCalories || 0} kcal`,
      icon: <CaloriesIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #f43f5e 0%, #fda4af 100%)',
    },
    {
      title: 'This Month',
      value: stats.currentMonthWorkouts || 0,
      icon: <MonthIcon sx={{ fontSize: 32 }} />,
      gradient: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
    },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {cardData.map((card, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Card
            sx={{
              background: card.gradient,
              color: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: '-50%',
                right: '-50%',
                width: '100%',
                height: '100%',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: '50%',
                transform: 'scale(1.5)',
                pointerEvents: 'none',
              },
            }}
          >
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle2" sx={{ opacity: 0.9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {card.title}
                </Typography>
                <Box sx={{ opacity: 0.9 }}>{card.icon}</Box>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800 }}>
                {card.value}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardCards;
