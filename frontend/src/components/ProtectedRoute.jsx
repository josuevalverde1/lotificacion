// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

function getTokenPayload() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
        const [, payloadB64] = token.split('.');
        const json = atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/'));
        return JSON.parse(json);
    } catch {
        return null;
    }
}

export default function ProtectedRoute({ element, allowedRoles = ['admin', 'agent', 'usuario'] }) {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const payload = getTokenPayload();

    // 1) sin token o payload inválido
    if (!token || !payload) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }

    // 2) expirado
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }

    // 3) rol no permitido
    if (!allowedRoles.includes(user?.role)) {
        return <Navigate to="/" replace />;
    }

    return element;
}
