import {
  CircularProgress,
  Box,
  Typography,
  LinearProgress,
  Skeleton,
  Card,
  CardContent,
} from '@mui/material';

export const LoadingSpinner = ({ size = 40, message = "Cargando..." }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      py: 4,
    }}
  >
    <CircularProgress size={size} sx={{ color: 'primary.main' }} />
    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
      {message}
    </Typography>
  </Box>
);

export const LoadingCard = ({ height = 200 }) => (
  <Card sx={{ height, borderRadius: 3 }}>
    <CardContent sx={{ p: 3 }}>
      <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 2 }} />
      <Skeleton variant="text" height={24} width="60%" sx={{ mb: 1 }} />
      <Skeleton variant="text" height={20} width="80%" />
      <Box sx={{ mt: 2 }}>
        <Skeleton variant="rectangular" height={8} sx={{ borderRadius: 1 }} />
      </Box>
    </CardContent>
  </Card>
);

export const LoadingGrid = ({ count = 6 }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 3 }}>
    {Array.from({ length: count }, (_, index) => (
      <LoadingCard key={index} />
    ))}
  </Box>
);

export const ProgressBar = ({ value, label, color = 'primary' }) => (
  <Box sx={{ width: '100%', mb: 2 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {value}%
      </Typography>
    </Box>
    <LinearProgress
      variant="determinate"
      value={value}
      sx={{
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(0, 0, 0, 0.08)',
        '& .MuiLinearProgress-bar': {
          borderRadius: 4,
          backgroundColor: `${color}.main`,
        },
      }}
    />
  </Box>
);

export const PageLoader = ({ message = "Cargando página..." }) => (
  <Box
    sx={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(248, 250, 252, 0.8)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }}
  >
    <Box
      sx={{
        background: 'white',
        borderRadius: 4,
        p: 4,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        minWidth: 300,
      }}
    >
      <CircularProgress size={60} sx={{ color: 'primary.main', mb: 2 }} />
      <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
        {message}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        Por favor espera un momento...
      </Typography>
    </Box>
  </Box>
);