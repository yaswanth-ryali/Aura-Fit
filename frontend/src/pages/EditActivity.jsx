import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Button, CircularProgress, Alert, Snackbar } from '@mui/material';
import { ArrowBack as BackIcon } from '@mui/icons-material';
import ActivityForm from '../components/ActivityForm';
import { useActivities } from '../context/ActivityContext';
import dayjs from 'dayjs';

const EditActivity = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getActivity, updateActivity, loading } = useActivities();

  const [activity, setActivity] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const loadActivity = async () => {
      setFetching(true);
      try {
        const act = await getActivity(id);
        if (act) {
          // Format date to YYYY-MM-DD for the HTML date input
          setActivity({
            ...act,
            date: dayjs(act.date).format('YYYY-MM-DD'),
          });
        } else {
          setErrorMsg('Activity details could not be found.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to load activity details.');
      } finally {
        setFetching(false);
      }
    };
    loadActivity();
  }, [id, getActivity]);

  const handleEditSubmit = async (formData) => {
    const result = await updateActivity(id, formData);
    if (result.success) {
      setToast({ open: true, message: 'Activity updated successfully!', severity: 'success' });
      // Wait a moment then redirect back to history
      setTimeout(() => {
        navigate('/history');
      }, 1000);
    } else {
      setToast({ open: true, message: result.message || 'Failed to update activity.', severity: 'error' });
    }
  };

  if (fetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: '800px', mx: 'auto' }}>
      {/* Back Button & Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Button
          variant="outlined"
          startIcon={<BackIcon />}
          onClick={() => navigate('/history')}
          sx={{
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            borderWidth: '1.5px',
            '&:hover': {
              borderWidth: '1.5px',
            },
          }}
        >
          Back to History
        </Button>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Edit Activity
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Modify details and view dynamic calorie adjustments.
          </Typography>
        </Box>
      </Box>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
          {errorMsg}
        </Alert>
      )}

      {activity && (
        <Card
          variant="outlined"
          sx={{
            borderRadius: '20px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
            bgcolor: 'background.paper',
            p: 2,
          }}
        >
          <CardContent>
            <ActivityForm
              onSubmit={handleEditSubmit}
              initialValues={activity}
              submitButtonText="Update Activity"
              isLoading={loading}
            />
          </CardContent>
        </Card>
      )}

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

export default EditActivity;
