// src/pages/Settings.jsx
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Card, CardContent, Typography, TextField, Button, InputAdornment,
    MenuItem, Alert, Snackbar, Grid, Avatar, Divider, IconButton,
    Table, TableHead, TableRow, TableCell, TableBody, Chip, Tooltip
} from '@mui/material';
import { Email, Lock, Person, AdminPanelSettings, Refresh, Delete } from '@mui/icons-material';
import axios from 'axios';

// ========== API CONFIG (igual que Login.jsx) ==========
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const api = axios.create({
    baseURL: API_URL,
    timeout: 12000,
    withCredentials: false,
});

// ========== Utilidad simple para email ==========
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).toLowerCase());

export default function Settings() {
    const navigate = useNavigate();
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [loading, setLoading] = useState(false);

    // ========= sólo ADMIN =========
    const user = useMemo(() => {
        try { return JSON.parse(localStorage.getItem('user') || '{}'); }
        catch { return {}; }
    }, []);

    useEffect(() => {
        if (!user?.role) { navigate('/login'); return; }
        if (user.role !== 'admin') { navigate('/'); }
    }, [user, navigate]);

    // ========= formulario de creación =========
    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        role: 'usuario', // default
    });

    // ========= listado de usuarios =========
    const [users, setUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [listLoading, setListLoading] = useState(false);

    const showSnack = (message, severity = 'success') =>
        setSnackbar({ open: true, message, severity });
    const handleCloseSnack = () => setSnackbar((s) => ({ ...s, open: false }));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const normalizeErr = (err) => {
        if (axios.isCancel?.(err)) return 'Solicitud cancelada';
        if (err?.response) {
            const msg = err.response.data?.message || err.response.data?.errors?.[0]?.msg || `Error ${err.response.status}`;
            return msg;
        }
        if (err?.message?.includes('Network')) return 'No hay conexión con el servidor';
        return err?.message || 'Ocurrió un error';
    };

    // ======== crear usuario ========
    const handleCreate = async () => {
        const token = localStorage.getItem('token');
        if (!token) { showSnack('Sesión inválida. Inicia sesión nuevamente.', 'error'); navigate('/login'); return; }

        const username = form.username.trim();
        const email = form.email.trim().toLowerCase();
        const password = form.password;
        const role = form.role; // 'admin' | 'agent' | 'usuario'

        if (!username || username.length < 3) return showSnack('El nombre de usuario debe tener al menos 3 caracteres', 'error');
        if (!email || !isValidEmail(email)) return showSnack('Correo electrónico inválido', 'error');
        if (!password || password.length < 6) return showSnack('La contraseña debe tener al menos 6 caracteres', 'error');
        if (!['admin', 'agent', 'usuario'].includes(role)) return showSnack('Rol inválido. Debe ser admin, agent o usuario', 'error');

        try {
            setLoading(true);
            await api.post(
                '/api/auth/admin/users',
                { username, email, password, role },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            showSnack('Usuario creado correctamente', 'success');
            setForm({ username: '', email: '', password: '', role: 'usuario' });
            await fetchUsers(); // refresca la lista
        } catch (err) {
            const status = err?.response?.status;
            const msgServer = normalizeErr(err);
            if (status === 401) { showSnack('No autorizado. Inicia sesión nuevamente.', 'error'); navigate('/login'); }
            else if (status === 403) showSnack('Permisos insuficientes (se requiere rol admin).', 'error');
            else if (status === 409) showSnack(msgServer || 'Duplicado: email o username ya existen', 'error');
            else if (status === 400) showSnack(msgServer || 'Datos inválidos. Revisa el formulario.', 'error');
            else if (status === 404) showSnack('Ruta no encontrada. Verifica el prefijo /api/auth en el backend.', 'error');
            else showSnack(msgServer || 'Error del servidor al crear el usuario', 'error');
        } finally {
            setLoading(false);
        }
    };

    // ======== obtener usuarios (con filtro por rol opcional) ========
    const fetchUsers = async () => {
        const token = localStorage.getItem('token');
        if (!token) { showSnack('Sesión inválida. Inicia sesión nuevamente.', 'error'); navigate('/login'); return; }
        try {
            setListLoading(true);
            // Si roleFilter !== 'all', pasamos ?role=...
            const query = roleFilter !== 'all' ? `?role=${encodeURIComponent(roleFilter)}` : '';
            const { data } = await api.get(`/api/auth/admin/users${query}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setUsers(Array.isArray(data?.users) ? data.users : []);
        } catch (err) {
            showSnack(normalizeErr(err) || 'No se pudo cargar usuarios', 'error');
        } finally {
            setListLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [roleFilter]);

    // ======== filtrado por búsqueda local ========
    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter(u =>
            (u.username || '').toLowerCase().includes(q) ||
            (u.email || '').toLowerCase().includes(q) ||
            (u.role || '').toLowerCase().includes(q)
        );
    }, [users, search]);

    // (Opcional) eliminar usuario
    const handleDelete = async (id) => {
        const token = localStorage.getItem('token');
        if (!token) { showSnack('Sesión inválida. Inicia sesión nuevamente.', 'error'); navigate('/login'); return; }
        if (!confirm('¿Eliminar este usuario?')) return;
        try {
            await api.delete(`/api/auth/admin/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            showSnack('Usuario eliminado', 'success');
            await fetchUsers();
        } catch (err) {
            showSnack(normalizeErr(err) || 'No se pudo eliminar', 'error');
        }
    };

    return (
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
            {/* ======= Sección crear usuario ======= */}
            <Card elevation={6} sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                            <AdminPanelSettings />
                        </Avatar>
                        <Box>
                            <Typography variant="h4" fontWeight={800}>Ajustes</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Crear usuarios del sistema (solo administradores)
                            </Typography>
                        </Box>
                    </Box>
                    <Divider sx={{ my: 2 }} />

                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                        Crear nuevo usuario
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Nombre de usuario" name="username" value={form.username} onChange={handleChange}
                                InputProps={{ startAdornment: (<InputAdornment position="start"><Person /></InputAdornment>) }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Correo electrónico" name="email" value={form.email} onChange={handleChange} type="email"
                                InputProps={{ startAdornment: (<InputAdornment position="start"><Email /></InputAdornment>) }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth label="Contraseña" name="password" value={form.password} onChange={handleChange} type="password"
                                InputProps={{ startAdornment: (<InputAdornment position="start"><Lock /></InputAdornment>) }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField select fullWidth label="Rol" name="role" value={form.role} onChange={handleChange} helperText="Elige el rol del nuevo usuario">
                                <MenuItem value="usuario">Usuario</MenuItem>
                                <MenuItem value="agent">Agente</MenuItem>
                                <MenuItem value="admin">Administrador</MenuItem>
                            </TextField>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
                        <Button variant="contained" onClick={handleCreate} disabled={loading}>
                            {loading ? 'Creando...' : 'Crear usuario'}
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => setForm({ username: '', email: '', password: '', role: 'usuario' })}
                            disabled={loading}
                        >
                            Limpiar
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {/* ======= Sección listado y filtros ======= */}
            <Card elevation={6} sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mr: 'auto' }}>
                            Usuarios registrados
                        </Typography>

                        <TextField
                            select size="small" label="Rol" value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            sx={{ minWidth: 160 }}
                        >
                            <MenuItem value="all">Todos</MenuItem>
                            <MenuItem value="admin">Administrador</MenuItem>
                            <MenuItem value="agent">Agente</MenuItem>
                            <MenuItem value="usuario">Usuario</MenuItem>
                        </TextField>

                        <TextField
                            size="small" label="Buscar" value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="usuario, correo o rol…"
                        />

                        <Tooltip title="Refrescar">
                            <IconButton onClick={fetchUsers} disabled={listLoading}>
                                <Refresh />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Usuario</TableCell>
                                <TableCell>Correo</TableCell>
                                <TableCell>Rol</TableCell>
                                <TableCell>Creado</TableCell>
                                <TableCell align="right">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredUsers.map((u) => (
                                <TableRow key={u.id} hover>
                                    <TableCell>{u.id}</TableCell>
                                    <TableCell>{u.username}</TableCell>
                                    <TableCell>{u.email}</TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={u.role}
                                            color={
                                                u.role === 'admin' ? 'primary' :
                                                    u.role === 'agent' ? 'warning' : 'default'
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>{u.created_at ? new Date(u.created_at).toLocaleString() : '—'}</TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Eliminar">
                                            <span>
                                                <IconButton color="error" onClick={() => handleDelete(u.id)}>
                                                    <Delete />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredUsers.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <Typography variant="body2" color="text.secondary">Sin resultados</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnack}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnack} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
