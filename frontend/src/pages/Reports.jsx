import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  InputAdornment,
  Alert,
  Snackbar,
  CircularProgress,
  Fab,
  Tooltip,
  Fade,
  Slide,
  Zoom,
  Paper,
  Divider,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Share as ShareIcon,
  FilterList as FilterIcon,
  DateRange as DateRangeIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  ShowChart as LineChartIcon,
  Refresh as RefreshIcon,
  Home as HomeIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  SquareFoot as AreaIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend
);

const Reports = () => {
  const [stats, setStats] = useState({
    properties: [],
    clients: [],
    contracts: [],
    lots: [],
    appointments: [],
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('all');
  const [reportType, setReportType] = useState('overview');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const printRef = useRef();

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [propertiesRes, clientsRes, contractsRes, lotsRes, appointmentsRes] = await Promise.all([
        api.get('/properties'),
        api.get('/clients'),
        api.get('/contracts'),
        api.get('/lots'),
        api.get('/appointments'),
      ]);

      setStats({
        properties: propertiesRes.data,
        clients: clientsRes.data,
        contracts: contractsRes.data,
        lots: lotsRes.data,
        appointments: appointmentsRes.data,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
      showSnackbar('Error al cargar los datos del reporte', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getPropertyStats = () => {
    const properties = stats.properties;
    const total = properties.length;
    const available = properties.filter(p => p.status === 'available').length;
    const sold = properties.filter(p => p.status === 'sold').length;
    const reserved = properties.filter(p => p.status === 'reserved').length;
    const totalValue = properties.reduce((sum, p) => sum + (p.price || 0), 0);
    const soldValue = properties.filter(p => p.status === 'sold').reduce((sum, p) => sum + (p.price || 0), 0);

    return { total, available, sold, reserved, totalValue, soldValue };
  };

  const getLotStats = () => {
    const lots = stats.lots;
    const total = lots.length;
    const available = lots.filter(l => l.status === 'available').length;
    const sold = lots.filter(l => l.status === 'sold').length;
    const reserved = lots.filter(l => l.status === 'reserved').length;
    const totalValue = lots.reduce((sum, l) => sum + (l.price || 0), 0);
    const soldValue = lots.filter(l => l.status === 'sold').reduce((sum, l) => sum + (l.price || 0), 0);

    return { total, available, sold, reserved, totalValue, soldValue };
  };

  const getClientStats = () => {
    const clients = stats.clients;
    const total = clients.length;
    const active = clients.filter(c => c.status === 'active').length;
    const inactive = clients.filter(c => c.status === 'inactive').length;

    return { total, active, inactive };
  };

  const getContractStats = () => {
    const contracts = stats.contracts;
    const total = contracts.length;
    const active = contracts.filter(c => c.status === 'active').length;
    const completed = contracts.filter(c => c.status === 'completed').length;
    const cancelled = contracts.filter(c => c.status === 'cancelled').length;
    const totalValue = contracts.reduce((sum, c) => sum + (c.total_amount || 0), 0);

    return { total, active, completed, cancelled, totalValue };
  };

  const getAppointmentStats = () => {
    const appointments = stats.appointments;
    const total = appointments.length;
    const scheduled = appointments.filter(a => a.status === 'scheduled').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;

    return { total, scheduled, completed, cancelled };
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('es-PE').format(num);
  };

  const exportToCSV = (data, filename) => {
    const csvContent = data.map(row =>
      Object.values(row).map(value =>
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = (type) => {
    let data = [];
    let filename = '';

    switch (type) {
      case 'properties':
        data = stats.properties.map(p => ({
          'ID': p.id,
          'Título': p.title,
          'Tipo': p.type,
          'Precio': formatCurrency(p.price),
          'Estado': p.status,
          'Dirección': p.address,
        }));
        filename = 'reporte-propiedades.csv';
        break;
      case 'clients':
        data = stats.clients.map(c => ({
          'ID': c.id,
          'Nombre': c.name,
          'Email': c.email,
          'Teléfono': c.phone,
          'Estado': c.status,
        }));
        filename = 'reporte-clientes.csv';
        break;
      case 'contracts':
        data = stats.contracts.map(c => ({
          'ID': c.id,
          'Cliente': c.client_name,
          'Propiedad': c.property_title,
          'Monto Total': formatCurrency(c.total_amount),
          'Estado': c.status,
          'Fecha': c.created_at,
        }));
        filename = 'reporte-contratos.csv';
        break;
      case 'lots':
        data = stats.lots.map(l => ({
          'ID': l.id,
          'Número de Lote': l.lot_number,
          'Proyecto': l.project,
          'Área': `${l.area} m²`,
          'Precio': formatCurrency(l.price),
          'Estado': l.status,
        }));
        filename = 'reporte-lotes.csv';
        break;
      default:
        return;
    }

    exportToCSV(data, filename);
    showSnackbar(`Reporte ${type} exportado exitosamente`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const propertyStats = getPropertyStats();
  const lotStats = getLotStats();
  const clientStats = getClientStats();
  const contractStats = getContractStats();
  const appointmentStats = getAppointmentStats();

  // Chart data
  const propertyStatusChart = {
    labels: ['Disponibles', 'Reservadas', 'Vendidas'],
    datasets: [{
      label: 'Propiedades',
      data: [propertyStats.available, propertyStats.reserved, propertyStats.sold],
      backgroundColor: ['#4CAF50', '#FF9800', '#F44336'],
      borderColor: ['#4CAF50', '#FF9800', '#F44336'],
      borderWidth: 1,
    }],
  };

  const lotStatusChart = {
    labels: ['Disponibles', 'Reservados', 'Vendidos'],
    datasets: [{
      label: 'Lotes',
      data: [lotStats.available, lotStats.reserved, lotStats.sold],
      backgroundColor: ['#2196F3', '#FF5722', '#9C27B0'],
      borderColor: ['#2196F3', '#FF5722', '#9C27B0'],
      borderWidth: 1,
    }],
  };

  const contractStatusChart = {
    labels: ['Activos', 'Completados', 'Cancelados'],
    datasets: [{
      label: 'Contratos',
      data: [contractStats.active, contractStats.completed, contractStats.cancelled],
      backgroundColor: ['#4CAF50', '#2196F3', '#F44336'],
      borderColor: ['#4CAF50', '#2196F3', '#F44336'],
      borderWidth: 1,
    }],
  };

  const monthlyRevenueChart = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    datasets: [{
      label: 'Ingresos Mensuales',
      data: [12000, 19000, 15000, 25000, 22000, 30000, 28000, 35000, 32000, 40000, 38000, 45000],
      borderColor: '#2196F3',
      backgroundColor: 'rgba(33, 150, 243, 0.1)',
      tension: 0.4,
    }],
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
        sx={{
          background: '#1976D2',
          borderRadius: 3,
          p: 4,
          mx: 2,
          my: 4,
        }}
      >
        <Fade in={loading}>
          <Box textAlign="center">
            <CircularProgress size={60} sx={{ color: 'white', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'white' }}>
              Generando reportes...
            </Typography>
          </Box>
        </Fade>
      </Box>
    );
  }

  return (
    <Fade in={!loading}>
      <Box sx={{ p: 3, background: '#f5f7fa', minHeight: '100vh' }} ref={printRef}>
        {/* Header */}
        <Slide direction="down" in={!loading} mountOnEnter unmountOnExit>
          <Card
            elevation={8}
            sx={{
              mb: 4,
              background: '#1976D2',
              color: 'white',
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
                backdropFilter: 'blur(10px)',
              },
            }}
          >
            <CardContent sx={{ position: 'relative', zIndex: 1, p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                <Box>
                  <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                    📊 Reportes y Estadísticas
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Análisis completo del rendimiento del sistema
                  </Typography>
                </Box>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={fetchReportData}
                    sx={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.3)',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    Actualizar
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<PrintIcon />}
                    onClick={handlePrint}
                    sx={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.3)',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    Imprimir
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Slide>

        {/* Filters */}
        <Slide direction="up" in={!loading} mountOnEnter unmountOnExit>
          <Card elevation={4} sx={{ mb: 3, borderRadius: 3, background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
            <CardContent sx={{ p: 3 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Rango de Fechas</InputLabel>
                    <Select
                      value={dateRange}
                      label="Rango de Fechas"
                      onChange={(e) => setDateRange(e.target.value)}
                      sx={{
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <MenuItem value="all">Todo el tiempo</MenuItem>
                      <MenuItem value="month">Último mes</MenuItem>
                      <MenuItem value="quarter">Último trimestre</MenuItem>
                      <MenuItem value="year">Último año</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Tipo de Reporte</InputLabel>
                    <Select
                      value={reportType}
                      label="Tipo de Reporte"
                      onChange={(e) => setReportType(e.target.value)}
                      sx={{
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <MenuItem value="overview">Resumen General</MenuItem>
                      <MenuItem value="properties">Propiedades</MenuItem>
                      <MenuItem value="clients">Clientes</MenuItem>
                      <MenuItem value="contracts">Contratos</MenuItem>
                      <MenuItem value="lots">Lotes</MenuItem>
                      <MenuItem value="financial">Financiero</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box display="flex" gap={1}>
                    <Button
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={() => handleExport('properties')}
                      sx={{ flex: 1 }}
                    >
                      Propiedades
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={() => handleExport('clients')}
                      sx={{ flex: 1 }}
                    >
                      Clientes
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Overview Stats */}
        {(reportType === 'overview' || reportType === 'properties') && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '100ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#4CAF50', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(propertyStats.total)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Total Propiedades
                        </Typography>
                      </Box>
                      <HomeIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '200ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#1976D2', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(propertyStats.available)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Disponibles
                        </Typography>
                      </Box>
                      <CheckCircleIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '300ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#FF9800', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(propertyStats.reserved)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Reservadas
                        </Typography>
                      </Box>
                      <WarningIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '400ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#F44336', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(propertyStats.sold)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Vendidas
                        </Typography>
                      </Box>
                      <ErrorIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          </Grid>
        )}

        {/* Lot Stats */}
        {(reportType === 'overview' || reportType === 'lots') && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '500ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#9C27B0', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(lotStats.total)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Total Lotes
                        </Typography>
                      </Box>
                      <AreaIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '600ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#1976D2', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(lotStats.available)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Disponibles
                        </Typography>
                      </Box>
                      <CheckCircleIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '700ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#FF5722', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(lotStats.reserved)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Reservados
                        </Typography>
                      </Box>
                      <WarningIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
            <Grid item xs={12} md={3}>
              <Zoom in={!loading} style={{ transitionDelay: '800ms' }}>
                <Card elevation={4} sx={{ borderRadius: 3, background: '#607D8B', color: 'white' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="h4" fontWeight="bold">
                          {formatNumber(lotStats.sold)}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                          Vendidos
                        </Typography>
                      </Box>
                      <ErrorIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          </Grid>
        )}

        {/* Charts Section */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {(reportType === 'overview' || reportType === 'properties') && (
            <Grid item xs={12} md={6}>
              <Zoom in={!loading} style={{ transitionDelay: '900ms' }}>
                <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <BarChartIcon color="primary" />
                      Estado de Propiedades
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      <Bar
                        data={propertyStatusChart}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                          },
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          )}

          {(reportType === 'overview' || reportType === 'lots') && (
            <Grid item xs={12} md={6}>
              <Zoom in={!loading} style={{ transitionDelay: '1000ms' }}>
                <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <PieChartIcon color="secondary" />
                      Estado de Lotes
                    </Typography>
                    <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                      <Pie
                        data={lotStatusChart}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          )}

          {(reportType === 'overview' || reportType === 'contracts') && (
            <Grid item xs={12} md={6}>
              <Zoom in={!loading} style={{ transitionDelay: '1100ms' }}>
                <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <BarChartIcon color="success" />
                      Estado de Contratos
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      <Bar
                        data={contractStatusChart}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: { display: false },
                          },
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          )}

          {reportType === 'financial' && (
            <Grid item xs={12} md={6}>
              <Zoom in={!loading} style={{ transitionDelay: '1200ms' }}>
                <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                      <LineChartIcon color="warning" />
                      Ingresos Mensuales
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      <Line
                        data={monthlyRevenueChart}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Zoom>
            </Grid>
          )}
        </Grid>

        {/* Financial Summary */}
        {reportType === 'financial' && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={4}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#4CAF50', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    💰 Valor Total de Propiedades
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {formatCurrency(propertyStats.totalValue)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#1976D2', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    💰 Valor Total de Lotes
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {formatCurrency(lotStats.totalValue)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#FF9800', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    💰 Valor Total de Contratos
                  </Typography>
                  <Typography variant="h4" fontWeight="bold">
                    {formatCurrency(contractStats.totalValue)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Detailed Tables */}
        {reportType !== 'overview' && reportType !== 'financial' && (
          <Zoom in={!loading} style={{ transitionDelay: '1300ms' }}>
            <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
              <CardContent sx={{ p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                    Detalles de {reportType === 'properties' ? 'Propiedades' : reportType === 'clients' ? 'Clientes' : reportType === 'contracts' ? 'Contratos' : 'Lotes'}
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={() => handleExport(reportType)}
                  >
                    Exportar CSV
                  </Button>
                </Box>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ background: '#1976D2' }}>
                        {reportType === 'properties' && (
                          <>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Título</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tipo</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Precio</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Dirección</TableCell>
                          </>
                        )}
                        {reportType === 'clients' && (
                          <>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Nombre</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Email</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Teléfono</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                          </>
                        )}
                        {reportType === 'contracts' && (
                          <>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Cliente</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Propiedad</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Monto Total</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha</TableCell>
                          </>
                        )}
                        {reportType === 'lots' && (
                          <>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Número</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Proyecto</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Área</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Precio</TableCell>
                            <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                          </>
                        )}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportType === 'properties' && stats.properties.map((property, index) => (
                        <TableRow
                          key={property.id}
                          sx={{
                            '&:nth-of-type(odd)': { backgroundColor: 'rgba(255, 255, 255, 0.5)' },
                            '&:hover': { backgroundColor: 'rgba(255, 235, 59, 0.1)' },
                            animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                          }}
                        >
                          <TableCell>{property.title}</TableCell>
                          <TableCell>{property.type}</TableCell>
                          <TableCell>{formatCurrency(property.price)}</TableCell>
                          <TableCell>
                            <Chip
                              label={property.status}
                              color={property.status === 'available' ? 'success' : property.status === 'reserved' ? 'warning' : 'error'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{property.address}</TableCell>
                        </TableRow>
                      ))}
                      {reportType === 'clients' && stats.clients.map((client, index) => (
                        <TableRow
                          key={client.id}
                          sx={{
                            '&:nth-of-type(odd)': { backgroundColor: 'rgba(255, 255, 255, 0.5)' },
                            '&:hover': { backgroundColor: 'rgba(255, 235, 59, 0.1)' },
                            animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                          }}
                        >
                          <TableCell>{client.name}</TableCell>
                          <TableCell>{client.email}</TableCell>
                          <TableCell>{client.phone}</TableCell>
                          <TableCell>
                            <Chip
                              label={client.status}
                              color={client.status === 'active' ? 'success' : 'error'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                      {reportType === 'contracts' && stats.contracts.map((contract, index) => (
                        <TableRow
                          key={contract.id}
                          sx={{
                            '&:nth-of-type(odd)': { backgroundColor: 'rgba(255, 255, 255, 0.5)' },
                            '&:hover': { backgroundColor: 'rgba(255, 235, 59, 0.1)' },
                            animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                          }}
                        >
                          <TableCell>{contract.client_name}</TableCell>
                          <TableCell>{contract.property_title}</TableCell>
                          <TableCell>{formatCurrency(contract.total_amount)}</TableCell>
                          <TableCell>
                            <Chip
                              label={contract.status}
                              color={contract.status === 'active' ? 'success' : contract.status === 'completed' ? 'primary' : 'error'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{new Date(contract.created_at).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                      {reportType === 'lots' && stats.lots.map((lot, index) => (
                        <TableRow
                          key={lot.id}
                          sx={{
                            '&:nth-of-type(odd)': { backgroundColor: 'rgba(255, 255, 255, 0.5)' },
                            '&:hover': { backgroundColor: 'rgba(255, 235, 59, 0.1)' },
                            animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                          }}
                        >
                          <TableCell>{lot.lot_number}</TableCell>
                          <TableCell>{lot.project}</TableCell>
                          <TableCell>{lot.area} m²</TableCell>
                          <TableCell>{formatCurrency(lot.price)}</TableCell>
                          <TableCell>
                            <Chip
                              label={lot.status}
                              color={lot.status === 'available' ? 'success' : lot.status === 'reserved' ? 'warning' : 'error'}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Zoom>
        )}

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Fade>
  );
};

export default Reports;