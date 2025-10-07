import React, { useState, useEffect } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
  Avatar,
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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Event as EventIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  LocationOn as LocationIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelAppointmentIcon,
} from '@mui/icons-material';
import api from '../services/api';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    client_id: '',
    property_id: '',
    agent_id: '',
    appointment_date: '',
    appointment_time: '',
    duration: '60',
    appointment_type: 'visit',
    status: 'scheduled',
    notes: '',
    location: '',
    reminder_sent: false,
  });

  const appointmentTypes = [
    { value: 'visit', label: 'Visita a Propiedad', icon: <HomeIcon /> },
    { value: 'meeting', label: 'Reunión', icon: <PersonIcon /> },
    { value: 'call', label: 'Llamada', icon: <EventIcon /> },
    { value: 'virtual', label: 'Reunión Virtual', icon: <CalendarIcon /> },
  ];

  const statusOptions = [
    { value: 'scheduled', label: 'Programada', color: 'info', icon: <PendingIcon /> },
    { value: 'confirmed', label: 'Confirmada', color: 'success', icon: <CheckCircleIcon /> },
    { value: 'completed', label: 'Completada', color: 'primary', icon: <CheckCircleIcon /> },
    { value: 'cancelled', label: 'Cancelada', color: 'error', icon: <CancelAppointmentIcon /> },
    { value: 'no_show', label: 'No Asistió', color: 'warning', icon: <CancelAppointmentIcon /> },
  ];

  const durationOptions = [
    { value: '30', label: '30 minutos' },
    { value: '60', label: '1 hora' },
    { value: '90', label: '1.5 horas' },
    { value: '120', label: '2 horas' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [appointments, searchTerm, filterStatus, filterDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appointmentsRes, clientsRes, propertiesRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/clients'),
        api.get('/properties'),
      ]);
      setAppointments(appointmentsRes.data);
      setClients(clientsRes.data);
      setProperties(propertiesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Error al cargar los datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    let filtered = appointments;

    if (searchTerm) {
      filtered = filtered.filter(appointment => {
        const client = clients.find(c => c.id === appointment.client_id);
        const property = properties.find(p => p.id === appointment.property_id);
        return (
          client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          appointment.appointment_type.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(appointment => appointment.status === filterStatus);
    }

    if (filterDate) {
      filtered = filtered.filter(appointment =>
        appointment.appointment_date.startsWith(filterDate)
      );
    }

    // Sort by date and time
    filtered.sort((a, b) => {
      const dateA = new Date(`${a.appointment_date}T${a.appointment_time}`);
      const dateB = new Date(`${b.appointment_date}T${b.appointment_time}`);
      return dateA - dateB;
    });

    setFilteredAppointments(filtered);
  };

  const handleOpenDialog = (appointment = null) => {
    if (appointment) {
      setEditingAppointment(appointment);
      setFormData({
        client_id: appointment.client_id || '',
        property_id: appointment.property_id || '',
        agent_id: appointment.agent_id || '',
        appointment_date: appointment.appointment_date || '',
        appointment_time: appointment.appointment_time || '',
        duration: appointment.duration?.toString() || '60',
        appointment_type: appointment.appointment_type || 'visit',
        status: appointment.status || 'scheduled',
        notes: appointment.notes || '',
        location: appointment.location || '',
        reminder_sent: appointment.reminder_sent || false,
      });
    } else {
      setEditingAppointment(null);
      setFormData({
        client_id: '',
        property_id: '',
        agent_id: '',
        appointment_date: '',
        appointment_time: '',
        duration: '60',
        appointment_type: 'visit',
        status: 'scheduled',
        notes: '',
        location: '',
        reminder_sent: false,
      });
    }
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingAppointment(null);
    setFormData({
      client_id: '',
      property_id: '',
      agent_id: '',
      appointment_date: '',
      appointment_time: '',
      duration: '60',
      appointment_type: 'visit',
      status: 'scheduled',
      notes: '',
      location: '',
      reminder_sent: false,
    });
  };

  const handleSubmit = async () => {
    console.log('Form data before validation:', formData);

    // Validación del lado del cliente
    if (!formData.client_id) {
      showSnackbar('El cliente es obligatorio', 'error');
      return;
    }
    if (!formData.appointment_type) {
      showSnackbar('El tipo de cita es obligatorio', 'error');
      return;
    }
    if (!formData.appointment_date) {
      showSnackbar('La fecha de la cita es obligatoria', 'error');
      return;
    }
    if (!formData.appointment_time) {
      showSnackbar('La hora de la cita es obligatoria', 'error');
      return;
    }
    if (!formData.status) {
      showSnackbar('El estado es obligatorio', 'error');
      return;
    }

    // Validación de duración
    const duration = parseInt(formData.duration);
    if (formData.duration && (isNaN(duration) || duration <= 0)) {
      showSnackbar('La duración debe ser un número positivo', 'error');
      return;
    }

    console.log('Validation passed, preparing data...');

    try {
      const appointmentData = {
        ...formData,
        duration: duration || 60,
      };

      console.log('Sending appointment data:', appointmentData);

      if (editingAppointment) {
        await api.put(`/appointments/${editingAppointment.id}`, appointmentData);
        showSnackbar('Cita actualizada exitosamente', 'success');
      } else {
        await api.post('/appointments', appointmentData);
        showSnackbar('Cita creada exitosamente', 'success');
      }

      fetchData();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving appointment:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      const errorMessage = error.response?.data?.errors?.[0]?.msg || error.response?.data?.message || 'Error al guardar la cita';
      console.error('Final error message:', errorMessage);
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta cita?')) {
      try {
        await api.delete(`/appointments/${id}`);
        showSnackbar('Cita eliminada exitosamente', 'success');
        fetchData();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        showSnackbar('Error al eliminar la cita', 'error');
      }
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getAppointmentTypeIcon = (type) => {
    const appointmentType = appointmentTypes.find(at => at.value === type);
    return appointmentType ? appointmentType.icon : <EventIcon />;
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const getStatusIcon = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.icon : <PendingIcon />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No especificada';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString.substring(0, 5); // HH:MM format
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getPropertyTitle = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property ? property.title : 'Propiedad no encontrada';
  };

  const getUpcomingAppointments = () => {
    const now = new Date();
    return filteredAppointments.filter(appointment => {
      const appointmentDate = new Date(`${appointment.appointment_date}T${appointment.appointment_time}`);
      return appointmentDate > now && appointment.status === 'scheduled';
    }).slice(0, 5);
  };

  const getTodayAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return filteredAppointments.filter(appointment =>
      appointment.appointment_date === today
    );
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
              Cargando citas...
            </Typography>
          </Box>
        </Fade>
      </Box>
    );
  }

  return (
    <Fade in={!loading}>
      <Box sx={{ p: 3, background: '#f5f7fa', minHeight: '100vh' }}>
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
                    📅 Gestión de Citas
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Programa y administra todas las citas y visitas
                  </Typography>
                </Box>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={fetchData}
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
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                    sx={{
                      background: '#1976D2',
                      color: 'white',
                      boxShadow: '0 3px 5px 2px rgba(25, 118, 210, .3)',
                      '&:hover': {
                        background: '#1565C0',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 10px 2px rgba(25, 118, 210, .3)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    Nueva Cita
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Slide>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Zoom in={!loading} style={{ transitionDelay: '100ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#F44336', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {getTodayAppointments().length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Citas para hoy
                      </Typography>
                    </Box>
                    <CalendarIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Zoom>
          </Grid>
          <Grid item xs={12} md={4}>
            <Zoom in={!loading} style={{ transitionDelay: '200ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#4CAF50', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {getUpcomingAppointments().length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Próximas citas
                      </Typography>
                    </Box>
                    <EventIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Zoom>
          </Grid>
          <Grid item xs={12} md={4}>
            <Zoom in={!loading} style={{ transitionDelay: '300ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#1976D2', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {filteredAppointments.filter(a => a.status === 'completed').length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Citas completadas
                      </Typography>
                    </Box>
                    <CheckCircleIcon sx={{ fontSize: 48, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Zoom>
          </Grid>
        </Grid>

        {/* Filters */}
        <Slide direction="up" in={!loading} mountOnEnter unmountOnExit>
          <Card elevation={4} sx={{ mb: 3, borderRadius: 3, background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
            <CardContent sx={{ p: 3 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Buscar citas"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    placeholder="Buscar por cliente, propiedad o tipo..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Estado</InputLabel>
                    <Select
                      value={filterStatus}
                      label="Estado"
                      onChange={(e) => setFilterStatus(e.target.value)}
                      sx={{
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <MenuItem value="all">Todos los estados</MenuItem>
                      {statusOptions.map((status) => (
                        <MenuItem key={status.value} value={status.value}>
                          <Box display="flex" alignItems="center" gap={1}>
                            {status.icon}
                            <Chip
                              label={status.label}
                              color={status.color}
                              size="small"
                              sx={{ minWidth: 80 }}
                            />
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Filtrar por fecha"
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body2" color="text.secondary">
                    {filteredAppointments.length} citas encontradas
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Appointments Table */}
        <Zoom in={!loading}>
          <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#1976D2' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tipo</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Cliente</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Propiedad</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha y Hora</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Duración</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAppointments.map((appointment, index) => (
                    <TableRow
                      key={appointment.id}
                      sx={{
                        '&:nth-of-type(odd)': { backgroundColor: 'rgba(255, 255, 255, 0.5)' },
                        '&:hover': {
                          backgroundColor: 'rgba(255, 235, 59, 0.1)',
                          transform: 'scale(1.01)',
                          transition: 'all 0.2s ease',
                        },
                        animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                      }}
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {getAppointmentTypeIcon(appointment.appointment_type)}
                          <Typography variant="body2">
                            {appointmentTypes.find(at => at.value === appointment.appointment_type)?.label}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                            <PersonIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="body2" fontWeight="medium">
                            {getClientName(appointment.client_id)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {getPropertyTitle(appointment.property_id)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {formatDate(appointment.appointment_date)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            <TimeIcon sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                            {formatTime(appointment.appointment_time)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {appointment.duration} min
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(appointment.status)}
                          label={statusOptions.find(s => s.value === appointment.status)?.label}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Editar">
                            <IconButton
                              color="primary"
                              onClick={() => handleOpenDialog(appointment)}
                              sx={{
                                '&:hover': {
                                  transform: 'scale(1.1)',
                                  backgroundColor: 'rgba(33, 150, 243, 0.1)',
                                },
                                transition: 'all 0.2s ease',
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(appointment.id)}
                              sx={{
                                '&:hover': {
                                  transform: 'scale(1.1)',
                                  backgroundColor: 'rgba(244, 67, 54, 0.1)',
                                },
                                transition: 'all 0.2s ease',
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {filteredAppointments.length === 0 && (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" color="text.secondary">
                  No se encontraron citas
                </Typography>
              </Box>
            )}
          </Card>
        </Zoom>

        {/* Appointment Dialog */}
        <Dialog
          open={open}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
            },
          }}
        >
          <DialogTitle
            sx={{
              background: '#1976D2',
              color: 'white',
              textAlign: 'center',
              fontWeight: 'bold',
            }}
          >
            {editingAppointment ? '✏️ Editar Cita' : '➕ Nueva Cita'}
          </DialogTitle>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Cliente</InputLabel>
                  <Select
                    value={formData.client_id}
                    label="Cliente"
                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {clients.map((client) => (
                      <MenuItem key={client.id} value={client.id}>
                        {client.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Propiedad</InputLabel>
                  <Select
                    value={formData.property_id}
                    label="Propiedad"
                    onChange={(e) => setFormData({ ...formData, property_id: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    <MenuItem value="">
                      <em>Sin propiedad específica</em>
                    </MenuItem>
                    {properties.map((property) => (
                      <MenuItem key={property.id} value={property.id}>
                        {property.title} - {property.address}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Tipo de Cita</InputLabel>
                  <Select
                    value={formData.appointment_type}
                    label="Tipo de Cita"
                    onChange={(e) => setFormData({ ...formData, appointment_type: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {appointmentTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        <Box display="flex" alignItems="center" gap={1}>
                          {type.icon}
                          {type.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={formData.status}
                    label="Estado"
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {statusOptions.map((status) => (
                      <MenuItem key={status.value} value={status.value}>
                        <Box display="flex" alignItems="center" gap={1}>
                          {status.icon}
                          <Chip
                            label={status.label}
                            color={status.color}
                            size="small"
                            sx={{ minWidth: 80 }}
                          />
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Fecha"
                  type="date"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Hora"
                  type="time"
                  value={formData.appointment_time}
                  onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Duración</InputLabel>
                  <Select
                    value={formData.duration}
                    label="Duración"
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {durationOptions.map((duration) => (
                      <MenuItem key={duration.value} value={duration.value}>
                        {duration.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Ubicación"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Dirección de la cita o enlace para reunión virtual"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notas"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Notas adicionales sobre la cita..."
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button
              onClick={handleCloseDialog}
              startIcon={<CancelIcon />}
              sx={{
                color: '#666',
                '&:hover': {
                  backgroundColor: 'rgba(102, 102, 102, 0.1)',
                },
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              startIcon={<SaveIcon />}
              sx={{
                background: '#1976D2',
                color: 'white',
                boxShadow: '0 3px 5px 2px rgba(25, 118, 210, .3)',
                '&:hover': {
                  background: '#1565C0',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 10px 2px rgba(25, 118, 210, .3)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {editingAppointment ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </Dialog>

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

        {/* Floating Action Button */}
        <Zoom in={!loading}>
          <Fab
            color="primary"
            aria-label="add"
            onClick={() => handleOpenDialog()}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              background: '#1976D2',
              '&:hover': {
                background: '#1565C0',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(25, 118, 210, 0.4)',
            }}
          >
            <AddIcon />
          </Fab>
        </Zoom>
      </Box>
    </Fade>
  );
};

export default Appointments;