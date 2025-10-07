import React, { useState, useEffect, useRef } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Chip,
  Grid,
  Card,
  CardContent,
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
  LocationOn as LocationIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  Apartment as ApartmentIcon,
  Map as MapIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../services/api';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const Properties = () => {
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [mapCenter, setMapCenter] = useState([-12.0464, -77.0428]); // Lima, Peru
  const [selectedLocation, setSelectedLocation] = useState(null);
  const mapRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    property_type: 'house',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    status: 'available',
    latitude: '',
    longitude: '',
    features: '',
    images: [],
  });

  const propertyTypes = [
    { value: 'house', label: 'Casa', icon: <HomeIcon /> },
    { value: 'apartment', label: 'Departamento', icon: <ApartmentIcon /> },
    { value: 'office', label: 'Oficina', icon: <BusinessIcon /> },
    { value: 'land', label: 'Terreno', icon: <LocationIcon /> },
  ];

  const statusOptions = [
    { value: 'available', label: 'Disponible', color: 'success' },
    { value: 'sold', label: 'Vendido', color: 'error' },
    { value: 'rented', label: 'Alquilado', color: 'warning' },
    { value: 'reserved', label: 'Reservado', color: 'info' },
  ];

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchTerm, filterType, filterStatus]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const response = await api.get('/properties');
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching properties:', error);
      showSnackbar('Error al cargar las propiedades', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterProperties = () => {
    let filtered = properties;

    if (searchTerm) {
      filtered = filtered.filter(property =>
        property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(property => property.property_type === filterType);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(property => property.status === filterStatus);
    }

    setFilteredProperties(filtered);
  };

  const handleOpenDialog = (property = null) => {
    if (property) {
      setEditingProperty(property);
      setFormData({
        title: property.title || '',
        description: property.description || '',
        address: property.address || '',
        city: property.city || '',
        state: property.state || '',
        zip_code: property.zip_code || '',
        property_type: property.property_type || 'house',
        price: property.price || '',
        bedrooms: property.bedrooms || '',
        bathrooms: property.bathrooms || '',
        area: property.area || '',
        status: property.status || 'available',
        latitude: property.latitude || '',
        longitude: property.longitude || '',
        features: property.features || '',
        images: property.images || [],
      });
      if (property.latitude && property.longitude) {
        setMapCenter([parseFloat(property.latitude), parseFloat(property.longitude)]);
      }
    } else {
      setEditingProperty(null);
      setFormData({
        title: '',
        description: '',
        address: '',
        city: '',
        state: '',
        zip_code: '',
        property_type: 'house',
        price: '',
        bedrooms: '',
        bathrooms: '',
        area: '',
        status: 'available',
        latitude: '',
        longitude: '',
        features: '',
        images: [],
      });
      setMapCenter([-12.0464, -77.0428]);
    }
    setSelectedLocation(null);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingProperty(null);
    setFormData({
      title: '',
      description: '',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      property_type: 'house',
      price: '',
      bedrooms: '',
      bathrooms: '',
      area: '',
      status: 'available',
      latitude: '',
      longitude: '',
      features: '',
      images: [],
    });
    setSelectedLocation(null);
  };

  const handleSubmit = async () => {
    console.log('Form data before validation:', formData);

    // Validación del lado del cliente
    if (!formData.title.trim()) {
      showSnackbar('El título es obligatorio', 'error');
      return;
    }
    if (!formData.address.trim()) {
      showSnackbar('La dirección es obligatoria', 'error');
      return;
    }
    if (!formData.city.trim()) {
      showSnackbar('La ciudad es obligatoria', 'error');
      return;
    }
    if (!formData.property_type) {
      showSnackbar('El tipo de propiedad es obligatorio', 'error');
      return;
    }
    const priceValue = parseFloat(formData.price);
    if (!formData.price || isNaN(priceValue) || priceValue <= 0) {
      showSnackbar('El precio debe ser un número mayor que 0', 'error');
      return;
    }

    console.log('Validation passed, preparing data...');

    try {
      const propertyData = {
        ...formData,
        price: priceValue,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseInt(formData.bathrooms) || 0,
        area: parseFloat(formData.area) || 0,
        latitude: parseFloat(formData.latitude) || null,
        longitude: parseFloat(formData.longitude) || null,
      };

      console.log('Sending property data:', propertyData);

      if (editingProperty) {
        await api.put(`/properties/${editingProperty.id}`, propertyData);
        showSnackbar('Propiedad actualizada exitosamente', 'success');
      } else {
        await api.post('/properties', propertyData);
        showSnackbar('Propiedad creada exitosamente', 'success');
      }

      fetchProperties();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving property:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      const errorMessage = error.response?.data?.errors?.[0]?.msg || error.response?.data?.message || 'Error al guardar la propiedad';
      console.error('Final error message:', errorMessage);
      showSnackbar(errorMessage, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta propiedad?')) {
      try {
        await api.delete(`/properties/${id}`);
        showSnackbar('Propiedad eliminada exitosamente', 'success');
        fetchProperties();
      } catch (error) {
        console.error('Error deleting property:', error);
        showSnackbar('Error al eliminar la propiedad', 'error');
      }
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setSelectedLocation([lat, lng]);
    setFormData(prev => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
  };

  const getPropertyTypeIcon = (type) => {
    const propertyType = propertyTypes.find(pt => pt.value === type);
    return propertyType ? propertyType.icon : <HomeIcon />;
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  const formatArea = (area) => {
    return `${area} m²`;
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
              Cargando propiedades...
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
                    🏠 Gestión de Propiedades
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Administra todas las propiedades del sistema
                  </Typography>
                </Box>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={fetchProperties}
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
                      boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 10px 2px rgba(33, 203, 243, .3)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    Nueva Propiedad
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
                  <TextField
                    fullWidth
                    label="Buscar propiedades"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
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
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Tipo de Propiedad</InputLabel>
                    <Select
                      value={filterType}
                      label="Tipo de Propiedad"
                      onChange={(e) => setFilterType(e.target.value)}
                      sx={{
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <MenuItem value="all">Todos los tipos</MenuItem>
                      {propertyTypes.map((type) => (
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
                    {filteredProperties.length} propiedades encontradas
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Properties Table */}
        <Zoom in={!loading}>
          <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#1976D2' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Tipo</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Título</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Dirección</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Precio</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Área</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProperties.map((property, index) => (
                    <TableRow
                      key={property.id}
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
                          {getPropertyTypeIcon(property.property_type)}
                          <Typography variant="body2">
                            {propertyTypes.find(pt => pt.value === property.property_type)?.label}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {property.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {property.address}, {property.city}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="primary">
                          {formatPrice(property.price)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatArea(property.area)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={statusOptions.find(s => s.value === property.status)?.label}
                          color={getStatusColor(property.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Editar">
                            <IconButton
                              color="primary"
                              onClick={() => handleOpenDialog(property)}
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
                              onClick={() => handleDelete(property.id)}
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
            {filteredProperties.length === 0 && (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" color="text.secondary">
                  No se encontraron propiedades
                </Typography>
              </Box>
            )}
          </Card>
        </Zoom>

        {/* Property Dialog */}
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
            {editingProperty ? '✏️ Editar Propiedad' : '➕ Nueva Propiedad'}
          </DialogTitle>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Título"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Tipo de Propiedad</InputLabel>
                  <Select
                    value={formData.property_type}
                    label="Tipo de Propiedad"
                    onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    {propertyTypes.map((type) => (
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
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Descripción"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  multiline
                  rows={3}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={8}>
                <TextField
                  fullWidth
                  label="Dirección"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Ciudad"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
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
                  label="Estado/Provincia"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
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
                  label="Código Postal"
                  value={formData.zip_code}
                  onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Precio"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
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
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Dormitorios"
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Baños"
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Área (m²)"
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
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
                  label="Características"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Ej: Jardín, Piscina, Garage, etc."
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
                  label="Latitud"
                  type="number"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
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
                  label="Longitud"
                  type="number"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MapIcon color="primary" />
                  Ubicación en el Mapa
                </Typography>
                <Box sx={{ height: 300, borderRadius: 2, overflow: 'hidden', border: '2px solid #e0e0e0' }}>
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    ref={mapRef}
                    onClick={handleMapClick}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    {selectedLocation && (
                      <Marker position={selectedLocation}>
                        <Popup>Ubicación seleccionada</Popup>
                      </Marker>
                    )}
                    {editingProperty && editingProperty.latitude && editingProperty.longitude && (
                      <Marker position={[editingProperty.latitude, editingProperty.longitude]}>
                        <Popup>{editingProperty.title}</Popup>
                      </Marker>
                    )}
                  </MapContainer>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Haz clic en el mapa para seleccionar la ubicación de la propiedad
                </Typography>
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
              {editingProperty ? 'Actualizar' : 'Crear'}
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

export default Properties;