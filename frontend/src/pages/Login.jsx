// src/pages/Login.jsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  IconButton,
  Avatar,
  Link as MuiLink,
  Tabs,
  Tab,
  Divider,
  LinearProgress,
  Chip,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  CssBaseline,
  GlobalStyles,
  Tooltip,
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Business,
  Person,
  InfoOutlined,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// =======================
//  CONFIGURACIÓN DE API
// =======================
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  withCredentials: false,
});

// =======================
//  UTILIDADES
// =======================
const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).toLowerCase());

const passwordScore = (pwd) => {
  let score = 0;
  if (!pwd) return { score, label: 'Muy débil' };
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ['Muy débil', 'Débil', 'Aceptable', 'Fuerte', 'Excelente'];
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] };
};

const gradientText = {
  background:
    'linear-gradient(90deg, #ffffff 0%, #E3F2FD 15%, #BBDEFB 35%, #90CAF9 55%, #64B5F6 75%, #42A5F5 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const Login = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    confirmPassword: '',
    remember: true,
  });

  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const navigate = useNavigate();
  const abortRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('rememberEmail');
    if (saved) setFormData((p) => ({ ...p, email: saved, remember: true }));
  }, []);

  const pwdStrength = useMemo(
    () => passwordScore(formData.password),
    [formData.password]
  );

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const normalizeErr = (err) => {
    if (axios.isCancel(err)) return 'Solicitud cancelada';
    if (err?.response) {
      const msg =
        err.response.data?.message ||
        err.response.data?.errors?.[0]?.msg ||
        `Error ${err.response.status}`;
      return msg;
    }
    if (err?.message?.includes('Network')) return 'No hay conexión con el servidor';
    return err?.message || 'Ocurrió un error';
  };

  const doLogin = async () => {
    const { email, password } = formData;

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const { data } = await api.post(
      '/api/auth/login',
      { email, password },
      { signal: abortRef.current.signal }
    );

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    if (formData.remember) localStorage.setItem('rememberEmail', email);
    else localStorage.removeItem('rememberEmail');

    navigate('/');
  };

  const doRegister = async () => {
    const { email, password, username, confirmPassword } = formData;

    if (password !== confirmPassword) {
      throw new Error('Las contraseñas no coinciden');
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    // 👇 Ya NO enviamos role: el backend lo fuerza a 'usuario'
    const { data } = await api.post(
      '/api/auth/register',
      { email, password, username },
      { signal: abortRef.current.signal }
    );

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setOkMsg('Registro exitoso. ¡Bienvenido!');
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    setOkMsg('');

    try {
      if (mode === 'login') await doLogin();
      else await doRegister();
    } catch (err) {
      setError(normalizeErr(err));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyUp = (e) => {
    setCapsLock(e.getModifierState && e.getModifierState('CapsLock'));
  };

  const isLoginDisabled = useMemo(() => {
    if (loading) return true;
    const { email, password } = formData;
    return !email || !password || !isValidEmail(email);
  }, [formData, loading]);

  const isRegisterDisabled = useMemo(() => {
    if (loading) return true;
    const { email, password, username, confirmPassword } = formData;
    const baseOk =
      isValidEmail(email) &&
      username.trim().length >= 3 &&
      password.length >= 6 &&
      confirmPassword.length >= 6;
    return !(baseOk && password === confirmPassword);
  }, [formData, loading]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        p: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(1200px 600px at 10% 10%, rgba(144,202,249,0.35), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(41,121,255,0.25), transparent 65%), radial-gradient(900px 700px at 50% 100%, rgba(2,136,209,0.25), transparent 60%), linear-gradient(180deg, #0D47A1 0%, #1565C0 60%, #1976D2 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&:before': {
          content: '""',
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          top: -300,
          left: -300,
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15), transparent 60%)',
          filter: 'blur(30px)',
          animation: 'float 12s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '&:after': {
          content: '""',
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          bottom: -200,
          right: -200,
          background:
            'radial-gradient(circle at 70% 70%, rgba(255,255,255,0.12), transparent 60%)',
          filter: 'blur(30px)',
          animation: 'float 14s ease-in-out infinite reverse',
          pointerEvents: 'none',
        },
        '@keyframes float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      }}
    >
      <CssBaseline />

      <GlobalStyles
        styles={{
          'html, body, #root': { height: '100%' },
          '#root': { maxWidth: 'none', padding: 0, margin: 0, textAlign: 'initial' },
          body: {
            background:
              'radial-gradient(1200px 600px at 10% 10%, rgba(144,202,249,0.35), transparent 60%), radial-gradient(900px 500px at 90% 20%, rgba(41,121,255,0.25), transparent 65%), radial-gradient(900px 700px at 50% 100%, rgba(2,136,209,0.25), transparent 60%), linear-gradient(180deg, #0D47A1 0%, #1565C0 60%, #1976D2 100%)',
            backgroundAttachment: 'fixed',
          },
        }}
      />

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 2, px: { xs: 2, sm: 3 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 5,
            backdropFilter: 'blur(14px)',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.86) 100%)',
            border: '1px solid rgba(255,255,255,0.45)',
            boxShadow:
              '0 24px 80px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.2)',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Avatar
              sx={{
                width: 84,
                height: 84,
                mx: 'auto',
                mb: 2,
                background: 'linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)',
                boxShadow: '0 8px 30px rgba(25,118,210,0.4)',
              }}
            >
              <Business sx={{ fontSize: 42, color: 'white' }} />
            </Avatar>
            <Typography component="h1" variant="h3" sx={{ fontWeight: 800, letterSpacing: 0.3, ...gradientText }}>
              Lotificación Pro
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Accede a tu panel para gestionar proyectos y clientes
            </Typography>
          </Box>

          <Tabs
            value={mode}
            onChange={(_, v) => { setMode(v); setError(''); setOkMsg(''); }}
            textColor="primary"
            indicatorColor="primary"
            centered
            sx={{
              mb: 3,
              '& .MuiTabs-flexContainer': { gap: 1 },
              '& .MuiTab-root': { borderRadius: 2, minHeight: 44, textTransform: 'none', fontWeight: 700 },
            }}
            aria-label="Selector de modo de autenticación"
          >
            <Tab label="Iniciar sesión" value="login" />
            <Tab label="Crear cuenta" value="register" />
          </Tabs>

          {!!error && (
            <Alert role="alert" severity="error" sx={{ mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}
          {!!okMsg && (
            <Alert role="status" severity="success" sx={{ mb: 2, borderRadius: 2 }}>
              {okMsg}
            </Alert>
          )}

          <Box id="login-form" component="form" onSubmit={handleSubmit} noValidate autoComplete="on">
            {mode === 'register' && (
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Nombre de usuario"
                name="username"
                autoComplete="username"
                value={formData.username}
                onChange={handleChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: 'action.active' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            )}

            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Correo Electrónico"
              name="email"
              autoComplete="email"
              autoFocus
              value={formData.email}
              onChange={handleChange}
              error={formData.email.length > 0 && !isValidEmail(formData.email)}
              helperText={
                formData.email.length > 0 && !isValidEmail(formData.email)
                  ? 'Correo inválido'
                  : ' '
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: 'action.active' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={formData.password}
              onChange={handleChange}
              onKeyUp={handleKeyUp}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'action.active' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title={capsLock ? 'CapsLock activado' : ''} open={capsLock} arrow>
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
              helperText={mode === 'login' ? ' ' : ''}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />

            {mode === 'register' && formData.password.length > 0 && (
              <Box sx={{ mt: 0.5, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Fuerza: {pwdStrength.label}
                  </Typography>
                  <Chip size="small" label={`${formData.password.length} caracteres`} variant="outlined" />
                  <Tooltip title="Usa 10+ caracteres, mayúsculas, números y un símbolo para mayor seguridad">
                    <InfoOutlined fontSize="small" sx={{ opacity: 0.6 }} />
                  </Tooltip>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(pwdStrength.score / 4) * 100}
                  sx={{
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: 'rgba(0,0,0,0.08)',
                    '& .MuiLinearProgress-bar': { borderRadius: 999 },
                  }}
                />
              </Box>
            )}

            {/* Confirmación (solo registro) */}
            {mode === 'register' && (
              <TextField
                margin="normal"
                required
                fullWidth
                name="confirmPassword"
                label="Confirmar contraseña"
                type={showPassword2 ? 'text' : 'password'}
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onKeyUp={handleKeyUp}
                error={
                  formData.confirmPassword.length > 0 &&
                  formData.confirmPassword !== formData.password
                }
                helperText={
                  formData.confirmPassword.length > 0 &&
                    formData.confirmPassword !== formData.password
                    ? 'Las contraseñas no coinciden'
                    : ' '
                }
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: 'action.active' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword2(!showPassword2)}
                        edge="end"
                        aria-label={showPassword2 ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showPassword2 ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            )}

            {/* Recordarme (solo login) */}
            {mode === 'login' && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="remember"
                      checked={formData.remember}
                      onChange={handleChange}
                      size="small"
                    />
                  }
                  label={<Typography variant="body2">Recordarme</Typography>}
                />
                <MuiLink component="button" type="button" sx={{ fontSize: 12, opacity: 0.8 }}>
                  ¿Olvidaste tu contraseña?
                </MuiLink>
              </Box>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={mode === 'login' ? isLoginDisabled : isRegisterDisabled}
              sx={{
                mt: 2,
                py: 1.4,
                fontSize: '1.05rem',
                fontWeight: 700,
                borderRadius: 3,
                letterSpacing: 0.3,
                background: 'linear-gradient(135deg, #1976D2 0%, #42A5F5 100%)',
                boxShadow:
                  '0 10px 30px rgba(25,118,210,0.45), 0 2px 8px rgba(25,118,210,0.25) inset',
                transform: 'translateY(0)',
                transition: 'all .25s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow:
                    '0 16px 40px rgba(25,118,210,0.55), 0 2px 10px rgba(25,118,210,0.28) inset',
                },
              }}
              startIcon={loading ? <CircularProgress size={18} thickness={5} sx={{ color: 'white' }} /> : null}
              aria-live="polite"
            >
              {loading
                ? mode === 'login'
                  ? 'Iniciando sesión...'
                  : 'Creando cuenta...'
                : mode === 'login'
                  ? 'Iniciar sesión'
                  : 'Registrarme'}
            </Button>

            <Divider sx={{ my: 3 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                o
              </Typography>
            </Divider>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
              <Button variant="outlined" fullWidth disabled sx={{ borderRadius: 2, py: 1.1 }}>
                Continuar con Google
              </Button>
              <Button variant="outlined" fullWidth disabled sx={{ borderRadius: 2, py: 1.1 }}>
                Continuar con Microsoft
              </Button>
            </Box>

            <Box sx={{ mt: 2.5, textAlign: 'center' }}>
              {mode === 'login' ? (
                <Typography variant="body2">
                  ¿No tienes cuenta?{' '}
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={() => { setMode('register'); setError(''); setOkMsg(''); }}
                  >
                    Regístrate
                  </MuiLink>
                </Typography>
              ) : (
                <Typography variant="body2">
                  ¿Ya tienes cuenta?{' '}
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={() => { setMode('login'); setError(''); setOkMsg(''); }}
                  >
                    Inicia sesión
                  </MuiLink>
                </Typography>
              )}
            </Box>
          </Box>
        </Paper>

        <Box sx={{ textAlign: 'center', mt: 2, color: 'rgba(255,255,255,0.85)' }}>
          <Typography variant="caption">
            © {new Date().getFullYear()} Lotificación Pro — Calidad y precisión
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
