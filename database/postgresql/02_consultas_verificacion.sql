-- =============================================================================
-- BIBLIONUBE: CONSULTAS SQL DE VERIFICACIÓN PARA SUPABASE (SQL EDITOR)
-- Motor Relacional: PostgreSQL / Supabase
-- Archivo: 02_consultas_verificacion.sql
-- Propósito: Ejecutar bloques individuales en SQL Editor para revisar datos,
-- relaciones, vistas, agregaciones e integridad referencial.
-- =============================================================================

-- 1. Conteo general de registros por tabla
SELECT 'usuarios' AS tabla, COUNT(*) AS total FROM usuarios
UNION ALL SELECT 'categorias', COUNT(*) FROM categorias
UNION ALL SELECT 'autores', COUNT(*) FROM autores
UNION ALL SELECT 'libros', COUNT(*) FROM libros
UNION ALL SELECT 'libros_autores', COUNT(*) FROM libros_autores
UNION ALL SELECT 'ejemplares', COUNT(*) FROM ejemplares
UNION ALL SELECT 'prestamos', COUNT(*) FROM prestamos;

-- 2. Catálogo bibliográfico completo (Categoría + Autores N:M + Disponibilidad física)
SELECT
    l.id,
    l.isbn,
    l.titulo,
    l.editorial,
    l.anio_publicacion,
    c.nombre AS categoria,
    COALESCE(STRING_AGG(DISTINCT a.nombre, ', ' ORDER BY a.nombre), 'Sin autor') AS autores,
    COUNT(DISTINCT e.id) AS total_ejemplares,
    COUNT(DISTINCT e.id) FILTER (WHERE e.estado = 'disponible') AS disponibles,
    COUNT(DISTINCT e.id) FILTER (WHERE e.estado = 'prestado') AS prestados
FROM libros l
INNER JOIN categorias c ON c.id = l.categoria_id
LEFT JOIN libros_autores la ON la.libro_id = l.id
LEFT JOIN autores a ON a.id = la.autor_id
LEFT JOIN ejemplares e ON e.libro_id = l.id
GROUP BY l.id, c.nombre
ORDER BY l.titulo ASC;

-- 3. Préstamos activos con situación de vigencia
SELECT
    p.id AS prestamo_id,
    u.matricula,
    u.nombre || ' ' || u.apellidos AS usuario,
    l.titulo AS libro,
    e.codigo_inventario,
    p.fecha_prestamo,
    p.fecha_limite,
    CASE
        WHEN p.fecha_limite < CURRENT_DATE THEN 'VENCIDO (' || (CURRENT_DATE - p.fecha_limite) || ' días de retraso)'
        ELSE 'VIGENTE (' || (p.fecha_limite - CURRENT_DATE) || ' días restantes)'
    END AS situacion
FROM prestamos p
INNER JOIN usuarios u ON u.id = p.usuario_id
INNER JOIN ejemplares e ON e.id = p.ejemplar_id
INNER JOIN libros l ON l.id = e.libro_id
WHERE p.estado = 'activo'
ORDER BY p.fecha_limite ASC;

-- 4. Vista dinámica de préstamos vencidos
SELECT * FROM vista_prestamos_vencidos;

-- 5. Reporte consolidado por categoría (GROUP BY)
SELECT
    c.nombre AS categoria,
    COUNT(DISTINCT l.id) AS total_libros,
    COUNT(DISTINCT e.id) AS total_ejemplares,
    COUNT(p.id) AS total_prestamos,
    COUNT(p.id) FILTER (WHERE p.estado = 'activo') AS prestamos_activos
FROM categorias c
LEFT JOIN libros l ON l.categoria_id = c.id
LEFT JOIN ejemplares e ON e.libro_id = l.id
LEFT JOIN prestamos p ON p.ejemplar_id = e.id
GROUP BY c.id, c.nombre
ORDER BY total_prestamos DESC, c.nombre ASC;

-- 6. Historial de circulación por usuario (sin exponer password_hash)
SELECT
    u.id,
    u.matricula,
    u.nombre || ' ' || u.apellidos AS usuario,
    u.correo,
    u.rol,
    u.activo,
    COUNT(p.id) AS total_prestamos,
    COUNT(p.id) FILTER (WHERE p.estado = 'activo') AS prestamos_activos
FROM usuarios u
LEFT JOIN prestamos p ON p.usuario_id = u.id
GROUP BY u.id
ORDER BY prestamos_activos DESC, u.nombre ASC;

-- 7. Auditoría de restricciones e índices en PostgreSQL
SELECT
    table_name,
    constraint_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_schema = 'public'
ORDER BY table_name, constraint_type;

SELECT
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
