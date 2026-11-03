import { generarDatosInicialesDemo } from './seedData.js';

let store = generarDatosInicialesDemo();

export function getDemoStore() {
  return store;
}

export function reiniciarDemoStore() {
  store = generarDatosInicialesDemo();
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
