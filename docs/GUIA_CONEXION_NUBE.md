# Guía de Conexión a Bases de Datos en la Nube (Supabase y MongoDB Atlas)

El sistema **BiblioNube** cuenta con una arquitectura desacoplada por repositorios que le permite operar en **Modo Demostración** de forma inmediata y conmutar automáticamente a las bases de datos reales en la nube en cuanto se configuran las credenciales en `backend/.env`.

---

## 1. Conectar Supabase (PostgreSQL Relacional)

1. Ingresa a [https://supabase.com](https://supabase.com) y crea un nuevo proyecto (selecciona la región más cercana a México, por ejemplo `us-east-1` o `us-central1`).
2. En el menú lateral de Supabase, abre **SQL Editor** y crea una nueva consulta (`New query`).
3. Copia y ejecuta el contenido completo del archivo:
   - `database/postgresql/01_schema_biblionube.sql` (crea las 7 tablas, claves foráneas, triggers, vista de vencidos e índice `UNIQUE` parcial sobre ejemplares activos).
4. (Opcional) Si deseas poblar tu base de Supabase con los datos iniciales de demostración, ejecuta a continuación:
   - `database/postgresql/02_seed_demo.sql`
5. Dirígete a **Project Settings → API** en Supabase y copia:
   - **Project URL** → `SUPABASE_URL`
   - **anon public key** → `SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`

---

## 2. Conectar MongoDB Atlas (Base No Relacional)

1. Ingresa a [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) y crea un clúster gratuito (`M0 Sandbox`).
2. En **Database Access**, crea un usuario de base de datos con permisos de lectura y escritura (`readWriteAnyDatabase`).
3. En **Network Access**, agrega tu dirección IP actual (o `0.0.0.0/0` para pruebas académicas).
4. Haz clic en **Connect → Drivers (Node.js)** y copia tu cadena de conexión `mongodb+srv://...`.
5. Coloca la cadena en `MONGODB_URI` y define `MONGODB_DB_NAME=biblionube` dentro de `backend/.env`.
6. Al iniciar el backend (`npm run dev:backend`), el sistema creará automáticamente las colecciones `resenas` y `actividad` con sus validadores `$jsonSchema` e índices.
7. Además, puedes ejecutar:
   ```bash
   cd backend
   npm run seed:mongo
   ```
   O ejecutar los scripts de `database/mongodb/01_collections_validation.mongodb.js` y `database/mongodb/02_seed_demo.mongodb.js` directamente en `mongosh` o MongoDB Compass.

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
