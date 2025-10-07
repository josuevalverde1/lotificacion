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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Description as DescriptionIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import api from '../services/api';

const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [filteredContracts, setFilteredContracts] = useState([]);
  const [clients, setClients] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    client_id: '',
    property_id: '',
    contract_type: 'sale',
    status: 'draft',
    start_date: '',
    end_date: '',
    total_amount: '',
    down_payment: '',
    monthly_payment: '',
    interest_rate: '',
    terms: '',
    notes: '',
    documents: [],
  });

  const contractTypes = [
    { value: 'sale', label: 'Venta', icon: <HomeIcon /> },
    { value: 'rental', label: 'Alquiler', icon: <DescriptionIcon /> },
    { value: 'lease', label: 'Arrendamiento', icon: <CalendarIcon /> },
  ];

  const statusOptions = [
    { value: 'draft', label: 'Borrador', color: 'default' },
    { value: 'pending', label: 'Pendiente', color: 'warning' },
    { value: 'active', label: 'Activo', color: 'success' },
    { value: 'completed', label: 'Completado', color: 'info' },
    { value: 'cancelled', label: 'Cancelado', color: 'error' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterContracts();
  }, [contracts, searchTerm, filterStatus]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [contractsRes, clientsRes, propertiesRes] = await Promise.all([
        api.get('/contracts'),
        api.get('/clients'),
        api.get('/properties'),
      ]);
      setContracts(contractsRes.data);
      setClients(clientsRes.data);
      setProperties(propertiesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showSnackbar('Error al cargar los datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterContracts = () => {
    let filtered = contracts;

    if (searchTerm) {
      filtered = filtered.filter(contract => {
        const client = clients.find(c => c.id === contract.client_id);
        const property = properties.find(p => p.id === contract.property_id);
        return (
          client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contract.contract_type.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(contract => contract.status === filterStatus);
    }

    setFilteredContracts(filtered);
  };

  const handleOpenDialog = (contract = null) => {
    if (contract) {
      setEditingContract(contract);
      setFormData({
        client_id: contract.client_id || '',
        property_id: contract.property_id || '',
        contract_type: contract.contract_type || 'sale',
        status: contract.status || 'draft',
        start_date: contract.start_date ? contract.start_date.split('T')[0] : '',
        end_date: contract.end_date ? contract.end_date.split('T')[0] : '',
        total_amount: contract.total_amount || '',
        down_payment: contract.down_payment || '',
        monthly_payment: contract.monthly_payment || '',
        interest_rate: contract.interest_rate || '',
        terms: contract.terms || '',
        notes: contract.notes || '',
        documents: contract.documents || [],
      });
    } else {
      setEditingContract(null);
      setFormData({
        client_id: '',
        property_id: '',
        contract_type: 'sale',
        status: 'draft',
        start_date: '',
        end_date: '',
        total_amount: '',
        down_payment: '',
        monthly_payment: '',
        interest_rate: '',
        terms: '',
        notes: '',
        documents: [],
      });
    }
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingContract(null);
    setFormData({
      client_id: '',
      property_id: '',
      contract_type: 'sale',
      status: 'draft',
      start_date: '',
      end_date: '',
      total_amount: '',
      down_payment: '',
      monthly_payment: '',
      interest_rate: '',
      terms: '',
      notes: '',
      documents: [],
    });
  };

  const handleSubmit = async () => {
    console.log('Form data before validation:', formData);

    // Validación del lado del cliente
    if (!formData.client_id) {
      showSnackbar('El cliente es obligatorio', 'error');
      return;
    }
    if (!formData.property_id) {
      showSnackbar('La propiedad es obligatoria', 'error');
      return;
    }
    if (!formData.contract_type) {
      showSnackbar('El tipo de contrato es obligatorio', 'error');
      return;
    }
    if (!formData.start_date) {
      showSnackbar('La fecha de inicio es obligatoria', 'error');
      return;
    }
    if (!formData.status) {
      showSnackbar('El estado es obligatorio', 'error');
      return;
    }

    // Validación de montos numéricos
    const totalAmount = parseFloat(formData.total_amount);
    if (formData.total_amount && (isNaN(totalAmount) || totalAmount < 0)) {
      showSnackbar('El monto total debe ser un número positivo', 'error');
      return;
    }

    const downPayment = parseFloat(formData.down_payment);
    if (formData.down_payment && (isNaN(downPayment) || downPayment < 0)) {
      showSnackbar('La cuota inicial debe ser un número positivo', 'error');
      return;
    }

    const monthlyPayment = parseFloat(formData.monthly_payment);
    if (formData.monthly_payment && (isNaN(monthlyPayment) || monthlyPayment < 0)) {
      showSnackbar('La cuota mensual debe ser un número positivo', 'error');
      return;
    }

    const interestRate = parseFloat(formData.interest_rate);
    if (formData.interest_rate && (isNaN(interestRate) || interestRate < 0 || interestRate > 100)) {
      showSnackbar('La tasa de interés debe estar entre 0 y 100', 'error');
      return;
    }

    console.log('Validation passed, preparing data...');

    try {
      const contractData = {
        ...formData,
        total_amount: totalAmount || null,
        down_payment: downPayment || null,
        monthly_payment: monthlyPayment || null,
        interest_rate: interestRate || null,
        documents: Array.isArray(formData.documents) ? formData.documents : [],
      };

      console.log('Sending contract data:', contractData);

      if (editingContract) {
        await api.put(`/contracts/${editingContract.id}`, contractData);
        showSnackbar('Contrato actualizado exitosamente', 'success');
      } else {
        await api.post('/contracts', contractData);
        showSnackbar('Contrato creado exitosamente', 'success');
      }

      fetchData();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving contract:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      const errorMessage = error.response?.data?.errors?.[0]?.msg || error.response?.data?.message || 'Error al guardar el contrato';
      console.error('Final error message:', errorMessage);
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este contrato?')) {
      try {
        await api.delete(`/contracts/${id}`);
        showSnackbar('Contrato eliminado exitosamente', 'success');
        fetchData();
      } catch (error) {
        console.error('Error deleting contract:', error);
        showSnackbar('Error al eliminar el contrato', 'error');
      }
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getContractTypeIcon = (type) => {
    const contractType = contractTypes.find(ct => ct.value === type);
    return contractType ? contractType.icon : <DescriptionIcon />;
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No especificada';
    return new Date(dateString).toLocaleDateString('es-PE');
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : 'Cliente no encontrado';
  };

  const getPropertyTitle = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property ? property.title : 'Propiedad no encontrada';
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
              Cargando contratos...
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
                    📄 Gestión de Contratos
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Administra todos los contratos y documentos legales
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
                    Nuevo Contrato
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
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Buscar contratos"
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
                <Grid item xs={12} md={4}>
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
                          <Chip
                            label={status.label}
                            color={status.color}
                            size="small"
                            sx={{ minWidth: 80 }}
                          />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body2" color="text.secondary">
                    {filteredContracts.length} contratos encontrados
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Contracts Table */}
        <Zoom in={!loading}>
          <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#1976D2' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tipo</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Cliente</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Propiedad</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Monto Total</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fecha Inicio</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredContracts.map((contract, index) => (
                    <TableRow
                      key={contract.id}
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
                          {getContractTypeIcon(contract.contract_type)}
                          <Typography variant="body2">
                            {contractTypes.find(ct => ct.value === contract.contract_type)?.label}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                            <PersonIcon sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Typography variant="body2" fontWeight="medium">
                            {getClientName(contract.client_id)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {getPropertyTitle(contract.property_id)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="primary">
                          {formatCurrency(contract.total_amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(contract.start_date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={statusOptions.find(s => s.value === contract.status)?.label}
                          color={getStatusColor(contract.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Editar">
                            <IconButton
                              color="primary"
                              onClick={() => handleOpenDialog(contract)}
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
                          <Tooltip title="Documentos">
                            <IconButton
                              color="info"
                              sx={{
                                '&:hover': {
                                  transform: 'scale(1.1)',
                                  backgroundColor: 'rgba(33, 150, 243, 0.1)',
                                },
                                transition: 'all 0.2s ease',
                              }}
                            >
                              <AttachFileIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(contract.id)}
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
            {filteredContracts.length === 0 && (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" color="text.secondary">
                  No se encontraron contratos
                </Typography>
              </Box>
            )}
          </Card>
        </Zoom>

        {/* Contract Dialog */}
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
            {editingContract ? '✏️ Editar Contrato' : '➕ Nuevo Contrato'}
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
                <FormControl fullWidth required>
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
                  <InputLabel>Tipo de Contrato</InputLabel>
                  <Select
                    value={formData.contract_type}
                    label="Tipo de Contrato"
                    onChange={(e) => setFormData({ ...formData, contract_type: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {contractTypes.map((type) => (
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
                        <Chip
                          label={status.label}
                          color={status.color}
                          size="small"
                          sx={{ minWidth: 80 }}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Fecha de Inicio"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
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
                  label="Fecha de Fin"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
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
                  label="Monto Total"
                  type="number"
                  value={formData.total_amount}
                  onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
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
                  label="Cuota Inicial"
                  type="number"
                  value={formData.down_payment}
                  onChange={(e) => setFormData({ ...formData, down_payment: e.target.value })}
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
                  label="Cuota Mensual"
                  type="number"
                  value={formData.monthly_payment}
                  onChange={(e) => setFormData({ ...formData, monthly_payment: e.target.value })}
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
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Tasa de Interés (%)"
                  type="number"
                  value={formData.interest_rate}
                  onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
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
                  label="Documentos Adjuntos"
                  value={formData.documents.join(', ')}
                  onChange={(e) => setFormData({ ...formData, documents: e.target.value.split(',').map(d => d.trim()) })}
                  placeholder="contrato.pdf, recibo.pdf, etc."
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
                  label="Términos y Condiciones"
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Describa los términos y condiciones del contrato..."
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
                  placeholder="Notas adicionales sobre el contrato..."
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
              {editingContract ? 'Actualizar' : 'Crear'}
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

export default Contracts;