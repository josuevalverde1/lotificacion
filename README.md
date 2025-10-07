# SIGPC - Sistema de Gestión de Propiedades en Venta con Geolocalización

Un sistema completo de gestión de propiedades inmobiliarias con geolocalización, desarrollado con Node.js, React y PostgreSQL.

## Características

- **Autenticación JWT** con roles de usuario (administrador, agente)
- **Gestión completa** de propiedades, clientes, contratos, citas y lotes
- **Geolocalización** con mapas interactivos
- **Reportes dinámicos** sobre ventas y estadísticas
- **Sistema de archivos** para imágenes y documentos
- **Backup y restauración** de base de datos

## Tecnologías

- **Backend**: Node.js, Express, PostgreSQL
- **Frontend**: React, Material-UI, Leaflet (mapas)
- **Base de datos**: PostgreSQL con PostGIS (opcional para geolocalización avanzada)

## Instalación

### Prerrequisitos

- Node.js (v16+)
- PostgreSQL
- npm o yarn

### Configuración de la Base de Datos

1. Crear una base de datos PostgreSQL
2. Ejecutar el script `database/schema.sql` para crear las tablas
3. Configurar las variables de entorno en `backend/.env`

### Instalación del Backend

```bash
cd backend
npm install
npm run dev
```

### Instalación del Frontend

```bash
cd frontend
npm install
npm run dev
```

## Configuración

### Variables de Entorno (backend/.env)

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sigpc_db
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Secret
JWT_SECRET=your_jwt_secret_key

# Server Port
PORT=5000

# File Upload
UPLOAD_PATH=uploads/
```

## Uso

1. Acceder a `http://localhost:5173` (frontend)
2. Registrarse como administrador o agente
3. Gestionar propiedades, clientes, contratos, citas y lotes
4. Visualizar datos en mapas
5. Generar reportes

## API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión

### Propiedades
- `GET /api/properties` - Listar propiedades
- `POST /api/properties` - Crear propiedad
- `PUT /api/properties/:id` - Actualizar propiedad
- `DELETE /api/properties/:id` - Eliminar propiedad

### Clientes
- `GET /api/clients` - Listar clientes
- `POST /api/clients` - Crear cliente
- `PUT /api/clients/:id` - Actualizar cliente
- `DELETE /api/clients/:id` - Eliminar cliente

### Backup/Restore
- `GET /api/backup/backup` - Crear backup
- `POST /api/backup/restore` - Restaurar base de datos

## Estructura del Proyecto

```
sigpc/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── public/
└── database/
    └── schema.sql
```

## Contribución

1. Fork el proyecto
2. Crear una rama para la nueva funcionalidad
3. Commit los cambios
4. Push a la rama
5. Crear un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.