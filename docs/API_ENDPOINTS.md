# Documentación de Endpoints de la API REST — BiblioNube

La API REST de **BiblioNube** está desarrollada en **Node.js** y **Express** y actúa como el único punto de acceso entre el frontend en React y las bases de datos híbridas (**PostgreSQL en Supabase** y **MongoDB Atlas**).

- **URL Base Local:** `http://localhost:4000/api`
- **Formato de Intercambio:** `application/json`
- **Autenticación:** Token JWT en cabecera `Authorization: Bearer <token>`

---

## 1. Estado del Sistema y Respaldo Local

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/sistema/estado` | Público | Reporta el estado real de conexión de PostgreSQL (Supabase) y MongoDB Atlas y si está activo el almacenamiento local de respaldo. |
| `POST` | `/api/sistema/reiniciar-demo` | `bibliotecario` | Restablece el almacenamiento local a su estado limpio inicial (conservando únicamente la cuenta administrativa `ADMIN-001`). |

---

## 2. Autenticación y Gestión de Perfil (`auth`)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Público | Inicia sesión con `identificador` (correo institucional o matrícula) y `password`. Devuelve `{ token, usuario }`. |
| `POST` | `/api/auth/registro` | Público | Registra una nueva cuenta con rol `alumno` y devuelve `{ token, usuario }`. |
| `POST` | `/api/auth/recuperar-password` | Público | Verifica la identidad del usuario mediante `correo` y `matricula` y emite un `reset_token` temporal (válido 15 minutos). |
| `POST` | `/api/auth/restablecer-password` | Público | Restablece la contraseña validando `correo`, `matricula`, `reset_token` y `nueva_password` (mínimo 6 caracteres). |
| `POST` | `/api/auth/logout` | Público / Auth | Cierra la sesión actual del usuario y devuelve confirmación de cierre. |
| `GET` | `/api/auth/me` | Autenticado | Devuelve el perfil del usuario autenticado según el token JWT. |
| `PUT` | `/api/auth/perfil` | Autenticado | Actualiza `nombre`, `apellidos` y `correo` del usuario autenticado (y `matricula` únicamente si el usuario tiene rol `bibliotecario`), emitiendo un token JWT actualizado. |
| `PUT` | `/api/auth/cambiar-password` | Autenticado | Cambia la contraseña desde una sesión activa validando `password_actual` y `nueva_password`. |

---

## 3. Libros (`libros` — PostgreSQL + MongoDB)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/libros` | Público | Lista y busca libros con filtros (`q`, `titulo`, `isbn`, `categoria_id`, `autor_id`, `disponible`, `page`, `limit`). Combina disponibilidad relacional con calificación promedio de MongoDB. |
| `GET` | `/api/libros/:id` | Público | Obtiene el detalle completo del libro, sus autores, sus ejemplares físicos desde PostgreSQL y sus reseñas anidadas desde MongoDB Atlas en una sola respuesta. |
| `POST` | `/api/libros` | `bibliotecario` | Registra un libro nuevo validando ISBN (10 o 13 dígitos sin guiones), categoría y arreglo `autores_ids`. |
| `PUT` | `/api/libros/:id` | `bibliotecario` | Actualiza datos bibliográficos y autores asociados de un libro. |
| `DELETE` | `/api/libros/:id` | `bibliotecario` | Elimina un libro únicamente si no tiene ejemplares físicos asociados. |
| `GET` | `/api/libros/:id/ejemplares` | Público | Consulta todos los ejemplares físicos asociados a un libro y su estado actual. |

---

