# Manual Breve de Uso y Guía de Exposición Académica — BiblioNube

## 1. Cuenta Administrativa Inicial y Registro de Alumnos

> **Advertencia de Seguridad:** Estas credenciales iniciales son para el entorno académico y de primer acceso; la contraseña puede actualizarse en cualquier momento desde el modal **Mi Cuenta**.

El sistema inicia con un acervo limpio y una única cuenta administrativa preconfigurada:

| Rol | Nombre | Correo Institucional | Matrícula | Contraseña Inicial | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bibliotecario** | Administrador Bibliotecario | `admin@biblionube.edu.mx` | `ADMIN-001` | `Biblio2026!` | Activo |

### ¿Cómo registrar cuentas de alumnos?
Existen dos vías dentro del sistema para dar de alta usuarios con rol `alumno`:
1. **Autorregistro público de alumnos (`/login?modo=registro`):** Desde la pantalla de bienvenida haz clic en **"Alta Alumno"**, o dentro de `/login` selecciona la pestaña **"Alta de Alumno"**. Completa matrícula escolar, nombre(s), apellidos, correo institucional y contraseña (mínimo 6 caracteres) y presiona **"Registrar Cuenta de Alumno"**.
2. **Alta desde el panel administrativo (`/admin/usuarios`):** Con sesión de bibliotecario, ingresa en el menú lateral a **Padrón de Usuarios** (módulo **Usuarios**) y registra nuevos alumnos o bibliotecarios, pudiendo definir su estado como **Activo** o **Inactivo** (útil para demostrar el bloqueo de préstamos a cuentas inactivas).

---

## 2. Guion Paso a Paso para la Operación y Revisión (15 Pasos)

El sistema permite ejecutar de principio a fin los 15 pasos del flujo completo:

1. **Iniciar sesión como bibliotecario:** En la pantalla de bienvenida (`/`) haz clic en **"Acceso Administrativo"** (o en **"Acceso al Sistema"**) e inicia sesión en `/login` ingresando el correo `admin@biblionube.edu.mx` o la matrícula `ADMIN-001` y la contraseña `Biblio2026!`.
2. **Entrar al Tablero General (Dashboard):** Revisa las tarjetas de indicadores KPI, el monitoreo de préstamos vencidos y las gráficas en tiempo real en `/admin/dashboard`.
3. **Registrar un libro:** Dirígete a **Catálogo Bibliográfico** (`/admin/libros`) y haz clic en el botón para registrar una nueva obra.
4. **Agregar autores y categoría:** Puedes administrarlos previamente desde **Autores y Clasificación** (`/admin/catalogos`) o crearlos directamente desde los campos de creación rápida dentro del modal de registro de libro.
5. **Registrar dos ejemplares del libro:** En la tabla de libros (`/admin/libros`), abre el detalle de ejemplares del libro creado (o entra a **Inventario de Ejemplares** en `/admin/ejemplares`) y registra dos ejemplares físicos con códigos de inventario únicos (ej. `INV-MIC-001` e `INV-MIC-002`).
6. **Registrar o iniciar sesión como alumno:** Abre `/login?modo=registro` para dar de alta un alumno nuevo (o regístralo desde **Padrón de Usuarios** en `/admin/usuarios`) e inicia sesión con su matrícula o correo institucional. También puedes ir al catálogo desde el menú lateral haciendo clic en **"Catálogo Público (OPAC)"**.
7. **Buscar el libro:** En el **Catálogo General del Acervo** (`/catalogo`), escribe el título, autor o ISBN en el buscador y presiona **"Consultar Acervo"** (esto registra automáticamente un evento `busqueda` en la colección `actividad` de MongoDB).
8. **Consultar su disponibilidad:** Haz clic sobre la tarjeta del libro (`Ficha →`) para abrir su ficha catalográfica (`/catalogo/:id`), donde verás las existencias disponibles y la situación en sala de cada ejemplar físico (esto registra automáticamente un evento `visita` en MongoDB).
9. **Publicar una reseña:** En la sección **Registrar Reseña Académica** de la ficha del libro, selecciona una evaluación de 1 a 5 puntos, redacta el comentario bibliográfico, agrega descriptores temáticos separados por coma y haz clic en **"Publicar Reseña"**.
10. **Responder una reseña:** En el listado de reseñas registradas a la derecha, haz clic en **"Agregar respuesta"**, escribe tu observación o respuesta y presiona **"Enviar"**.
11. **Volver al perfil de bibliotecario:** Inicia sesión nuevamente con `ADMIN-001` (o si navegas con cuenta de bibliotecario en el catálogo, haz clic en **"Panel Administrativo"** en la barra superior) para regresar a `/admin/dashboard`.
12. **Registrar un préstamo:** Entra a **Circulación y Préstamos** (`/admin/prestamos`), abre el formulario de nuevo préstamo, selecciona el alumno activo, el libro, el ejemplar disponible, verifica la fecha de préstamo y fecha límite, y confirma la operación.
13. **Consultar el préstamo activo:** Verifica en la tabla que el préstamo aparece con estado **activo** y que el ejemplar físico cambió automáticamente a estado `prestado`.
14. **Registrar su devolución:** En la fila del préstamo activo, ejecuta la acción de devolución y confirma en la ventana modal. El préstamo cambiará a estado `devuelto` (registrando `fecha_devolucion`) y el ejemplar volverá a `disponible`.
15. **Consultar las estadísticas:** Ingresa a **Informes y Estadísticas** (`/admin/estadisticas`) para visualizar los libros más buscados, más consultados, más prestados, categorías populares y la actividad consolidada combinando PostgreSQL y MongoDB.

---

## 3. Gestión de Perfil y Contraseña (`Mi Cuenta`)

Tanto en el **Panel Administrativo** como en el **Catálogo Público (OPAC)**, el usuario autenticado dispone del botón de configuración de usuario (**Mi Cuenta**, ícono de engrane junto a su nombre/matrícula) que abre el modal **Mi Cuenta Institucional** con dos pestañas:
- **Datos Personales:** Permite actualizar nombre(s), apellidos y correo institucional (`PUT /api/auth/perfil`), y también la matrícula en el caso del rol `bibliotecario`.
- **Cambiar Contraseña:** Permite actualizar la clave de acceso validando la contraseña actual (`PUT /api/auth/cambiar-password`).
- En caso de olvido de clave, la pestaña **"Recuperar Clave"** en `/login?modo=recuperar` permite verificar correo + matrícula (`POST /api/auth/recuperar-password`) y definir una nueva contraseña (`POST /api/auth/restablecer-password`).
