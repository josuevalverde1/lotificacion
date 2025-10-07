import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import { TrendingUp, TrendingDown, MoreVert } from '@mui/icons-material';

export const StatCard = ({
  title,
  value,
  icon,
  gradient,
  path,
  description,
  trend,
  trendValue,
  onClick,
  loading = false,
  compact = false,
}) => {
  const handleClick = () => {
    if (path && onClick) {
      onClick(path);
    }
  };

  if (compact) {
    return (
      <Card
        sx={{
          cursor: onClick ? 'pointer' : 'default',
          transition: 'all 0.3s ease-in-out',
          borderRadius: 2,
          '&:hover': onClick ? {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)',
          } : {},
        }}
        onClick={handleClick}
      >
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'primary.main',
                  color: 'white',
                }}
              >
                {icon}
              </Avatar>
              <Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                  {title}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
                  {loading ? '...' : value}
                </Typography>
              </Box>
            </Box>
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {trend === 'up' ? (
                  <TrendingUp sx={{ color: 'success.main', fontSize: 16 }} />
                ) : (
                  <TrendingDown sx={{ color: 'error.main', fontSize: 16 }} />
                )}
                <Typography
                  variant="body2"
                  sx={{
                    color: trend === 'up' ? 'success.main' : 'error.main',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {trendValue}%
                </Typography>
              </Box>
            )}
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: '100%',
        background: gradient,
        color: 'white',
        cursor: onClick ? 'pointer' : 'default',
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
        '&:hover': onClick ? {
          transform: 'translateY(-8px)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          '&::before': {
            opacity: 1,
          },
        } : {},
      }}
      onClick={handleClick}
    >
      <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Avatar
            sx={{
              width: 56,
              height: 56,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {icon}
          </Avatar>
          <Box sx={{ textAlign: 'right' }}>
            <Chip
              label={loading ? '...' : value}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontWeight: 700,
                fontSize: '1.1rem',
                px: 1,
                mb: 0.5,
              }}
            />
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                {trend === 'up' ? (
                  <TrendingUp sx={{ fontSize: 16 }} />
                ) : (
                  <TrendingDown sx={{ fontSize: 16 }} />
                )}
                <Typography variant="body2" sx={{ fontSize: '0.75rem', opacity: 0.9 }}>
                  {trendValue}%
                </Typography>
              </Box>
            )}
          </Box>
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

        {description && (
          <Typography
            variant="body2"
            sx={{
              opacity: 0.8,
              fontSize: '0.875rem',
              mb: 2,
            }}
          >
            {description}
          </Typography>
        )}

        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={loading ? 0 : Math.min((value / 100) * 100, 100)}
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
};

export const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  color = 'primary',
  size = 'medium',
}) => {
  const sizes = {
    small: { avatar: 40, title: 'h6', value: 'h4', padding: 2 },
    medium: { avatar: 48, title: 'h6', value: 'h3', padding: 3 },
    large: { avatar: 56, title: 'h5', value: 'h2', padding: 3 },
  };

  const currentSize = sizes[size];

  return (
    <Card
      sx={{
        borderRadius: 3,
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <CardContent sx={{ p: currentSize.padding }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: currentSize.avatar,
              height: currentSize.avatar,
              bgcolor: `${color}.main`,
              color: 'white',
            }}
          >
            {icon}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant={currentSize.title}
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                mb: 0.5,
              }}
            >
              {title}
            </Typography>
            <Typography
              variant={currentSize.value}
              sx={{
                fontWeight: 800,
                color: `${color}.main`,
                mb: subtitle ? 0.5 : 0,
              }}
            >
              {value}
            </Typography>
            {subtitle && (
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};