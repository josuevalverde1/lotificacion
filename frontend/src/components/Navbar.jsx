// src/components/Navbar.jsx
import {
  AppBar, Toolbar, Typography, Button, Box, IconButton, Drawer,
  List, ListItem, ListItemButton, ListItemText, Divider,
  useMediaQuery, useTheme,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home, Business, People, Assignment, Event, Map, Assessment, Logout, Settings,
} from '@mui/icons-material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useMemo } from 'react';

const AUTH_ROUTES = ['/login', '/registro', '/recuperar'];

/* ===========================
   Helpers robustos (cliente)
   =========================== */
function base64UrlDecode(str) {
  let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4;
  if (pad) b64 += '='.repeat(4 - pad);
  return atob(b64);
}

function getRoleFromStorage() {
  // 1) localStorage.user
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

  // 2) JWT token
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
  return null; // si no hay rol, null
}

/* ===========================
   Navbar
   =========================== */
const Navbar = ({ withOffset = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = localStorage.getItem('token');
  const role = useMemo(() => getRoleFromStorage(), [token]);

  // Ocultar navbar si no hay token o estamos en ruta de auth
  const shouldHide = useMemo(() => {
    const onAuthRoute = AUTH_ROUTES.includes(location.pathname);
    return !token || onAuthRoute;
  }, [token, location.pathname]);

  if (shouldHide) return null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Menú base completo (admin)
  const fullMenu = [
    { text: 'Dashboard', path: '/', icon: <Home /> },
    { text: 'Propiedades', path: '/properties', icon: <Business /> },
    { text: 'Clientes', path: '/clients', icon: <People /> },
    { text: 'Contratos', path: '/contracts', icon: <Assignment /> },
    { text: 'Citas', path: '/appointments', icon: <Event /> },
    { text: 'Lotes', path: '/lots', icon: <Map /> },
    { text: 'Reportes', path: '/reports', icon: <Assessment /> },
    { text: 'Ajustes', path: '/settings', icon: <Settings /> },
  ];

  // Rutas permitidas por rol
  const menuItems = useMemo(() => {
    const r = (role || '').toLowerCase().trim();

    if (r === 'admin') {
      return fullMenu; // todo
    }
    if (r === 'agent') {
      // Dashboard + Citas + Clientes + Propiedades + Lotes
      return fullMenu.filter(i =>
        ['/', '/appointments', '/clients', '/properties', '/lots'].includes(i.path)
      );
    }
    if (r === 'usuario') {
      // SOLO Propiedades y Lotes (lo que pediste)
      return fullMenu.filter(i => ['/properties', '/lots'].includes(i.path));
    }

    // Si no se detecta rol, no mostrar nada (evita que “salga todo”)
    return [];
  }, [role]);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background: '#1976D2',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          {/* Logo y título */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40, height: 40, borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Business sx={{ color: 'white', fontSize: 24 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'white', display: { xs: 'none', sm: 'block' } }}>
              SIGPC Pro
            </Typography>
          </Box>

          {/* Navegación desktop */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  startIcon={item.icon}
                  sx={{
                    color: 'white',
                    px: 2, py: 1, borderRadius: 2,
                    backgroundColor: isActive(item.path) ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)', transform: 'translateY(-1px)' },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  {item.text}
                </Button>
              ))}
              <Divider orientation="vertical" flexItem sx={{ mx: 1, bgcolor: 'rgba(255, 255, 255, 0.3)' }} />
              <Button
                onClick={handleLogout}
                startIcon={<Logout />}
                sx={{
                  color: 'white',
                  px: 2, py: 1, borderRadius: 2,
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.2)', transform: 'translateY(-1px)' },
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                Salir
              </Button>
            </Box>
          )}

          {/* Botón menú móvil */}
          {isMobile && (
            <IconButton
              color="inherit"
              onClick={() => setMobileMenuOpen(true)}
              sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' } }}
            >
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* Offset opcional */}
      {withOffset && <Box sx={(theme) => theme.mixins.toolbar} />}

      {/* Drawer móvil */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{ '& .MuiDrawer-paper': { width: 280, background: '#1976D2', color: 'white' } }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>SIGPC Pro</Typography>
          <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.3)', mb: 2 }} />
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  sx={{
                    borderRadius: 2, mb: 1,
                    backgroundColor: isActive(item.path) ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                  }}
                >
                  <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>{item.icon}</Box>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
            <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.3)', my: 2 }} />
            <ListItem disablePadding>
              <ListItemButton
                onClick={handleLogout}
                sx={{
                  borderRadius: 2,
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.2)' },
                }}
              >
                <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}><Logout /></Box>
                <ListItemText primary="Salir" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
