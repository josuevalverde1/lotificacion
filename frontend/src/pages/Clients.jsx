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
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Person as PersonIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  Business as BusinessIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import api from '../services/api';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    document_type: 'dni',
    document_number: '',
    preferences: '',
    budget_min: '',
    budget_max: '',
    property_type: 'house',
    status: 'active',
    notes: '',
  });

  const documentTypes = [
    { value: 'dni', label: 'DNI' },
    { value: 'ruc', label: 'RUC' },
    { value: 'passport', label: 'Pasaporte' },
  ];

  const propertyTypes = [
    { value: 'house', label: 'Casa' },
    { value: 'apartment', label: 'Departamento' },
    { value: 'office', label: 'Oficina' },
    { value: 'land', label: 'Terreno' },
  ];

  const statusOptions = [
    { value: 'active', label: 'Activo', color: 'success' },
    { value: 'inactive', label: 'Inactivo', color: 'default' },
    { value: 'prospect', label: 'Prospecto', color: 'info' },
    { value: 'closed', label: 'Cerrado', color: 'warning' },
  ];

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    filterClients();
  }, [clients, searchTerm]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
      showSnackbar('Error al cargar los clientes', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterClients = () => {
    if (!searchTerm) {
      setFilteredClients(clients);
      return;
    }

    const filtered = clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.document_number?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  };

  const handleOpenDialog = (client = null) => {
    if (client) {
      setEditingClient(client);
      setFormData({
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
        document_type: client.document_type || 'dni',
        document_number: client.document_number || '',
        preferences: client.preferences || '',
        budget_min: client.budget_min || '',
        budget_max: client.budget_max || '',
        property_type: client.property_type || 'house',
        status: client.status || 'active',
        notes: client.notes || '',
      });
    } else {
      setEditingClient(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        document_type: 'dni',
        document_number: '',
        preferences: '',
        budget_min: '',
        budget_max: '',
        property_type: 'house',
        status: 'active',
        notes: '',
      });
    }
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingClient(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      document_type: 'dni',
      document_number: '',
      preferences: '',
      budget_min: '',
      budget_max: '',
      property_type: 'house',
      status: 'active',
      notes: '',
    });
  };

  const handleSubmit = async () => {
    try {
      const clientData = {
        ...formData,
        budget_min: parseFloat(formData.budget_min) || null,
        budget_max: parseFloat(formData.budget_max) || null,
      };

      if (editingClient) {
        await api.put(`/clients/${editingClient.id}`, clientData);
        showSnackbar('Cliente actualizado exitosamente', 'success');
      } else {
        await api.post('/clients', clientData);
        showSnackbar('Cliente creado exitosamente', 'success');
      }

      fetchClients();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving client:', error);
      showSnackbar('Error al guardar el cliente', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este cliente?')) {
      try {
        await api.delete(`/clients/${id}`);
        showSnackbar('Cliente eliminado exitosamente', 'success');
        fetchClients();
      } catch (error) {
        console.error('Error deleting client:', error);
        showSnackbar('Error al eliminar el cliente', 'error');
      }
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'No especificado';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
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
              Cargando clientes...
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
                    👥 Gestión de Clientes
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Administra todos los clientes del sistema
                  </Typography>
                </Box>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={fetchClients}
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
                    Nuevo Cliente
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Slide>

        {/* Search */}
        <Slide direction="up" in={!loading} mountOnEnter unmountOnExit>
          <Card elevation={4} sx={{ mb: 3, borderRadius: 3, background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
            <CardContent sx={{ p: 3 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    label="Buscar clientes"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    placeholder="Buscar por nombre, email, teléfono o documento..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" color="text.secondary">
                    {filteredClients.length} clientes encontrados
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Clients Table */}
        <Zoom in={!loading}>
          <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#1976D2' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Cliente</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Contacto</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Documento</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Presupuesto</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredClients.map((client, index) => (
                    <TableRow
                      key={client.id}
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
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar
                            sx={{
                              bgcolor: 'primary.main',
                              background: '#1976D2',
                            }}
                          >
                            {getInitials(client.name)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {client.name}
                            </Typography>
                            {client.property_type && (
                              <Typography variant="caption" color="text.secondary">
                                Busca: {propertyTypes.find(pt => pt.value === client.property_type)?.label}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          {client.email && (
                            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                              <EmailIcon fontSize="small" color="action" />
                              <Typography variant="body2">{client.email}</Typography>
                            </Box>
                          )}
                          {client.phone && (
                            <Box display="flex" alignItems="center" gap={1}>
                              <PhoneIcon fontSize="small" color="action" />
                              <Typography variant="body2">{client.phone}</Typography>
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {client.document_type?.toUpperCase()}: {client.document_number}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          {client.budget_min && client.budget_max ? (
                            <Typography variant="body2" fontWeight="medium">
                              {formatCurrency(client.budget_min)} - {formatCurrency(client.budget_max)}
                            </Typography>
                          ) : client.budget_min ? (
                            <Typography variant="body2" fontWeight="medium">
                              Desde {formatCurrency(client.budget_min)}
                            </Typography>
                          ) : client.budget_max ? (
                            <Typography variant="body2" fontWeight="medium">
                              Hasta {formatCurrency(client.budget_max)}
                            </Typography>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              No especificado
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={statusOptions.find(s => s.value === client.status)?.label}
                          color={getStatusColor(client.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Editar">
                            <IconButton
                              color="primary"
                              onClick={() => handleOpenDialog(client)}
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
                              onClick={() => handleDelete(client.id)}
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
            {filteredClients.length === 0 && (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" color="text.secondary">
                  No se encontraron clientes
                </Typography>
              </Box>
            )}
          </Card>
        </Zoom>

        {/* Client Dialog */}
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
            {editingClient ? '✏️ Editar Cliente' : '➕ Nuevo Cliente'}
          </DialogTitle>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Nombre Completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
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
              <Grid item xs={12} md={4}>
                <TextField
                  select
                  fullWidth
                  label="Tipo de Documento"
                  value={formData.document_type}
                  onChange={(e) => setFormData({ ...formData, document_type: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                >
                  {documentTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Número de Documento"
                  value={formData.document_number}
                  onChange={(e) => setFormData({ ...formData, document_number: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Estado"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                >
                  {statusOptions.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      <Chip
                        label={status.label}
                        color={status.color}
                        size="small"
                        sx={{ minWidth: 80 }}
                      />
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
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
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Teléfono"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon color="action" />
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
                  label="Dirección"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                  select
                  fullWidth
                  label="Tipo de Propiedad de Interés"
                  value={formData.property_type}
                  onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                >
                  {propertyTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Presupuesto Mínimo"
                  type="number"
                  value={formData.budget_min}
                  onChange={(e) => setFormData({ ...formData, budget_min: e.target.value })}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">S/</InputAdornment>,
                  }}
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
                  label="Presupuesto Máximo"
                  type="number"
                  value={formData.budget_max}
                  onChange={(e) => setFormData({ ...formData, budget_max: e.target.value })}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">S/</InputAdornment>,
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
                  label="Preferencias"
                  value={formData.preferences}
                  onChange={(e) => setFormData({ ...formData, preferences: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Ej: Prefiere propiedades con jardín, cerca al centro, etc."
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
                  label="Notas Adicionales"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Información adicional sobre el cliente..."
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
              {editingClient ? 'Actualizar' : 'Crear'}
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

export default Clients;