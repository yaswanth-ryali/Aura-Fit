import React, { useState, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Box, Toolbar, useMediaQuery } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { ActivityProvider } from './context/ActivityContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FitnessHistory from './pages/FitnessHistory';
import EditActivity from './pages/EditActivity';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Layout component to wrap protected routes
const AppLayout = ({ toggleDarkMode, darkMode, sidebarOpen, setSidebarOpen }) => {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'));

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        toggleDarkMode={toggleDarkMode}
        darkMode={darkMode}
      />
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        darkMode={darkMode}
      />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          minWidth: 0,
        }}
      >
        <Toolbar /> {/* Spacer for AppBar */}
        <Outlet />
      </Box>
    </Box>
  );
};

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Material UI custom theme configurations
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
          primary: {
            main: '#6366f1', // Indigo
            light: '#818cf8',
            dark: '#4f46e5',
          },
          secondary: {
            main: '#a855f7', // Violet
            light: '#c084fc',
            dark: '#9333ea',
          },
          background: {
            default: darkMode ? '#09090b' : '#f8fafc',
            paper: darkMode ? '#18181b' : '#ffffff',
          },
          text: {
            primary: darkMode ? '#f4f4f5' : '#0f172a',
            secondary: darkMode ? '#a1a1aa' : '#475569',
          },
          divider: darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
        },
        typography: {
          fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          h4: {
            fontWeight: 800,
          },
          h6: {
            fontWeight: 700,
          },
          body1: {
            fontSize: '0.95rem',
            lineHeight: 1.6,
          },
          body2: {
            fontSize: '0.875rem',
          },
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                backgroundImage: 'none',
                boxShadow: 'none',
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                },
              },
            },
          },
        },
      }),
    [darkMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <ActivityProvider>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />

              {/* Protected Workspace Routes */}
              <Route element={<ProtectedRoute />}>
                <Route
                  element={
                    <AppLayout
                      toggleDarkMode={() => setDarkMode(!darkMode)}
                      darkMode={darkMode}
                      sidebarOpen={sidebarOpen}
                      setSidebarOpen={setSidebarOpen}
                    />
                  }
                >
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/history" element={<FitnessHistory />} />
                  <Route path="/edit/:id" element={<EditActivity />} />
                </Route>
              </Route>
            </Routes>
          </ActivityProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
