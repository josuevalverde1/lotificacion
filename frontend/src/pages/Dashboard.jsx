import { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Business,
  People,
  Assignment,
  Event,
  Map,
  TrendingUp,
  Refresh,
  Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    properties: 0,
    clients: 0,
    contracts: 0,
    appointments: 0,
    lots: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchStats();
  }, [navigate]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [propertiesRes, clientsRes, contractsRes, appointmentsRes, lotsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/properties', { headers }),
        axios.get('http://localhost:5000/api/clients', { headers }),
        axios.get('http://localhost:5000/api/contracts', { headers }),
        axios.get('http://localhost:5000/api/appointments', { headers }),
        axios.get('http://localhost:5000/api/lots', { headers })
      ]);

      setStats({
        properties: propertiesRes.data.length,
        clients: clientsRes.data.length,
        contracts: contractsRes.data.length,
        appointments: appointmentsRes.data.length,
        lots: lotsRes.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, gradient, path, description }) => (
    <Card
      sx={{
        height: '100%',
        background: gradient,
        color: 'white',
        cursor: 'pointer',
        transition: 'all 0.3s ease-in-out',
        borderRadius: 3,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(255, 255, 255, 0.1)',
          opacity: 0,
          transition: 'opacity 0.3s ease-in-out',
        },
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          '&::before': {
            opacity: 1,
          },
        },
      }}
      onClick={() => navigate(path)}
    >
      <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Avatar
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              width: 56,
              height: 56,
              backdropFilter: 'blur(10px)',
            }}
          >
            {icon}
          </Avatar>
          <Chip
            label={`${value}`}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              fontWeight: 700,
              fontSize: '1.1rem',
              px: 1,
            }}
          />
        </Box>

        <Typography
          variant="h4"
          component="div"
          sx={{
            fontWeight: 800,
            mb: 1,
            fontSize: '2.5rem',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          {loading ? '...' : value}
        </Typography>

        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            mb: 1,
            opacity: 0.9,
          }}
        >
          {title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            opacity: 0.8,
            fontSize: '0.875rem',
          }}
        >
          {description}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={Math.min((value / 100) * 100, 100)}
            sx={{
              height: 4,
              borderRadius: 2,
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              '& .MuiLinearProgress-bar': {
                bgcolor: 'rgba(255, 255, 255, 0.8)',
                borderRadius: 2,
              },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );

  const statsData = [
    {
      title: 'Propiedades',
      value: stats.properties,
      icon: <Business sx={{ fontSize: 28, color: 'white' }} />,
      gradient: '#1976D2',
      path: '/properties',
      description: 'Propiedades registradas en el sistema'
    },
    {
      title: 'Clientes',
      value: stats.clients,
      icon: <People sx={{ fontSize: 28, color: 'white' }} />,
      gradient: '#757575',
      path: '/clients',
      description: 'Clientes activos en la plataforma'
    },
    {
      title: 'Contratos',
      value: stats.contracts,
      icon: <Assignment sx={{ fontSize: 28, color: 'white' }} />,
      gradient: '#FF9800',
      path: '/contracts',
      description: 'Contratos vigentes y finalizados'
    },
    {
      title: 'Citas',
      value: stats.appointments,
      icon: <Event sx={{ fontSize: 28, color: 'white' }} />,
      gradient: '#4CAF50',
      path: '/appointments',
      description: 'Citas programadas y realizadas'
    },
    {
      title: 'Lotes',
      value: stats.lots,
      icon: <Map sx={{ fontSize: 28, color: 'white' }} />,
      gradient: '#9C27B0',
      path: '/lots',
      description: 'Lotes disponibles y ocupados'
    },
  ];

  return (
    <Container maxWidth="xl">
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              mb: 1,
              color: '#1976D2',
            }}
          >
            Dashboard SIGPC Pro
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'text.secondary',
              fontWeight: 400,
            }}
          >
            Bienvenido al sistema de gestión integral
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Chip
            icon={<DashboardIcon />}
            label="Sistema Activo"
            sx={{
              bgcolor: 'success.main',
              color: 'white',
              fontWeight: 600,
              px: 2,
            }}
          />
          <Tooltip title="Actualizar datos">
            <IconButton
              onClick={fetchStats}
              disabled={loading}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <Refresh sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3}>
        {statsData.map((stat, index) => (
          <Grid item xs={12} sm={6} lg={4} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}

        {/* Quick Actions Card */}
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              backgroundColor: '#1976D2',
              color: 'white',
              borderRadius: 3,
              p: 3,
            }}
          >
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                Acciones Rápidas
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
                Accede rápidamente a las funciones más utilizadas del sistema
              </Typography>

              <Grid container spacing={2}>
                {[
                  { label: 'Nueva Propiedad', path: '/properties', icon: <Business /> },
                  { label: 'Nuevo Cliente', path: '/clients', icon: <People /> },
                  { label: 'Nueva Cita', path: '/appointments', icon: <Event /> },
                  { label: 'Ver Reportes', path: '/reports', icon: <TrendingUp /> },
                ].map((action, index) => (
                  <Grid item xs={6} sm={3} key={index}>
                    <Paper
                      sx={{
                        p: 2,
                        textAlign: 'center',
                        cursor: 'pointer',
                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 2,
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          transform: 'translateY(-4px)',
                        },
                      }}
                      onClick={() => navigate(action.path)}
                    >
                      <Box sx={{ color: 'white', mb: 1 }}>
                        {action.icon}
                      </Box>
                      <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                        {action.label}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* System Status Card */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              backgroundColor: '#4CAF50',
              color: 'white',
              borderRadius: 3,
              p: 3,
              height: '100%',
            }}
          >
            <CardContent>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                Estado del Sistema
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: 'success.light',
                      boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
                    }}
                  />
                  <Typography variant="body2">Base de datos: Conectada</Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: 'success.light',
                      boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
                    }}
                  />
                  <Typography variant="body2">API Backend: Activa</Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: 'success.light',
                      boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
                    }}
                  />
                  <Typography variant="body2">Interfaz: Funcional</Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Última actualización: {new Date().toLocaleString('es-ES')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;