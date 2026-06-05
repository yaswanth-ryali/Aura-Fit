import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Pagination,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Snackbar,
  Stack,
  useTheme
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Download as ExportIcon } from '@mui/icons-material';
import ActivityFilters from '../components/ActivityFilters';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { useActivities } from '../context/ActivityContext';
import activityService from '../services/activityService';
import dayjs from 'dayjs';

const FitnessHistory = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { activities, totalActivities, pages, loading, error, fetchActivities, deleteActivity } = useActivities();

  // Filters & Pagination State
  const [filters, setFilters] = useState({
    search: '',
    startDate: '',
    endDate: '',
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    limit: 10,
  });

  // Modal deletion state
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, name: '' });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [isExporting, setIsExporting] = useState(false);

  // Fetch activities when filters or pagination changes
  useEffect(() => {
    fetchActivities(filters);
  }, [filters, fetchActivities]);

  const handleFilterChange = (newFilters) => {
    setFilters({ ...newFilters, page: 1 }); // reset to page 1 on filter change
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      startDate: '',
      endDate: '',
      sortBy: 'date',
      sortOrder: 'desc',
      page: 1,
      limit: 10,
    });
  };

  const handlePageChange = (event, value) => {
    setFilters({ ...filters, page: value });
  };

  const handleDeleteClick = (id, type, date) => {
    const formattedDate = dayjs(date).format('MMM DD, YYYY');
    setDeleteModal({
      open: true,
      id,
      name: `${type} on ${formattedDate}`,
    });
  };

  const handleConfirmDelete = async () => {
    const { id } = deleteModal;
    setDeleteModal({ open: false, id: null, name: '' });
    const result = await deleteActivity(id);
    if (result.success) {
      setToast({ open: true, message: 'Activity deleted successfully!', severity: 'success' });
      // Reload current page. If activities length was 1 and page > 1, decrement page
      const isLastItemOnPage = activities.length === 1;
      const targetPage = isLastItemOnPage && filters.page > 1 ? filters.page - 1 : filters.page;
      setFilters({ ...filters, page: targetPage });
    } else {
      setToast({ open: true, message: result.message || 'Failed to delete activity.', severity: 'error' });
    }
  };

  // CSV Export logic
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      // Fetch all activities unpaginated
      const data = await activityService.getActivities({ limit: 10000, sortBy: 'date', sortOrder: 'desc' });
      if (data.success && data.activities.length > 0) {
        const headers = ['Workout Type', 'Duration (mins)', 'Intensity', 'Date', 'Calories Burned (kcal)', 'Logged At'];
        const csvRows = [headers.join(',')];

        for (const act of data.activities) {
          csvRows.push([
            `"${act.workoutType}"`,
            act.duration,
            `"${act.intensity}"`,
            `"${dayjs(act.date).format('YYYY-MM-DD')}"`,
            act.caloriesBurned,
            `"${dayjs(act.createdAt).format('YYYY-MM-DD HH:mm:ss')}"`
          ].join(','));
        }

        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `aura_fit_history_${dayjs().format('YYYY-MM-DD')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setToast({ open: true, message: 'History exported to CSV successfully!', severity: 'success' });
      } else {
        setToast({ open: true, message: 'No workout history to export.', severity: 'warning' });
      }
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to export history.', severity: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Box>
      {/* Header section */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Fitness History
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View, search, filter, and export your logged activities.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="primary"
          startIcon={isExporting ? <CircularProgress size={20} color="inherit" /> : <ExportIcon />}
          onClick={handleExportCSV}
          disabled={isExporting || activities.length === 0}
          sx={{
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 700,
            px: 3,
            py: 1.2,
            borderWidth: '1.5px',
            '&:hover': {
              borderWidth: '1.5px',
            },
          }}
        >
          {isExporting ? 'Exporting...' : 'Export CSV'}
        </Button>
      </Box>

      {/* Filter component */}
      <ActivityFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
          {error}
        </Alert>
      )}

      {/* Activities Table Card */}
      <Card
        variant="outlined"
        sx={{
          borderRadius: '20px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
          bgcolor: 'background.paper',
          overflow: 'hidden',
        }}
      >
        <TableContainer>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          )}

          {!loading && activities.length === 0 ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                No activity records match your criteria. Try adjusting filters or log a new workout.
              </Typography>
            </Box>
          ) : (
            !loading && (
              <Table sx={{ minWidth: 650 }} aria-label="workout history table">
                <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Workout Type</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Duration (mins)</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Intensity</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Calories Burned</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activities.map((act) => (
                    <TableRow
                      key={act._id}
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 },
                        '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.02)' },
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <TableCell component="th" scope="row" sx={{ fontWeight: 600 }}>
                        {act.workoutType}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        {act.duration}
                      </TableCell>
                      <TableCell>
                        <Box
                          component="span"
                          sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            bgcolor:
                              act.intensity === 'Intense'
                                ? 'rgba(244, 63, 94, 0.1)'
                                : act.intensity === 'Medium'
                                ? 'rgba(14, 165, 233, 0.1)'
                                : 'rgba(16, 185, 129, 0.1)',
                            color:
                              act.intensity === 'Intense'
                                ? '#f43f5e'
                                : act.intensity === 'Medium'
                                ? '#0ea5e9'
                                : '#10b981',
                          }}
                        >
                          {act.intensity}
                        </Box>
                      </TableCell>
                      <TableCell>{dayjs(act.date).format('MMM DD, YYYY')}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: '#f43f5e' }}>
                        {act.caloriesBurned} kcal
                      </TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={1} justifyContent="center">
                          <IconButton
                            color="primary"
                            size="small"
                            onClick={() => navigate(`/edit/${act._id}`)}
                            title="Edit"
                            sx={{ bgcolor: 'rgba(99, 102, 241, 0.05)', '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.15)' } }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => handleDeleteClick(act._id, act.workoutType, act.date)}
                            title="Delete"
                            sx={{ bgcolor: 'rgba(244, 63, 94, 0.05)', '&:hover': { bgcolor: 'rgba(244, 63, 94, 0.15)' } }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}
        </TableContainer>

        {/* Pagination component */}
        {pages > 1 && (
          <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', borderTop: `1px solid ${theme.palette.divider}` }}>
            <Pagination
              count={pages}
              page={filters.page}
              onChange={handlePageChange}
              color="primary"
              variant="outlined"
              shape="rounded"
            />
          </Box>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={deleteModal.open}
        activityName={deleteModal.name}
        onClose={() => setDeleteModal({ open: false, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast notifications */}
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

export default FitnessHistory;
