import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generarDatosInicialesDemo } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../../data');
const STORE_FILE = path.join(DATA_DIR, 'localStore.json');

const esEntornoPruebas = () =>
  Boolean(process.env.NODE_TEST_CONTEXT) || process.env.NODE_ENV === 'test';

function cargarStoreDesdeDisco() {
  const base = generarDatosInicialesDemo();
  if (esEntornoPruebas()) {
    return base;
  }

  try {
    if (fs.existsSync(STORE_FILE)) {
      const contenido = fs.readFileSync(STORE_FILE, 'utf8');
      const parseado = JSON.parse(contenido);
      if (parseado && Array.isArray(parseado.usuarios)) {
        // Garantizar que siempre exista al menos un bibliotecario activo
        const tieneAdmin = parseado.usuarios.some(
          (u) => u.rol === 'bibliotecario' && u.activo
        );
        if (!tieneAdmin && base.usuarios.length > 0) {
          parseado.usuarios.unshift(base.usuarios[0]);
        }
        return {
          ...base,
          ...parseado
        };
      }
    }
  } catch {
    // Si el archivo no existe o está corrupto, iniciar con base limpia
  }

  return base;
}

let store = cargarStoreDesdeDisco();

export function persistirDemoStore() {
  if (esEntornoPruebas()) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tempFile, STORE_FILE);
  } catch {
    // Ignorar errores de escritura en entornos de solo lectura
  }
}

export function getDemoStore() {
  return store;
}

export function reiniciarDemoStore() {
  store = generarDatosInicialesDemo();
  persistirDemoStore();
  return store;
}

export function generarSiguienteId(coleccion) {
  if (!Array.isArray(coleccion) || coleccion.length === 0) return 1;
  return Math.max(...coleccion.map((item) => Number(item.id) || 0)) + 1;
}

export function generarObjectIdDemo() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const randomHex = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  return `${timestamp}${randomHex}`;
}
