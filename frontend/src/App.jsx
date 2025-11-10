// src/App.jsx
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import { useMemo } from 'react';

import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import Clients from './pages/Clients';
import Contracts from './pages/Contracts';
import Appointments from './pages/Appointments';
import Lots from './pages/Lots';
import Reports from './pages/Reports';
import Settings from './pages/Settings';


const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976D2', light: '#42A5F5', dark: '#1565C0', contrastText: '#ffffff' },
    secondary: { main: '#757575', light: '#9E9E9E', dark: '#616161', contrastText: '#ffffff' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
    text: { primary: '#212121', secondary: '#757575' },
    success: { main: '#4CAF50', light: '#81C784', dark: '#388E3C', contrastText: '#ffffff' },
    warning: { main: '#FF9800', light: '#FFB74D', dark: '#F57C00', contrastText: '#ffffff' },
    error: { main: '#F44336', light: '#EF5350', dark: '#D32F2F', contrastText: '#ffffff' },
    info: { main: '#2196F3', light: '#64B5F6', dark: '#1976D2', contrastText: '#ffffff' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, fontSize: '2.5rem', lineHeight: 1.2 },
    h2: { fontWeight: 600, fontSize: '2rem', lineHeight: 1.3 },
    h3: { fontWeight: 600, fontSize: '1.75rem', lineHeight: 1.4 },
    h4: { fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.4 },
    h5: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.5 },
    h6: { fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.5 },
    body1: { fontSize: '1rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.6 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    '0px 1px 3px rgba(0, 0, 0, 0.12), 0px 1px 1px rgba(0, 0, 0, 0.14)',
    '0px 1px 5px rgba(0, 0, 0, 0.12), 0px 2px 2px rgba(0, 0, 0, 0.14)',
    '0px 1px 8px rgba(0, 0, 0, 0.12), 0px 3px 4px rgba(0, 0, 0, 0.14)',
    '0px 2px 4px -1px rgba(0, 0, 0, 0.12), 0px 4px 5px rgba(0, 0, 0, 0.14)',
    '0px 3px 5px -1px rgba(0, 0, 0, 0.12), 0px 5px 8px rgba(0, 0, 0, 0.14)',
    '0px 3px 5px -1px rgba(0, 0, 0, 0.12), 0px 6px 10px rgba(0, 0, 0, 0.14)',
    '0px 4px 5px -2px rgba(0, 0, 0, 0.12), 0px 7px 10px 1px rgba(0, 0, 0, 0.14)',
    '0px 5px 5px -3px rgba(0, 0, 0, 0.12), 0px 8px 10px 1px rgba(0, 0, 0, 0.14)',
    '0px 5px 6px -3px rgba(0, 0, 0, 0.12), 0px 9px 12px 1px rgba(0, 0, 0, 0.14)',
    '0px 6px 6px -3px rgba(0, 0, 0, 0.12), 0px 10px 14px 1px rgba(0, 0, 0, 0.14)',
    '0px 6px 7px -4px rgba(0, 0, 0, 0.12), 0px 11px 15px 1px rgba(0, 0, 0, 0.14)',
    '0px 7px 8px -4px rgba(0, 0, 0, 0.12), 0px 12px 17px 2px rgba(0, 0, 0, 0.14)',
    '0px 7px 8px -4px rgba(0, 0, 0, 0.12), 0px 13px 19px 2px rgba(0, 0, 0, 0.14)',
    '0px 7px 9px -4px rgba(0, 0, 0, 0.12), 0px 14px 21px 2px rgba(0, 0, 0, 0.14)',
    '0px 8px 9px -5px rgba(0, 0, 0, 0.12), 0px 15px 22px 2px rgba(0, 0, 0, 0.14)',
    '0px 8px 10px -5px rgba(0, 0, 0, 0.12), 0px 16px 24px 2px rgba(0, 0, 0, 0.14)',
    '0px 8px 11px -5px rgba(0, 0, 0, 0.12), 0px 17px 26px 2px rgba(0, 0, 0, 0.14)',
    '0px 9px 11px -5px rgba(0, 0, 0, 0.12), 0px 18px 28px 2px rgba(0, 0, 0, 0.14)',
    '0px 9px 12px -6px rgba(0, 0, 0, 0.12), 0px 19px 29px 2px rgba(0, 0, 0, 0.14)',
    '0px 10px 13px -6px rgba(0, 0, 0, 0.12), 0px 20px 31px 3px rgba(0, 0, 0, 0.14)',
    '0px 10px 13px -6px rgba(0, 0, 0, 0.12), 0px 21px 33px 3px rgba(0, 0, 0, 0.14)',
    '0px 10px 14px -6px rgba(0, 0, 0, 0.12), 0px 22px 35px 3px rgba(0, 0, 0, 0.14)',
    '0px 11px 14px -7px rgba(0, 0, 0, 0.12), 0px 23px 36px 3px rgba(0, 0, 0, 0.14)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontSize: '0.875rem',
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 12px rgba(99, 102, 241, 0.15)' },
        },
        contained: { '&:hover': { boxShadow: '0 6px 20px rgba(99, 102, 241, 0.23)' } },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12 },
        elevation1: { boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 1px rgba(0, 0, 0, 0.14)' },
        elevation2: { boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12), 0 2px 4px rgba(0, 0, 0, 0.14)' },
        elevation3: { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.14)' },
      },
    },
    MuiTextField: { styleOverrides: { root: { '& .MuiOutlinedInput-root': { borderRadius: 8 } } } },
  },
});


