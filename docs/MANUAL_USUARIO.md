# Manual Breve de Uso y Guía de Exposición Académica — BiblioNube

## 1. Perfiles y Credenciales de Demostración

> **Advertencia de Seguridad:** Estas credenciales son exclusivamente para el entorno académico de demostración y nunca deben utilizarse en producción.

| Rol | Nombre | Correo Institucional | Matrícula | Contraseña | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bibliotecario** | Elena Vargas Mendoza | `elena.vargas@biblionube.edu.mx` | `BIB-0001` | `Biblio2026!` | Activo |
| **Bibliotecario** | Roberto Salazar Ibarra | `roberto.salazar@biblionube.edu.mx` | `BIB-0002` | `Biblio2026!` | Activo |
| **Alumno** | Carlos Ramírez Torres | `carlos.ramirez@alumno.biblionube.edu.mx` | `ALU-202601` | `Biblio2026!` | Activo |
| **Alumno** | Sofía Hernández Luna | `sofia.hernandez@alumno.biblionube.edu.mx` | `ALU-202602` | `Biblio2026!` | Activo |
| **Alumno** | Mateo Guzmán Lara | `mateo.guzman@alumno.biblionube.edu.mx` | `ALU-202607` | `Biblio2026!` | **Inactivo** (para probar bloqueo de préstamo) |

---

## 2. Guion Paso a Paso para la Exposición Universitaria (15 Pasos)

El sistema está diseñado para ejecutar de forma fluida los 15 pasos del flujo de demostración:

1. **Iniciar sesión como bibliotecario:** En la pantalla de bienvenida haz clic en **"Entrar como Bibliotecario (Demo)"** o ingresa en `/login` con `elena.vargas@biblionube.edu.mx` / `Biblio2026!`.
2. **Entrar al Dashboard:** Revisa las 7 tarjetas de indicadores KPI, las alertas de préstamos vencidos y las gráficas en tiempo real (`/admin/dashboard`).
3. **Registrar un libro:** Dirígete a **Gestión de Libros** (`/admin/libros`) y haz clic en **"+ Registrar Nuevo Libro"**.
4. **Agregar autores y categoría:** Puedes agregarlos desde **Autores y Categorías** (`/admin/catalogos`) o directamente desde los campos de creación rápida dentro del modal de registro de libro.
5. **Registrar dos ejemplares del libro:** En la tabla de libros, haz clic en el ícono de ojo (**Ver ejemplares y detalles**) sobre el libro creado y agrega dos ejemplares físicos con sus códigos de inventario únicos (o desde `/admin/ejemplares`).
6. **Iniciar sesión como alumno:** Haz clic en el botón superior **"Cambiar a Vista Alumno"** (o cierra sesión e ingresa con `ALU-202601` / `Biblio2026!`).
7. **Buscar el libro:** En el **Catálogo Digital** (`/catalogo`), escribe el título en el buscador y presiona **Buscar en Catálogo** (esto registra automáticamente un evento `busqueda` en MongoDB).
8. **Consultar su disponibilidad:** Haz clic sobre la tarjeta del libro para abrir su ficha detallada (`/catalogo/:id`), donde verás las copias físicas disponibles y sus códigos de inventario (esto registra automáticamente un evento `visita` en MongoDB).
9. **Publicar una reseña:** En la ficha del libro, selecciona una calificación de 1 a 5 estrellas, escribe un comentario, agrega etiquetas temáticas y haz clic en **"Publicar Reseña"**.
10. **Responder una reseña:** En la lista de reseñas de la derecha, haz clic en **"Responder reseña"**, escribe tu comentario y publícalo.
11. **Volver al perfil de bibliotecario:** Haz clic en **"Cambiar a Bibliotecario"** en la barra superior para regresar al panel administrativo.
12. **Registrar un préstamo:** Entra a **Préstamos y Devoluciones** (`/admin/prestamos`), haz clic en **"+ Nuevo Préstamo"**, sigue los 6 pasos (alumno, libro, ejemplar disponible, fecha de préstamo, fecha límite) y confirma.
13. **Consultar el préstamo activo:** Verifica en la tabla que el préstamo aparece como **Activo** y que el ejemplar cambió automáticamente a estado `prestado`.
14. **Registrar su devolución:** Haz clic en **"Registrar Devolución"** sobre el préstamo activo y confirma en la ventana modal. El préstamo pasará a `devuelto` y el ejemplar volverá a `disponible`.
15. **Consultar las estadísticas:** Ingresa a **Estadísticas Híbridas** (`/admin/estadisticas`) para visualizar los libros más buscados, más consultados, más prestados, categorías populares y la bitácora de eventos combinando PostgreSQL y MongoDB.

> **Tip para repetir la exposición:** En el menú lateral administrativo dispones del botón **"Reiniciar Datos Demo"**, que restaura el estado original de la demostración con un clic.
