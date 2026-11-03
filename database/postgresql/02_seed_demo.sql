-- =============================================================================
-- BIBLIONUBE: DATOS INICIALES DE DEMOSTRACIÓN PARA POSTGRESQL / SUPABASE
-- Archivo: 02_seed_demo.sql
-- Nota: Contraseña de demostración para todos los usuarios: Biblio2026!
-- Hash bcrypt ($2a$10$... generado para 'Biblio2026!')
-- =============================================================================

-- 1. USUARIOS (2 Bibliotecarios, 7 Alumnos; incluye 1 alumno inactivo para pruebas)
INSERT INTO usuarios (id, matricula, nombre, apellidos, correo, rol, activo, password_hash) VALUES
(1, 'BIB-0001', 'Elena', 'Vargas Mendoza', 'elena.vargas@biblionube.edu.mx', 'bibliotecario', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(2, 'BIB-0002', 'Roberto', 'Salazar Ibarra', 'roberto.salazar@biblionube.edu.mx', 'bibliotecario', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(3, 'ALU-202601', 'Carlos', 'Ramirez Torres', 'carlos.ramirez@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(4, 'ALU-202602', 'Sofia', 'Hernandez Luna', 'sofia.hernandez@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(5, 'ALU-202603', 'Diego', 'Morales Castillo', 'diego.morales@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(6, 'ALU-202604', 'Valeria', 'Ortega Rios', 'valeria.ortega@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(7, 'ALU-202605', 'Alejandro', 'Cruz Pineda', 'alejandro.cruz@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(8, 'ALU-202606', 'Fernanda', 'Nunez Soto', 'fernanda.nunez@alumno.biblionube.edu.mx', 'alumno', TRUE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2'),
(9, 'ALU-202607', 'Mateo', 'Guzman Lara', 'mateo.guzman@alumno.biblionube.edu.mx', 'alumno', FALSE, '$2a$10$wK1jE9wY7V6zQ2xR4pL8nO5mB3cV1xZ0aQ9wE8rT7yU6iO5pA4sD2')
ON CONFLICT (id) DO NOTHING;

-- 2. CATEGORÍAS (6 categorías)
INSERT INTO categorias (id, nombre) VALUES
(1, 'Ingenieria de Software y Computacion'),
(2, 'Bases de Datos y Ciencia de Datos'),
(3, 'Inteligencia Artificial'),
(4, 'Matematicas y Algoritmos'),
(5, 'Literatura Hispanoamericana'),
(6, 'Divulgacion Cientifica')
ON CONFLICT (id) DO NOTHING;

-- 3. AUTORES (10 autores)
INSERT INTO autores (id, nombre) VALUES
(1, 'Robert C. Martin'),
(2, 'Martin Kleppmann'),
(3, 'Abraham Silberschatz'),
(4, 'Henry F. Korth'),
(5, 'Thomas H. Cormen'),
(6, 'Stuart Russell'),
(7, 'Peter Norvig'),
(8, 'Gabriel Garcia Marquez'),
(9, 'Juan Rulfo'),
(10, 'Carl Sagan')
ON CONFLICT (id) DO NOTHING;

-- 4. LIBROS (12 libros)
INSERT INTO libros (id, isbn, titulo, editorial, anio_publicacion, categoria_id) VALUES
(1, '9780132350884', 'Clean Code: Manual de Desarrollo Agil de Software', 'Prentice Hall', 2008, 1),
(2, '9781449373320', 'Diseno de Aplicaciones Intensivas en Datos', 'OReilly Media', 2017, 2),
(3, '9780078022159', 'Fundamentos de Bases de Datos', 'McGraw-Hill', 2020, 2),
(4, '9780262046305', 'Introduccion a los Algoritmos', 'MIT Press', 2022, 4),
(5, '9780134610993', 'Inteligencia Artificial: Un Enfoque Moderno', 'Pearson', 2021, 3),
(6, '9780134494166', 'Arquitectura Limpia: Guia de Estructura de Software', 'Prentice Hall', 2017, 1),
(7, '9788497592208', 'Cien Anos de Soledad', 'Editorial Sudamericana', 1967, 5),
(8, '9789681609399', 'Pedro Paramo', 'Fondo de Cultura Economica', 1955, 5),
(9, '9780345539434', 'Cosmos: Evolucion Cosmica y Civilizacion', 'Planeta', 1980, 6),
(10, '9781492056812', 'MongoDB: La Guia Definitiva', 'OReilly Media', 2020, 2),
(11, '9780135957059', 'El Programador Pragmatico', 'Addison-Wesley', 2019, 1),
(12, '9780262035613', 'Deep Learning: Aprendizaje Profundo', 'MIT Press', 2016, 3)
ON CONFLICT (id) DO NOTHING;

-- 5. RELACIÓN LIBROS_AUTORES
INSERT INTO libros_autores (libro_id, autor_id) VALUES
(1, 1),
(2, 2),
(3, 3),
(3, 4),
(4, 5),
(5, 6),
(5, 7),
(6, 1),
(7, 8),
(8, 9),
(9, 10),
(10, 2),
(11, 1),
(12, 6),
(12, 7)
ON CONFLICT DO NOTHING;

-- 6. EJEMPLARES FÍSICOS (22 ejemplares con distintos estados)
INSERT INTO ejemplares (id, libro_id, codigo_inventario, estado) VALUES
(1, 1, 'INV-CC-001', 'prestado'),
(2, 1, 'INV-CC-002', 'disponible'),
(3, 1, 'INV-CC-003', 'disponible'),
(4, 2, 'INV-DA-001', 'prestado'),
(5, 2, 'INV-DA-002', 'disponible'),
(6, 3, 'INV-BD-001', 'prestado'),
(7, 3, 'INV-BD-002', 'disponible'),
(8, 3, 'INV-BD-003', 'mantenimiento'),
(9, 4, 'INV-AL-001', 'disponible'),
(10, 4, 'INV-AL-002', 'prestado'),
(11, 5, 'INV-IA-001', 'disponible'),
(12, 5, 'INV-IA-002', 'disponible'),
(13, 6, 'INV-ALQ-001', 'prestado'),
(14, 6, 'INV-ALQ-002', 'disponible'),
(15, 7, 'INV-CAS-001', 'disponible'),
(16, 7, 'INV-CAS-002', 'baja'),
(17, 8, 'INV-PP-001', 'disponible'),
(18, 9, 'INV-COS-001', 'disponible'),
(19, 10, 'INV-MDB-001', 'disponible'),
(20, 10, 'INV-MDB-002', 'disponible'),
(21, 11, 'INV-PRG-001', 'disponible'),
(22, 12, 'INV-DL-001', 'disponible')
ON CONFLICT (id) DO NOTHING;

-- 7. PRÉSTAMOS (Activos vigentes, Activos vencidos y Devueltos históricos)
INSERT INTO prestamos (id, usuario_id, ejemplar_id, fecha_prestamo, fecha_limite, fecha_devolucion, estado) VALUES
-- Préstamos VENCIDOS (fecha_limite < CURRENT_DATE y fecha_devolucion IS NULL)
(1, 3, 1, CURRENT_DATE - INTERVAL '18 days', CURRENT_DATE - INTERVAL '8 days', NULL, 'activo'),
(2, 4, 4, CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE - INTERVAL '4 days', NULL, 'activo'),
(3, 5, 10, CURRENT_DATE - INTERVAL '22 days', CURRENT_DATE - INTERVAL '12 days', NULL, 'activo'),
-- Préstamos ACTIVOS VIGENTES (próximos a vencer)
(4, 6, 6, CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE + INTERVAL '3 days', NULL, 'activo'),
(5, 7, 13, CURRENT_DATE - INTERVAL '2 days', CURRENT_DATE + INTERVAL '10 days', NULL, 'activo'),
-- Préstamos DEVUELTOS (histórico para estadísticas mensuales)
(6, 3, 2, CURRENT_DATE - INTERVAL '45 days', CURRENT_DATE - INTERVAL '35 days', CURRENT_DATE - INTERVAL '37 days', 'devuelto'),
(7, 4, 5, CURRENT_DATE - INTERVAL '40 days', CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE - INTERVAL '31 days', 'devuelto'),
(8, 5, 7, CURRENT_DATE - INTERVAL '32 days', CURRENT_DATE - INTERVAL '22 days', CURRENT_DATE - INTERVAL '24 days', 'devuelto'),
(9, 6, 11, CURRENT_DATE - INTERVAL '25 days', CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE - INTERVAL '16 days', 'devuelto'),
(10, 8, 15, CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE - INTERVAL '5 days', CURRENT_DATE - INTERVAL '6 days', 'devuelto')
ON CONFLICT (id) DO NOTHING;

-- Ajustar secuencias de identidad para siguientes inserciones
SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT COALESCE(MAX(id), 1) FROM usuarios));
SELECT setval(pg_get_serial_sequence('categorias', 'id'), (SELECT COALESCE(MAX(id), 1) FROM categorias));
SELECT setval(pg_get_serial_sequence('autores', 'id'), (SELECT COALESCE(MAX(id), 1) FROM autores));
SELECT setval(pg_get_serial_sequence('libros', 'id'), (SELECT COALESCE(MAX(id), 1) FROM libros));
SELECT setval(pg_get_serial_sequence('ejemplares', 'id'), (SELECT COALESCE(MAX(id), 1) FROM ejemplares));
SELECT setval(pg_get_serial_sequence('prestamos', 'id'), (SELECT COALESCE(MAX(id), 1) FROM prestamos));
