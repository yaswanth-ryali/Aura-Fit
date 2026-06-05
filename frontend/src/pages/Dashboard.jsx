import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  CircularProgress,
  useTheme,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Close as CloseIcon,
  DirectionsRun as RunIcon,
  DirectionsWalk as WalkIcon,
  DirectionsBike as BikeIcon,
  SelfImprovement as YogaIcon,
  Pool as SwimIcon,
  FitnessCenter as StrengthIcon,
  FlashOn as HiitIcon,
  MoreHoriz as OtherIcon
} from '@mui/icons-material';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';
import DashboardCards from '../components/DashboardCards';
import ActivityForm from '../components/ActivityForm';
import { useActivities } from '../context/ActivityContext';
import activityService from '../services/activityService';
import dayjs from 'dayjs';

// Helper to match workout icons
const getWorkoutIcon = (type) => {
  switch (type) {
    case 'Running': return <RunIcon sx={{ color: '#818cf8' }} />;
    case 'Walking': return <WalkIcon sx={{ color: '#34d399' }} />;
    case 'Cycling': return <BikeIcon sx={{ color: '#38bdf8' }} />;
    case 'Yoga': return <YogaIcon sx={{ color: '#f472b6' }} />;
    case 'Swimming': return <SwimIcon sx={{ color: '#60a5fa' }} />;
    case 'Strength Training': return <StrengthIcon sx={{ color: '#fbbf24' }} />;
    case 'HIIT': return <HiitIcon sx={{ color: '#f87171' }} />;
    default: return <OtherIcon sx={{ color: '#a78bfa' }} />;
  }
};