## 4. Autores, Categorías y Ejemplares (`autores`, `categorias`, `ejemplares` — PostgreSQL)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/autores` | Público | Lista todos los autores y el conteo de libros asociados. |
| `POST` | `/api/autores` | `bibliotecario` | Registra un autor evitando duplicados. |
| `PUT` | `/api/autores/:id` | `bibliotecario` | Edita el nombre de un autor. |
| `DELETE` | `/api/autores/:id` | `bibliotecario` | Elimina un autor si no tiene libros asociados en `libros_autores`. |
| `GET` | `/api/categorias` | Público | Lista todas las categorías temáticas y el conteo de libros. |
| `POST` | `/api/categorias` | `bibliotecario` | Registra una categoría evitando nombres duplicados. |
| `PUT` | `/api/categorias/:id` | `bibliotecario` | Edita el nombre de una categoría. |
| `DELETE` | `/api/categorias/:id` | `bibliotecario` | Elimina una categoría cuando no existan libros asociados. |
| `GET` | `/api/ejemplares` | Público | Lista todos los ejemplares físicos con filtros (`libro_id`, `estado`, `q`). |
| `POST` | `/api/ejemplares` | `bibliotecario` | Registra un ejemplar físico con `codigo_inventario` único y estado (`disponible`, `mantenimiento`, `baja`). El estado `prestado` solo se asigna mediante un préstamo. |
| `PUT` | `/api/ejemplares/:id` | `bibliotecario` | Actualiza el estado o código de inventario de un ejemplar. |
| `PATCH` | `/api/ejemplares/:id` | `bibliotecario` | Actualiza parcialmente el estado o código de inventario de un ejemplar (mismo controlador que `PUT /api/ejemplares/:id`). |
| `DELETE` | `/api/ejemplares/:id` | `bibliotecario` | Elimina un ejemplar si no tiene préstamos asociados. |

---

## 5. Préstamos, Devoluciones y Vencidos (`prestamos` — PostgreSQL)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/prestamos` | `bibliotecario` | Registra un préstamo validando usuario activo, ejemplar disponible, `fecha_limite > fecha_prestamo` y restricción UNIQUE de ejemplar activo. |
| `GET` | `/api/prestamos` | `bibliotecario` | Lista préstamos con cálculo dinámico de vencimiento y filtros (`estado`, `usuario_id`, `vencidos`, `q`). |
| `PATCH` | `/api/prestamos/:id/devolucion` | `bibliotecario` | Registra la devolución de un préstamo activo, guarda `fecha_devolucion`, cambia estado a `devuelto` y libera el ejemplar a `disponible`. Impide devolver dos veces. |
| `GET` | `/api/prestamos/vencidos` | `bibliotecario` | Identifica automáticamente los préstamos donde `fecha_limite < fecha_actual` y `fecha_devolucion` es nula, incluyendo `dias_retraso`. |

---

## 6. Usuarios (`usuarios` — PostgreSQL)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/usuarios` | `bibliotecario` | Crea un usuario (`alumno` o `bibliotecario`). |
| `GET` | `/api/usuarios` | `bibliotecario` | Lista usuarios con filtros por `rol`, `activo` y búsqueda `q`. |
| `PUT` | `/api/usuarios/:id` | `bibliotecario` | Actualiza datos, rol o estado `activo` de un usuario. |
| `GET` | `/api/usuarios/:id/prestamos` | Autenticado | Devuelve el historial de préstamos de un usuario (un alumno solo puede consultar su propio ID). |

---

## 7. Reseñas, Actividad y Estadísticas (`resenas`, `actividad`, `estadisticas` — MongoDB + PostgreSQL)

| Método | Ruta | Rol Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/libros/:id/resenas` | Público | Lista las reseñas de un libro desde MongoDB enriquecidas con los datos del autor desde PostgreSQL. |
| `POST` | `/api/libros/:id/resenas` | Autenticado | Publica una reseña (`calificacion` entera 1-5, `comentario` obligatorio máx. 1000 caracteres, `etiquetas`) verificando existencia de libro y usuario en PostgreSQL. |
| `POST` | `/api/resenas/:id/respuestas` | Autenticado | Agrega una respuesta anidada a una reseña existente en MongoDB. |
| `POST` | `/api/actividad` | Público / Auth | Registra un evento de tipo `busqueda` (`detalle.termino`) o `visita` (`detalle.libro_id`) en MongoDB Atlas. |
| `GET` | `/api/estadisticas` | `bibliotecario` | Combina métricas de PostgreSQL y MongoDB: indicadores KPI, préstamos por mes, libros más buscados, libros más consultados, libros más prestados, categorías más populares y actividad de usuarios. |