const AUTH_ROUTES = ['/login', '/registro', '/recuperar'];

function base64UrlDecode(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4;
  if (pad) b64 += '='.repeat(4 - pad);
  return atob(b64);
}
function getRoleFromStorage() {
  try {
    const uStr = localStorage.getItem('user');
    if (uStr) {
      const u = JSON.parse(uStr);
      const guess =
        u?.role ??
        u?.rol ??
        u?.role_name ??
        (Array.isArray(u?.roles) ? u.roles[0] : null);
      if (guess) return String(guess).toLowerCase().trim();
    }
  } catch { }
  const tk = localStorage.getItem('token');
  if (tk) {
    try {
      const parts = tk.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(base64UrlDecode(parts[1]));
        const guess =
          payload?.role ??
          payload?.rol ??
          payload?.role_name ??
          (Array.isArray(payload?.roles) ? payload.roles[0] : null);
        if (guess) return String(guess).toLowerCase().trim();
      }
    } catch { }
  }
  return null;
}
function isAuthenticated() {
  return Boolean(localStorage.getItem('token'));
}
const RequireAuth = ({ children }) => (isAuthenticated() ? children : <Navigate to="/login" replace />);

const ROUTE_CONFIG = [
  // Admin
  { path: '/', element: <Dashboard />, roles: ['admin', 'agent'] }, // <-- usuario NO ve dashboard
  { path: '/properties', element: <Properties />, roles: ['admin', 'agent', 'usuario'] },
  { path: '/clients', element: <Clients />, roles: ['admin', 'agent'] },
  { path: '/contracts', element: <Contracts />, roles: ['admin'] },
  { path: '/appointments', element: <Appointments />, roles: ['admin', 'agent'] },
  { path: '/lots', element: <Lots />, roles: ['admin', 'agent', 'usuario'] },
  { path: '/reports', element: <Reports />, roles: ['admin'] },
  { path: '/settings', element: <Settings />, roles: ['admin'] },
];

function AppContent() {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const role = useMemo(() => getRoleFromStorage(), [token]);

  const { showNavbar, onAuthPage } = useMemo(() => {
    const onAuth = AUTH_ROUTES.includes(location.pathname);
    return { showNavbar: Boolean(token) && !onAuth, onAuthPage: onAuth };
  }, [location.pathname, token]);

  // Rutas permitidas efectivamente por rol
  const allowedRoutes = useMemo(() => {
    const r = (role || '').toLowerCase().trim();
    if (!r) return [];
    return ROUTE_CONFIG.filter(rc => rc.roles.includes(r));
  }, [role]);

  // Ruta “home” por rol (usuario => /properties)
  const homeByRole = useMemo(() => {
    const r = (role || '').toLowerCase().trim();
    if (r === 'usuario') return '/properties';
    return '/'; // admin/agent
  }, [role]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: onAuthPage ? 'transparent' : 'background.default' }}>
      {showNavbar && <Navbar withOffset />}

      <Box component="main" sx={{ padding: showNavbar ? { xs: 2, sm: 3, md: 4 } : 0, marginTop: 0, minHeight: '100vh' }}>
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<Login />} />

          {/* Redirección base según rol */}
          <Route
            path="/"
            element={
              <RequireAuth>
                {/* Si el rol no tiene dashboard, redirige a su home */}
                {role === 'usuario'
                  ? <Navigate to="/properties" replace />
                  : <Dashboard />
                }
              </RequireAuth>
            }
          />

          {/* Montar SOLO las rutas permitidas por rol */}
          {allowedRoutes
            .filter(r => r.path !== '/') // ya tratamos '/'
            .map(({ path, element }) => (
              <Route
                key={path}
                path={path}
                element={<RequireAuth>{element}</RequireAuth>}
              />
            ))
          }

          {/* Fallback: cualquier ruta no permitida cae a la home del rol */}
          <Route path="*" element={<Navigate to={homeByRole} replace />} />
        </Routes>
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;
