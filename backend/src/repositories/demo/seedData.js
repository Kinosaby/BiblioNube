import bcrypt from 'bcryptjs';

const PASSWORD_INICIAL_HASH = bcrypt.hashSync('Biblio2026!', 10);

/**
 * Estado inicial limpio para operación real.
 * Únicamente incluye la cuenta base de Administrador Bibliotecario
 * para permitir el primer acceso al sistema y dar de alta el acervo real.
 */
export function generarDatosInicialesDemo() {
  const ahora = new Date().toISOString();

  const usuarios = [
    {
      id: 1,
      matricula: 'ADMIN-001',
      nombre: 'Administrador',
      apellidos: 'Bibliotecario',
      correo: 'admin@biblionube.edu.mx',
      rol: 'bibliotecario',
      activo: true,
      password_hash: PASSWORD_INICIAL_HASH,
      creado_en: ahora,
      actualizado_en: ahora
    }
  ];

  return {
    usuarios,
    categorias: [],
    autores: [],
    libros: [],
    libros_autores: [],
    ejemplares: [],
    prestamos: [],
    resenas: [],
    actividad: []
  };
}