const CHART_COLORS = ['#6366f1', '#10b981', '#0ea5e9', '#ec4899', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const theme = useTheme();
  const { createActivity, loading } = useActivities();
  const [activities, setActivities] = useState([]);
  const [dashLoading, setDashLoading] = useState(true);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  
  // Toast notifications state
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const loadDashboardData = useCallback(async () => {
    setDashLoading(true);
    try {
      // Fetch up to 1000 items to generate accurate stats and charts
      const data = await activityService.getActivities({ limit: 1000, sortBy: 'date', sortOrder: 'desc' });
      if (data.success) {
        setActivities(data.activities);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load dashboard metrics.');
    } finally {
      setDashLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Calculate Statistics
  const getStats = () => {
    const totalWorkouts = activities.length;
    const totalDuration = activities.reduce((sum, act) => sum + Number(act.duration), 0);
    const totalCalories = activities.reduce((sum, act) => sum + Number(act.caloriesBurned), 0);
    
    const currentMonthWorkouts = activities.filter((act) =>
      dayjs(act.date).isSame(dayjs(), 'month')
    ).length;

    return { totalWorkouts, totalDuration, totalCalories, currentMonthWorkouts };
  };

  // Generate Charts Data
  const getChartData = () => {
    // 1. Calories burned over time (grouped by date, last 7 unique workout days)
    const sortedActivities = [...activities].sort((a, b) => new Date(a.date) - new Date(b.date));
    const dailyCalories = sortedActivities.reduce((acc, act) => {
      const formattedDate = dayjs(act.date).format('MMM DD');
      acc[formattedDate] = (acc[formattedDate] || 0) + act.caloriesBurned;
      return acc;
    }, {});
    
    const calorieHistory = Object.keys(dailyCalories).map((date) => ({
      date,
      calories: dailyCalories[date],
    })).slice(-7); // grab last 7 workout dates

    // 2. Workout distribution by type
    const workoutCounts = activities.reduce((acc, act) => {
      acc[act.workoutType] = (acc[act.workoutType] || 0) + 1;
      return acc;
    }, {});

    const distribution = Object.keys(workoutCounts).map((type) => ({
      name: type,
      value: workoutCounts[type],
    }));

    return { calorieHistory, distribution };
  };

  const stats = getStats();
  const { calorieHistory, distribution } = getChartData();
  const recentActivities = activities.slice(0, 5); // latest 5 activities

  const handleAddSubmit = async (formData) => {
    const result = await createActivity(formData);
    if (result.success) {
      setOpenAddModal(false);
      loadDashboardData(); // Refresh metrics
      setToast({ open: true, message: 'Activity added successfully!', severity: 'success' });
    } else {
      setToast({ open: true, message: result.message || 'Failed to add activity.', severity: 'error' });
    }
  };

  if (dashLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header Panel */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here's your fitness overview. Let's make today count!
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenAddModal(true)}
          sx={{
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 700,
            px: 3,
            py: 1.2,
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
          }}
        >
          Add Workout
        </Button>
      </Box>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
          {errorMsg}
        </Alert>
      )}

      {/* Summary Cards */}
      <DashboardCards stats={stats} />

      {/* Main Grid: Charts & Recents */}
      <Grid container spacing={3}>
        {/* Calories Burned Chart */}
        <Grid item xs={12} md={8}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: '20px',
              bgcolor: 'background.paper',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
              height: '420px',
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Calories Burned Over Time
              </Typography>
              {calorieHistory.length === 0 ? (
                <Box sx={{ display: 'flex', height: '80%', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No workout data available. Add a workout to see chart logs.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ width: '100%', height: '85%' }}>
                  <ResponsiveContainer>
                    <AreaChart data={calorieHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.4} />
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} />
                      <YAxis stroke={theme.palette.text.secondary} fontSize={12} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.palette.background.paper,
                          borderColor: theme.palette.divider,
                          borderRadius: '10px',
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="calories"
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorCalories)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Workout Distribution */}
        <Grid item xs={12} md={4}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: '20px',
              bgcolor: 'background.paper',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
              height: '420px',
            }}
          >
            <CardContent sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Workout Types
              </Typography>
              {distribution.length === 0 ? (
                <Box sx={{ display: 'flex', height: '80%', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No workout records found.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ width: '100%', height: '85%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <ResponsiveContainer height={220}>
                    <PieChart>
                      <Pie
                        data={distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5, mt: 2, overflowY: 'auto', maxHeight: '90px' }}>
                    {distribution.map((entry, index) => (
                      <Box key={entry.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            bgcolor: CHART_COLORS[index % CHART_COLORS.length],
                          }}
                        />
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          {entry.name} ({entry.value})
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activities List */}
        <Grid item xs={12}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: '20px',
              bgcolor: 'background.paper',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
              mb: 4
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                Recent Activities
              </Typography>
              {recentActivities.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    No workouts logged yet. Start tracking your fitness journey now!
                  </Typography>
                  <Button variant="outlined" size="small" onClick={() => setOpenAddModal(true)} sx={{ borderRadius: '8px' }}>
                    Log First Workout
                  </Button>
                </Box>
              ) : (
                <List sx={{ p: 0 }}>
                  {recentActivities.map((act, index) => (
                    <React.Fragment key={act._id}>
                      <ListItem
                        sx={{
                          py: 1.5,
                          px: 1,
                          borderRadius: '12px',
                          '&:hover': {
                            bgcolor: 'rgba(99, 102, 241, 0.03)',
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 46 }}>
                          <Box
                            sx={{
                              p: 1,
                              borderRadius: '10px',
                              bgcolor: 'rgba(99, 102, 241, 0.08)',
                              display: 'flex',
                              justifyContent: 'center',
                            }}
                          >
                            {getWorkoutIcon(act.workoutType)}
                          </Box>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body1" fontWeight={700}>
                              {act.workoutType}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {dayjs(act.date).format('MMMM DD, YYYY')} • Intensity: <strong>{act.intensity}</strong>
                            </Typography>
                          }
                        />
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="body1" fontWeight={800} color="primary.main">
                            {act.duration} mins
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {act.caloriesBurned} kcal burned
                          </Typography>
                        </Box>
                      </ListItem>
                      {index < recentActivities.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Add Modal Dialog */}
      <Dialog
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            padding: '8px',
          },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="bold">
            Log New Activity
          </Typography>
          <IconButton onClick={() => setOpenAddModal(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <ActivityForm onSubmit={handleAddSubmit} submitButtonText="Add Activity" isLoading={loading} />
        </DialogContent>
      </Dialog>

      {/* Toast Alert */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          variant="filled"
          sx={{ borderRadius: '10px' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Dashboard;
