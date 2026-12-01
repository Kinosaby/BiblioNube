# BiblioNube: Sistema de Gestión Bibliotecaria con Bases de Datos Híbridas en la Nube

**BiblioNube** es una aplicación web integral desarrollada para gestionar el acervo bibliográfico escolar, controlar los préstamos y devoluciones de ejemplares físicos con código de inventario único, identificar automáticamente préstamos vencidos, permitir a los alumnos publicar reseñas con respuestas anidadas y generar estadísticas de uso mediante una **arquitectura de bases de datos híbridas en la nube**:

- **Base de Datos Relacional (Transaccional):** **Supabase (PostgreSQL)** para `usuarios`, `categorias`, `autores`, `libros`, `libros_autores`, `ejemplares` y `prestamos`.
- **Base de Datos No Relacional (Documental y Eventos):** **MongoDB Atlas** para `resenas` (con respuestas anidadas y etiquetas) y `actividad` (eventos de `busqueda` y `visita`).
- **API REST Propia:** Desarrollada en **Node.js** y **Express.js** con autenticación JWT, validaciones, control de acceso por roles (`alumno` y `bibliotecario`), seguridad HTTP (`helmet`, `cors`, `express-rate-limit`) y **almacenamiento local de respaldo**.
- **Frontend Institucional:** Desarrollado con **React**, **Vite**, **Tailwind CSS**, **Lucide React**, **Recharts** y **React Router**.

---

## Estructura del Proyecto

```text
BiblioNube/
├── backend/                  # API REST en Node.js + Express
│   ├── src/
│   │   ├── config/           # Conexión a Supabase, MongoDB Atlas y variables de entorno
│   │   ├── controllers/      # Controladores HTTP por módulo
│   │   ├── middlewares/      # Autenticación JWT, autorización por roles y manejo de errores
│   │   ├── repositories/     # Repositorios PostgreSQL, MongoDB y almacén local
│   │   ├── routes/           # Definición de endpoints REST (/api/*)
│   │   ├── services/         # Lógica de negocio e integración híbrida PG + MongoDB
│   │   ├── utils/            # Cálculo dinámico de vencimientos, fechas y errores
│   │   ├── validators/       # Validación y sanitización de entradas
│   │   ├── app.js            # Configuración de Express
│   │   └── server.js         # Punto de entrada del servidor
│   ├── tests/                # Suite de pruebas automatizadas (api.test.js)
│   ├── .env.example          # Plantilla documentada de variables de entorno
│   └── package.json
├── frontend/                 # Aplicación web en React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/              # Cliente HTTP centralizado
│   │   ├── components/       # Rutas protegidas, modales y cubiertas ilustrativas
│   │   ├── context/          # Contexto de Autenticación y Notificaciones Toast
│   │   ├── layouts/          # AdminLayout (Bibliotecario) y StudentLayout (Alumno)
│   │   └── pages/            # Vistas de Bienvenida, Auth, Panel Admin y Portal Alumno
│   └── package.json
├── database/                 # Scripts de Bases de Datos
│   ├── postgresql/
│   │   ├── 01_schema_biblionube.sql          # Tablas, FKs, Triggers, RLS, Vista y cuenta inicial de administración
│   │   └── 02_consultas_verificacion.sql     # Consultas SQL listas para verificación en Supabase SQL Editor
│   └── mongodb/
│       └── 01_collections_validation.mongodb.js # Colecciones con $jsonSchema e índices
├── docs/                     # Documentación Técnica y Manuales
│   ├── API_ENDPOINTS.md
│   ├── GUIA_CONEXION_NUBE.md
│   ├── MANUAL_USUARIO.md
│   └── PRUEBAS_FUNCIONAMIENTO.md
└── package.json              # Scripts globales del monorepo
```

---

## Instrucciones para Ejecutar el Proyecto Localmente

### 1. Requisitos Previos
- **Node.js** v18+ (probado en Node.js v24) y **npm**.

### 2. Instalación de Dependencias

Desde la carpeta raíz `BiblioNube/`:

```bash
npm run install:all
```

*(O bien `cd backend && npm install` y `cd ../frontend && npm install`).*

### 3. Configurar Variables de Entorno del Backend

El archivo `backend/.env` se configura a partir de `backend/.env.example`.
- Cuando configures tus credenciales en `backend/.env`, el backend utilizará Supabase y MongoDB Atlas. Si están vacías, operará con el almacén local limpio.

### 4. Iniciar el Servidor Backend (Puerto 4000)

En una terminal:

```bash
npm run dev:backend
```

El servidor API REST estará disponible en `http://localhost:4000`.

### 5. Iniciar la Aplicación Frontend (Puerto 5173)

En una segunda terminal:

```bash
npm run dev:frontend
```

Abre en tu navegador: **`http://localhost:5173`**

---

## Cuenta Inicial de Administración

El sistema inicia limpio (sin libros, préstamos ni usuarios de prueba precargados) y cuenta únicamente con el usuario administrador inicial para comenzar la captura de datos reales:

| Rol | Correo / Matrícula | Contraseña Inicial |
| :--- | :--- | :--- |
| **Bibliotecario (Admin)** | `admin@biblionube.edu.mx` o `ADMIN-001` | `Biblio2026!` |

---

## Documentación Adicional

- [Documentación de Endpoints REST](./docs/API_ENDPOINTS.md)
- [Guía para Conectar Supabase y MongoDB Atlas](./docs/GUIA_CONEXION_NUBE.md)
- [Manual Breve de Uso y Guion de Exposición](./docs/MANUAL_USUARIO.md)
- [Pruebas de Funcionamiento](./docs/PRUEBAS_FUNCIONAMIENTO.md)
