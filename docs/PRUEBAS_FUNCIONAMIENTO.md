# Pruebas de Funcionamiento y Calidad — BiblioNube

## 1. Ejecución de Pruebas Automatizadas del Backend

El proyecto incluye una suite de 9 pruebas de integración automatizadas en `backend/tests/api.test.js` utilizando el ejecutor nativo `node:test`.

Para ejecutarla desde la raíz del proyecto:

```bash
npm run test:backend
```

o desde la carpeta `backend/`:

```bash
cd backend
npm test
```

### Casos de Prueba Verificados Automáticamente (`backend/tests/api.test.js`)

1. **Estado de conexión del sistema (`GET /api/sistema/estado`):** Verifica que el endpoint responda `200 OK` e informe el estado de los motores `relacional_postgresql_supabase` y `no_relacional_mongodb_atlas`.
2. **Iniciar sesión con la cuenta administrativa inicial (`POST /api/auth/login`):** Verifica la autenticación con `admin@biblionube.edu.mx` / `Biblio2026!`, comprobando la emisión del token JWT y el rol `bibliotecario`.
3. **Verificar que el acervo inicia limpio (`GET /api/estadisticas`):** Comprueba que al iniciar sin datos precargados los indicadores reporten `0` libros, `0` ejemplares y `0` préstamos activos.
4. **Registrar autor, categoría y obra bibliográfica (`POST /api/categorias`, `POST /api/autores`, `POST /api/libros`):** Verifica la creación de una categoría temática, un autor y un libro asociado mediante la relación muchos a muchos (`autores_ids`).
5. **Registrar dos ejemplares físicos para la obra (`POST /api/ejemplares`):** Verifica el alta de dos ejemplares (`INV-MIC-001` e `INV-MIC-002`) con estado `disponible`.
6. **Registrar alumno y consultar disponibilidad en catálogo (`POST /api/auth/registro`, `POST /api/usuarios`, `GET /api/libros/:id`):** Verifica el autorregistro de un alumno activo (`ALU-REAL-01`), la creación administrativa de un alumno inactivo (`ALU-INA-01`) y que el detalle del libro refleje `ejemplares_disponibles: 2`.
7. **Publicar reseña y respuesta en MongoDB (`POST /api/libros/:id/resenas`, `POST /api/resenas/:id/respuestas`):** Verifica la inserción de una reseña con calificación `5`, comentario y etiquetas, seguida de una respuesta anidada del bibliotecario.
8. **Registrar préstamo, validar restricciones y registrar devolución (`POST /api/prestamos`, `PATCH /api/prestamos/:id/devolucion`):**
   - Rechaza préstamos a usuarios inactivos con código `409 Conflict`.
   - Registra un préstamo válido para el alumno activo (`201 Created`).
   - Registra la devolución del ejemplar (`200 OK`) cambiando el estado del préstamo a `devuelto`.
9. **Flujo completo de autenticación: login por matrícula, perfil, cambio y restablecimiento de contraseña:**
   - Inicia sesión usando la matrícula `ALU-REAL-01` (`POST /api/auth/login`).
   - Actualiza el nombre del usuario en su propio perfil (`PUT /api/auth/perfil`).
   - Cambia la contraseña desde la sesión activa validando la contraseña actual (`PUT /api/auth/cambiar-password`).
   - Verifica la identidad mediante correo y matrícula (`POST /api/auth/recuperar-password`).
   - Restablece la contraseña asignando una nueva clave (`POST /api/auth/restablecer-password`).
   - Confirma el inicio de sesión exitoso con la contraseña recién restablecida (`POST /api/auth/login`).
