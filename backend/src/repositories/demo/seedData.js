import bcrypt from 'bcryptjs';
import { obtenerFechaHoyISO, sumarDiasAFechaISO } from '../../utils/dates.js';

const PASSWORD_DEMO_HASH = bcrypt.hashSync('Biblio2026!', 10);

export function generarDatosInicialesDemo() {
  const hoy = obtenerFechaHoyISO();

  const usuarios = [
    {
      id: 1,
      matricula: 'BIB-0001',
      nombre: 'Elena',
      apellidos: 'Vargas Mendoza',
      correo: 'elena.vargas@biblionube.edu.mx',
      rol: 'bibliotecario',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-08-15T09:00:00.000Z',
      actualizado_en: '2026-08-15T09:00:00.000Z'
    },
    {
      id: 2,
      matricula: 'BIB-0002',
      nombre: 'Roberto',
      apellidos: 'Salazar Ibarra',
      correo: 'roberto.salazar@biblionube.edu.mx',
      rol: 'bibliotecario',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-08-16T10:30:00.000Z',
      actualizado_en: '2026-08-16T10:30:00.000Z'
    },
    {
      id: 3,
      matricula: 'ALU-202601',
      nombre: 'Carlos',
      apellidos: 'Ramírez Torres',
      correo: 'carlos.ramirez@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-01T08:15:00.000Z',
      actualizado_en: '2026-09-01T08:15:00.000Z'
    },
    {
      id: 4,
      matricula: 'ALU-202602',
      nombre: 'Sofía',
      apellidos: 'Hernández Luna',
      correo: 'sofia.hernandez@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-01T08:45:00.000Z',
      actualizado_en: '2026-09-01T08:45:00.000Z'
    },
    {
      id: 5,
      matricula: 'ALU-202603',
      nombre: 'Diego',
      apellidos: 'Morales Castillo',
      correo: 'diego.morales@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-02T11:00:00.000Z',
      actualizado_en: '2026-09-02T11:00:00.000Z'
    },
    {
      id: 6,
      matricula: 'ALU-202604',
      nombre: 'Valeria',
      apellidos: 'Ortega Ríos',
      correo: 'valeria.ortega@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-03T12:20:00.000Z',
      actualizado_en: '2026-09-03T12:20:00.000Z'
    },
    {
      id: 7,
      matricula: 'ALU-202605',
      nombre: 'Alejandro',
      apellidos: 'Cruz Pineda',
      correo: 'alejandro.cruz@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-04T09:10:00.000Z',
      actualizado_en: '2026-09-04T09:10:00.000Z'
    },
    {
      id: 8,
      matricula: 'ALU-202606',
      nombre: 'Fernanda',
      apellidos: 'Núñez Soto',
      correo: 'fernanda.nunez@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: true,
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-05T14:00:00.000Z',
      actualizado_en: '2026-09-05T14:00:00.000Z'
    },
    {
      id: 9,
      matricula: 'ALU-202607',
      nombre: 'Mateo',
      apellidos: 'Guzmán Lara',
      correo: 'mateo.guzman@alumno.biblionube.edu.mx',
      rol: 'alumno',
      activo: false, // Usuario inactivo para probar restricción de préstamos
      password_hash: PASSWORD_DEMO_HASH,
      creado_en: '2026-09-06T16:30:00.000Z',
      actualizado_en: '2026-10-01T10:00:00.000Z'
    }
  ];

  const categorias = [
    { id: 1, nombre: 'Ingeniería de Software y Computación', creado_en: '2026-08-20T10:00:00.000Z' },
    { id: 2, nombre: 'Bases de Datos y Ciencia de Datos', creado_en: '2026-08-20T10:05:00.000Z' },
    { id: 3, nombre: 'Inteligencia Artificial', creado_en: '2026-08-20T10:10:00.000Z' },
    { id: 4, nombre: 'Matemáticas y Algoritmos', creado_en: '2026-08-20T10:15:00.000Z' },
    { id: 5, nombre: 'Literatura Hispanoamericana', creado_en: '2026-08-20T10:20:00.000Z' },
    { id: 6, nombre: 'Divulgación Científica', creado_en: '2026-08-20T10:25:00.000Z' }
  ];

  const autores = [
    { id: 1, nombre: 'Robert C. Martin', creado_en: '2026-08-21T09:00:00.000Z' },
    { id: 2, nombre: 'Martin Kleppmann', creado_en: '2026-08-21T09:05:00.000Z' },
    { id: 3, nombre: 'Abraham Silberschatz', creado_en: '2026-08-21T09:10:00.000Z' },
    { id: 4, nombre: 'Henry F. Korth', creado_en: '2026-08-21T09:15:00.000Z' },
    { id: 5, nombre: 'Thomas H. Cormen', creado_en: '2026-08-21T09:20:00.000Z' },
    { id: 6, nombre: 'Stuart Russell', creado_en: '2026-08-21T09:25:00.000Z' },
    { id: 7, nombre: 'Peter Norvig', creado_en: '2026-08-21T09:30:00.000Z' },
    { id: 8, nombre: 'Gabriel García Márquez', creado_en: '2026-08-21T09:35:00.000Z' },
    { id: 9, nombre: 'Juan Rulfo', creado_en: '2026-08-21T09:40:00.000Z' },
    { id: 10, nombre: 'Carl Sagan', creado_en: '2026-08-21T09:45:00.000Z' }
  ];

  const libros = [
    {
      id: 1,
      isbn: '9780132350884',
      titulo: 'Clean Code: Manual de Desarrollo Ágil de Software',
      editorial: 'Prentice Hall',
      anio_publicacion: 2008,
      categoria_id: 1,
      creado_en: '2026-08-25T10:00:00.000Z',
      actualizado_en: '2026-08-25T10:00:00.000Z'
    },
    {
      id: 2,
      isbn: '9781449373320',
      titulo: 'Diseño de Aplicaciones Intensivas en Datos',
      editorial: "O'Reilly Media",
      anio_publicacion: 2017,
      categoria_id: 2,
      creado_en: '2026-08-25T10:10:00.000Z',
      actualizado_en: '2026-08-25T10:10:00.000Z'
    },
    {
      id: 3,
      isbn: '9780078022159',
      titulo: 'Fundamentos de Bases de Datos',
      editorial: 'McGraw-Hill',
      anio_publicacion: 2020,
      categoria_id: 2,
      creado_en: '2026-08-25T10:20:00.000Z',
      actualizado_en: '2026-08-25T10:20:00.000Z'
    },
    {
      id: 4,
      isbn: '9780262046305',
      titulo: 'Introducción a los Algoritmos (CLRS)',
      editorial: 'MIT Press',
      anio_publicacion: 2022,
      categoria_id: 4,
      creado_en: '2026-08-25T10:30:00.000Z',
      actualizado_en: '2026-08-25T10:30:00.000Z'
    },
    {
      id: 5,
      isbn: '9780134610993',
      titulo: 'Inteligencia Artificial: Un Enfoque Moderno',
      editorial: 'Pearson Educación',
      anio_publicacion: 2021,
      categoria_id: 3,
      creado_en: '2026-08-25T10:40:00.000Z',
      actualizado_en: '2026-08-25T10:40:00.000Z'
    },
    {
      id: 6,
      isbn: '9780134494166',
      titulo: 'Arquitectura Limpia: Guía de Estructura y Diseño de Software',
      editorial: 'Prentice Hall',
      anio_publicacion: 2017,
      categoria_id: 1,
      creado_en: '2026-08-25T10:50:00.000Z',
      actualizado_en: '2026-08-25T10:50:00.000Z'
    },
    {
      id: 7,
      isbn: '9788497592208',
      titulo: 'Cien Años de Soledad',
      editorial: 'Editorial Sudamericana',
      anio_publicacion: 1967,
      categoria_id: 5,
      creado_en: '2026-08-25T11:00:00.000Z',
      actualizado_en: '2026-08-25T11:00:00.000Z'
    },
    {
      id: 8,
      isbn: '9789681609399',
      titulo: 'Pedro Páramo',
      editorial: 'Fondo de Cultura Económica',
      anio_publicacion: 1955,
      categoria_id: 5,
      creado_en: '2026-08-25T11:10:00.000Z',
      actualizado_en: '2026-08-25T11:10:00.000Z'
    },
    {
      id: 9,
      isbn: '9780345539434',
      titulo: 'Cosmos: Evolución Cósmica y Civilización',
      editorial: 'Editorial Planeta',
      anio_publicacion: 1980,
      categoria_id: 6,
      creado_en: '2026-08-25T11:20:00.000Z',
      actualizado_en: '2026-08-25T11:20:00.000Z'
    },
    {
      id: 10,
      isbn: '9781492056812',
      titulo: 'MongoDB: La Guía Definitiva de Bases Documentales',
      editorial: "O'Reilly Media",
      anio_publicacion: 2020,
      categoria_id: 2,
      creado_en: '2026-08-25T11:30:00.000Z',
      actualizado_en: '2026-08-25T11:30:00.000Z'
    },
    {
      id: 11,
      isbn: '9780135957059',
      titulo: 'El Programador Pragmático: De Aprendiz a Maestro',
      editorial: 'Addison-Wesley',
      anio_publicacion: 2019,
      categoria_id: 1,
      creado_en: '2026-08-25T11:40:00.000Z',
      actualizado_en: '2026-08-25T11:40:00.000Z'
    },
    {
      id: 12,
      isbn: '9780262035613',
      titulo: 'Deep Learning: Fundamentos de Aprendizaje Profundo',
      editorial: 'MIT Press',
      anio_publicacion: 2016,
      categoria_id: 3,
      creado_en: '2026-08-25T11:50:00.000Z',
      actualizado_en: '2026-08-25T11:50:00.000Z'
    }
  ];

  const libros_autores = [
    { libro_id: 1, autor_id: 1 },
    { libro_id: 2, autor_id: 2 },
    { libro_id: 3, autor_id: 3 },
    { libro_id: 3, autor_id: 4 },
    { libro_id: 4, autor_id: 5 },
    { libro_id: 5, autor_id: 6 },
    { libro_id: 5, autor_id: 7 },
    { libro_id: 6, autor_id: 1 },
    { libro_id: 7, autor_id: 8 },
    { libro_id: 8, autor_id: 9 },
    { libro_id: 9, autor_id: 10 },
    { libro_id: 10, autor_id: 2 },
    { libro_id: 11, autor_id: 1 },
    { libro_id: 12, autor_id: 6 },
    { libro_id: 12, autor_id: 7 }
  ];

  const ejemplares = [
    { id: 1, libro_id: 1, codigo_inventario: 'INV-CC-001', estado: 'prestado', creado_en: '2026-08-26T09:00:00.000Z', actualizado_en: '2026-10-16T09:00:00.000Z' },
    { id: 2, libro_id: 1, codigo_inventario: 'INV-CC-002', estado: 'disponible', creado_en: '2026-08-26T09:05:00.000Z', actualizado_en: '2026-08-26T09:05:00.000Z' },
    { id: 3, libro_id: 1, codigo_inventario: 'INV-CC-003', estado: 'disponible', creado_en: '2026-08-26T09:10:00.000Z', actualizado_en: '2026-08-26T09:10:00.000Z' },
    { id: 4, libro_id: 2, codigo_inventario: 'INV-DA-001', estado: 'prestado', creado_en: '2026-08-26T09:15:00.000Z', actualizado_en: '2026-10-20T09:15:00.000Z' },
    { id: 5, libro_id: 2, codigo_inventario: 'INV-DA-002', estado: 'disponible', creado_en: '2026-08-26T09:20:00.000Z', actualizado_en: '2026-08-26T09:20:00.000Z' },
    { id: 6, libro_id: 3, codigo_inventario: 'INV-BD-001', estado: 'prestado', creado_en: '2026-08-26T09:25:00.000Z', actualizado_en: '2026-10-28T09:25:00.000Z' },
    { id: 7, libro_id: 3, codigo_inventario: 'INV-BD-002', estado: 'disponible', creado_en: '2026-08-26T09:30:00.000Z', actualizado_en: '2026-08-26T09:30:00.000Z' },
    { id: 8, libro_id: 3, codigo_inventario: 'INV-BD-003', estado: 'mantenimiento', creado_en: '2026-08-26T09:35:00.000Z', actualizado_en: '2026-10-05T09:35:00.000Z' },
    { id: 9, libro_id: 4, codigo_inventario: 'INV-AL-001', estado: 'disponible', creado_en: '2026-08-26T09:40:00.000Z', actualizado_en: '2026-08-26T09:40:00.000Z' },
    { id: 10, libro_id: 4, codigo_inventario: 'INV-AL-002', estado: 'prestado', creado_en: '2026-08-26T09:45:00.000Z', actualizado_en: '2026-10-12T09:45:00.000Z' },
    { id: 11, libro_id: 5, codigo_inventario: 'INV-IA-001', estado: 'disponible', creado_en: '2026-08-26T09:50:00.000Z', actualizado_en: '2026-08-26T09:50:00.000Z' },
    { id: 12, libro_id: 5, codigo_inventario: 'INV-IA-002', estado: 'disponible', creado_en: '2026-08-26T09:55:00.000Z', actualizado_en: '2026-08-26T09:55:00.000Z' },
    { id: 13, libro_id: 6, codigo_inventario: 'INV-ARQ-001', estado: 'prestado', creado_en: '2026-08-26T10:00:00.000Z', actualizado_en: '2026-10-30T10:00:00.000Z' },
    { id: 14, libro_id: 6, codigo_inventario: 'INV-ARQ-002', estado: 'disponible', creado_en: '2026-08-26T10:05:00.000Z', actualizado_en: '2026-08-26T10:05:00.000Z' },
    { id: 15, libro_id: 7, codigo_inventario: 'INV-CAS-001', estado: 'disponible', creado_en: '2026-08-26T10:10:00.000Z', actualizado_en: '2026-08-26T10:10:00.000Z' },
    { id: 16, libro_id: 7, codigo_inventario: 'INV-CAS-002', estado: 'baja', creado_en: '2026-08-26T10:15:00.000Z', actualizado_en: '2026-09-19T10:15:00.000Z' },
    { id: 17, libro_id: 8, codigo_inventario: 'INV-PP-001', estado: 'disponible', creado_en: '2026-08-26T10:20:00.000Z', actualizado_en: '2026-08-26T10:20:00.000Z' },
    { id: 18, libro_id: 9, codigo_inventario: 'INV-COS-001', estado: 'disponible', creado_en: '2026-08-26T10:25:00.000Z', actualizado_en: '2026-08-26T10:25:00.000Z' },
    { id: 19, libro_id: 10, codigo_inventario: 'INV-MDB-001', estado: 'disponible', creado_en: '2026-08-26T10:30:00.000Z', actualizado_en: '2026-08-26T10:30:00.000Z' },
    { id: 20, libro_id: 10, codigo_inventario: 'INV-MDB-002', estado: 'disponible', creado_en: '2026-08-26T10:35:00.000Z', actualizado_en: '2026-08-26T10:35:00.000Z' },
    { id: 21, libro_id: 11, codigo_inventario: 'INV-PRG-001', estado: 'disponible', creado_en: '2026-08-26T10:40:00.000Z', actualizado_en: '2026-08-26T10:40:00.000Z' },
    { id: 22, libro_id: 12, codigo_inventario: 'INV-DL-001', estado: 'disponible', creado_en: '2026-08-26T10:45:00.000Z', actualizado_en: '2026-08-26T10:45:00.000Z' }
  ];

  // Préstamos: incluye vencidos, activos próximos a vencer y devueltos en meses previos
  const prestamos = [
    {
      id: 1,
      usuario_id: 3, // Carlos Ramírez
      ejemplar_id: 1, // Clean Code INV-CC-001
      fecha_prestamo: sumarDiasAFechaISO(hoy, -18),
      fecha_limite: sumarDiasAFechaISO(hoy, -8),
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: '2026-10-16T09:00:00.000Z',
      actualizado_en: '2026-10-16T09:00:00.000Z'
    },
    {
      id: 2,
      usuario_id: 4, // Sofía Hernández
      ejemplar_id: 4, // Diseño de Aplicaciones Intensivas en Datos INV-DA-001
      fecha_prestamo: sumarDiasAFechaISO(hoy, -14),
      fecha_limite: sumarDiasAFechaISO(hoy, -4),
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: '2026-10-20T10:30:00.000Z',
      actualizado_en: '2026-10-20T10:30:00.000Z'
    },
    {
      id: 3,
      usuario_id: 5, // Diego Morales
      ejemplar_id: 10, // Introducción a los Algoritmos INV-AL-002
      fecha_prestamo: sumarDiasAFechaISO(hoy, -22),
      fecha_limite: sumarDiasAFechaISO(hoy, -12),
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: '2026-10-12T11:15:00.000Z',
      actualizado_en: '2026-10-12T11:15:00.000Z'
    },
    {
      id: 4,
      usuario_id: 6, // Valeria Ortega (Próximo a vencer en 2 días)
      ejemplar_id: 6, // Fundamentos de Bases de Datos INV-BD-001
      fecha_prestamo: sumarDiasAFechaISO(hoy, -5),
      fecha_limite: sumarDiasAFechaISO(hoy, 2),
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: '2026-10-29T13:00:00.000Z',
      actualizado_en: '2026-10-29T13:00:00.000Z'
    },
    {
      id: 5,
      usuario_id: 7, // Alejandro Cruz (Vigente con holgura)
      ejemplar_id: 13, // Arquitectura Limpia INV-ARQ-001
      fecha_prestamo: sumarDiasAFechaISO(hoy, -2),
      fecha_limite: sumarDiasAFechaISO(hoy, 8),
      fecha_devolucion: null,
      estado: 'activo',
      creado_en: '2026-11-01T10:00:00.000Z',
      actualizado_en: '2026-11-01T10:00:00.000Z'
    },
    {
      id: 6,
      usuario_id: 3,
      ejemplar_id: 2,
      fecha_prestamo: '2026-07-10',
      fecha_limite: '2026-07-20',
      fecha_devolucion: '2026-07-18',
      estado: 'devuelto',
      creado_en: '2026-07-10T09:00:00.000Z',
      actualizado_en: '2026-07-18T15:00:00.000Z'
    },
    {
      id: 7,
      usuario_id: 4,
      ejemplar_id: 5,
      fecha_prestamo: '2026-08-05',
      fecha_limite: '2026-08-15',
      fecha_devolucion: '2026-08-14',
      estado: 'devuelto',
      creado_en: '2026-08-05T11:00:00.000Z',
      actualizado_en: '2026-08-14T16:30:00.000Z'
    },
    {
      id: 8,
      usuario_id: 5,
      ejemplar_id: 7,
      fecha_prestamo: '2026-08-18',
      fecha_limite: '2026-08-28',
      fecha_devolucion: '2026-08-27',
      estado: 'devuelto',
      creado_en: '2026-08-18T10:00:00.000Z',
      actualizado_en: '2026-08-27T14:20:00.000Z'
    },
    {
      id: 9,
      usuario_id: 6,
      ejemplar_id: 11,
      fecha_prestamo: '2026-09-08',
      fecha_limite: '2026-09-18',
      fecha_devolucion: '2026-09-17',
      estado: 'devuelto',
      creado_en: '2026-09-08T12:00:00.000Z',
      actualizado_en: '2026-09-17T11:00:00.000Z'
    },
    {
      id: 10,
      usuario_id: 8,
      ejemplar_id: 15,
      fecha_prestamo: '2026-09-14',
      fecha_limite: '2026-09-24',
      fecha_devolucion: '2026-09-22',
      estado: 'devuelto',
      creado_en: '2026-09-14T09:30:00.000Z',
      actualizado_en: '2026-09-22T17:15:00.000Z'
    },
    {
      id: 11,
      usuario_id: 7,
      ejemplar_id: 19,
      fecha_prestamo: '2026-09-22',
      fecha_limite: '2026-10-02',
      fecha_devolucion: '2026-10-01',
      estado: 'devuelto',
      creado_en: '2026-09-22T10:15:00.000Z',
      actualizado_en: '2026-10-01T13:40:00.000Z'
    },
    {
      id: 12,
      usuario_id: 4,
      ejemplar_id: 9,
      fecha_prestamo: '2026-10-03',
      fecha_limite: '2026-10-13',
      fecha_devolucion: '2026-10-11',
      estado: 'devuelto',
      creado_en: '2026-10-03T14:00:00.000Z',
      actualizado_en: '2026-10-11T16:10:00.000Z'
    }
  ];

  // Colección MongoDB: resenas
  const resenas = [
    {
      _id: '6720a1000000000000000001',
      libro_id: 1,
      usuario_id: 3,
      calificacion: 5,
      comentario:
        'Lectura indispensable para cualquier estudiante de ingeniería de software. Los capítulos sobre funciones limpias, nombres con intención y pruebas unitarias cambiaron radicalmente la calidad de mis proyectos.',
      etiquetas: ['codigo-limpio', 'buenas-practicas', 'refactorizacion'],
      respuestas: [
        {
          usuario_id: 4,
          comentario:
            'Totalmente de acuerdo, el capítulo sobre manejo de errores me sirvió muchísimo para estructurar nuestra API en Express.',
          creado_en: '2026-10-12T14:30:00.000Z'
        },
        {
          usuario_id: 1,
          comentario:
            'Excelente reseña, Carlos. Contamos con tres ejemplares en el acervo para consulta de todo el grupo.',
          creado_en: '2026-10-13T09:15:00.000Z'
        }
      ],
      creado_en: '2026-10-10T18:20:00.000Z'
    },
    {
      _id: '6720a1000000000000000002',
      libro_id: 2,
      usuario_id: 4,
      calificacion: 5,
      comentario:
        'El mejor libro para entender por qué las arquitecturas híbridas que combinan bases relacionales (PostgreSQL) con bases documentales (MongoDB) son el estándar en sistemas modernos en la nube.',
      etiquetas: ['bases-de-datos', 'arquitectura-hibrida', 'nube'],
      respuestas: [
        {
          usuario_id: 5,
          comentario: 'La comparación entre modelos relacionales y de documentos en el capítulo 2 es extraordinaria.',
          creado_en: '2026-10-18T11:40:00.000Z'
        }
      ],
      creado_en: '2026-10-16T16:00:00.000Z'
    },
    {
      _id: '6720a1000000000000000003',
      libro_id: 3,
      usuario_id: 5,
      calificacion: 4,
      comentario:
        'Muy completo para dominar el diseño entidad-relación, formas normales, integridad referencial y transacciones ACID en motores SQL.',
      etiquetas: ['sql', 'modelo-relacional', 'normalizacion'],
      respuestas: [],
      creado_en: '2026-10-20T12:10:00.000Z'
    },
    {
      _id: '6720a1000000000000000004',
      libro_id: 4,
      usuario_id: 7,
      calificacion: 5,
      comentario:
        'Una referencia matemática y algorítmica rigurosa. Los capítulos de árboles balanceados y grafos son fundamentales.',
      etiquetas: ['algoritmos', 'estructuras-de-datos', 'complejidad'],
      respuestas: [],
      creado_en: '2026-10-21T15:00:00.000Z'
    },
    {
      _id: '6720a1000000000000000005',
      libro_id: 5,
      usuario_id: 6,
      calificacion: 5,
      comentario:
        'Una obra maestra sobre inteligencia artificial, desde agentes racionales y búsqueda heurística hasta aprendizaje profundo y procesamiento de lenguaje natural.',
      etiquetas: ['inteligencia-artificial', 'machine-learning', 'agentes'],
      respuestas: [],
      creado_en: '2026-10-22T17:05:00.000Z'
    },
    {
      _id: '6720a1000000000000000006',
      libro_id: 6,
      usuario_id: 3,
      calificacion: 4,
      comentario:
        'Explica con mucha claridad la separación de responsabilidades en controladores, servicios y repositorios independientes de la base de datos.',
      etiquetas: ['arquitectura-limpia', 'solid', 'capas'],
      respuestas: [],
      creado_en: '2026-10-24T13:30:00.000Z'
    },
    {
      _id: '6720a1000000000000000007',
      libro_id: 7,
      usuario_id: 8,
      calificacion: 5,
      comentario:
        'Una joya imprescindible de la literatura latinoamericana. La historia de Macondo y la familia Buendía te atrapa desde la primera página.',
      etiquetas: ['realismo-magico', 'literatura', 'clasico'],
      respuestas: [
        {
          usuario_id: 6,
          comentario: 'Mi novela favorita del catálogo literario de la biblioteca.',
          creado_en: '2026-10-26T10:15:00.000Z'
        }
      ],
      creado_en: '2026-10-25T15:45:00.000Z'
    },
    {
      _id: '6720a1000000000000000008',
      libro_id: 10,
      usuario_id: 4,
      calificacion: 5,
      comentario:
        'Excelente guía práctica para modelado de documentos, esquemas JSON, índices compuestos y tuberías de agregación en MongoDB Atlas.',
      etiquetas: ['mongodb', 'nosql', 'agregaciones'],
      respuestas: [],
      creado_en: '2026-10-28T10:30:00.000Z'
    }
  ];

  // Colección MongoDB: actividad (busqueda y visita)
  const actividad = [
    { _id: '6720b2000000000000000001', usuario_id: 3, tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: '2026-10-24T09:00:00.000Z' },
    { _id: '6720b2000000000000000002', usuario_id: 4, tipo: 'busqueda', detalle: { termino: 'clean code' }, creado_en: '2026-10-24T10:15:00.000Z' },
    { _id: '6720b2000000000000000003', usuario_id: 5, tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: '2026-10-25T11:20:00.000Z' },
    { _id: '6720b2000000000000000004', usuario_id: 6, tipo: 'busqueda', detalle: { termino: 'inteligencia artificial' }, creado_en: '2026-10-25T14:00:00.000Z' },
    { _id: '6720b2000000000000000005', usuario_id: 7, tipo: 'busqueda', detalle: { termino: 'mongodb' }, creado_en: '2026-10-26T16:30:00.000Z' },
    { _id: '6720b2000000000000000006', usuario_id: 3, tipo: 'busqueda', detalle: { termino: 'algoritmos' }, creado_en: '2026-10-27T08:45:00.000Z' },
    { _id: '6720b2000000000000000007', usuario_id: 8, tipo: 'busqueda', detalle: { termino: 'clean code' }, creado_en: '2026-10-28T12:10:00.000Z' },
    { _id: '6720b2000000000000000008', usuario_id: 4, tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: '2026-10-29T09:30:00.000Z' },
    { _id: '6720b2000000000000000009', usuario_id: 6, tipo: 'busqueda', detalle: { termino: 'arquitectura limpia' }, creado_en: '2026-10-30T11:00:00.000Z' },
    { _id: '6720b2000000000000000010', usuario_id: 5, tipo: 'busqueda', detalle: { termino: 'clean code' }, creado_en: '2026-10-31T15:20:00.000Z' },
    { _id: '6720b2000000000000000011', usuario_id: 7, tipo: 'busqueda', detalle: { termino: 'bases de datos' }, creado_en: '2026-11-01T10:40:00.000Z' },
    { _id: '6720b2000000000000000012', usuario_id: 8, tipo: 'busqueda', detalle: { termino: 'cien anos de soledad' }, creado_en: '2026-11-02T13:15:00.000Z' },

    // Visitas a libros (detalle.libro_id)
    { _id: '6720b2000000000000000013', usuario_id: 3, tipo: 'visita', detalle: { libro_id: 1 }, creado_en: '2026-10-24T09:05:00.000Z' },
    { _id: '6720b2000000000000000014', usuario_id: 4, tipo: 'visita', detalle: { libro_id: 1 }, creado_en: '2026-10-24T10:20:00.000Z' },
    { _id: '6720b2000000000000000015', usuario_id: 5, tipo: 'visita', detalle: { libro_id: 2 }, creado_en: '2026-10-25T11:25:00.000Z' },
    { _id: '6720b2000000000000000016', usuario_id: 6, tipo: 'visita', detalle: { libro_id: 2 }, creado_en: '2026-10-25T15:00:00.000Z' },
    { _id: '6720b2000000000000000017', usuario_id: 7, tipo: 'visita', detalle: { libro_id: 3 }, creado_en: '2026-10-26T13:10:00.000Z' },
    { _id: '6720b2000000000000000018', usuario_id: 3, tipo: 'visita', detalle: { libro_id: 2 }, creado_en: '2026-10-27T10:00:00.000Z' },
    { _id: '6720b2000000000000000019', usuario_id: 8, tipo: 'visita', detalle: { libro_id: 5 }, creado_en: '2026-10-28T17:40:00.000Z' },
    { _id: '6720b2000000000000000020', usuario_id: 4, tipo: 'visita', detalle: { libro_id: 10 }, creado_en: '2026-10-29T11:15:00.000Z' },
    { _id: '6720b2000000000000000021', usuario_id: 6, tipo: 'visita', detalle: { libro_id: 1 }, creado_en: '2026-10-30T14:20:00.000Z' },
    { _id: '6720b2000000000000000022', usuario_id: 5, tipo: 'visita', detalle: { libro_id: 4 }, creado_en: '2026-10-31T16:10:00.000Z' },
    { _id: '6720b2000000000000000023', usuario_id: 7, tipo: 'visita', detalle: { libro_id: 1 }, creado_en: '2026-11-01T09:50:00.000Z' },
    { _id: '6720b2000000000000000024', usuario_id: 8, tipo: 'visita', detalle: { libro_id: 7 }, creado_en: '2026-11-01T12:30:00.000Z' },
    { _id: '6720b2000000000000000025', usuario_id: 3, tipo: 'visita', detalle: { libro_id: 6 }, creado_en: '2026-11-02T10:15:00.000Z' },
    { _id: '6720b2000000000000000026', usuario_id: 4, tipo: 'visita', detalle: { libro_id: 3 }, creado_en: '2026-11-02T15:45:00.000Z' }
  ];

  return {
    usuarios,
    categorias,
    autores,
    libros,
    libros_autores,
    ejemplares,
    prestamos,
    resenas,
    actividad
  };
}
