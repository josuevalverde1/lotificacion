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
  Save as SaveIcon,
  Cancel as CancelIcon,
  Refresh as RefreshIcon,
  Map as MapIcon,
  SquareFoot as AreaIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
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

const Lots = () => {
  const [lots, setLots] = useState([]);
  const [filteredLots, setFilteredLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterProject, setFilterProject] = useState('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [mapCenter, setMapCenter] = useState([-12.0464, -77.0428]); // Lima, Peru
  const [selectedLocation, setSelectedLocation] = useState(null);
  const mapRef = useRef(null);

  const [formData, setFormData] = useState({
    lot_number: '',
    dimensions: '',
    area: '',
    price: '',
    status: 'available',
    project: '',
    address: '',
    latitude: '',
    longitude: '',
    features: '',
    utilities: '',
    restrictions: '',
    notes: '',
  });

  const statusOptions = [
    { value: 'available', label: 'Disponible', color: 'success', icon: <CheckCircleIcon /> },
    { value: 'reserved', label: 'Reservado', color: 'warning', icon: <WarningIcon /> },
    { value: 'sold', label: 'Vendido', color: 'error', icon: <ErrorIcon /> },
  ];

  const projectOptions = [
    'Urbanización Los Alamos',
    'Condominio San Miguel',
    'Parque Industrial Norte',
    'Residencial El Bosque',
    'Zona Industrial Sur',
  ];

  useEffect(() => {
    fetchLots();
  }, []);

  useEffect(() => {
    filterLots();
  }, [lots, searchTerm, filterStatus, filterProject]);

  const fetchLots = async () => {
    try {
      setLoading(true);
      const response = await api.get('/lots');
      setLots(response.data);
    } catch (error) {
      console.error('Error fetching lots:', error);
      showSnackbar('Error al cargar los lotes', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterLots = () => {
    let filtered = lots;

    if (searchTerm) {
      filtered = filtered.filter(lot =>
        lot.lot_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lot.project?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lot.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(lot => lot.status === filterStatus);
    }

    if (filterProject !== 'all') {
      filtered = filtered.filter(lot => lot.project === filterProject);
    }

    setFilteredLots(filtered);
  };

  const handleOpenDialog = (lot = null) => {
    if (lot) {
      setEditingLot(lot);
      setFormData({
        lot_number: lot.lot_number || '',
        dimensions: lot.dimensions || '',
        area: lot.area || '',
        price: lot.price || '',
        status: lot.status || 'available',
        project: lot.project || '',
        address: lot.address || '',
        latitude: lot.latitude || '',
        longitude: lot.longitude || '',
        features: lot.features || '',
        utilities: lot.utilities || '',
        restrictions: lot.restrictions || '',
        notes: lot.notes || '',
      });
      if (lot.latitude && lot.longitude) {
        setMapCenter([parseFloat(lot.latitude), parseFloat(lot.longitude)]);
      }
    } else {
      setEditingLot(null);
      setFormData({
        lot_number: '',
        dimensions: '',
        area: '',
        price: '',
        status: 'available',
        project: '',
        address: '',
        latitude: '',
        longitude: '',
        features: '',
        utilities: '',
        restrictions: '',
        notes: '',
      });
      setMapCenter([-12.0464, -77.0428]);
    }
    setSelectedLocation(null);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    setEditingLot(null);
    setFormData({
      lot_number: '',
      dimensions: '',
      area: '',
      price: '',
      status: 'available',
      project: '',
      address: '',
      latitude: '',
      longitude: '',
      features: '',
      utilities: '',
      restrictions: '',
      notes: '',
    });
    setSelectedLocation(null);
  };

  const handleSubmit = async () => {
    try {
      const lotData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        area: parseFloat(formData.area) || 0,
        latitude: parseFloat(formData.latitude) || null,
        longitude: parseFloat(formData.longitude) || null,
      };

      if (editingLot) {
        await api.put(`/lots/${editingLot.id}`, lotData);
        showSnackbar('Lote actualizado exitosamente', 'success');
      } else {
        await api.post('/lots', lotData);
        showSnackbar('Lote creado exitosamente', 'success');
      }

      fetchLots();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving lot:', error);
      showSnackbar('Error al guardar el lote', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este lote?')) {
      try {
        await api.delete(`/lots/${id}`);
        showSnackbar('Lote eliminado exitosamente', 'success');
      } catch (error) {
        console.error('Error deleting lot:', error);
        showSnackbar('Error al eliminar el lote', 'error');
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

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'default';
  };

  const getStatusIcon = (status) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.icon : <CheckCircleIcon />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(amount);
  };

  const formatArea = (area) => {
    return `${area} m²`;
  };

  const getAvailableProjects = () => {
    const projects = [...new Set(lots.map(lot => lot.project).filter(Boolean))];
    return projects;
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
              Cargando lotes...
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
                    🏗️ Gestión de Lotes
                  </Typography>
                  <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                    Administra todos los lotes y terrenos disponibles
                  </Typography>
                </Box>
                <Box display="flex" gap={2} flexWrap="wrap">
                  <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={fetchLots}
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
                    Nuevo Lote
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Slide>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={3}>
            <Zoom in={!loading} style={{ transitionDelay: '100ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#4CAF50', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {filteredLots.filter(l => l.status === 'available').length}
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
            <Zoom in={!loading} style={{ transitionDelay: '200ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#FF9800', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {filteredLots.filter(l => l.status === 'reserved').length}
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
            <Zoom in={!loading} style={{ transitionDelay: '300ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#F44336', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {filteredLots.filter(l => l.status === 'sold').length}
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
          <Grid item xs={12} md={3}>
            <Zoom in={!loading} style={{ transitionDelay: '400ms' }}>
              <Card elevation={4} sx={{ borderRadius: 3, background: '#1976D2', color: 'white' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {filteredLots.length}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Total Lotes
                      </Typography>
                    </Box>
                    <HomeIcon sx={{ fontSize: 48, opacity: 0.7 }} />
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
                    label="Buscar lotes"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    placeholder="Buscar por número, proyecto o dirección..."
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
                  <FormControl fullWidth>
                    <InputLabel>Proyecto</InputLabel>
                    <Select
                      value={filterProject}
                      label="Proyecto"
                      onChange={(e) => setFilterProject(e.target.value)}
                      sx={{
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <MenuItem value="all">Todos los proyectos</MenuItem>
                      {getAvailableProjects().map((project) => (
                        <MenuItem key={project} value={project}>
                          {project}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body2" color="text.secondary">
                    {filteredLots.length} lotes encontrados
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Slide>

        {/* Lots Table */}
        <Zoom in={!loading}>
          <Card elevation={6} sx={{ borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: '#1976D2' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Lote</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Proyecto</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Área</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Precio</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Ubicación</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredLots.map((lot, index) => (
                    <TableRow
                      key={lot.id}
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
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            Lote #{lot.lot_number}
                          </Typography>
                          {lot.dimensions && (
                            <Typography variant="caption" color="text.secondary">
                              {lot.dimensions}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {lot.project || 'Sin proyecto'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <AreaIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {formatArea(lot.area)}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" color="primary">
                          {formatCurrency(lot.price)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(lot.status)}
                          label={statusOptions.find(s => s.value === lot.status)?.label}
                          color={getStatusColor(lot.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {lot.address || 'Sin dirección'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Editar">
                            <IconButton
                              color="primary"
                              onClick={() => handleOpenDialog(lot)}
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
                          <Tooltip title="Ver en mapa">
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
                              <MapIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(lot.id)}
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
            {filteredLots.length === 0 && (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" color="text.secondary">
                  No se encontraron lotes
                </Typography>
              </Box>
            )}
          </Card>
        </Zoom>

        {/* Map Section */}
        <Zoom in={!loading} style={{ transitionDelay: '500ms' }}>
          <Card elevation={6} sx={{ mt: 4, borderRadius: 3, background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <MapIcon color="primary" />
                Ubicación de Lotes en el Mapa
              </Typography>
              <Box sx={{ height: 400, borderRadius: 2, overflow: 'hidden', border: '2px solid #e0e0e0' }}>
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
                  {filteredLots
                    .filter(lot => lot.latitude && lot.longitude)
                    .map((lot) => (
                      <Marker
                        key={lot.id}
                        position={[parseFloat(lot.latitude), parseFloat(lot.longitude)]}
                      >
                        <Popup>
                          <Box>
                            <Typography variant="subtitle2" fontWeight="bold">
                              Lote #{lot.lot_number}
                            </Typography>
                            <Typography variant="body2">
                              Proyecto: {lot.project || 'Sin proyecto'}
                            </Typography>
                            <Typography variant="body2">
                              Área: {formatArea(lot.area)}
                            </Typography>
                            <Typography variant="body2" color="primary">
                              Precio: {formatCurrency(lot.price)}
                            </Typography>
                            <Chip
                              label={statusOptions.find(s => s.value === lot.status)?.label}
                              color={getStatusColor(lot.status)}
                              size="small"
                              sx={{ mt: 1 }}
                            />
                          </Box>
                        </Popup>
                      </Marker>
                    ))}
                  {selectedLocation && (
                    <Marker position={selectedLocation}>
                      <Popup>Ubicación seleccionada</Popup>
                    </Marker>
                  )}
                </MapContainer>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Haz clic en el mapa para seleccionar la ubicación de un lote
              </Typography>
            </CardContent>
          </Card>
        </Zoom>

        {/* Lot Dialog */}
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
            {editingLot ? '✏️ Editar Lote' : '➕ Nuevo Lote'}
          </DialogTitle>
          <DialogContent sx={{ p: 4 }}>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Número de Lote"
                  value={formData.lot_number}
                  onChange={(e) => setFormData({ ...formData, lot_number: e.target.value })}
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
                  label="Dimensiones"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="Ej: 20x30 m"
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
                  label="Área (m²)"
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AreaIcon color="action" />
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
                  fullWidth
                  label="Precio"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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
                <FormControl fullWidth>
                  <InputLabel>Proyecto</InputLabel>
                  <Select
                    value={formData.project}
                    label="Proyecto"
                    onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                    sx={{
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    <MenuItem value="">
                      <em>Sin proyecto</em>
                    </MenuItem>
                    {projectOptions.map((project) => (
                      <MenuItem key={project} value={project}>
                        {project}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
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
                <TextField
                  fullWidth
                  label="Características"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Ej: Plano, esquina, vista panorámica, etc."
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
                  label="Servicios Disponibles"
                  value={formData.utilities}
                  onChange={(e) => setFormData({ ...formData, utilities: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Ej: Agua, luz, gas, internet, etc."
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
                  label="Restricciones"
                  value={formData.restrictions}
                  onChange={(e) => setFormData({ ...formData, restrictions: e.target.value })}
                  multiline
                  rows={2}
                  placeholder="Ej: Solo residencial, altura máxima, etc."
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
                  placeholder="Información adicional sobre el lote..."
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
              {editingLot ? 'Actualizar' : 'Crear'}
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

export default Lots;