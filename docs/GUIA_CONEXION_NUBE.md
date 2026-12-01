# Guía de Conexión a Bases de Datos en la Nube (Supabase y MongoDB Atlas)

El sistema **BiblioNube** cuenta con una arquitectura desacoplada por repositorios que le permite operar con almacenamiento local de respaldo de forma inmediata y conmutar automáticamente a las bases de datos reales en la nube en cuanto se configuran las credenciales en `backend/.env`.

---

## 1. Conectar Supabase (PostgreSQL Relacional)

1. Ingresa a [https://supabase.com](https://supabase.com) y crea un nuevo proyecto (selecciona la región más cercana a México, por ejemplo `us-east-1` o `us-central1`).
2. En el menú lateral de Supabase, abre **SQL Editor** y crea una nueva consulta (`New query`).
3. Copia y ejecuta el contenido completo del archivo:
   - `database/postgresql/01_schema_biblionube.sql`
   Este script configura de forma integral el esquema relacional:
   - Crea las 7 tablas (`usuarios`, `categorias`, `autores`, `libros`, `libros_autores`, `ejemplares` y `prestamos`), sus claves foráneas (`FOREIGN KEY`), restricciones de dominio (`CHECK`) y triggers de auditoría (`actualizado_en`).
   - Crea el índice `UNIQUE` parcial `idx_uq_prestamos_ejemplar_activo` sobre préstamos activos, habilita Row Level Security (RLS) en las tablas y crea la vista `vista_prestamos_vencidos` para el cálculo dinámico de retrasos.
   - Inserta automáticamente la cuenta administrativa inicial (`ADMIN-001` / `admin@biblionube.edu.mx`, contraseña inicial `Biblio2026!`, rol `bibliotecario`) para el primer acceso al sistema.
4. Para verificar datos, relaciones y restricciones durante una revisión en el SQL Editor, puedes ejecutar los bloques del archivo:
   - `database/postgresql/02_consultas_verificacion.sql`
5. Dirígete a **Project Settings → API** (o **Data API / API Keys**) en Supabase y copia:
   - **Project URL** → `SUPABASE_URL`
   - **anon public key** → `SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` (obligatoria para operar las tablas con RLS habilitado desde el backend)

---

## 2. Conectar MongoDB Atlas (Base No Relacional)

1. Ingresa a [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) y crea un clúster gratuito (`M0 Sandbox`).
2. En **Database Access**, crea un usuario de base de datos con permisos de lectura y escritura (`readWriteAnyDatabase`).
3. En **Network Access**, agrega tu dirección IP actual (o `0.0.0.0/0` para pruebas académicas).
4. Haz clic en **Connect → Drivers (Node.js)** y copia tu cadena de conexión `mongodb+srv://...`.
5. Coloca la cadena en `MONGODB_URI` y define `MONGODB_DB_NAME=biblionube` dentro de `backend/.env`.
6. Al iniciar el backend (`npm run dev:backend`), el módulo de auto-inicialización `backend/src/config/mongodb.js` verifica y configura automáticamente las colecciones `resenas` y `actividad` junto con sus validadores `$jsonSchema` e índices.
7. De manera opcional, también puedes ejecutar el script `database/mongodb/01_collections_validation.mongodb.js` directamente desde `mongosh` o MongoDB Compass para aplicar las reglas estrictas de validación `$jsonSchema` y los índices sobre `resenas` y `actividad`.

---

## 3. Configuración Final del Archivo `backend/.env`

Edita el archivo `backend/.env` con tus credenciales:

```env
PORT=4000
NODE_ENV=development
JWT_SECRET=biblionube_secreto_academico_jwt_2026_seguro
JWT_EXPIRES_IN=12h
CORS_ORIGIN=http://localhost:5173

SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

MONGODB_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=biblionube
```

Reinicia el backend y verifica en `http://localhost:4000/api/sistema/estado` o en la pantalla principal que ambas bases aparezcan con estado `conectado`.
