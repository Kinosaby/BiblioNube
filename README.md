# BiblioNube: Sistema de Gestión Bibliotecaria con Bases de Datos Híbridas en la Nube

**BiblioNube** es una aplicación web integral desarrollada para gestionar el acervo bibliográfico escolar, controlar los préstamos y devoluciones de ejemplares físicos con código de inventario único, identificar automáticamente préstamos vencidos, permitir a los alumnos publicar reseñas con respuestas anidadas y generar estadísticas de uso mediante una **arquitectura de bases de datos híbridas en la nube**:

- **Base de Datos Relacional (Transaccional):** **Supabase (PostgreSQL)** para `usuarios`, `categorias`, `autores`, `libros`, `libros_autores`, `ejemplares` y `prestamos`.
- **Base de Datos No Relacional (Documental y Eventos):** **MongoDB Atlas** para `resenas` (con respuestas anidadas y etiquetas) y `actividad` (eventos de `busqueda` y `visita`).
- **API REST Propia:** Desarrollada en **Node.js** y **Express.js** con autenticación JWT / Supabase Auth, validaciones, control de acceso por roles (`alumno` y `bibliotecario`), seguridad HTTP (`helmet`, `cors`, `express-rate-limit`) y **Modo Demostración** integrado.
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
│   │   ├── repositories/     # Repositorios PostgreSQL, MongoDB y Modo Demostración
│   │   ├── routes/           # Definición de endpoints REST (/api/*)
│   │   ├── services/         # Lógica de negocio e integración híbrida PG + MongoDB
│   │   ├── utils/            # Cálculo dinámico de vencimientos, fechas y seeders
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
│   │   ├── 01_schema_biblionube.sql          # Tablas, FKs, Triggers, Vista e Índice UNIQUE parcial
│   │   └── 02_seed_demo.sql                  # Datos iniciales para PostgreSQL
│   └── mongodb/
│       ├── 01_collections_validation.mongodb.js # Colecciones con $jsonSchema e índices
│       └── 02_seed_demo.mongodb.js           # Datos iniciales para MongoDB Atlas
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

El archivo `backend/.env` ya está creado a partir de `backend/.env.example`.
- Si dejas vacías las variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `MONGODB_URI`, el sistema arrancará automáticamente en **Modo Demostración** con el conjunto completo de datos académicos precargados.
- Cuando agregues tus credenciales reales en `backend/.env`, el backend utilizará automáticamente Supabase y MongoDB Atlas sin modificar el código.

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

## Usuarios de Demostración

| Rol | Correo / Matrícula | Contraseña |
| :--- | :--- | :--- |
| **Bibliotecario** | `elena.vargas@biblionube.edu.mx` o `BIB-0001` | `Biblio2026!` |
| **Alumno** | `carlos.ramirez@alumno.biblionube.edu.mx` o `ALU-202601` | `Biblio2026!` |

---

## Documentación Adicional

- [Documentación de Endpoints REST](./docs/API_ENDPOINTS.md)
- [Guía para Conectar Supabase y MongoDB Atlas](./docs/GUIA_CONEXION_NUBE.md)
- [Manual Breve de Uso y Guion de Exposición](./docs/MANUAL_USUARIO.md)
- [Pruebas de Funcionamiento](./docs/PRUEBAS_FUNCIONAMIENTO.md)
