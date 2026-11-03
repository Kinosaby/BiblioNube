# Pruebas de Funcionamiento y Calidad — BiblioNube

## 1. Ejecución de Pruebas Automatizadas del Backend

El proyecto incluye una suite de pruebas de integración automatizada en `backend/tests/api.test.js` utilizando el ejecutor nativo `node:test`.

Para ejecutarla:

```bash
npm run test:backend
```

o desde la carpeta `backend/`:

```bash
cd backend
npm test
```

### Casos de Prueba Verificados Automáticamente

1. **Diagnóstico de conexión híbrida:** Verifica `/api/sistema/estado` y comprueba que el sistema informa con veracidad el estado de PostgreSQL y MongoDB.
2. **Autenticación de Bibliotecario:** Verifica emisión de JWT y rol `bibliotecario`.
3. **Cálculo de Dashboard e Indicadores:** Verifica que `/api/estadisticas` calcule los totales reales de libros, ejemplares, préstamos activos y vencidos.
4. **Registro de Categoría, Autor y Libro con múltiples autores:** Verifica la creación en cascada y relación muchos a muchos (`libros_autores`).
5. **Registro de Ejemplares Físicos:** Verifica la creación de dos ejemplares con `codigo_inventario` único.
6. **Autenticación de Alumno y Control de Acceso (RBAC):** Verifica que un alumno reciba `403 Forbidden` si intenta acceder a rutas administrativas (`/api/prestamos`), pero pueda consultar el catálogo y registrar eventos de actividad.
7. **Reseñas y Respuestas Anidadas (MongoDB):** Verifica la publicación de una reseña con calificación 1–5, comentario y etiquetas, así como la inserción de respuestas anidadas.
8. **Reglas de Integridad en Préstamos y Devoluciones:**
   - Rechaza préstamos a usuarios inactivos (`409 Conflict`).
   - Registra préstamo válido y cambia el ejemplar a `prestado`.
   - Rechaza un segundo préstamo activo sobre el mismo ejemplar (`409 Conflict` — regla UNIQUE parcial).
   - Registra la devolución y restaura el ejemplar a `disponible`.
   - Rechaza devolver dos veces el mismo préstamo (`409 Conflict`).
